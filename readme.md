# Plannificateur Bluesky

Planifier des posts Bluesky avec images et alt.  
Modifier ou supprimer les publications programmées.

## Fonctionnalités

- Programmer des posts avec texte, image et description (alt)
- Modifier ou supprimer les posts programmés
- Interface simple
- Stockage local des posts programmés (`scheduled.json`)

## Installation

1. Cloner le projet :  
   git clone [URL_PROJET]
   cd [NOM_PROJET]

2. Installer les dépendances :  
   npm install

3. Créer le fichier .env avec les identifiants Bluesky :
   BSKY_USERNAME=votre_identifiant (sans @ pour les NDD)
   BSKY_PASSWORD=votre_mot_de_passe

4. Lancer le serveur :
   node server.js

5. Ouvrir l’interface dans le navigateur :
   http://localhost:3000

## Structure du projet

├── server.js # Serveur Node.js et gestion Bluesky
├── index.html # Interface utilisateur
├── style.css # Styles de l’interface
├── uploads/ # Images uploadées
├── scheduled.json # Posts programmés
├── .env # Identifiants Bluesky (non versionné)
└── .gitignore # Fichiers à ignorer

## Licence

Usage non commercial uniquement. Vous pouvez utiliser ce projet à titre personnel ou éducatif.
