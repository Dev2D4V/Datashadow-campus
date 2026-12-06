const { scrypt, createHash, randomBytes, timingSafeEqual } = require('node:crypto');
const derive = require('node:util').promisify(scrypt);
const digest = token => createHash('sha256').update(token).digest('hex');
const fake = '0'.repeat(32) + ':' + '0'.repeat(128);
const lifetime = 8 * 3600;
function token(req) {
  return /(?:^|;\s*)ds_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1] || '';
}
function session(req, db) {
  return db.prepare('SELECT a.id,a.role FROM sessions s JOIN accounts a ON a.id=s.account WHERE digest=? AND expires>?').get(digest(token(req)), Date.now());
}
function cookie(value, seconds) {
  return 'ds_session=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + seconds +
    (process.env.COOKIE_SECURE === 'true' ? '; Secure' : '');
}
function logout(req, res, db) {
  db.prepare('DELETE FROM sessions WHERE digest=?').run(digest(token(req)));
  res.setHeader('Set-Cookie', cookie('', 0));
}
async function authenticate(action, body, req, res, db) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body?.password;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      typeof password !== 'string' || password.length < 10 || password.length > 128)
    return [400, 'Enter an email address and a password of 10–128 characters.'];
  let account = db.prepare('SELECT id,password FROM accounts WHERE email=?').get(email);
  if (action === 'register') {
    const salt = randomBytes(16).toString('hex');
    const hash = (await derive(password, salt, 64)).toString('hex');
    const result = db.prepare('INSERT OR IGNORE INTO accounts(email,password) VALUES(?,?)').run(email,salt+':'+hash);
    if (!result.changes) return [409, 'Account creation unavailable. Try signing in.'];
    account = { id: result.lastInsertRowid };
  } else {
    const [salt, hash] = (account?.password || fake).split(':');
    const matches = timingSafeEqual(await derive(password, salt, 64), Buffer.from(hash,'hex'));
    if (!account || !matches) return [401, 'Email or password is incorrect.'];
  }
  const value = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires<=? OR digest=?').run(Date.now(),digest(token(req)));
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(value),account.id,Date.now()+lifetime*1000);
  res.setHeader('Set-Cookie',cookie(value,lifetime));
  return [200, 'Signed in'];
}
module.exports = { authenticate, session, logout };
