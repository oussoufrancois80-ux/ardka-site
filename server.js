
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000; const SECRET=process.env.JWT_SECRET||'ardka-secret-changez-moi';
const ADMIN_LOGIN=process.env.ADMIN_LOGIN||'admin'; const ADMIN_PASS=process.env.ADMIN_PASSWORD||'ardka2026';
const DB=path.join(__dirname,'data.json');
let db={users:[],payments:[],adhesions:[],exceptionals:[],announcements:[],activities:[],board:[]};
if(fs.existsSync(DB)){try{db=JSON.parse(fs.readFileSync(DB,'utf8'))}catch{}}
for(const k of ['users','payments','adhesions','exceptionals','announcements','activities','board']) db[k]=db[k]||[];
if(!db.users.find(u=>u.role==='admin')) db.users.push({id:'admin1',role:'admin',nom:'Admin',prenoms:'ARDKA',login:ADMIN_LOGIN,password:hash(ADMIN_PASS)});
if(!db.users.find(u=>u.telephone==='0700000000')) db.users.push({id:'test1',role:'membre',nom:'Kouassi',prenoms:'Jean',telephone:'0700000000',email:'test@ardka.ci',village:'Dadie-Kouassikro',password:hash('test1234')});
if(!db.board.length) db.board=[
 {id:'b1',role:'Président',nom:'—',prenoms:'À compléter',telephone:''},
 {id:'b2',role:'Vice-Président',nom:'—',prenoms:'À compléter',telephone:''},
 {id:'b3',role:'Secrétaire Général',nom:'—',prenoms:'À compléter',telephone:''},
 {id:'b4',role:'Trésorier',nom:'—',prenoms:'À compléter',telephone:''}];
if(!db.activities.length) db.activities=[
 {id:'a1',title:'Réunion mensuelle',text:'Rencontre des membres pour faire le point sur les cotisations et les projets.'},
 {id:'a2',title:'Action sociale',text:'Soutien aux membres et aux familles du village.'},
 {id:'a3',title:'Projet communautaire',text:'Projets pour le développement de Dadié-Kouassikro.'}];
function hash(s){return crypto.createHash('sha256').update(String(s)).digest('hex')}
function save(){fs.writeFileSync(DB,JSON.stringify(db,null,2))}
function token(u){return Buffer.from(JSON.stringify({id:u.id,role:u.role,exp:Date.now()+86400000})).toString('base64')+'.'+crypto.createHmac('sha256',SECRET).update(u.id).digest('hex').slice(0,16)}
function auth(req){const h=req.headers.authorization||'';const t=h.replace('Bearer ','');if(!t)return null;const [p]=t.split('.');try{const d=JSON.parse(Buffer.from(p,'base64').toString());if(d.exp<Date.now())return null;return db.users.find(u=>u.id===d.id)||null}catch{return null}}
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch(e){r({})}})})}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://x'); const p=url.pathname;
 if(req.method==='GET'&&p==='/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(fs.readFileSync(path.join(__dirname,'public/index.html'),'utf8'))}
 if(!p.startsWith('/api/')){res.writeHead(404);return res.end('Not found')}
 const user=auth(req);
 try{
  if(p==='/api/public'&&req.method==='GET') return send(res,200,{announcements:db.announcements,activities:db.activities,board:db.board});
  if(p==='/api/register'&&req.method==='POST'){const b=await body(req);if(!b.telephone||!b.password||!b.nom)return send(res,400,{error:'Nom, téléphone et mot de passe requis'});if(db.users.find(u=>u.telephone===b.telephone))return send(res,400,{error:'Ce téléphone est déjà inscrit'});const u={id:'u'+Date.now(),role:'membre',nom:b.nom,prenoms:b.prenoms||'',telephone:b.telephone,email:b.email||'',village:b.village||'',password:hash(b.password)};db.users.push(u);save();return send(res,200,{token:token(u),user:{id:u.id,nom:u.nom,prenoms:u.prenoms}})}
  if(p==='/api/login'&&req.method==='POST'){const b=await body(req);let u;if(b.login){u=db.users.find(x=>x.login===b.login&&x.password===hash(b.password))}else{u=db.users.find(x=>x.telephone===b.telephone&&x.password===hash(b.password)&&x.role==='membre')}if(!u)return send(res,401,{error:'Identifiants incorrects'});return send(res,200,{token:token(u),user:{id:u.id,role:u.role,nom:u.nom,prenoms:u.prenoms}})}
  if(p==='/api/me'&&req.method==='GET'){if(!user)return send(res,401,{error:'Non connecté'});return send(res,200,{user:{id:user.id,role:user.role,nom:user.nom,prenoms:user.prenoms,telephone:user.telephone},payments:db.payments.filter(x=>x.userId===user.id),adhesions:db.adhesions.filter(x=>x.memberId===user.id),exceptionals:db.exceptionals.filter(x=>x.memberId===user.id),announcements:db.announcements})}
  if(p==='/api/members'&&req.method==='GET'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});return send(res,200,db.users.filter(u=>u.role==='membre').map(u=>({id:u.id,nom:u.nom,prenoms:u.prenoms,telephone:u.telephone,email:u.email,village:u.village})))}
  // MODIFIER UN MEMBRE - ADMIN
  if(p==='/api/members/update'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);const m=db.users.find(u=>u.id===b.id&&u.role==='membre');if(!m)return send(res,404,{error:'Membre introuvable'});if(db.users.find(u=>u.telephone===b.telephone&&u.id!==b.id))return send(res,400,{error:'Ce téléphone est déjà utilisé par un autre membre'});m.nom=b.nom||m.nom;m.prenoms=b.prenoms||'';m.telephone=b.telephone||m.telephone;m.email=b.email||'';m.village=b.village||'';if(b.password) m.password=hash(b.password);save();return send(res,200,{ok:true})}
  // SUPPRIMER UN MEMBRE - ADMIN (+ ses paiements)
  if(p==='/api/members/delete'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);db.users=db.users.filter(u=>u.id!==b.id);db.payments=db.payments.filter(x=>x.userId!==b.id);db.adhesions=db.adhesions.filter(x=>x.memberId!==b.id);db.exceptionals=db.exceptionals.filter(x=>x.memberId!==b.id);save();return send(res,200,{ok:true})}
  if(p==='/api/payments'&&req.method==='GET'){if(!user)return send(res,401,{error:'Non connecté'});if(user.role==='admin')return send(res,200,db.payments);return send(res,200,db.payments.filter(x=>x.userId===user.id))}
  if(p==='/api/payments/declare'&&req.method==='POST'){if(!user)return send(res,401,{error:'Non connecté'});const b=await body(req);if(db.payments.find(x=>x.userId===user.id&&x.year===+b.year&&x.month===+b.month&&['en_attente','paye'].includes(x.status)))return send(res,400,{error:'Ce mois est déjà déclaré ou payé'});const pay={id:'p'+Date.now(),userId:user.id,year:+b.year,month:+b.month,amount:1000,method:b.method||'Espèces',reference:b.reference||'',paymentDate:b.paymentDate||new Date().toISOString().slice(0,10),status:'en_attente'};db.payments.push(pay);save();return send(res,200,pay)}
  if(p==='/api/payments/validate'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);const pay=db.payments.find(x=>x.id===b.id);if(!pay)return send(res,404,{error:'Introuvable'});pay.status='paye';save();return send(res,200,pay)}
  if(p==='/api/payments/refuse'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);const pay=db.payments.find(x=>x.id===b.id);if(!pay)return send(res,404,{error:'Introuvable'});pay.status='refuse';pay.motif_refus=b.motif||'';save();return send(res,200,pay)}
  if(p==='/api/payments/cancel'&&req.method==='POST'){if(!user)return send(res,401,{error:'Non connecté'});const b=await body(req);const i=db.payments.findIndex(x=>x.id===b.id);if(i<0)return send(res,404,{error:'Introuvable'});if(user.role!=='admin'&&db.payments[i].userId!==user.id)return send(res,403,{error:'Non autorisé'});if(db.payments[i].status!=='en_attente')return send(res,400,{error:'Seul un paiement en attente peut être annulé'});db.payments.splice(i,1);save();return send(res,200,{ok:true})}
  if(p==='/api/adhesions'&&req.method==='GET'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});return send(res,200,db.adhesions)}
  if(p==='/api/adhesions'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);if(!b.memberId||!b.amount||b.month===undefined||!b.year)return send(res,400,{error:'Membre, montant, mois et année requis'});if(db.adhesions.find(x=>x.memberId===b.memberId&&x.year===+b.year&&x.month===+b.month))return send(res,400,{error:'Adhésion déjà enregistrée pour ce membre, ce mois et cette année'});const a={id:'a'+Date.now(),memberId:b.memberId,amount:+b.amount,month:+b.month,year:+b.year,method:b.method||'Espèces',reference:b.reference||'',paymentDate:b.paymentDate||new Date().toISOString().slice(0,10),status:'paye'};db.adhesions.push(a);save();return send(res,200,a)}
  if(p==='/api/adhesions/delete'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);db.adhesions=db.adhesions.filter(x=>x.id!==b.id);save();return send(res,200,{ok:true})}
  if(p==='/api/exceptionals'&&req.method==='GET'){if(!user)return send(res,401,{error:'Non connecté'});if(user.role==='admin')return send(res,200,db.exceptionals);return send(res,200,db.exceptionals.filter(x=>x.memberId===user.id))}
  if(p==='/api/exceptionals'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);if(!b.memberId||!b.amount||b.month===undefined||!b.year)return send(res,400,{error:'Membre, montant, mois et année requis'});const ex={id:'e'+Date.now(),memberId:b.memberId,amount:+b.amount,motif:b.motif||'',month:+b.month,year:+b.year,method:b.method||'Espèces',reference:b.reference||'',paymentDate:b.paymentDate||new Date().toISOString().slice(0,10),status:'paye'};db.exceptionals.push(ex);save();return send(res,200,ex)}
  if(p==='/api/exceptionals/delete'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);db.exceptionals=db.exceptionals.filter(x=>x.id!==b.id);save();return send(res,200,{ok:true})}
  if(p==='/api/announcements'&&req.method==='GET')return send(res,200,db.announcements);
  if(p==='/api/announcements'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);const a={id:'n'+Date.now(),title:b.title||'',text:b.text||'',createdAt:new Date().toISOString()};db.announcements.push(a);save();return send(res,200,a)}
  if(p==='/api/board/update'&&req.method==='POST'){if(!user||user.role!=='admin')return send(res,403,{error:'Admin uniquement'});const b=await body(req);const m=db.board.find(x=>x.id===b.id);if(m){m.role=b.role||m.role;m.nom=b.nom||m.nom;m.prenoms=b.prenoms||'';m.telephone=b.telephone||'';save()}return send(res,200,{ok:true})}
  return send(res,404,{error:'Route inconnue'});
 }catch(e){console.error(e);return send(res,500,{error:'Erreur serveur: '+e.message})}
});
server.listen(PORT,()=>console.log('ARDKA en ligne sur '+PORT));
