# ⚠️ Configuration Importante - Lisez Attentivement

## 🔑 Configuration de la Clé API Supabase

**ATTENTION**: La clé API fournie dans votre demande semble incorrecte. 

### Problème identifié
La clé fournie était: `sb_publishable_5-LwLvGeLRgRFRbcT43mmQ_lXCtU4kI`

Cette clé n'est pas au bon format. Une clé API Supabase anon/public valide ressemble à:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InByb2plY3RpZCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNjM0MDY3NTEyLCJleHAiOjE5NDk2NDM1MTJ9.signature...
```

### Comment obtenir la clé correcte

1. Allez sur votre [Dashboard Supabase](https://app.supabase.com)
2. Sélectionnez votre projet
3. Allez dans **Settings** → **API**
4. Copiez la clé **anon** (ou **public**) sous "Project API keys"

### Mettre à jour la clé dans l'application

Ouvrez le fichier `app.js` et modifiez la ligne 6:

```javascript
const SUPABASE_KEY = 'VOTRE_VRAIE_CLÉ_ICI';
```

## 🗄️ Vérification du Schéma de Base de Données

L'application utilise le schéma défini dans `database-setup.sql`. **Assurez-vous que votre base de données Supabase a exactement ces colonnes**.

### Schéma attendu pour `codenames_rooms`

```sql
CREATE TABLE codenames_rooms (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  current_team TEXT DEFAULT 'red',        ← Attention: doit être "current_team"
  red_score INTEGER DEFAULT 9,
  blue_score INTEGER DEFAULT 8,
  status TEXT DEFAULT 'waiting',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Note importante**: Si votre table utilise `current_turn` au lieu de `current_team`, vous devez soit:
- Renommer la colonne dans Supabase
- OU modifier tous les fichiers JS pour utiliser `current_turn`

### Vérifier votre schéma

Exécutez cette requête dans l'éditeur SQL de Supabase:

```sql
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'codenames_rooms';
```

## ✅ Checklist de Configuration

Avant de lancer l'application, vérifiez:

- [ ] ✅ La clé API Supabase est correctement copiée dans `app.js`
- [ ] ✅ L'URL du projet Supabase est correcte: `https://bpyvfxciddwdkyszcpxp.supabase.co`
- [ ] ✅ Les 4 tables existent: `codenames_library`, `codenames_rooms`, `codenames_players`, `codenames_board`
- [ ] ✅ La table `codenames_library` contient au moins 25 mots (exécutez `database-setup.sql`)
- [ ] ✅ Le Realtime est activé pour toutes les tables sauf `codenames_library`
- [ ] ✅ Les colonnes de `codenames_rooms` correspondent au schéma (surtout `current_team`)

## 🚀 Déploiement après configuration

### Tester localement

```bash
cd /Users/Abir/Documents/Code-name
python3 -m http.server 3000
```

Ensuite, ouvrez: `http://localhost:3000/index.html`

### Déployer sur Netlify

Une fois que tout fonctionne localement:

1. **Via interface web**:
   - Glissez-déposez le dossier `Code-name` sur [Netlify Drop](https://app.netlify.com/drop)

2. **Via GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - Codenames PWA"
   git remote add origin <votre-repo-github>
   git push -u origin main
   ```
   Puis connectez le repo sur Netlify.

## 🐛 Dépannage

### Erreur 401 Unauthorized
→ Votre clé API est invalide. Vérifiez qu'elle commence par `eyJ...`

### Could not find the 'current_team' column
→ Votre table utilise un nom de colonne différent. Vérifiez le schéma.

### Aucun mot ne s'affiche
→ La table `codenames_library` est vide. Exécutez `database-setup.sql`

### L'app ne s'installe pas comme PWA
→ HTTPS requis. Déployez sur Netlify (fournit automatiquement HTTPS)

## 📞 Support

Si vous rencontrez des problèmes, vérifiez:
1. La console du navigateur (F12) pour les erreurs JavaScript
2. Les logs de Supabase dans le dashboard
3. Que vous accédez bien à `index.html` et pas un autre fichier

---

**Une fois la configuration terminée, l'application devrait fonctionner parfaitement! 🎉**
