# ARDKA sur Railway — Guide pas à pas (Option 3)

## Étape 0 — Ce qu'il vous faut
- Un compte GitHub (gratuit) : github.com
- Un compte Railway (gratuit pour commencer) : railway.app
- Ce zip dézippé sur votre ordinateur
- Un mot de passe admin FORT que vous seul connaissez
- Une longue phrase secrète JWT (ex : ARDKA-2026-Dadie-Kouassikro- phrase très longue que vous inventez)

## Étape 1 — Mettre le code sur GitHub (5 min)
1. Sur github.com > New repository > nom : ardka-site > Public > Create
2. Sur votre ordinateur, dézippez ardka-version-a-heberger-v2-deploy.zip
3. Sur la page du repo GitHub, cliquez sur "uploading an existing file"
4. Glissez TOUS les fichiers du dossier (server.js, package.json, public/, railway.json, Dockerfile, .gitignore, etc.)
   NE PAS uploader : ardkа.db (il sera créé tout seul), node_modules/
5. Cliquez sur Commit changes.

## Étape 2 — Créer le projet sur Railway
1. Allez sur railway.app > Login with GitHub
2. New Project > Deploy from GitHub Repo > choisissez ardka-site > Deploy Now
3. Attendez que le déploiement passe au vert (1-2 min).
4. Cliquez sur le service > Settings > Generate Domain (ou Domains > Add Domain)
   Vous obtenez une URL du type : https://ardka-site-production-xxxx.up.railway.app
   Testez-la : vous devez voir l'accueil ARDKA.

## Étape 3 — Variables d'environnement (TRÈS IMPORTANT)
Dans Railway : cliquez sur le service > Variables > New Variable, ajoutez :
  JWT_SECRET = votre longue phrase secrète (ex : ARDKA-Dadie-2026-xxxxxxxxxxxxxxxx-tres-longue)
  ADMIN_LOGIN = admin
  ADMIN_PASSWORD = votre mot de passe admin FORT
  PORT = 3000
Puis : Deployments > Redeploy. Attendez le vert.

## Étape 4 — Volume persistant (pour ne JAMAIS perdre les cotisations)
Sans ça, Railway peut effacer ardkа.db à chaque redéploiement.
1. Dans Railway, cliquez sur le service > Settings > Volumes > Add Volume
2. Mount Path : /app
   (C'est là que vit ardkа.db)
3. Redeploy.
Vérification : créez un membre test, redéployez, vérifiez que le membre est toujours là.

## Étape 5 — Vérification complète (à faire dans l'ordre)
1. Ouvrez votre URL Railway.
2. Accueil > Administration > Login : admin / votre mot de passe ADMIN_PASSWORD
   Si ça ne marche pas : vérifiez les Variables, puis Redeploy.
3. Paramètres admin : re-changez le mot de passe pour être sûr.
4. Supprimez le membre test 0700000000 (Liste membres > Supprimer).
5. Créez un vrai compte membre avec votre téléphone, déconnectez-vous, reconnectez-vous avec ce téléphone.
6. Déclarez un paiement Janvier 2026 en Wave.
7. Côté admin : Valider. Vérifiez que le total passe à 1000 F et que le reçu apparaît.
8. Tableau récapitulatif par année : vérifiez que 2026 affiche 1000 F collecté.

## Étape 6 — Domaine personnalisé (optionnel, ex : ardka.ci)
1. Railway > service > Settings > Domains > Custom Domain > entrez ardka.ci
2. Railway vous donne une valeur CNAME à copier.
3. Chez votre registrar (où vous avez acheté ardka.ci) : ajoutez un enregistrement CNAME : ardka.ci -> valeur donnée par Railway.
4. Attendez 10 min à 24h. Railway gère le HTTPS tout seul.

## Dépannage rapide
- Page blanche / 502 : Deployments > View Logs, cherchez "ARDKA en ligne". Si absent, vérifiez Variables + Redeploy.
- Login admin refusé : c'est ADMIN_PASSWORD dans Variables qui compte, pas ardka2026 par défaut.
- Membres disparus après redéploiement : Volume non monté sur /app. Refaire Étape 4.
- Coût : Railway offre un crédit gratuit au départ, puis ~5$/mois. Surveillez Usage dans Railway.

## Sauvegarde
1 fois par mois : Railway > service > Volumes > téléchargez / copiez ardkа.db, ou exportez la liste des membres depuis l'admin.
