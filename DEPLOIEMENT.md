# Déploiement ARDKA — Guide pas à pas

## OPTION 1 — RECOMMANDÉE pour ARDKA : VPS (ex : Hostinger, Contabo, OVH — ~5€/mois)
Pourquoi : la base de données ardkа.db reste sauvegardée. Sur Render gratuit, elle est effacée à chaque redémarrage.

1. Achetez un VPS Ubuntu 22.04 (2 Go RAM minimum).
2. Connectez-vous en SSH : ssh root@IP_DU_VPS
3. Installez Node + Nginx :
   curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
   apt install -y nodejs nginx python3 make g++
4. Envoyez le zip sur le VPS (avec FileZilla / scp) :
   scp ardka-version-a-heberger.zip root@IP_DU_VPS:/root/
   Puis sur le VPS : apt install -y unzip && unzip ardka-version-a-heberger.zip && cd ardka-hebergement
5. Installez et lancez :
   npm install
   JWT_SECRET="mettez-une-phrase-tres-longue-et-secrete-ici" ADMIN_PASSWORD="votre-mot-de-passe-admin-fort" nohup npm start &
   Vérifiez : curl http://localhost:3000
6. Pour que ça reste allumé après fermeture : installez PM2
   npm install -g pm2
   pm2 start server.js --name ardka
   pm2 startup && pm2 save
7. HTTPS avec votre domaine (ex : ardka.ci) :
   - Pointez le domaine vers l'IP du VPS (enregistrement A)
   - Nginx : créez /etc/nginx/sites-available/ardka avec proxy_pass http://localhost:3000;
   - apt install -y certbot python3-certbot-nginx && certbot --nginx -d ardka.ci -d www.ardka.ci
8. Sauvegarde : copiez ardkа.db chaque semaine : cp ardkа.db sauvegarde-ardka.db

## OPTION 2 — LA PLUS SIMPLE : Render (gratuit pour tester)
1. Créez un compte sur render.com
2. Mettez ce dossier sur GitHub (créez un repo, uploadez les fichiers)
3. Sur Render : New + > Web Service > choisissez votre repo GitHub
4. Build Command : npm install | Start Command : npm start
5. Variables d'environnement : JWT_SECRET = une longue phrase secrète, ADMIN_LOGIN = admin, ADMIN_PASSWORD = votre mot de passe fort
6. Cliquez sur Create Web Service. Vous obtenez https://ardka-site.onrender.com
ATTENTION : sur l'offre gratuite Render, ardkа.db est effacée à chaque redéploiement. Utilisez-la pour tester, pas pour les vraies cotisations.

## OPTION 3 — Railway (simple + base persistante avec volume)
1. Compte sur railway.app, New Project > Deploy from GitHub Repo
2. Ajoutez un Volume monté sur /app (pour conserver ardkа.db)
3. Variables : JWT_SECRET, ADMIN_LOGIN, ADMIN_PASSWORD, PORT=3000
4. Deploy. Railway vous donne une URL https.

## Après mise en ligne — CHECKLIST
- [ ] Changez le mot de passe admin (Paramètres admin)
- [ ] Supprimez le membre test 0700000000
- [ ] Testez : créer un compte membre avec votre téléphone, déclarer un paiement, valider côté admin
- [ ] Sauvegardez ardkа.db
- [ ] Partagez le lien avec le Share / envoyez le lien aux membres
