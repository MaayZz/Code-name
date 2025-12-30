-- ============================================
-- SCRIPT DE RÉPARATION DU SCHÉMA
-- ============================================

-- 1. Ajouter la colonne 'online' manquante si elle n'existe pas
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='codenames_players' AND column_name='online') THEN
        ALTER TABLE codenames_players ADD COLUMN online BOOLEAN DEFAULT true;
    END IF;
END $$;

-- 2. Corriger current_turn -> current_team si nécessaire
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='codenames_rooms' AND column_name='current_turn') THEN
        ALTER TABLE codenames_rooms RENAME COLUMN current_turn TO current_team;
    END IF;
END $$;

-- 3. Recharger le cache du schéma
NOTIFY pgrst, 'reload schema';
