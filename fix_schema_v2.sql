-- ============================================
-- SCRIPT DE RÉPARATION DU SCHÉMA V2 (CORRECTION)
-- ============================================

-- J'avais précédemment renommé current_turn -> current_team par erreur.
-- Il faut faire l'inverse car le vrai nom est current_turn.

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='codenames_rooms' AND column_name='current_team') THEN
        ALTER TABLE codenames_rooms RENAME COLUMN current_team TO current_turn;
    END IF;
END $$;

-- Recharger le cache du schéma
NOTIFY pgrst, 'reload schema';
