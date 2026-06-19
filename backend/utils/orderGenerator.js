/**
 * Génère le contenu du fichier TXT pour injection via SDK EBP
 * FORMAT : À ADAPTER selon la spec du SDK EBP de votre client
 * 
 * Ce fichier sera déposé dans ORDERS_OUTPUT_PATH et récupéré
 * par le service de la moulinette WinDev pour injection EBP.
 */

function formatDate(date) {
  const d = new Date(date);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function formatDecimal(value, decimals = 2) {
  return parseFloat(value).toFixed(decimals).replace('.', ',');
}

/**
 * Génère le fichier TXT de commande
 * ⚠️ ADAPTER LE FORMAT selon la spécification SDK EBP fournie
 */
function generateOrderTxt(data) {
  const {
    numeroCommande,
    dateCommande,
    codeClient,
    nomSociete,
    commentaire,
    adresseLivraison,
    lignes,
    montantHT,
    montantTVA,
    montantTTC,
  } = data;

  const lines = [];

  // ── EN-TÊTE COMMANDE ───────────────────────────────────────────
  // FORMAT PROVISOIRE — à remplacer par la spec exacte EBP SDK
  lines.push(`[ENTETE]`);
  lines.push(`NUMERO_COMMANDE=${numeroCommande}`);
  lines.push(`DATE_COMMANDE=${formatDate(dateCommande)}`);
  lines.push(`CODE_CLIENT=${codeClient}`);
  lines.push(`NOM_SOCIETE=${nomSociete || ''}`);
  lines.push(`COMMENTAIRE=${commentaire || ''}`);

  if (adresseLivraison) {
    lines.push(`LIVRAISON_ADRESSE=${adresseLivraison.adresse || ''}`);
    lines.push(`LIVRAISON_CP=${adresseLivraison.codePostal || ''}`);
    lines.push(`LIVRAISON_VILLE=${adresseLivraison.ville || ''}`);
  }

  lines.push(`MONTANT_HT=${formatDecimal(montantHT)}`);
  lines.push(`MONTANT_TVA=${formatDecimal(montantTVA)}`);
  lines.push(`MONTANT_TTC=${formatDecimal(montantTTC)}`);
  lines.push(`NB_LIGNES=${lignes.length}`);
  lines.push(``);

  // ── LIGNES COMMANDE ────────────────────────────────────────────
  lines.push(`[LIGNES]`);
  lignes.forEach((ligne, index) => {
    lines.push(`[LIGNE_${index + 1}]`);
    lines.push(`REFERENCE=${ligne.reference}`);
    lines.push(`DESIGNATION=${ligne.designation}`);
    lines.push(`QUANTITE=${formatDecimal(ligne.quantite, 3)}`);
    lines.push(`PRIX_UNITAIRE_HT=${formatDecimal(ligne.prixUnitaire, 4)}`);
    lines.push(`TAUX_TVA=${formatDecimal(ligne.tauxTVA, 2)}`);
    lines.push(`MONTANT_HT=${formatDecimal(ligne.montantHT)}`);
    lines.push(`UNITE=${ligne.unite || 'U'}`);
    lines.push(``);
  });

  // ── PIED ───────────────────────────────────────────────────────
  lines.push(`[FIN]`);
  lines.push(`GENERATED_AT=${new Date().toISOString()}`);
  lines.push(`SOURCE=EBP_PLATFORM_WEB`);

  return lines.join('\r\n');
}

module.exports = { generateOrderTxt };
