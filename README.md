# 📂 Status Scan - Documentation Détaillée

Une application Tauri haut de gamme pour surveiller l'état de vos dépôts Git, conçue pour la performance et le design.

---

## 🏗️ Architecture Backend (Rust)

Le backend est responsable des interactions directes avec le système de fichiers (OS) et l'exécution des commandes Git via des processus système.

### `src-tauri/src/git_scanner.rs`
C'est le cœur métier de l'application.
- **`scan_user_repos()`** : 
    - Utilise `std::env::var("USERPROFILE")` pour localiser le dossier home de l'utilisateur Windows.
    - Scanne récursivement les dossiers clés (`Documents`, `Desktop`, `Projects`, etc.).
    - Utilise la bibliothèque `walkdir` avec un filtre d'optimisation : elle ignore les dossiers lourds comme `node_modules`, `target` ou `.git` eux-mêmes lors de la descente récursive pour éviter les scans interminables.
    - S'arrête lorsqu'elle trouve un dossier qui contient un sous-dossier `.git`, et l'ajoute à la liste.
- **`get_repo_status(path)`** : 
    - Utilise `std::process::Command` pour exécuter `git status` dans le répertoire spécifié.
    - Récupère la sortie standard (`stdout`) brute.
- **`pull_repo(path)`** : 
    - Similaire à status, mais exécute `git pull`. Elle regroupe `stdout` et `stderr` pour capturer les messages de succès comme les erreurs réseau.

### `src-tauri/src/lib.rs`
C'est le pont (bridge) entre Rust et React (Tauri IPC).
- **`#[tauri::command]`** : Expose les fonctions Rust au frontend sous forme de promesses asynchrones.
- **`check_git_status`** : Cette fonction transforme une liste de chemins bruts en objets `RepoStatus` complets (Nom, Chemin, Statut) pour que le frontend n'ait aucune manipulation de chaîne à faire.

---

## ⚛️ Architecture Frontend (React + TypeScript)

Le UI utilise un système de navigation basé sur l'état (`state`) au lieu de routes classiques pour garantir une rapidité exceptionnelle.

### `src/screens/`
- **`HomeScreen.tsx`** : Utilise `framer-motion` pour l'entrée graphique du titre. C'est ici qu'on déclenche le scan global.
- **`RepoSelectionScreen.tsx`** : 
    - Gère un tableau d'identifiants (chemins) sélectionnés.
    - Affiche les dépôts dans une liste optimisée avec des transitions décalées (`staggered entry`).
- **`StatusResultScreen.tsx`** : 
    - C'est l'écran le plus complexe techniquement. 
    - Il découpe la sortie de `git status` en blocs (`preview` vs `full`) pour permettre la rétractation.
    - Il intègre un système d'analyse de texte (`.includes('clean')`) pour décider d'afficher ou non le bouton Git Pull.

---

## 🎨 Système de Design (DA)

Toute la direction artistique est gérée dans **`src/index.css`**.
- **Variables de Design** : Pas de framework CSS externe (Tailwind, Bootstrap) pour un contrôle total. Tout est en Vanilla CSS moderne.
- **Glassmorphism** : Utilisation de `backdrop-filter: blur(20px)` et `rgba(255, 255, 255, 0.95)` sur les cartes.
- **Shadows (Long)** : Les ombres sont construites en 3 couches (superposition de `box-shadow`) pour donner un aspect naturel et profond qui suit la forme des éléments.
- **Animations** : `framer-motion` gère les transitions entre écrans (`exit` et `initial` props) pour éviter les changements brusques.

---

## 🔧 Maintenance et Extension

### Guide pour un nouveau collaborateur :
1. **Modifier le Scan** : Si vous voulez ajouter des dossiers à ignorer (ex: `venv`), modifiez le filtre dans `git_scanner.rs`.
2. **Nouvelle Action Git** : 
    - Ajoutez une fonction dans `git_scanner.rs`.
    - Enregistrez-la dans `lib.rs`.
    - Ajoutez un bouton dans un Screen et appelez-la avec `invoke()`.
3. **Typage** : Tous les modèles de données échangés sont définis dans `src/types/git.ts`. Assurez-vous de les garder à jour.

---

## 🛠️ Commandes Utiles
```bash
npm run tauri dev   # Lancer en mode développement
npm run tauri build # Compiler pour la production (.msi, .exe)
```
