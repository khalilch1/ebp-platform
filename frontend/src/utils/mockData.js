// ============================================================
// DONNÉES DE TEST — mode démo sans backend SQL Server
// ============================================================

export const MOCK_USER = {
  id: 1,
  email: 'demo@societe.fr',
  codeClient: 'CLI001',
  nomSociete: 'Société Démo SARL',
  adresse: '12 rue de la Paix',
  ville: 'Paris',
  codePostal: '75001',
  telephone: '01 23 45 67 89',
};

export const MOCK_PROFILE = {
  CodeClient: 'CLI001',
  Nom: 'Société Démo SARL',
  Adresse: '12 rue de la Paix',
  Ville: 'Paris',
  CodePostal: '75001',
  Telephone: '01 23 45 67 89',
  Email: 'demo@societe.fr',
  SIRET: '123 456 789 00012',
  TVAIntra: 'FR12123456789',
  ConditionPaiement: '30 jours net',
  EncoursMini: 0,
  EncoursDispo: 15000,
  stats: {
    nb_commandes: 8,
    total_ht: 12450.75,
    derniere_commande: '2026-06-10T10:30:00',
  },
};

// Photos réelles via loremflickr (service de dev, photos Flickr par mots-clés, verrou fixe)
const IMG = (keywords, lock) =>
  `https://loremflickr.com/400/300/${keywords}/all?lock=${lock}`;

export const MOCK_PRODUCTS = [
  {
    Id: 1, Reference: 'ART-001', Designation: 'Visserie inox M6x20', Description: 'Lot de 100 vis inox A2 tête hexagonale M6x20',
    PrixVente: 12.50, TauxTVA: 20, Unite: 'LOT', Famille: 'Visserie', SousFamille: 'Inox',
    Stock: 450, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('bolt,screw,metal', 11),
  },
  {
    Id: 2, Reference: 'ART-002', Designation: 'Écrous borgnes M8', Description: 'Sachet 50 écrous borgnes zingués M8',
    PrixVente: 8.90, TauxTVA: 20, Unite: 'SAC', Famille: 'Visserie', SousFamille: 'Écrous',
    Stock: 320, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('nut,bolt,hardware', 22),
  },
  {
    Id: 3, Reference: 'ART-003', Designation: 'Rondelles plates M10', Description: 'Boîte 200 rondelles plates zinguées M10',
    PrixVente: 6.40, TauxTVA: 20, Unite: 'BTE', Famille: 'Visserie', SousFamille: 'Rondelles',
    Stock: 180, ConditionnementMin: 2, Actif: 1, ImagePath: IMG('washer,metal,hardware', 33),
  },
  {
    Id: 4, Reference: 'CAB-001', Designation: 'Câble acier 6mm 25m', Description: 'Câble tréfilé galvanisé 6mm, bobine 25m',
    PrixVente: 47.00, TauxTVA: 20, Unite: 'BOB', Famille: 'Câblerie', SousFamille: 'Acier',
    Stock: 60, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('steel,wire,cable,rope', 44),
  },
  {
    Id: 5, Reference: 'CAB-002', Designation: 'Serre-câble inox 6mm', Description: 'Serre-câble inox A4 pour câble 6mm — sachet 10 pièces',
    PrixVente: 14.20, TauxTVA: 20, Unite: 'SAC', Famille: 'Câblerie', SousFamille: 'Accessoires',
    Stock: 200, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('wire,clamp,cable', 55),
  },
  {
    Id: 6, Reference: 'ETN-001', Designation: 'Étiquettes adhésives 100x50', Description: 'Rouleau 500 étiquettes blanches 100x50mm pour imprimante thermique',
    PrixVente: 22.00, TauxTVA: 20, Unite: 'RLX', Famille: 'Étiquetage', SousFamille: 'Adhésives',
    Stock: 95, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('label,sticker,barcode', 66),
  },
  {
    Id: 7, Reference: 'ETN-002', Designation: 'Ruban encreur noir 25mm', Description: 'Ruban thermique noir 25mm x 300m compatible imprimantes industrielles',
    PrixVente: 18.50, TauxTVA: 20, Unite: 'U', Famille: 'Étiquetage', SousFamille: 'Rubans',
    Stock: 40, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('ribbon,tape,spool', 77),
  },
  {
    Id: 8, Reference: 'OUT-001', Designation: 'Tournevis plat 6x150', Description: 'Tournevis plat manche bi-matière 6x150mm, pointe chromée',
    PrixVente: 9.80, TauxTVA: 20, Unite: 'U', Famille: 'Outillage', SousFamille: 'Main',
    Stock: 75, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('screwdriver,tool', 88),
  },
  {
    Id: 9, Reference: 'OUT-002', Designation: 'Pince multiprise 250mm', Description: 'Pince multiprise chrome-vanadium 250mm, poignées bi-matière',
    PrixVente: 24.90, TauxTVA: 20, Unite: 'U', Famille: 'Outillage', SousFamille: 'Main',
    Stock: 30, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('pliers,tool,workshop', 99),
  },
  {
    Id: 10, Reference: 'CON-001', Designation: 'Connecteur rapide 2,5mm²', Description: 'Boîte 50 connecteurs automatiques transparent 2,5mm²',
    PrixVente: 15.60, TauxTVA: 20, Unite: 'BTE', Famille: 'Connectique', SousFamille: 'Automatique',
    Stock: 120, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('electrical,connector,wiring', 101),
  },
  {
    Id: 11, Reference: 'CON-002', Designation: 'Domino 10A sachet 10', Description: 'Sachet 10 borniers à vis domino 10A gris',
    PrixVente: 4.20, TauxTVA: 20, Unite: 'SAC', Famille: 'Connectique', SousFamille: 'Bornier',
    Stock: 250, ConditionnementMin: 5, Actif: 1, ImagePath: IMG('terminal,electrical,block', 112),
  },
  {
    Id: 12, Reference: 'EMB-001', Designation: 'Film étirable 500mm x 300m', Description: 'Film étirable transparent 500mm, bobine 300m, 23µm',
    PrixVente: 31.00, TauxTVA: 20, Unite: 'BOB', Famille: 'Emballage', SousFamille: 'Film',
    Stock: 55, ConditionnementMin: 1, Actif: 1, ImagePath: IMG('plastic,wrap,stretch,film', 123),
  },
];

export const MOCK_ORDERS = [
  {
    Id: 1,
    NumeroCommande: 'CMD-20260610-0001',
    CodeClient: 'CLI001',
    DateCommande: '2026-06-10T10:30:00',
    Statut: 'INTEGREE',
    MontantHT: 1250.40,
    MontantTVA: 250.08,
    MontantTTC: 1500.48,
    Commentaire: 'Livraison urgente avant vendredi',
    lignes: [
      { Id: 1, Reference: 'ART-001', Designation: 'Visserie inox M6x20', Quantite: 10, PrixUnitaire: 12.50, TauxTVA: 20, MontantHT: 125.00, Unite: 'LOT' },
      { Id: 2, Reference: 'CAB-001', Designation: 'Câble acier 6mm 25m', Quantite: 20, PrixUnitaire: 47.00, TauxTVA: 20, MontantHT: 940.00, Unite: 'BOB' },
      { Id: 3, Reference: 'OUT-001', Designation: 'Tournevis plat 6x150', Quantite: 19, PrixUnitaire: 9.80, TauxTVA: 20, MontantHT: 186.20, Unite: 'U' },
    ],
  },
  {
    Id: 2,
    NumeroCommande: 'CMD-20260528-0002',
    CodeClient: 'CLI001',
    DateCommande: '2026-05-28T14:15:00',
    Statut: 'INTEGREE',
    MontantHT: 876.00,
    MontantTVA: 175.20,
    MontantTTC: 1051.20,
    Commentaire: '',
    lignes: [
      { Id: 4, Reference: 'ETN-001', Designation: 'Étiquettes adhésives 100x50', Quantite: 10, PrixUnitaire: 22.00, TauxTVA: 20, MontantHT: 220.00, Unite: 'RLX' },
      { Id: 5, Reference: 'ETN-002', Designation: 'Ruban encreur noir 25mm', Quantite: 20, PrixUnitaire: 18.50, TauxTVA: 20, MontantHT: 370.00, Unite: 'U' },
      { Id: 6, Reference: 'CON-001', Designation: 'Connecteur rapide 2,5mm²', Quantite: 18, PrixUnitaire: 15.60, TauxTVA: 20, MontantHT: 280.80, Unite: 'BTE' },
    ],
  },
  {
    Id: 3,
    NumeroCommande: 'CMD-20260515-0003',
    CodeClient: 'CLI001',
    DateCommande: '2026-05-15T09:00:00',
    Statut: 'EN_ATTENTE',
    MontantHT: 520.50,
    MontantTVA: 104.10,
    MontantTTC: 624.60,
    Commentaire: 'Appeler avant livraison',
    lignes: [
      { Id: 7, Reference: 'EMB-001', Designation: 'Film étirable 500mm x 300m', Quantite: 5, PrixUnitaire: 31.00, TauxTVA: 20, MontantHT: 155.00, Unite: 'BOB' },
      { Id: 8, Reference: 'ART-002', Designation: 'Écrous borgnes M8', Quantite: 20, PrixUnitaire: 8.90, TauxTVA: 20, MontantHT: 178.00, Unite: 'SAC' },
      { Id: 9, Reference: 'OUT-002', Designation: 'Pince multiprise 250mm', Quantite: 5, PrixUnitaire: 24.90, TauxTVA: 20, MontantHT: 124.50, Unite: 'U' },
    ],
  },
  {
    Id: 4,
    NumeroCommande: 'CMD-20260430-0004',
    CodeClient: 'CLI001',
    DateCommande: '2026-04-30T16:45:00',
    Statut: 'EN_COURS',
    MontantHT: 3200.00,
    MontantTVA: 640.00,
    MontantTTC: 3840.00,
    Commentaire: '',
    lignes: [
      { Id: 10, Reference: 'CAB-001', Designation: 'Câble acier 6mm 25m', Quantite: 50, PrixUnitaire: 47.00, TauxTVA: 20, MontantHT: 2350.00, Unite: 'BOB' },
      { Id: 11, Reference: 'CAB-002', Designation: 'Serre-câble inox 6mm', Quantite: 60, PrixUnitaire: 14.20, TauxTVA: 20, MontantHT: 852.00, Unite: 'SAC' },
    ],
  },
  {
    Id: 5,
    NumeroCommande: 'CMD-20260412-0005',
    CodeClient: 'CLI001',
    DateCommande: '2026-04-12T11:20:00',
    Statut: 'ANNULEE',
    MontantHT: 188.40,
    MontantTVA: 37.68,
    MontantTTC: 226.08,
    Commentaire: 'Annulée — rupture stock fournisseur',
    lignes: [
      { Id: 12, Reference: 'CON-002', Designation: 'Domino 10A sachet 10', Quantite: 10, PrixUnitaire: 4.20, TauxTVA: 20, MontantHT: 42.00, Unite: 'SAC' },
      { Id: 13, Reference: 'ART-003', Designation: 'Rondelles plates M10', Quantite: 23, PrixUnitaire: 6.40, TauxTVA: 20, MontantHT: 147.20, Unite: 'BTE' },
    ],
  },
];
