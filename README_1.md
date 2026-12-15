# Site ARDKA — Version à héberger

Association des Ressortissants de Dadié-Kouassikro (ARDKA)

## Ce que contient cette version
- Vrai backend Node.js + Express + SQLite
- Authentification sécurisée : mots de passe hashés (bcrypt), sessions par token JWT
- 2 rôles : MEMBRE et ADMIN — un membre ne voit que ses propres cotisations
- Cotisation 1 000 F / mois, années 2024 à 2030
- Flux : membre déclare un paiement → admin valide / refuse / annule
- Admin peut aussi enregistrer un paiement directement sans demande
- Admin peut modifier / supprimer un membre
- Reçus téléchargeables, Mobile Money / Wave / Espèces
- Tableau récapitulatif par année côté admin
- Annonces & Événements

## Installation (sur un serveur / VPS / hébergeur Node)
1. Installez Node.js 18+
2. Dézippez ce dossier sur le serveur
3. `npm install`
4. `npm start`
5. Ouvrez http://VOTRE-DOMAINE:3000

## Comptes par défaut (à changer au premier lancement)
- Admin : login `admin` / mot de passe `ardka2026`
  → Changez-le dans Paramètres admin dès la première connexion.
- Membre test : téléphone `0700000000` / mot de passe `test1234`
  → Supprimez-le ou modifiez-le après test.

## Sécurité — IMPORTANT
- Changez `JWT_SECRET` dans server.js par une longue phrase secrète unique.
- En production, servez le site en HTTPS (via Nginx + Certbot par ex.).
- Ne partagez jamais le fichier `ardka.db` (il contient les mots de passe hashés).
- Sauvegardez régulièrement `ardka.db`.
- Variables d'environnement optionnelles : PORT, JWT_SECRET, ADMIN_LOGIN, ADMIN_PASSWORD

## Fichiers
- server.js : API + authentification + base de données
- public/index.html : tout le site (accueil, espace membre, admin)
- ardkа.db : créé automatiquement au premier lancement (ne pas inclure dans le zip)
