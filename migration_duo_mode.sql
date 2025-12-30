-- Ajout de la colonne 'mode' à la table codenames_rooms
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='codenames_rooms' AND column_name='mode') THEN
        ALTER TABLE codenames_rooms ADD COLUMN mode TEXT DEFAULT 'standard';
    END IF;
END $$;

-- Recharger le cache du schéma
NOTIFY pgrst, 'reload schema';
