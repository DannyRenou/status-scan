# Status Scan 🚀

**Status Scan** est une application bureau ultra-moderne conçue pour les développeurs souhaitant surveiller et gérer l'état de leurs dépôts Git locaux avec élégance et rapidité. Construite avec **Tauri, Rust et React**, elle allie la performance du système à une interface utilisateur premium "White & Rose".

## ✨ Fonctionnalités Clés

### 1. 🔍 Scan Intelligent
- Identification récursive et ultra-rapide des dépôts Git dans vos répertoires locaux.
- Optimisé pour ignorer les dossiers lourds (`node_modules`, `target`, `.git`, etc.).

### 2. 📊 Rapport de Statut Interactif
- Affichage clair de l'état de chaque dépôt (Propre vs Modifié).
- **Terminal Intégré** : Visualisation du `git status` avec **coloration syntaxique** (Vert pour nouveau, Ambre pour modifié, Rouge pour supprimé).
- Détection automatique des changements indexés (*staged*).

### 3. 🛠️ Workflow Git Complet
- **Git Pull** : Mise à jour en un clic des dépôts propres.
- **Git Add (Staging)** : Interface granulaire pour sélectionner précisément les fichiers à indexer ou tout ajouter d'un coup.
- **Git Commit & Push** : Écran dédié pour saisir votre message de commit obligatoirement, suivi d'un push automatique vers votre dépôt distant.

### 4. 🎨 Design Premium
- Thème **White & Rose** avec Glassmorphism et ombres portées dynamiques.
- Utilisabilité Maximale : Navigation par étapes fluides, animations avec Framer Motion, et icônes alignées au pixel près.
- Terminaux **Pure Black** pour un contraste professionnel.

---

## 🛠️ Stack Technique

- **Frontend** : [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Backend** : [Rust](https://www.rust-lang.org/) (Core) + [Tauri](https://tauri.app/) (Bridge)
- **Styling** : Vanilla CSS 3 (Design Tokens & Glassmorphism)
- **Icons** : [Lucide React](https://lucide.dev/)
- **Animations** : [Framer Motion](https://www.framer.com/motion/)

---

## 📁 Structure du Projet

```text
status-scan/
├── src-tauri/
│   ├── src/
│   │   ├── main.rs          # Point d'entrée Tauri
│   │   ├── lib.rs           # Interface Commands (Rust -> JS)
│   │   └── git_scanner.rs   # Logique métier pure (Git commands)
│   └── Cargo.toml           # Dépendances Rust (Tauri Plugins)
├── src/
│   ├── screens/             # Composants de navigation par état
│   │   ├── HomeScreen.tsx
│   │   ├── RepoSelectionScreen.tsx
│   │   ├── StatusResultScreen.tsx
│   │   ├── GitAddScreen.tsx
│   │   └── GitCommitScreen.tsx
│   ├── types/               # TypeScript Interfaces
│   ├── App.tsx              # Gestion d'état globale et navigation
│   └── index.css            # Système de design unifié
└── README.md                # Cette documentation
```

---

## 🚀 Développement et Build

### Prérequis
- Node.js & npm
- Rust & Cargo (via rustup)

### Installation
```bash
npm install
```

### Lancer en développement
```bash
npm run tauri dev
```

### Compiler pour la production
```bash
npm run tauri build
```

---

## 🛡️ Maintenance et Évolutions

- **Ajouter une commande Git** : Implémenter la logique dans `git_scanner.rs` via `std::process::Command`, l'exposer dans `lib.rs` comme `#[tauri::command]`, puis l'appeler via `invoke` dans le frontend.
- **Modifier le Design** : Toutes les variables de style se trouvent dans `:root` au début de `src/index.css`.

---
*Développé avec ❤️ par Antigravity.*
