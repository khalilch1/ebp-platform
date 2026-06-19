const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { sql, query } = require('../db');
const { generateOrderTxt } = require('../utils/orderGenerator');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs-extra');
const path = require('path');

// GET /api/orders - Historique commandes du client
router.get('/', auth, async (req, res) => {
  const { codeClient } = req.user;
  const { page = 1, limit = 10 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  try {
    const countResult = await query(
      `SELECT COUNT(*) AS total FROM Commandes WHERE CodeClient = @codeClient`,
      { codeClient: { type: sql.NVarChar, value: codeClient } }
    );

    const result = await query(
      `SELECT c.Id, c.NumeroCommande, c.DateCommande, c.Statut,
              c.MontantHT, c.MontantTVA, c.MontantTTC, c.Commentaire,
              c.FichierGenere, c.DateCreationPlateforme
       FROM Commandes c
       WHERE c.CodeClient = @codeClient
       ORDER BY c.DateCreationPlateforme DESC
       OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`,
      {
        codeClient: { type: sql.NVarChar, value: codeClient },
        offset: { type: sql.Int, value: offset },
        limit: { type: sql.Int, value: parseInt(limit) },
      }
    );

    res.json({
      commandes: result.recordset,
      pagination: {
        total: countResult.recordset[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.recordset[0].total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('Erreur commandes:', err);
    res.status(500).json({ error: 'Erreur lors du chargement des commandes' });
  }
});

// GET /api/orders/:id - Détail commande
router.get('/:id', auth, async (req, res) => {
  const { codeClient } = req.user;
  try {
    const cmdResult = await query(
      `SELECT * FROM Commandes WHERE Id = @id AND CodeClient = @codeClient`,
      {
        id: { type: sql.Int, value: req.params.id },
        codeClient: { type: sql.NVarChar, value: codeClient },
      }
    );

    if (cmdResult.recordset.length === 0) return res.status(404).json({ error: 'Commande introuvable' });

    const lignesResult = await query(
      `SELECT cl.*, a.Designation, a.ImagePath FROM CommandeLignes cl
       LEFT JOIN Articles a ON a.Reference = cl.Reference
       WHERE cl.CommandeId = @cmdId`,
      { cmdId: { type: sql.Int, value: req.params.id } }
    );

    res.json({ ...cmdResult.recordset[0], lignes: lignesResult.recordset });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/orders - Créer une commande et générer le fichier TXT
router.post('/', auth, async (req, res) => {
  const { codeClient, nomSociete, email } = req.user;
  const { lignes, commentaire, adresseLivraison } = req.body;

  if (!lignes || lignes.length === 0) {
    return res.status(400).json({ error: 'Le panier est vide' });
  }

  try {
    // Vérifier et enrichir les articles depuis la DB
    const refs = lignes.map(l => `'${l.reference}'`).join(',');
    const articlesResult = await query(
      `SELECT Reference, Designation, PrixVente, TauxTVA, Unite, ConditionnementMin
       FROM Articles WHERE Reference IN (${refs}) AND CodeClient = @codeClient`,
      { codeClient: { type: sql.NVarChar, value: codeClient } }
    );

    const articlesMap = {};
    articlesResult.recordset.forEach(a => { articlesMap[a.Reference] = a; });

    let montantHT = 0;
    let montantTVA = 0;
    const lignesEnrichies = [];

    for (const ligne of lignes) {
      const article = articlesMap[ligne.reference];
      if (!article) continue;

      const ht = article.PrixVente * ligne.quantite;
      const tva = ht * (article.TauxTVA / 100);
      montantHT += ht;
      montantTVA += tva;

      lignesEnrichies.push({
        reference: article.Reference,
        designation: article.Designation,
        quantite: ligne.quantite,
        prixUnitaire: article.PrixVente,
        tauxTVA: article.TauxTVA,
        unite: article.Unite,
        montantHT: ht,
      });
    }

    const montantTTC = montantHT + montantTVA;
    const numeroCommande = `CMD-${Date.now()}-${uuidv4().substring(0, 6).toUpperCase()}`;
    const dateCommande = new Date();

    // Générer le fichier TXT pour l'injection EBP SDK
    const nomFichier = `${numeroCommande}.txt`;
    const outputDir = process.env.ORDERS_OUTPUT_PATH || './orders_output';
    await fs.ensureDir(outputDir);

    const txtContent = generateOrderTxt({
      numeroCommande,
      dateCommande,
      codeClient,
      nomSociete,
      commentaire,
      adresseLivraison,
      lignes: lignesEnrichies,
      montantHT,
      montantTVA,
      montantTTC,
    });

    const cheminFichier = path.join(outputDir, nomFichier);
    await fs.writeFile(cheminFichier, txtContent, 'utf8');

    // Enregistrer la commande en base
    const insertResult = await query(
      `INSERT INTO Commandes 
        (NumeroCommande, CodeClient, DateCommande, Statut, MontantHT, MontantTVA, MontantTTC, 
         Commentaire, FichierGenere, DateCreationPlateforme)
       OUTPUT INSERTED.Id
       VALUES (@num, @cc, @date, 'EN_ATTENTE', @ht, @tva, @ttc, @comment, @fichier, GETDATE())`,
      {
        num: { type: sql.NVarChar, value: numeroCommande },
        cc: { type: sql.NVarChar, value: codeClient },
        date: { type: sql.DateTime, value: dateCommande },
        ht: { type: sql.Decimal(10, 2), value: montantHT },
        tva: { type: sql.Decimal(10, 2), value: montantTVA },
        ttc: { type: sql.Decimal(10, 2), value: montantTTC },
        comment: { type: sql.NVarChar, value: commentaire || '' },
        fichier: { type: sql.NVarChar, value: nomFichier },
      }
    );

    const commandeId = insertResult.recordset[0].Id;

    // Insérer les lignes
    for (const ligne of lignesEnrichies) {
      await query(
        `INSERT INTO CommandeLignes 
          (CommandeId, Reference, Designation, Quantite, PrixUnitaire, TauxTVA, MontantHT)
         VALUES (@cmdId, @ref, @des, @qty, @pu, @tva, @ht)`,
        {
          cmdId: { type: sql.Int, value: commandeId },
          ref: { type: sql.NVarChar, value: ligne.reference },
          des: { type: sql.NVarChar, value: ligne.designation },
          qty: { type: sql.Decimal(10, 3), value: ligne.quantite },
          pu: { type: sql.Decimal(10, 4), value: ligne.prixUnitaire },
          tva: { type: sql.Decimal(5, 2), value: ligne.tauxTVA },
          ht: { type: sql.Decimal(10, 2), value: ligne.montantHT },
        }
      );
    }

    res.status(201).json({
      success: true,
      commande: {
        id: commandeId,
        numeroCommande,
        dateCommande,
        montantHT,
        montantTVA,
        montantTTC,
        fichierGenere: nomFichier,
        lignes: lignesEnrichies,
      },
    });
  } catch (err) {
    console.error('Erreur création commande:', err);
    res.status(500).json({ error: 'Erreur lors de la création de la commande' });
  }
});

module.exports = router;
