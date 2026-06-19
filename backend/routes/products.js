const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { sql, query } = require('../db');

// GET /api/products - Liste des articles liés au code client
router.get('/', auth, async (req, res) => {
  const { codeClient } = req.user;
  const { search, famille, page = 1, limit = 24 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  try {
    let whereClause = `WHERE a.CodeClient = @codeClient AND a.Actif = 1`;
    const params = { codeClient: { type: sql.NVarChar, value: codeClient } };

    if (search) {
      whereClause += ` AND (a.Reference LIKE @search OR a.Designation LIKE @search)`;
      params.search = { type: sql.NVarChar, value: `%${search}%` };
    }
    if (famille) {
      whereClause += ` AND a.Famille = @famille`;
      params.famille = { type: sql.NVarChar, value: famille };
    }

    const countResult = await query(
      `SELECT COUNT(*) AS total FROM Articles a ${whereClause}`,
      params
    );

    params.offset = { type: sql.Int, value: offset };
    params.limit = { type: sql.Int, value: parseInt(limit) };

    const result = await query(
      `SELECT a.Id, a.Reference, a.Designation, a.Description,
              a.PrixVente, a.TauxTVA, a.Unite, a.Famille, a.SousFamille,
              a.Stock, a.ImagePath, a.RefFournisseur, a.ConditionnementMin,
              a.CodeClient
       FROM Articles a
       ${whereClause}
       ORDER BY a.Famille, a.Designation
       OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`,
      params
    );

    const total = countResult.recordset[0].total;

    res.json({
      articles: result.recordset,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('Erreur produits:', err);
    res.status(500).json({ error: 'Erreur lors du chargement des produits' });
  }
});

// GET /api/products/familles - Familles disponibles pour ce client
router.get('/familles', auth, async (req, res) => {
  const { codeClient } = req.user;
  try {
    const result = await query(
      `SELECT DISTINCT a.Famille, COUNT(*) AS nb_articles
       FROM Articles a
       WHERE a.CodeClient = @codeClient AND a.Actif = 1 AND a.Famille IS NOT NULL
       GROUP BY a.Famille
       ORDER BY a.Famille`,
      { codeClient: { type: sql.NVarChar, value: codeClient } }
    );
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur familles' });
  }
});

// GET /api/products/:id - Détail article
router.get('/:id', auth, async (req, res) => {
  const { codeClient } = req.user;
  try {
    const result = await query(
      `SELECT * FROM Articles WHERE Id = @id AND CodeClient = @codeClient AND Actif = 1`,
      {
        id: { type: sql.Int, value: req.params.id },
        codeClient: { type: sql.NVarChar, value: codeClient },
      }
    );
    if (result.recordset.length === 0) return res.status(404).json({ error: 'Article introuvable' });
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
