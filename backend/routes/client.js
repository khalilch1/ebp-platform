const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { sql, query } = require('../db');

// GET /api/client/profile
router.get('/profile', auth, async (req, res) => {
  const { codeClient } = req.user;
  try {
    const result = await query(
      `SELECT c.CodeClient, c.Nom, c.Adresse, c.Ville, c.CodePostal,
              c.Telephone, c.Email, c.SIRET, c.TVAIntra,
              c.ConditionPaiement, c.EncoursMini, c.EncoursDispo
       FROM Clients c
       WHERE c.CodeClient = @codeClient`,
      { codeClient: { type: sql.NVarChar, value: codeClient } }
    );

    if (result.recordset.length === 0) return res.status(404).json({ error: 'Client introuvable' });

    // Statistiques commandes
    const statsResult = await query(
      `SELECT 
        COUNT(*) AS nb_commandes,
        COALESCE(SUM(MontantHT), 0) AS total_ht,
        MAX(DateCommande) AS derniere_commande
       FROM Commandes WHERE CodeClient = @codeClient`,
      { codeClient: { type: sql.NVarChar, value: codeClient } }
    );

    res.json({
      ...result.recordset[0],
      stats: statsResult.recordset[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
