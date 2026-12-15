
const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Database = require('better-sqlite3');
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'CHANGEZ-CETTE-CLE-SECRETE-ARDKA-2026-tres-longue-et-unique';
const db = new Database(path.join(__dirname, 'ardka.db'));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Tables ---
db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT NOT NULL, nom TEXT, prenoms TEXT, telephone TEXT UNIQUE, email TEXT, village TEXT, login TEXT UNIQUE, password_hash TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, annee INTEGER, mois INTEGER, montant INTEGER DEFAULT 1000, moyen TEXT, reference TEXT, date_paiement TEXT, statut TEXT DEFAULT 'en_attente', motif_refus TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, validated_by INTEGER);
CREATE TABLE IF NOT EXISTS announcements (id INTEGER PRIMARY KEY AUTOINCREMENT, titre TEXT, date_event TEXT, lieu TEXT, description TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);`);

// Admin par défaut
const adminLogin = process.env.ADMIN_LOGIN || 'admin';
const adminPass = process.env.ADMIN_PASSWORD || 'ardka2026';
if (!db.prepare('SELECT 1 FROM users WHERE login=?').get(adminLogin)) {
  db.prepare('INSERT INTO users (role, nom, prenoms, login, password_hash) VALUES (?,?,?,?,?)').run('admin','Admin','ARDKA', adminLogin, bcrypt.hashSync(adminPass, 10));
}
// Membre test
if (!db.prepare('SELECT 1 FROM users WHERE telephone=?').get('0700000000')) {
  db.prepare('INSERT INTO users (role, nom, prenoms, telephone, email, village, password_hash) VALUES (?,?,?,?,?,?,?)').run('membre','Kouassi','Jean','0700000000','test@ardka.ci','Dadié-Kouassikro', bcrypt.hashSync('test1234', 10));
}
if (!db.prepare('SELECT 1 FROM announcements WHERE titre=?').get('Réunion mensuelle')) {
  db.prepare('INSERT INTO announcements (titre, date_event, lieu, description) VALUES (?,?,?,?)').run('Réunion mensuelle','2026-12-20','Dadié-Kouassikro','Réunion mensuelle des membres ARDKA.');
  db.prepare('INSERT INTO announcements (titre, date_event, lieu, description) VALUES (?,?,?,?)').run('Assemblée Générale','2027-01-15','Abidjan','Assemblée générale annuelle.');
}

function sign(u){ return jwt.sign({id:u.id, role:u.role}, JWT_SECRET, {expiresIn:'12h'}); }
function auth(req,res,next){
  const h = req.headers.authorization || '';
  const t = h.replace('Bearer ','');
  if(!t) return res.status(401).json({error:'Non connecté'});
  try{ req.user = jwt.verify(t, JWT_SECRET); next(); }catch(e){ return res.status(401).json({error:'Session expirée'}); }
}
function adminOnly(req,res,next){ if(req.user.role!=='admin') return res.status(403).json({error:'Admin uniquement'}); next(); }

// --- Auth ---
app.post('/api/auth/register', (req,res)=>{
  const {nom, prenoms, telephone, email, village, password} = req.body||{};
  if(!nom||!telephone||!password) return res.status(400).json({error:'Nom, téléphone et mot de passe obligatoires'});
  if(db.prepare('SELECT 1 FROM users WHERE telephone=?').get(telephone)) return res.status(400).json({error:'Ce numéro est déjà utilisé'});
  const r = db.prepare('INSERT INTO users (role,nom,prenoms,telephone,email,village,password_hash) VALUES (?,?,?,?,?,?,?)').run('membre',nom,prenoms||'',telephone,email||'',village||'', bcrypt.hashSync(password,10));
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(r.lastInsertRowid);
  res.json({token:sign(u), user:{id:u.id,nom:u.nom,prenoms:u.prenoms,telephone:u.telephone,role:u.role}});
});
app.post('/api/auth/login-member', (req,res)=>{
  const {telephone,password}=req.body||{};
  const u = db.prepare('SELECT * FROM users WHERE telephone=? AND role=?').get(telephone,'membre');
  if(!u||!bcrypt.compareSync(password||'',u.password_hash)) return res.status(401).json({error:'Numéro ou mot de passe incorrect'});
  res.json({token:sign(u), user:{id:u.id,nom:u.nom,prenoms:u.prenoms,telephone:u.telephone,role:u.role}});
});
app.post('/api/auth/login-admin', (req,res)=>{
  const {login,password}=req.body||{};
  const u = db.prepare('SELECT * FROM users WHERE login=? AND role=?').get(login,'admin');
  if(!u||!bcrypt.compareSync(password||'',u.password_hash)) return res.status(401).json({error:'Login ou mot de passe incorrect'});
  res.json({token:sign(u), user:{id:u.id,login:u.login,role:u.role}});
});
app.post('/api/auth/forgot-member', (req,res)=>{
  const {telephone,newPassword}=req.body||{};
  const u = db.prepare('SELECT * FROM users WHERE telephone=?').get(telephone);
  if(!u) return res.status(404).json({error:'Numéro non reconnu'});
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(newPassword,10), u.id);
  res.json({ok:true});
});
app.post('/api/auth/change-admin', auth, adminOnly, (req,res)=>{
  const {login,password}=req.body||{};
  if(login) db.prepare('UPDATE users SET login=? WHERE id=?').run(login, req.user.id);
  if(password) db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(password,10), req.user.id);
  res.json({ok:true});
});
app.get('/api/me', auth, (req,res)=>{
  const u = db.prepare('SELECT id,nom,prenoms,telephone,email,village,role,login FROM users WHERE id=?').get(req.user.id);
  res.json(u);
});

// --- Paiements membre ---
app.get('/api/my-payments', auth, (req,res)=>{
  const rows = db.prepare('SELECT * FROM payments WHERE user_id=? ORDER BY annee, mois').all(req.user.id);
  res.json(rows);
});
app.post('/api/my-payments/declare', auth, (req,res)=>{
  const {annee,mois,moyen,reference,date_paiement}=req.body||{};
  const ex = db.prepare('SELECT * FROM payments WHERE user_id=? AND annee=? AND mois=? AND statut IN (?,?)').get(req.user.id,annee,mois,'en_attente','paye');
  if(ex) return res.status(400).json({error:'Ce mois est déjà déclaré ou payé'});
  const r = db.prepare('INSERT INTO payments (user_id,annee,mois,moyen,reference,date_paiement,statut) VALUES (?,?,?,?,?,?,?)').run(req.user.id,annee,mois,moyen,reference,date_paiement,'en_attente');
  res.json({id:r.lastInsertRowid});
});
app.post('/api/my-payments/:id/cancel', auth, (req,res)=>{
  const p = db.prepare('SELECT * FROM payments WHERE id=? AND user_id=?').get(req.params.id, req.user.id);
  if(!p||p.statut!=='en_attente') return res.status(400).json({error:'Impossible d’annuler'});
  db.prepare('DELETE FROM payments WHERE id=?').run(p.id);
  res.json({ok:true});
});

// --- Admin ---
app.get('/api/admin/members', auth, adminOnly, (req,res)=>{
  const members = db.prepare('SELECT id,nom,prenoms,telephone,email,village,created_at FROM users WHERE role=? ORDER BY nom').all('membre');
  const payments = db.prepare('SELECT * FROM payments').all();
  res.json(members.map(m=>({...m, payments: payments.filter(p=>p.user_id===m.id)})));
});
app.put('/api/admin/members/:id', auth, adminOnly, (req,res)=>{
  const {nom,prenoms,telephone,email,village,password}=req.body||{};
  const other = db.prepare('SELECT 1 FROM users WHERE telephone=? AND id!=?').get(telephone, req.params.id);
  if(other) return res.status(400).json({error:'Ce numéro est déjà utilisé par un autre membre'});
  db.prepare('UPDATE users SET nom=?,prenoms=?,telephone=?,email=?,village=? WHERE id=?').run(nom,prenoms,telephone,email,village,req.params.id);
  if(password) db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(password,10), req.params.id);
  res.json({ok:true});
});
app.delete('/api/admin/members/:id', auth, adminOnly, (req,res)=>{
  db.prepare('DELETE FROM payments WHERE user_id=?').run(req.params.id);
  db.prepare('DELETE FROM users WHERE id=?').run(req.params.id);
  res.json({ok:true});
});
app.get('/api/admin/pending', auth, adminOnly, (req,res)=>{
  res.json(db.prepare('SELECT p.*, u.nom, u.prenoms, u.telephone FROM payments p JOIN users u ON u.id=p.user_id WHERE p.statut=? ORDER BY p.created_at').all('en_attente'));
});
app.post('/api/admin/payments/:id/validate', auth, adminOnly, (req,res)=>{
  db.prepare('UPDATE payments SET statut=?, validated_by=? WHERE id=?').run('paye', req.user.id, req.params.id);
  res.json({ok:true});
});
app.post('/api/admin/payments/:id/refuse', auth, adminOnly, (req,res)=>{
  db.prepare('UPDATE payments SET statut=?, motif_refus=? WHERE id=?').run('refuse', req.body.motif||'', req.params.id);
  res.json({ok:true});
});
app.post('/api/admin/payments/:id/cancel', auth, adminOnly, (req,res)=>{
  db.prepare('DELETE FROM payments WHERE id=?').run(req.params.id);
  res.json({ok:true});
});
app.post('/api/admin/payments/direct', auth, adminOnly, (req,res)=>{
  const {user_id,annee,mois,moyen,reference,date_paiement}=req.body||{};
  const ex = db.prepare('SELECT * FROM payments WHERE user_id=? AND annee=? AND mois=? AND statut=?').get(user_id,annee,mois,'paye');
  if(ex) return res.status(400).json({error:'Déjà payé'});
  db.prepare('DELETE FROM payments WHERE user_id=? AND annee=? AND mois=? AND statut IN (?,?)').run(user_id,annee,mois,'en_attente','refuse');
  const r = db.prepare('INSERT INTO payments (user_id,annee,mois,moyen,reference,date_paiement,statut,validated_by) VALUES (?,?,?,?,?,?,?,?)').run(user_id,annee,mois,moyen,reference,date_paiement,'paye',req.user.id);
  res.json({id:r.lastInsertRowid});
});
app.get('/api/admin/summary', auth, adminOnly, (req,res)=>{
  const members = db.prepare('SELECT id FROM users WHERE role=?').all('membre');
  const payments = db.prepare('SELECT * FROM payments').all();
  const years = [2024,2025,2026,2027,2028,2029,2030];
  const out = years.map(y=>{
    const paye = payments.filter(p=>p.annee===y&&p.statut==='paye');
    const att = payments.filter(p=>p.annee===y&&p.statut==='en_attente');
    const attendu = members.length*12000;
    const collecte = paye.length*1000;
    const aJour = members.filter(m=> payments.filter(p=>p.user_id===m.id&&p.annee===y&&p.statut==='paye').length>=12).length;
    return {annee:y, nbMembres:members.length, attendu, collecte, enAttente: att.length*1000, restant: Math.max(0, attendu-collecte), aJour, enRetard: members.length-aJour, taux: attendu? Math.round(collecte/attendu*100):0};
  });
  res.json(out);
});
app.get('/api/announcements', (req,res)=>{ res.json(db.prepare('SELECT * FROM announcements ORDER BY date_event').all()); });
app.post('/api/admin/announcements', auth, adminOnly, (req,res)=>{
  const {titre,date_event,lieu,description}=req.body||{};
  const r = db.prepare('INSERT INTO announcements (titre,date_event,lieu,description) VALUES (?,?,?,?)').run(titre,date_event,lieu,description);
  res.json({id:r.lastInsertRowid});
});
app.delete('/api/admin/announcements/:id', auth, adminOnly, (req,res)=>{ db.prepare('DELETE FROM announcements WHERE id=?').run(req.params.id); res.json({ok:true}); });
// Toute route /api inconnue ou en erreur doit renvoyer du JSON, jamais la page HTML
app.use('/api', (req,res)=> res.status(404).json({error:'Route API introuvable : '+req.method+' '+req.originalUrl}));
app.use((err,req,res,next)=>{ console.error(err); if(req.path.startsWith('/api')) return res.status(500).json({error:'Erreur serveur : '+(err.message||'inconnue')}); next(err); });
app.get('*', (req,res)=> res.sendFile(path.join(__dirname,'public','index.html')));
app.listen(PORT, ()=> console.log('ARDKA en ligne sur http://localhost:'+PORT));
