-- ============================================
-- CODENAMES DATABASE SCHEMA
-- ============================================

-- Table: codenames_library
-- Stocke les mots du jeu
CREATE TABLE IF NOT EXISTS codenames_library (
  id BIGSERIAL PRIMARY KEY,
  word TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: codenames_rooms
-- Gère les salles de jeu
CREATE TABLE IF NOT EXISTS codenames_rooms (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  mode TEXT DEFAULT 'standard', -- 'standard' ou 'duo'
  current_team TEXT DEFAULT 'red',
  red_score INTEGER DEFAULT 9,
  blue_score INTEGER DEFAULT 8,
  status TEXT DEFAULT 'waiting',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: codenames_players
-- Gère les joueurs
CREATE TABLE IF NOT EXISTS codenames_players (
  id BIGSERIAL PRIMARY KEY,
  room_id BIGINT REFERENCES codenames_rooms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  team TEXT,
  role TEXT,
  online BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: codenames_board
-- Stocke l'état du plateau de jeu (une entrée par carte)
CREATE TABLE IF NOT EXISTS codenames_board (
  id BIGSERIAL PRIMARY KEY,
  room_id BIGINT REFERENCES codenames_rooms(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  color TEXT NOT NULL,
  is_revealed BOOLEAN DEFAULT false,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- SAMPLE WORDS FOR FRENCH CODENAMES
-- ============================================

INSERT INTO codenames_library (word) VALUES
-- Espionnage & Secret
('AGENT'), ('ESPION'), ('MISSION'), ('CODE'), ('SECRET'),
('OMBRE'), ('DANGER'), ('ALERTE'), ('RÉSEAU'), ('CONTACT'),
('MESSAGE'), ('SIGNAL'), ('CIBLE'), ('OPÉRATION'), ('INFILTRATION'),

-- Villes & Lieux
('PARIS'), ('BERLIN'), ('MOSCOU'), ('TOKYO'), ('LONDRES'),
('ROME'), ('MADRID'), ('AMSTERDAM'), ('BRUXELLES'), ('VIENNE'),
('PRAGUE'), ('MARCHÉ'), ('PONT'), ('GARE'), ('AÉROPORT'),

-- Nature
('ARBRE'), ('MONTAGNE'), ('RIVIÈRE'), ('OCÉAN'), ('FORÊT'),
('DÉSERT'), ('PLAGE'), ('JUNGLE'), ('VOLCAN'), ('LAC'),
('NEIGE'), ('SOLEIL'), ('LUNE'), ('ÉTOILE'), ('NUAGE'),

-- Animaux
('CHAT'), ('CHIEN'), ('LION'), ('AIGLE'), ('REQUIN'),
('SERPENT'), ('LOUP'), ('OURS'), ('TIGRE'), ('ÉLÉPHANT'),
('RENARD'), ('CORBEAU'), ('CHOUETTE'), ('SOURIS'), ('BALEINE'),

-- Science & Technologie
('ROBOT'), ('LASER'), ('ATOME'), ('FUSÉE'), ('SATELLITE'),
('RADAR'), ('ORDINATEUR'), ('RÉSEAU'), ('DONNÉES'), ('PIXEL'),
('ÉCRAN'), ('BATTERIE'), ('CIRCUIT'), ('SIGNAL'), ('ONDE'),

-- Histoire & Culture
('ROI'), ('REINE'), ('CHEVALIER'), ('CHÂTEAU'), ('COURONNE'),
('EMPEREUR'), ('PYRAMIDE'), ('TEMPLE'), ('GUERRE'), ('PAIX'),
('RÉVOLUTION'), ('EMPIRE'), ('COLONIE'), ('CONQUÊTE'), ('TRAITÉ'),

-- Objets courants
('TABLE'), ('CHAISE'), ('LAMPE'), ('HORLOGE'), ('MIROIR'),
('PORTE'), ('FENÊTRE'), ('CLEF'), ('LIVRE'), ('STYLO'),
('TÉLÉPHONE'), ('MONTRE'), ('SAC'), ('CARTE'), ('BOÎTE'),

-- Actions & Concepts
('COURIR'), ('SAUTER'), ('VOLER'), ('NAGER'), ('DANSER'),
('CHANTER'), ('RIRE'), ('PLEURER'), ('DORMIR'), ('RÊVER'),
('PENSER'), ('AIMER'), ('DÉTESTER'), ('ESPÉRER'), ('CRAINDRE'),

-- Nourriture
('PAIN'), ('FROMAGE'), ('VIN'), ('CHOCOLAT'), ('POMME'),
('ORANGE'), ('BANANE'), ('CAFÉ'), ('THÉ'), ('EAU'),
('SEL'), ('SUCRE'), ('POIVRE'), ('HUILE'), ('BEURRE'),

-- Météo & Temps
('PLUIE'), ('VENT'), ('ORAGE'), ('TEMPÊTE'), ('BROUILLARD'),
('AUBE'), ('CRÉPUSCULE'), ('MINUIT'), ('MIDI'), ('HEURE'),
('JOUR'), ('NUIT'), ('SAISON'), ('ANNÉE'), ('SIÈCLE'),

-- Couleurs & Formes
('ROUGE'), ('BLEU'), ('VERT'), ('JAUNE'), ('NOIR'),
('BLANC'), ('CERCLE'), ('CARRÉ'), ('TRIANGLE'), ('LIGNE'),
('POINT'), ('ANGLE'), ('COURBE'), ('FORME'), ('ESPACE'),

-- Métiers
('MÉDECIN'), ('PROFESSEUR'), ('AVOCAT'), ('INGÉNIEUR'), ('ARTISTE'),
('MUSICIEN'), ('ÉCRIVAIN'), ('JOURNALISTE'), ('PILOTE'), ('CAPITAINE'),
('CHEF'), ('DIRECTEUR'), ('PRÉSIDENT'), ('MINISTRE'), ('AMBASSADEUR'),

-- Sport & Jeux
('FOOTBALL'), ('TENNIS'), ('BASKET'), ('COURSE'), ('NATATION'),
('ÉCHECS'), ('CARTES'), ('DÉ'), ('BALLON'), ('STADE'),
('ÉQUIPE'), ('MATCH'), ('VICTOIRE'), ('DÉFAITE'), ('CHAMPION'),

-- Émotions
('JOIE'), ('TRISTESSE'), ('COLÈRE'), ('PEUR'), ('AMOUR'),
('HAINE'), ('FIERTÉ'), ('HONTE'), ('JALOUSIE'), ('SURPRISE'),

-- Bonus
('MYSTÈRE'), ('ÉNIGME'), ('PUZZLE'), ('INDICE'), ('SOLUTION'),
('QUESTION'), ('RÉPONSE'), ('DÉBUT'), ('FIN'), ('INFINI');

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_rooms_code ON codenames_rooms(code);
CREATE INDEX IF NOT EXISTS idx_players_room ON codenames_players(room_id);
CREATE INDEX IF NOT EXISTS idx_board_room ON codenames_board(room_id);

-- ============================================
-- ENABLE ROW LEVEL SECURITY (OPTIONAL)
-- ============================================

-- Uncomment if you want to enable RLS
-- ALTER TABLE codenames_library ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE codenames_rooms ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE codenames_players ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE codenames_board ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (adjust as needed)
-- CREATE POLICY "Allow all" ON codenames_library FOR ALL USING (true);
-- CREATE POLICY "Allow all" ON codenames_rooms FOR ALL USING (true);
-- CREATE POLICY "Allow all" ON codenames_players FOR ALL USING (true);
-- CREATE POLICY "Allow all" ON codenames_board FOR ALL USING (true);
