-- ============================================
-- MIGRATION: ADD CATEGORIES TO LIBRARY (V2)
-- ============================================

-- 1. Add category column safely
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'codenames_library' AND column_name = 'category') THEN
        ALTER TABLE codenames_library ADD COLUMN category TEXT DEFAULT 'general';
    END IF;
END $$;

-- 2. Update existing words with categories (Legacy support)
UPDATE codenames_library SET category = 'spy' WHERE word IN ('AGENT', 'ESPION', 'MISSION', 'CODE', 'SECRET', 'OMBRE', 'DANGER', 'ALERTE', 'RÉSEAU', 'CONTACT', 'MESSAGE', 'SIGNAL', 'CIBLE', 'OPÉRATION', 'INFILTRATION');
UPDATE codenames_library SET category = 'place' WHERE word IN ('PARIS', 'BERLIN', 'MOSCOU', 'TOKYO', 'LONDRES', 'ROME', 'MADRID', 'AMSTERDAM', 'BRUXELLES', 'VIENNE', 'PRAGUE', 'MARCHÉ', 'PONT', 'GARE', 'AÉROPORT');
UPDATE codenames_library SET category = 'nature' WHERE word IN ('ARBRE', 'MONTAGNE', 'RIVIÈRE', 'OCÉAN', 'FORÊT', 'DÉSERT', 'PLAGE', 'JUNGLE', 'VOLCAN', 'LAC', 'NEIGE', 'SOLEIL', 'LUNE', 'ÉTOILE', 'NUAGE');
UPDATE codenames_library SET category = 'animal' WHERE word IN ('CHAT', 'CHIEN', 'LION', 'AIGLE', 'REQUIN', 'SERPENT', 'LOUP', 'OURS', 'TIGRE', 'ÉLÉPHANT', 'RENARD', 'CORBEAU', 'CHOUETTE', 'SOURIS', 'BALEINE');
UPDATE codenames_library SET category = 'tech' WHERE word IN ('ROBOT', 'LASER', 'ATOME', 'FUSÉE', 'SATELLITE', 'RADAR', 'ORDINATEUR', 'RÉSEAU', 'DONNÉES', 'PIXEL', 'ÉCRAN', 'BATTERIE', 'CIRCUIT', 'SIGNAL', 'ONDE');
UPDATE codenames_library SET category = 'history' WHERE word IN ('ROI', 'REINE', 'CHEVALIER', 'CHÂTEAU', 'COURONNE', 'EMPEREUR', 'PYRAMIDE', 'TEMPLE', 'GUERRE', 'PAIX', 'RÉVOLUTION', 'EMPIRE', 'COLONIE', 'CONQUÊTE', 'TRAITÉ');
UPDATE codenames_library SET category = 'object' WHERE word IN ('TABLE', 'CHAISE', 'LAMPE', 'HORLOGE', 'MIROIR', 'PORTE', 'FENÊTRE', 'CLEF', 'LIVRE', 'STYLO', 'TÉLÉPHONE', 'MONTRE', 'SAC', 'CARTE', 'BOÎTE');
UPDATE codenames_library SET category = 'concept' WHERE word IN ('COURIR', 'SAUTER', 'VOLER', 'NAGER', 'DANSER', 'CHANTER', 'RIRE', 'PLEURER', 'DORMIR', 'RÊVER', 'PENSER', 'AIMER', 'DÉTESTER', 'ESPÉRER', 'CRAINDRE');
UPDATE codenames_library SET category = 'food' WHERE word IN ('PAIN', 'FROMAGE', 'VIN', 'CHOCOLAT', 'POMME', 'ORANGE', 'BANANE', 'CAFÉ', 'THÉ', 'EAU', 'SEL', 'SUCRE', 'POIVRE', 'HUILE', 'BEURRE');
UPDATE codenames_library SET category = 'time' WHERE word IN ('PLUIE', 'VENT', 'ORAGE', 'TEMPÊTE', 'BROUILLARD', 'AUBE', 'CRÉPUSCULE', 'MINUIT', 'MIDI', 'HEURE', 'JOUR', 'NUIT', 'SAISON', 'ANNÉE', 'SIÈCLE');
UPDATE codenames_library SET category = 'color_shape' WHERE word IN ('ROUGE', 'BLEU', 'VERT', 'JAUNE', 'NOIR', 'BLANC', 'CERCLE', 'CARRÉ', 'TRIANGLE', 'LIGNE', 'POINT', 'ANGLE', 'COURBE', 'FORME', 'ESPACE');
UPDATE codenames_library SET category = 'job' WHERE word IN ('MÉDECIN', 'PROFESSEUR', 'AVOCAT', 'INGÉNIEUR', 'ARTISTE', 'MUSICIEN', 'ÉCRIVAIN', 'JOURNALISTE', 'PILOTE', 'CAPITAINE', 'CHEF', 'DIRECTEUR', 'PRÉSIDENT', 'MINISTRE', 'AMBASSADEUR');
UPDATE codenames_library SET category = 'sport' WHERE word IN ('FOOTBALL', 'TENNIS', 'BASKET', 'COURSE', 'NATATION', 'ÉCHECS', 'CARTES', 'DÉ', 'BALLON', 'STADE', 'ÉQUIPE', 'MATCH', 'VICTOIRE', 'DÉFAITE', 'CHAMPION');
UPDATE codenames_library SET category = 'emotion' WHERE word IN ('JOIE', 'TRISTESSE', 'COLÈRE', 'PEUR', 'AMOUR', 'HAINE', 'FIERTÉ', 'HONTE', 'JALOUSIE', 'SURPRISE');
UPDATE codenames_library SET category = 'abstract' WHERE word IN ('MYSTÈRE', 'ÉNIGME', 'PUZZLE', 'INDICE', 'SOLUTION', 'QUESTION', 'RÉPONSE', 'DÉBUT', 'FIN', 'INFINI');

-- 3. INSERT 500+ NEW WORDS (Handling duplicates via code check is hard in raw SQL without unique constraint, so we insert all. If you run this twice, you might get duplicates. Ideally clear table first if starting fresh).

-- Animaux (50+)
INSERT INTO codenames_library (word, category) VALUES
('GIRAFE', 'animal'), ('HIPPO', 'animal'), ('SINGE', 'animal'), ('KANGOUROU', 'animal'), ('KOALA', 'animal'),
('PANDA', 'animal'), ('ZEBRE', 'animal'), ('CROCODILE', 'animal'), ('TORTUE', 'animal'), ('GRENOUILLE', 'animal'),
('VACHE', 'animal'), ('COCHON', 'animal'), ('MOUTON', 'animal'), ('CHEVAL', 'animal'), ('POULE', 'animal'),
('CANARD', 'animal'), ('LAPIN', 'animal'), ('ECUREUIL', 'animal'), ('PERROQUET', 'animal'), ('PIGEON', 'animal'),
('MOUCHE', 'animal'), ('ABEILLE', 'animal'), ('PAPILLON', 'animal'), ('ARAIGNEE', 'animal'), ('FOURMI', 'animal'),
('ESCARGOT', 'animal'), ('CRABE', 'animal'), ('HOMARD', 'animal'), ('MEDUSE', 'animal'), ('DAUPHIN', 'animal'),
('PINGOUIN', 'animal'), ('PHOQUE', 'animal'), ('OTARIE', 'animal'), ('AUTRUCHE', 'animal'), ('DINOSAURE', 'animal'),
('DRAGON', 'animal'), ('LICORNE', 'animal'), ('PHENIX', 'animal'), ('GRIFFON', 'animal'), ('YETI', 'animal'),
('CHAMEAU', 'animal'), ('DROMADAIRE', 'animal'), ('LAMA', 'animal'), ('ALPAGA', 'animal'), ('BISON', 'animal'),
('ELAN', 'animal'), ('CERF', 'animal'), ('BICHE', 'animal'), ('SANGLIER', 'animal'), ('HERISSON', 'animal');

-- Nourriture & Cuisine (50+)
INSERT INTO codenames_library (word, category) VALUES
('PIZZA', 'food'), ('PATES', 'food'), ('RIZ', 'food'), ('SUSHI', 'food'), ('BURGER', 'food'),
('FRITE', 'food'), ('SALADE', 'food'), ('SOUPE', 'food'), ('STEAK', 'food'), ('POULET', 'food'),
('SAUCISSE', 'food'), ('JAMBON', 'food'), ('OEUF', 'food'), ('LAIT', 'food'), ('YAOURT', 'food'),
('GLACE', 'food'), ('GATEAU', 'food'), ('TARTE', 'food'), ('CREPE', 'food'), ('GAUFRE', 'food'),
('BONBON', 'food'), ('BISCUIT', 'food'), ('MIEL', 'food'), ('CONFITURE', 'food'), ('CEREALE', 'food'),
('NOIX', 'food'), ('AMANDE', 'food'), ('PISTACHE', 'food'), ('OLIVE', 'food'), ('TOMATE', 'food'),
('PATATE', 'food'), ('CAROTTE', 'food'), ('OIGNON', 'food'), ('AIL', 'food'), ('SALADE', 'food'),
('CHAMPIGNON', 'food'), ('HARICOT', 'food'), ('PETIT POIS', 'food'), ('MAIS', 'food'), ('AVOCAT', 'food'),
('CITRON', 'food'), ('FRAISE', 'food'), ('CERISE', 'food'), ('RAISIN', 'food'), ('MELON', 'food'),
('PASTEQUE', 'food'), ('PECHE', 'food'), ('POIRE', 'food'), ('ANANAS', 'food'), ('COCO', 'food'),
('BIERE', 'food'), ('CHAMPAGNE', 'food'), ('JUS', 'food'), ('SODA', 'food'), ('SIROP', 'food');

-- Villes, Pays & Lieux (50+)
INSERT INTO codenames_library (word, category) VALUES
('FRANCE', 'place'), ('ITALIE', 'place'), ('ESPAGNE', 'place'), ('ALLEMAGNE', 'place'), ('ANGLETERRE', 'place'),
('USA', 'place'), ('CHINE', 'place'), ('JAPON', 'place'), ('INDE', 'place'), ('BRESIL', 'place'),
('CANADA', 'place'), ('RUSSIE', 'place'), ('EGYPTE', 'place'), ('GRECE', 'place'), ('TURQUIE', 'place'),
('NEW YORK', 'place'), ('SYDNEY', 'place'), ('DUBAI', 'place'), ('RIO', 'place'), ('CAIRE', 'place'),
('ECOLE', 'place'), ('MAISON', 'place'), ('APPARTEMENT', 'place'), ('IMMEUBLE', 'place'), ('TOUR', 'place'),
('MAGASIN', 'place'), ('RESTAURANT', 'place'), ('HOTEL', 'place'), ('HOPITAL', 'place'), ('BANQUE', 'place'),
('POSTE', 'place'), ('MAIRIE', 'place'), ('EGLISE', 'place'), ('CINEMA', 'place'), ('THEATRE', 'place'),
('STADE', 'place'), ('PISCINE', 'place'), ('PARC', 'place'), ('ZOO', 'place'), ('MUSEE', 'place'),
('BIBLIOTHEQUE', 'place'), ('LABORATOIRE', 'place'), ('USINE', 'place'), ('FERME', 'place'), ('CHAMP', 'place'),
('JARDIN', 'place'), ('GARAGE', 'place'), ('CAVE', 'place'), ('GRENIER', 'place'), ('TOIT', 'place');

-- Objets & Outils (50+)
INSERT INTO codenames_library (word, category) VALUES
('MARTEAU', 'object'), ('TOURNEVIS', 'object'), ('SCIE', 'object'), ('HACHE', 'object'), ('PELLE', 'object'),
('RATEAU', 'object'), ('BALAI', 'object'), ('ASPIRATEUR', 'object'), ('FER', 'object'), ('MACHINE', 'object'),
('FOUR', 'object'), ('FRIGO', 'object'), ('LAVE-VAISSELLE', 'object'), ('MICRO-ONDE', 'object'), ('GRILLE-PAIN', 'object'),
('RASOIR', 'object'), ('BROSSE', 'object'), ('PEIGNE', 'object'), ('SAVON', 'object'), ('SERVIETTE', 'object'),
('DRAP', 'object'), ('OREILLER', 'object'), ('COUVERTURE', 'object'), ('TAPIS', 'object'), ('RIDEAU', 'object'),
('CANAPE', 'object'), ('FAUTEUIL', 'object'), ('BUREAU', 'object'), ('ARMOIRE', 'object'), ('COMMODE', 'object'),
('ETAGERE', 'object'), ('LAMPE', 'object'), ('AMPOULE', 'object'), ('BOUGIE', 'object'), ('ALLUMETTE', 'object'),
('BRIQUET', 'object'), ('CIGARETTE', 'object'), ('CENDRIER', 'object'), ('VASE', 'object'), ('TABLEAU', 'object'),
('CADRE', 'object'), ('PHOTO', 'object'), ('KAMERA', 'object'), ('TELE', 'object'), ('RADIO', 'object'),
('CASQUE', 'object'), ('MICRO', 'object'), ('ENCEINTE', 'object'), ('DISQUE', 'object'), ('VINYLE', 'object');

-- Vetements & Accessoires (30+)
INSERT INTO codenames_library (word, category) VALUES
('CHEMISE', 'object'), ('KAYOU', 'object'), ('PANTALON', 'object'), ('ROBE', 'object'), ('JUPE', 'object'),
('MANTEAU', 'object'), ('VESTE', 'object'), ('PULL', 'object'), ('T-SHIRT', 'object'), ('SHORT', 'object'),
('CHAUSSETTE', 'object'), ('CHAUSSURE', 'object'), ('BOTTE', 'object'), ('BASKET', 'object'), ('SANDALE', 'object'),
('CHAPEAU', 'object'), ('CASQUETTE', 'object'), ('BONNET', 'object'), ('ECHARPE', 'object'), ('GANT', 'object'),
('CRAVATE', 'object'), ('NOEUD', 'object'), ('CEINTURE', 'object'), ('COLLIER', 'object'), ('BAGUE', 'object'),
('BRACELET', 'object'), ('BOUCLE', 'object'), ('LUNETTES', 'object'), ('MONTRE', 'object'), ('PARAPLUIE', 'object');

-- Nature & Elements (40+)
INSERT INTO codenames_library (word, category) VALUES
('FEU', 'nature'), ('EAU', 'nature'), ('AIR', 'nature'), ('TERRE', 'nature'), ('GLACE', 'nature'),
('METAL', 'nature'), ('BOIS', 'nature'), ('PIERRE', 'nature'), ('SABLE', 'nature'), ('POUSSIERE', 'nature'),
('FUMEE', 'nature'), ('VAPEUR', 'nature'), ('CENDRE', 'nature'), ('BOUE', 'nature'), ('ARGILE', 'nature'),
('OR', 'nature'), ('ARGENT', 'nature'), ('BRONZE', 'nature'), ('CUIVRE', 'nature'), ('FER', 'nature'),
('ACIER', 'nature'), ('DIAMANT', 'nature'), ('RUBIS', 'nature'), ('EMERAUDE', 'nature'), ('SAPHIR', 'nature'),
('PERLE', 'nature'), ('CRISTAL', 'nature'), ('VERRE', 'nature'), ('PLASTIQUE', 'nature'), ('PAPIER', 'nature'),
('CARTON', 'nature'), ('TISSU', 'nature'), ('CUIR', 'nature'), ('LAINE', 'nature'), ('COTON', 'nature'),
('SOIE', 'nature'), ('VELOURS', 'nature'), ('JEAN', 'nature'), ('CAOUTCHOUC', 'nature'), ('GOMME', 'nature');

-- Corps & Santé (30+)
INSERT INTO codenames_library (word, category) VALUES
('TETE', 'nature'), ('BRAS', 'nature'), ('JAMBE', 'nature'), ('PIED', 'nature'), ('MAIN', 'nature'),
('DOIGT', 'nature'), ('OEIL', 'nature'), ('NEZ', 'nature'), ('BOUCHE', 'nature'), ('OREILLE', 'nature'),
('CHEVEU', 'nature'), ('DENT', 'nature'), ('LANGUE', 'nature'), ('COEUR', 'nature'), ('POUMON', 'nature'),
('ESTOMAC', 'nature'), ('OS', 'nature'), ('SANG', 'nature'), ('PEAU', 'nature'), ('MUSCLE', 'nature'),
('CERVEAU', 'nature'), ('SQUELETTE', 'nature'), ('CRANE', 'nature'), ('MALADIE', 'nature'), ('RHUME', 'nature'),
('FIEVRE', 'nature'), ('MEDICAMENT', 'nature'), ('DOCTEUR', 'job'), ('INFIRMIER', 'job'), ('DENTISTE', 'job');

-- Metiers & Roles (30+)
INSERT INTO codenames_library (word, category) VALUES
('POMPIER', 'job'), ('POLICIER', 'job'), ('SOLDAT', 'job'), ('JUGE', 'job'), ('FACTEUR', 'job'),
('BOULANGER', 'job'), ('BOUCHER', 'job'), ('CUISINIER', 'job'), ('SERVEUR', 'job'), ('COIFFEUR', 'job'),
('JARDINIER', 'job'), ('FERMIER', 'job'), ('PECHEUR', 'job'), ('CHASSEUR', 'job'), ('PILOTE', 'job'),
('MARIN', 'job'), ('ASTRONAUTE', 'job'), ('SCIENTIFIQUE', 'job'), ('ACTEUR', 'job'), ('CHANTEUR', 'job'),
('DANSEUR', 'job'), ('PEINTRE', 'job'), ('PHOTOGRAPHE', 'job'), ('JOURNALISTE', 'job'), ('ECRIVAIN', 'job'),
('TRADUCTEUR', 'job'), ('GUIDE', 'job'), ('ARCHITECTE', 'job'), ('MAÇON', 'job'), ('PLOMBIER', 'job');

-- Transports & Vehicules (30+)
INSERT INTO codenames_library (word, category) VALUES
('VOITURE', 'tech'), ('CAMION', 'tech'), ('BUS', 'tech'), ('TRAIN', 'tech'), ('METRO', 'tech'),
('TRAM', 'tech'), ('VELO', 'tech'), ('MOTO', 'tech'), ('SCOOTER', 'tech'), ('AVION', 'tech'),
('HELICOPTERE', 'tech'), ('BATEAU', 'tech'), ('NAVIRE', 'tech'), ('SOUS-MARIN', 'tech'), ('BARQUE', 'tech'),
('VOILIER', 'tech'), ('PIROGUE', 'tech'), ('RADEAU', 'tech'), ('SKATE', 'tech'), ('ROLLER', 'tech'),
('TROTTINETTE', 'tech'), ('TAXI', 'tech'), ('AMBULANCE', 'tech'), ('TRACTEUR', 'tech'), ('GRUE', 'tech'),
('VAN', 'tech'), ('CARAVANE', 'tech'), ('FUSEE', 'tech'), ('OVNI', 'tech'), ('PARACHUTE', 'tech');

-- Sport & Loisirs (30+)
INSERT INTO codenames_library (word, category) VALUES
('RUGBY', 'sport'), ('VOLLEY', 'sport'), ('HANDBALL', 'sport'), ('GOLF', 'sport'), ('HOCKEY', 'sport'),
('BOXE', 'sport'), ('JUDO', 'sport'), ('KARATE', 'sport'), ('SKIS', 'sport'), ('SURF', 'sport'),
('PING-PONG', 'sport'), ('BADMINTON', 'sport'), ('CYCLISME', 'sport'), ('EQUITATION', 'sport'), ('ESCRIME', 'sport'),
('GYM', 'sport'), ('YOGA', 'sport'), ('DANSE', 'sport'), ('CIRQUE', 'sport'), ('MAGIE', 'sport'),
('THEATRE', 'sport'), ('OPERA', 'sport'), ('CONCERT', 'sport'), ('FESTIVAL', 'sport'), ('DISCOTHEQUE', 'sport'),
('PARC', 'sport'), ('MANEGE', 'sport'), ('ZOO', 'sport'), ('AQUARIUM', 'sport'), ('CASINO', 'sport');

-- Fantastique & Horreur (20+)
INSERT INTO codenames_library (word, category) VALUES
('FANTOME', 'abstract'), ('VAMPIRE', 'abstract'), ('LOUP-GAROU', 'animal'), ('ZOMBIE', 'abstract'), ('SORCIERE', 'abstract'),
('MAGICIEN', 'job'), ('FEE', 'abstract'), ('LUTIN', 'abstract'), ('OGRE', 'abstract'), ('GEANT', 'abstract'),
('NAIN', 'abstract'), ('ELFE', 'abstract'), ('MONSTRE', 'abstract'), ('ALIEN', 'abstract'), ('MUTANT', 'abstract'),
('DEMON', 'abstract'), ('ANGE', 'abstract'), ('DIABLE', 'abstract'), ('DIEU', 'abstract'), ('DEESSE', 'abstract');

-- Abstrait & Concepts (40+)
INSERT INTO codenames_library (word, category) VALUES
('IDEE', 'concept'), ('REVE', 'concept'), ('CAUCHEMAR', 'concept'), ('MEMOIRE', 'concept'), ('SOUVENIR', 'concept'),
('OUBLI', 'concept'), ('ESPOIR', 'emotion'), ('CHANCE', 'concept'), ('HASARD', 'concept'), ('DESTIN', 'concept'),
('AME', 'concept'), ('ESPRIT', 'concept'), ('FANTOME', 'concept'), ('OMBRE', 'concept'), ('LUMIERE', 'concept'),
('NOIR', 'concept'), ('BLANC', 'concept'), ('VIDE', 'concept'), ('RIEN', 'concept'), ('TOUT', 'concept'),
('UNIVERS', 'concept'), ('MONDE', 'concept'), ('PLANETE', 'concept'), ('ETERNITE', 'concept'), ('TEMPS', 'time'),
('PASSE', 'time'), ('FUTUR', 'time'), ('PRESENT', 'time'), ('INSTANT', 'time'), ('MOMENT', 'time'),
('JANVIER', 'time'), ('NOEL', 'time'), ('PAQUES', 'time'), ('ETE', 'time'), ('HIVER', 'time'),
('PRINTEMPS', 'time'), ('AUTOMNE', 'time'), ('LUNDI', 'time'), ('SAMEDI', 'time'), ('DIMANCHE', 'time');
