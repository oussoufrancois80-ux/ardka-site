ARDKA - VERSION MISE EN LIGNE (avec Adhesion admin + Cotisation exceptionnelle)
1. Sur GitHub, depot ardka-site : supprimez l'ancien server.js / public si besoin, puis uploadez TOUT le contenu de ce zip (server.js, package.json, public/, .gitignore).
2. Sur Railway : le redeploiement est automatique. Attendez ACTIF / Deployement reussi.
3. Variables Railway (Variables) : JWT_SECRET=une-phrase-longue-au-hasard | ADMIN_LOGIN=admin | ADMIN_PASSWORD=changez-ce-mot-de-passe | PORT=3000
4. Test en navigation privee : ardka-site-production.up.railway.app
Comptes demo : admin / ardka2026 (ou vos variables) | membre test : 0700000000 / test1234
Fonctionnalites : inscription membre (telephone+mot de passe), declaration cotisation 1000 F, validation admin, ADHESION (admin uniquement : montant libre + mois + annee), COTISATION EXCEPTIONNELLE (colonne dediee : montant + motif, admin saisit, membre voit en lecture).
