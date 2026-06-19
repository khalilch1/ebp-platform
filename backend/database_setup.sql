-- ============================================================
-- SCRIPT SQL SERVER - Tables de synchronisation EBP Platform
-- À exécuter sur la base de données de synchro
-- ============================================================

-- Table des utilisateurs plateforme (gérée par l'admin)
CREATE TABLE plateforme_users (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    email       NVARCHAR(255) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    code_client NVARCHAR(50) NOT NULL,
    nom_societe NVARCHAR(255),
    actif       BIT NOT NULL DEFAULT 1,
    date_creation DATETIME DEFAULT GETDATE(),
    derniere_connexion DATETIME
);

-- ──────────────────────────────────────────────────────────────
-- Tables synchronisées depuis EBP (alimentées par la moulinette WinDev)
-- ──────────────────────────────────────────────────────────────

-- Table Clients (synchro EBP)
CREATE TABLE Clients (
    Id              INT IDENTITY(1,1) PRIMARY KEY,
    CodeClient      NVARCHAR(50) NOT NULL UNIQUE,
    Nom             NVARCHAR(255),
    Adresse         NVARCHAR(500),
    Ville           NVARCHAR(100),
    CodePostal      NVARCHAR(20),
    Telephone       NVARCHAR(50),
    Email           NVARCHAR(255),
    SIRET           NVARCHAR(20),
    TVAIntra        NVARCHAR(30),
    ConditionPaiement NVARCHAR(100),
    EncoursMini     DECIMAL(10,2),
    EncoursDispo    DECIMAL(10,2),
    DateSynchro     DATETIME DEFAULT GETDATE()
);

-- Table Articles (synchro EBP)
-- CodeClient = le code client auquel l'article est rattaché (tarif/catalogue)
CREATE TABLE Articles (
    Id                  INT IDENTITY(1,1) PRIMARY KEY,
    Reference           NVARCHAR(50) NOT NULL,
    Designation         NVARCHAR(255),
    Description         NVARCHAR(MAX),
    PrixVente           DECIMAL(10,4) NOT NULL DEFAULT 0,
    TauxTVA             DECIMAL(5,2) DEFAULT 20.00,
    Unite               NVARCHAR(20) DEFAULT 'U',
    Famille             NVARCHAR(100),
    SousFamille         NVARCHAR(100),
    Stock               DECIMAL(10,3) DEFAULT 0,
    ImagePath           NVARCHAR(500),   -- chemin relatif ou nom du fichier image
    RefFournisseur      NVARCHAR(50),
    ConditionnementMin  DECIMAL(10,3) DEFAULT 1,
    CodeClient          NVARCHAR(50) NOT NULL,  -- lien avec le client
    Actif               BIT DEFAULT 1,
    DateSynchro         DATETIME DEFAULT GETDATE(),
    CONSTRAINT UQ_Article_Client UNIQUE (Reference, CodeClient)
);

-- Table Commandes (générées par la plateforme web)
CREATE TABLE Commandes (
    Id                      INT IDENTITY(1,1) PRIMARY KEY,
    NumeroCommande          NVARCHAR(100) NOT NULL UNIQUE,
    CodeClient              NVARCHAR(50) NOT NULL,
    DateCommande            DATETIME NOT NULL,
    Statut                  NVARCHAR(50) DEFAULT 'EN_ATTENTE',
    -- Statuts : EN_ATTENTE | EN_COURS | INTEGREE | ANNULEE
    MontantHT               DECIMAL(10,2) DEFAULT 0,
    MontantTVA              DECIMAL(10,2) DEFAULT 0,
    MontantTTC              DECIMAL(10,2) DEFAULT 0,
    Commentaire             NVARCHAR(MAX),
    FichierGenere           NVARCHAR(255),  -- nom du fichier TXT généré
    DateCreationPlateforme  DATETIME DEFAULT GETDATE(),
    DateIntegrationEBP      DATETIME NULL,  -- renseigné par la moulinette après injection
    FOREIGN KEY (CodeClient) REFERENCES Clients(CodeClient)
);

-- Table Lignes de commande
CREATE TABLE CommandeLignes (
    Id              INT IDENTITY(1,1) PRIMARY KEY,
    CommandeId      INT NOT NULL,
    Reference       NVARCHAR(50) NOT NULL,
    Designation     NVARCHAR(255),
    Quantite        DECIMAL(10,3) NOT NULL,
    PrixUnitaire    DECIMAL(10,4) NOT NULL,
    TauxTVA         DECIMAL(5,2) DEFAULT 20.00,
    MontantHT       DECIMAL(10,2) NOT NULL,
    Unite           NVARCHAR(20) DEFAULT 'U',
    FOREIGN KEY (CommandeId) REFERENCES Commandes(Id)
);

-- ──────────────────────────────────────────────────────────────
-- Index pour les performances
-- ──────────────────────────────────────────────────────────────
CREATE INDEX IX_Articles_CodeClient ON Articles(CodeClient);
CREATE INDEX IX_Articles_Famille ON Articles(Famille);
CREATE INDEX IX_Commandes_CodeClient ON Commandes(CodeClient);
CREATE INDEX IX_CommandeLignes_CommandeId ON CommandeLignes(CommandeId);

-- ──────────────────────────────────────────────────────────────
-- Exemple : créer un utilisateur plateforme (mot de passe: "Test1234!")
-- Le hash bcrypt doit être généré via Node.js : bcrypt.hash("mot_de_passe", 12)
-- ──────────────────────────────────────────────────────────────
-- INSERT INTO plateforme_users (email, password_hash, code_client, nom_societe, actif)
-- VALUES ('client@exemple.fr', '$2a$12$...hash...', 'CLI001', 'Société Exemple', 1);
