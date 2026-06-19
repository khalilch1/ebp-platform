const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql, query } = require('../db');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }

  try {
    // Chercher le client dans la table plateforme_users (gérée par l'admin)
    const result = await query(
      `SELECT u.id, u.email, u.password_hash, u.code_client, u.nom_societe, u.actif,
              c.Nom AS client_nom, c.Adresse AS client_adresse, c.Ville AS client_ville,
              c.CodePostal AS client_cp, c.Telephone AS client_tel
       FROM plateforme_users u
       LEFT JOIN Clients c ON c.CodeClient = u.code_client
       WHERE u.email = @email`,
      { email: { type: sql.NVarChar, value: email } }
    );

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Identifiants incorrects' });
    }

    const user = result.recordset[0];

    if (!user.actif) {
      return res.status(403).json({ error: 'Compte désactivé, contactez votre commercial' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Identifiants incorrects' });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        codeClient: user.code_client,
        nomSociete: user.nom_societe || user.client_nom,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        codeClient: user.code_client,
        nomSociete: user.nom_societe || user.client_nom,
        adresse: user.client_adresse,
        ville: user.client_ville,
        codePostal: user.client_cp,
        telephone: user.client_tel,
      },
    });
  } catch (err) {
    console.error('Erreur login:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /api/auth/change-password
router.post('/change-password', require('../middleware/auth'), async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.userId;

  try {
    const result = await query(
      'SELECT password_hash FROM plateforme_users WHERE id = @id',
      { id: { type: sql.Int, value: userId } }
    );

    if (result.recordset.length === 0) return res.status(404).json({ error: 'Utilisateur introuvable' });

    const match = await bcrypt.compare(currentPassword, result.recordset[0].password_hash);
    if (!match) return res.status(401).json({ error: 'Mot de passe actuel incorrect' });

    const hash = await bcrypt.hash(newPassword, 12);
    await query(
      'UPDATE plateforme_users SET password_hash = @hash WHERE id = @id',
      {
        hash: { type: sql.NVarChar, value: hash },
        id: { type: sql.Int, value: userId },
      }
    );

    res.json({ message: 'Mot de passe mis à jour' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
