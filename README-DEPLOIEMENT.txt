ARDKA - VERSION MISE EN LIGNE V9 - CORRECTION BUG : tous les boutons fonctionnent a nouveau (V8 cassee) + alerte calculee depuis la date d'adhesion jusqu'au mois en cours - alerte rouge retard >3 mois dans l'annee en cours + felicitations membre a jour dans l'annee en cours - admin peut MODIFIER une cotisation (annee, mois, montant, moyen, reference, date, statut) et la SUPPRIMER dans le tableau des cotisations - annees 2000 a 3000 partout (cotisation, adhesion, exceptionnelle) + dates bornees 2000-01-01 a 3000-12-31 - corrections : admin modifie ses acces + membre voit ses cotisations a jour (bouton Actualiser + auto-refresh 20s)
Onglets : Accueil, Objectifs, Activites, Bureau, Annonces & Evenements, Espace Membre, Administration + bouton Creer un compte.
Fonctionnalites : formulaires qui se reinitialisent apres validation, admin modifie/supprime un membre, interface mobile, adhesion (admin), cotisation exceptionnelle (colonne dediee).
1. GitHub depot ardka-site : uploadez TOUT le contenu (remplacez server.js, package.json, public/index.html).
2. Railway : attendez ACTIF / Deployement reussi.
3. Variables : JWT_SECRET, ADMIN_LOGIN, ADMIN_PASSWORD, PORT.
Comptes demo : admin / ardka2026 | membre 0700000000 / test1234
