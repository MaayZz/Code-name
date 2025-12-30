# 🕵️ Codenames Multijoueur - PWA

Une application web progressive (PWA) pour jouer à Codenames en ligne avec vos amis en temps réel !

![Codenames](icons/icon-192.png)

## ✨ Fonctionnalités

- 🎮 **Multijoueur en temps réel** avec synchronisation instantanée
- 🏠 **Système de salles** avec code à 4 lettres pour inviter vos amis
- 👥 **Équipes Rouge et Bleue** avec rôles Maître-Espion et Agents
- 🎯 **Grille de 5×5 cartes** tirées aléatoirement
- 🕵️ **Vues différenciées** : les Maîtres-Espions voient les couleurs, les Agents découvrent
- 📱 **PWA installable** sur iOS et Android
- 🌙 **Design moderne** avec thème sombre et animations fluides
- ⚡ **Performance optimale** avec cache et mode hors ligne

## 🚀 Déploiement sur Netlify

### Option 1 : Drag & Drop

1. Créez un compte sur [Netlify](https://netlify.com)
2. Glissez-déposez le dossier complet du projet dans l'interface Netlify
3. Votre app sera déployée en quelques secondes !

### Option 2 : Via GitHub

1. Pushez le code sur un dépôt GitHub
2. Connectez le dépôt à Netlify :
   - Build command: (laisser vide)
   - Publish directory: `.` (racine)
3. Déploiement automatique à chaque push !

## 🔧 Configuration Supabase

L'application utilise Supabase comme backend. La configuration est déjà intégrée dans `app.js`.

### Tables requises

Assurez-vous que votre projet Supabase contient ces tables :

#### `codenames_library`
```sql
CREATE TABLE codenames_library (
  id BIGSERIAL PRIMARY KEY,
  word TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `codenames_rooms`
```sql
CREATE TABLE codenames_rooms (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  current_team TEXT DEFAULT 'red',
  red_score INTEGER DEFAULT 9,
  blue_score INTEGER DEFAULT 8,
  status TEXT DEFAULT 'waiting',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `codenames_players`
```sql
CREATE TABLE codenames_players (
  id BIGSERIAL PRIMARY KEY,
  room_id BIGINT REFERENCES codenames_rooms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  team TEXT,
  role TEXT,
  online BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### `codenames_board`
```sql
CREATE TABLE codenames_board (
  id BIGSERIAL PRIMARY KEY,
  room_id BIGINT REFERENCES codenames_rooms(id) ON DELETE CASCADE,
  cards JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Activer Realtime

Dans votre dashboard Supabase :
1. Allez dans **Database** → **Replication**
2. Activez Realtime pour les tables : `codenames_rooms`, `codenames_players`, `codenames_board`

### Remplir la bibliothèque de mots

Ajoutez des mots dans la table `codenames_library` :

```sql
INSERT INTO codenames_library (word) VALUES
('AGENT'), ('PARIS'), ('NUIT'), ('CODE'), ('SECRET'),
('ESPION'), ('MISSION'), ('OMBRE'), ('RÉSEAU'), ('DANGER'),
-- ... ajoutez au moins 100 mots pour une bonne expérience
```

## 🎮 Comment jouer

### Créer une partie

1. Cliquez sur "Nouvelle Partie"
2. Partagez le code à 4 lettres avec vos amis
3. Choisissez votre équipe (Rouge ou Bleue)
4. Sélectionnez votre rôle (Maître-Espion ou Agent)
5. Démarrez quand tout le monde est prêt !

### Règles du jeu

- **Maître-Espion** : Vous voyez toutes les couleurs. Donnez des indices à vos Agents (vocalement)
- **Agent** : Vous ne voyez que les mots. Devinez les mots de votre équipe grâce aux indices
- **Équipe Rouge** : 9 cartes à trouver si vous commencez, 8 sinon
- **Équipe Bleue** : 8 cartes à trouver si Rouge commence, 9 sinon
- **Cartes Neutres** : 7 cartes sans effet
- **Assassin** (💀) : 1 carte noire - Si révélée, votre équipe perd immédiatement !

### Déroulement

1. L'équipe active commence (Rouge par défaut)
2. Les Agents cliquent sur les cartes selon les indices de leur Maître-Espion
3. Si vous trouvez une carte de votre couleur, vous pouvez continuer
4. Si vous trouvez une autre couleur, le tour passe à l'adversaire
5. Le Maître-Espion peut terminer le tour avec le bouton "Fin de tour"
6. Première équipe à trouver tous ses mots gagne !

## 💻 Développement local

### Prérequis

Un navigateur web moderne (Chrome, Safari, Firefox)

### Lancer l'application

1. Ouvrez `index.html` dans votre navigateur
2. Ou utilisez un serveur local :
   ```bash
   npx serve
   ```
3. Accédez à `http://localhost:3000`

### Structure du projet

```
Code-name/
├── index.html              # Structure HTML
├── styles.css              # Styles et thème
├── app.js                  # Logique principale
├── game-board.js           # Gestion du plateau
├── game-state.js           # État du jeu
├── realtime.js             # Synchronisation temps réel
├── manifest.json           # Configuration PWA
├── service-worker.js       # Cache et mode hors ligne
├── netlify.toml            # Configuration Netlify
├── icons/                  # Icônes de l'app
└── README.md               # Ce fichier
```

## 🎨 Personnalisation

### Changer les couleurs

Modifiez les variables CSS dans `styles.css` :

```css
:root {
  --color-red: #ef4444;
  --color-blue: #3b82f6;
  --color-bg-primary: #0f0f1e;
  /* ... */
}
```

### Ajouter des mots

Insérez directement dans Supabase ou créez un script d'import.

## 📱 Installation PWA

### iOS (Safari)

1. Ouvrez l'app dans Safari
2. Appuyez sur le bouton "Partager"
3. Sélectionnez "Sur l'écran d'accueil"
4. Confirmez

### Android (Chrome)

1. Ouvrez l'app dans Chrome
2. Appuyez sur le menu (⋮)
3. Sélectionnez "Installer l'application"
4. Confirmez

## 🐛 Dépannage

### Les cartes ne se révèlent pas

- Vérifiez que Realtime est activé sur Supabase
- Vérifiez les permissions de la table `codenames_board`

### Erreur de connexion Supabase

- Vérifiez l'URL et la clé API dans `app.js`
- Vérifiez que les tables existent

### L'app ne s'installe pas

- Vérifiez que vous êtes en HTTPS (Netlify le fait automatiquement)
- Vérifiez que `manifest.json` est accessible

## 📄 Licence

MIT - Libre d'utilisation et de modification

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
- Signaler des bugs
- Proposer de nouvelles fonctionnalités
- Améliorer le code

---

**Amusez-vous bien ! 🎉**
