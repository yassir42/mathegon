/* Construction Board — accounts and online saving.
   Offline first: the board always saves on this device (IndexedDB, as before).
   When the teacher is signed in and online, the notebook is copied to their
   Supabase account, and pictures/PDF pages to Supabase Storage.
   Uses plain fetch calls (no libraries), so it loads with no internet. */
(function () {
'use strict';
const C = window.CB_CONFIG || {};
const BASE = String(C.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = String(C.SUPABASE_ANON_KEY || '');
const ON = !!(BASE && KEY);
const APP = C.APP_NAME || 'Construction Board';

/* ---------- small helpers ---------- */
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('cbs.' + k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cbs.' + k, JSON.stringify(v)); } catch (e) { /* storage off */ } },
  del(k) { try { localStorage.removeItem('cbs.' + k); } catch (e) { /* storage off */ } }
};
const online = () => navigator.onLine !== false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const timeout = (p, ms) => Promise.race([p, sleep(ms).then(() => { throw new Error('timeout'); })]);
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + '.' + s.length; }
const hasWork = st => !!(st && Array.isArray(st.nbs) && st.nbs.some(nb => (nb.sections || []).some(s => (s.objs || []).length)));
function el(tag, attrs, kids) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
  (kids || []).forEach(c => c && e.appendChild(c));
  return e;
}

let session = LS.get('session', null);   // { at, rt, exp, user: { id, email } }
let meta = LS.get('meta', { uid: null, remoteAt: null, dirty: false, hash: null });
const saveMeta = () => LS.set('meta', meta);
let host = { getBlob: () => null, putBlob: () => {}, wipe: async () => {} };
let lastState = null, pushT = null, pushing = false, status = 'idle';

/* ---------- Supabase REST ---------- */
function errText(j, res) {
  const m = j && (j.error_description || j.msg || j.message || j.error);
  if (m) return String(m);
  return res ? 'The server answered ' + res.status + '.' : 'Could not reach the server.';
}
async function call(path, opts, auth) {
  opts = opts || {};
  const headers = Object.assign({ apikey: KEY }, opts.headers || {});
  if (auth !== false) { const t = await token(); headers.Authorization = 'Bearer ' + (t || KEY); }
  else headers.Authorization = 'Bearer ' + KEY;
  let res;
  try { res = await fetch(BASE + path, Object.assign({}, opts, { headers })); }
  catch (e) { const er = new Error('Could not reach the server. Check the internet connection.'); er.net = true; throw er; }
  if (res.status === 401 && auth !== false && session && !opts._retry) {
    if (await refresh(true)) return call(path, Object.assign({}, opts, { _retry: true }), auth);
  }
  return res;
}
async function json(res) { try { return await res.json(); } catch (e) { return null; } }
function keep(j) {
  session = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, user: { id: j.user.id, email: j.user.email } };
  LS.set('session', session);
  LS.set('okAt', clockNow()); // the account was just confirmed online
}
/* A copy keeps working for 7 days after the account was last confirmed online (or 7 days without an account).
   seenAt remembers the latest time this device has seen, so turning the clock back does not add days. */
const GRACE = 7 * 864e5;
function clockNow() { const n = Date.now(), s = LS.get('seenAt', 0); if (n > s) LS.set('seenAt', n); return Math.max(n, s); }
const localExpired = () => { const s = LS.get('localSince', 0); return !!s && clockNow() - s > GRACE; };
const localDaysLeft = () => { const s = LS.get('localSince', 0); return s ? Math.max(0, Math.ceil((s + GRACE - clockNow()) / 864e5)) : 7; };
async function token() {
  if (!session) return null;
  if (session.exp - 60000 < Date.now() && online()) await refresh();
  return session ? session.at : null;
}
async function refresh(force) {
  if (!session || !session.rt) return false;
  if (!force && session.exp - 60000 > Date.now()) return true;
  try {
    const res = await fetch(BASE + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: session.rt }) });
    const j = await json(res);
    if (res.ok && j && j.access_token) { keep(j); return true; }
    if (res.status === 400 || res.status === 401) { session = null; LS.del('session'); setStatus('signedout'); }
  } catch (e) { /* offline: keep the old session and try later */ }
  return false;
}
const Auth = {
  async signIn(email, password) {
    const res = await call('/auth/v1/token?grant_type=password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) }, false);
    const j = await json(res);
    if (!res.ok || !j || !j.access_token) {
      const t = errText(j, res);
      throw new Error(/invalid login/i.test(t) ? 'That email and password do not match an account.' : /not confirmed/i.test(t) ? 'Please confirm your email first: open the link we sent you.' : t);
    }
    keep(j); return true;
  },
  async signUp(email, password, name) {
    const res = await call('/auth/v1/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, data: { name } }) }, false);
    const j = await json(res);
    if (!res.ok) throw new Error(errText(j, res));
    if (j && j.access_token) { keep(j); return 'in'; }
    return 'confirm';
  },
  async recover(email) {
    const res = await call('/auth/v1/recover', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }, false);
    if (!res.ok) throw new Error(errText(await json(res), res));
  },
  async signOut() { try { await call('/auth/v1/logout', { method: 'POST' }); } catch (e) { /* offline: forget locally anyway */ } session = null; LS.del('session'); }
};
const uidNow = () => session && session.user && session.user.id;
async function getRemote(fields) {
  const res = await call('/rest/v1/notebooks?select=' + (fields || 'state,updated_at') + '&user_id=eq.' + encodeURIComponent(uidNow()));
  if (!res.ok) throw new Error(errText(await json(res), res));
  const rows = await json(res); return rows && rows[0] ? rows[0] : null;
}
async function putRemote(state) {
  const res = await call('/rest/v1/notebooks?on_conflict=user_id&select=updated_at', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify([{ user_id: uidNow(), state, device: (navigator.userAgent || '').slice(0, 120) }])
  });
  if (!res.ok) throw new Error(errText(await json(res), res));
  const rows = await json(res); return rows && rows[0] ? rows[0].updated_at : null;
}
const blobPath = id => '/storage/v1/object/blobs/' + encodeURIComponent(uidNow()) + '/' + encodeURIComponent(id);
async function upBlob(id, data) {
  const res = await call(blobPath(id), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8', 'x-upsert': 'true' }, body: data });
  if (!res.ok) throw new Error(errText(await json(res), res));
}
async function downBlob(id) {
  const res = await call(blobPath(id).replace('/object/blobs/', '/object/authenticated/blobs/'));
  if (!res.ok) return null;
  return await res.text();
}

/* ---------- pictures (PDF pages and images) ---------- */
const upKey = () => 'up.' + uidNow();
let upDone = null, upQueue = [];
function upSet() { if (!upDone) upDone = new Set(LS.get(upKey(), [])); return upDone; }
function queueBlob(id) { if (!upSet().has(id) && !upQueue.includes(id)) upQueue.push(id); }
async function flushBlobs() {
  while (upQueue.length && online() && session) {
    const id = upQueue[0], data = host.getBlob(id);
    if (data) { try { await upBlob(id, data); } catch (e) { if (e.net) return false; setStatus('error', e.message); return false; } }
    upQueue.shift(); upSet().add(id); LS.set(upKey(), [...upSet()]);
  }
  return !upQueue.length;
}

/* ---------- pushing the notebook ---------- */
function schedule(ms) { clearTimeout(pushT); pushT = setTimeout(push, ms == null ? 2500 : ms); }
async function push() {
  if (!session || LS.get('mode', '') !== 'account') return;
  if (!meta.dirty && !upQueue.length) { setStatus('synced'); return; }
  if (!online()) { setStatus('offline'); return; }
  if (pushing) { schedule(1500); return; }
  pushing = true; setStatus('saving');
  try {
    if (meta.dirty && lastState) {
      if (!meta.force) {
        const r = await getRemote('updated_at');
        if (r && r.updated_at !== meta.remoteAt) { // another device saved since this one last synced
          pushing = false;
          const pick = await choose('Your notebooks changed on another device',
            'Since this computer last saved online, your account was changed somewhere else. Which version do you want to keep?',
            [['here', 'Keep this computer’s version'], ['there', 'Load the other device’s version']]);
          if (pick === 'there') { LS.set('forceRemote', true); location.reload(); return; }
          meta.force = true; saveMeta(); return push();
        }
      }
      const s = JSON.stringify(lastState), h = hash(s);
      const at = await putRemote(lastState);
      meta.remoteAt = at; meta.hash = h; meta.force = false;
      meta.dirty = hash(JSON.stringify(lastState)) !== h; // changed again while uploading?
      saveMeta();
    }
    const allUp = await flushBlobs();
    pushing = false;
    if (meta.dirty) schedule(1000); else setStatus(allUp ? 'synced' : online() ? 'pending' : 'offline');
  } catch (e) {
    pushing = false;
    if (e.net || !online()) setStatus('offline'); else setStatus('error', e.message);
    schedule(30000);
  }
}
window.addEventListener('online', () => { setStatus(meta.dirty || upQueue.length ? 'pending' : 'synced'); schedule(800); });
window.addEventListener('offline', () => setStatus('offline'));
setInterval(() => { if (meta.dirty || upQueue.length) push(); }, 60000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && (meta.dirty || upQueue.length)) push(); });

/* ---------- styles ---------- */
const css = `
.cbs-ov{position:fixed;inset:0;z-index:200;background:#18212b;display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;font:15px/1.45 "Inter Tight","Segoe UI",system-ui,sans-serif;color:#eef2f6}
.cbs-ov.dim{background:rgba(10,14,20,.6)}
.cbs-card{width:min(420px,100%);background:#1e2731;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:28px;box-shadow:0 20px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:14px}
.cbs-card h1{margin:0;font-size:24px;line-height:1.2}.cbs-card h2{margin:0;font-size:19px}
.cbs-card p{margin:0;color:#c3cfdb}.cbs-small{font-size:13px;color:#9fb0c2}
.cbs-card label{display:flex;flex-direction:column;gap:5px;font-size:13.5px;font-weight:600;color:#c3cfdb}
.cbs-card input{height:44px;border-radius:10px;border:1px solid #4a5868;background:#fff;color:#111;padding:0 12px;font:inherit}
.cbs-card input:focus{outline:3px solid #f2a93b;outline-offset:1px}
.cbs-btn{min-height:46px;border-radius:11px;border:1px solid #4a5868;background:#2a3542;color:#eef2f6;font:600 15px inherit;font-family:inherit;cursor:pointer;padding:0 16px}
.cbs-btn:hover{background:#334152}.cbs-btn:focus-visible{outline:3px solid #f2a93b;outline-offset:2px}
.cbs-pri{background:#f2a93b;border-color:#f2a93b;color:#1b222c}.cbs-pri:hover{background:#f5b955}
.cbs-link{background:none;border:0;color:#f2c27a;font:inherit;text-decoration:underline;cursor:pointer;padding:4px 0;align-self:flex-start}
.cbs-msg{padding:10px 12px;border-radius:10px;font-size:14px}.cbs-msg.err{background:#4a1f1f;color:#ffd2cc}.cbs-msg.ok{background:#173d2a;color:#c9f2d8}.cbs-msg.info{background:#2a3542;color:#dfe7ef}
.cbs-row{display:flex;flex-direction:column;gap:8px}
#cbsChip{position:fixed;bottom:calc(12px + env(safe-area-inset-bottom, 0px));right:12px;z-index:45;display:flex;align-items:center;gap:7px;height:34px;padding:0 12px;border-radius:17px;border:0;background:#1e2731;color:#eef2f6;font:600 12.5px "Inter Tight","Segoe UI",system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}
#cbsChip i{width:9px;height:9px;border-radius:50%;background:#9fb0c2;flex:none}
#cbsChip[data-s=synced] i{background:#3fbf73}#cbsChip[data-s=saving] i{background:#f2a93b}#cbsChip[data-s=pending] i{background:#f2a93b}
#cbsChip[data-s=offline] i{background:#9fb0c2}#cbsChip[data-s=error] i{background:#ff6b5e}#cbsChip[data-s=local] i{background:#7cc6ff}#cbsChip[data-s=signedout] i{background:#ff6b5e}
#cbsMenu{position:fixed;bottom:calc(54px + env(safe-area-inset-bottom, 0px));right:12px;z-index:46;width:270px;background:#1e2731;color:#eef2f6;border-radius:14px;padding:12px;box-shadow:0 14px 34px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:8px;font:14px/1.4 "Inter Tight","Segoe UI",system-ui,sans-serif}
#cbsMenu[hidden]{display:none}#cbsMenu .cbs-btn{min-height:40px;font-size:14px;text-align:left}
.cbs-card textarea{border-radius:10px;border:1px solid #4a5868;background:#fff;color:#111;padding:10px 12px;font:inherit;font-weight:400;resize:vertical}
.cbs-card textarea:focus{outline:3px solid #f2a93b;outline-offset:1px}
.cbs-stars{display:flex;gap:4px}.cbs-stars button{width:44px;height:44px;border:0;background:none;color:#4a5868;font-size:32px;line-height:1;cursor:pointer;border-radius:8px}
.cbs-stars button.on{color:#f2a93b}.cbs-stars button:focus-visible{outline:3px solid #f2a93b}
.cbs-kinds{display:flex;gap:6px;flex-wrap:wrap}.cbs-kinds .cbs-btn{min-height:40px;font-size:14px;padding:0 12px;flex:1}
.cbs-kinds .cbs-btn.on{background:#3a4a5c;border-color:#f2a93b;box-shadow:inset 0 0 0 1px #f2a93b}
.cbs-card label.cbs-check{flex-direction:row;align-items:center;gap:8px;font-weight:400}.cbs-check input{width:20px;height:20px}
@media(max-width:700px){#cbsChip span{display:none}#cbsChip{padding:0 11px}}`;
function addCss() { if (!document.getElementById('cbsCss')) document.head.appendChild(el('style', { id: 'cbsCss' }, [document.createTextNode(css)])); }

/* ---------- status chip and account menu ---------- */
const LABEL = {
  synced: 'Saved online', saving: 'Saving online…', pending: 'Waiting to upload', offline: 'Offline · saved here',
  error: 'Not saved online', local: 'Guest · this computer only', signedout: 'Signed out · sign in again', idle: 'Online saving'
};
let chip = null, menu = null, errMsg = '';
function setStatus(s, msg) {
  status = s; errMsg = msg || '';
  if (!chip) return;
  chip.dataset.s = s; chip.querySelector('span').textContent = LABEL[s] || s;
  chip.title = (LABEL[s] || s) + (errMsg ? ': ' + errMsg : '');
  if (menu && !menu.hidden) fillMenu();
}
function makeChip() {
  if (chip) return;
  chip = el('button', { id: 'cbsChip', type: 'button', 'aria-haspopup': 'true', onclick: () => { menu.hidden = !menu.hidden; if (!menu.hidden) fillMenu(); } }, [el('i'), el('span')]);
  menu = el('div', { id: 'cbsMenu', hidden: '', role: 'dialog', 'aria-label': 'Account' });
  document.body.appendChild(chip); document.body.appendChild(menu);
  document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== chip && !chip.contains(e.target)) menu.hidden = true; }, true);
  setStatus(status);
}
function fillMenu() {
  menu.textContent = '';
  const mode = LS.get('mode', '');
  if (mode === 'account' && session) {
    menu.appendChild(el('div', {}, [el('div', { class: 'cbs-small', text: 'Signed in as' }), el('div', { text: session.user.email, style: 'font-weight:600;word-break:break-all' })]));
    const info = { synced: 'Everything is saved on this computer and in your account.', saving: 'Uploading your latest changes…', pending: 'Some changes are waiting to upload.',
      offline: 'No internet. Your work is saved on this computer and will upload when you are back online.', error: 'Online saving failed: ' + errMsg + ' Your work is still saved on this computer.' }[status];
    if (info) menu.appendChild(el('p', { class: 'cbs-small', text: info, style: 'margin:0' }));
    menu.appendChild(el('button', { class: 'cbs-btn', type: 'button', text: 'Save online now', onclick: () => { meta.dirty = meta.dirty || !!lastState; push(); } }));
    menu.appendChild(el('button', { class: 'cbs-btn', type: 'button', text: 'Sign out', onclick: signOutFlow }));
  } else if (mode === 'account') {
    menu.appendChild(el('p', { class: 'cbs-small', text: 'You were signed out. Your work is still saved on this computer. Sign in to keep saving it online.', style: 'margin:0' }));
    menu.appendChild(el('button', { class: 'cbs-btn cbs-pri', type: 'button', text: 'Sign in', onclick: () => { LS.del('mode'); location.reload(); } }));
  } else {
    menu.appendChild(el('p', { class: 'cbs-small', text: 'You are using the board as a guest. Your notebooks are saved on this computer only. With a free account they are saved online, you can open them on any device, and you get the ready-made lessons.', style: 'margin:0' }));
    const left = localDaysLeft();
    menu.appendChild(el('p', { class: 'cbs-small', text: left <= 1 ? 'Guest use ends after today.' : left + ' days of guest use left.', style: 'margin:0;color:#ffd27a' }));
    menu.appendChild(el('button', { class: 'cbs-btn cbs-pri', type: 'button', text: 'Create a free account', onclick: () => CBSync.toAccount('up') }));
    menu.appendChild(el('button', { class: 'cbs-btn', type: 'button', text: 'Sign in', onclick: () => CBSync.toAccount('in') }));
  }
  if (ON) menu.appendChild(fbButton());
}
/* ---------- feedback ---------- */
// Saved in the Supabase table "feedback" (see supabase-setup.sql). Teachers can
// only add rows, never read them. Offline, it waits in localStorage and sends later.
function fbButton() {
  return el('button', { class: 'cbs-btn', type: 'button', text: '💬 Send feedback', onclick: () => { menu.hidden = true; feedbackForm(); } });
}
async function flushFeedback() {
  if (!ON || !online()) return;
  let q = LS.get('fbq', []);
  while (q.length) {
    const row = q[0];
    const signed = !!(session && LS.get('mode', '') === 'account');
    if (signed) { row.user_id = session.user.id; row.email = session.user.email; } else { row.user_id = null; }
    let res;
    try { res = await call('/rest/v1/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }, signed); }
    catch (e) { return; }
    if ([400, 409, 413, 422].includes(res.status)) { q.shift(); LS.set('fbq', q); continue; } // a row the server can never accept: drop it
    if (!res.ok) return; // try again later (offline, server busy, table not created yet…)
    q.shift(); LS.set('fbq', q);
  }
}
function feedbackForm() {
  addCss();
  const ov = el('div', { class: 'cbs-ov dim', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Send feedback' });
  let rating = 0, kind = 'idea';
  const stars = el('div', { class: 'cbs-stars', role: 'radiogroup', 'aria-label': 'Rating' });
  const paint = () => [...stars.children].forEach((b, i) => { b.classList.toggle('on', i < rating); b.setAttribute('aria-checked', String(i + 1 === rating)); });
  for (let i = 1; i <= 5; i++) stars.appendChild(el('button', { type: 'button', role: 'radio', 'aria-label': i + ' star' + (i > 1 ? 's' : ''), text: '★', onclick: () => { rating = i; paint(); } }));
  const kinds = el('div', { class: 'cbs-kinds', role: 'radiogroup', 'aria-label': 'Type' });
  const paintK = () => [...kinds.children].forEach(b => b.classList.toggle('on', b.dataset.k === kind));
  [['idea', '💡 Idea'], ['problem', '🐞 Problem'], ['like', '❤️ I like']].forEach(([k, t]) =>
    kinds.appendChild(el('button', { type: 'button', role: 'radio', 'data-k': k, class: 'cbs-btn', text: t, onclick: () => { kind = k; paintK(); } })));
  const text = el('textarea', { rows: '5', maxlength: '2000', placeholder: 'What would make the board better for you and your class?' });
  const contact = el('input', { type: 'checkbox' });
  const msg = el('div', { class: 'cbs-msg', hidden: '' });
  const signed = !!(session && LS.get('mode', '') === 'account');
  const send = el('button', { class: 'cbs-btn cbs-pri', type: 'button', text: 'Send', onclick: async () => {
    const m = text.value.trim();
    if (!m && !rating) { msg.hidden = false; msg.className = 'cbs-msg err'; msg.textContent = 'Please choose a rating or write a message.'; return; }
    const q = LS.get('fbq', []);
    q.push({ rating: rating || null, kind, message: m.slice(0, 2000), contact_ok: contact.checked && signed,
      device: (navigator.userAgent || '').slice(0, 300), screen: innerWidth + 'x' + innerHeight, page: location.href.slice(0, 200), created_local: new Date().toISOString() });
    LS.set('fbq', q.slice(-20));
    send.disabled = true;
    await flushFeedback();
    const left = LS.get('fbq', []).length;
    ov.querySelector('.cbs-card').replaceChildren(el('h2', { text: 'Thank you!' }),
      el('p', { text: left ? 'You are offline, so your feedback is saved on this computer. It will send itself when you are back online.' : 'Your feedback has been sent. It really helps make the board better.' }),
      el('button', { class: 'cbs-btn cbs-pri', type: 'button', text: 'Close', onclick: () => ov.remove() }));
  } });
  ov.appendChild(el('div', { class: 'cbs-card' }, [
    el('h2', { text: 'Send feedback' }),
    el('p', { class: 'cbs-small', text: 'How do you find ' + APP + '?' }), stars,
    kinds,
    el('label', {}, [document.createTextNode('Your message'), text]),
    signed ? el('label', { class: 'cbs-check' }, [contact, document.createTextNode('You can email me about this (' + session.user.email + ')')])
           : el('p', { class: 'cbs-small', text: 'You are not signed in, so this is sent without your name or email.' }),
    msg,
    el('div', { class: 'cbs-row' }, [send, el('button', { class: 'cbs-btn', type: 'button', text: 'Cancel', onclick: () => ov.remove() })])
  ]));
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') ov.remove(); });
  document.body.appendChild(ov);
  paintK(); text.focus();
}
window.addEventListener('online', () => flushFeedback());
setTimeout(flushFeedback, 4000);

async function signOutFlow() {
  menu.hidden = true;
  if (meta.dirty || upQueue.length) { if (online()) await push(); }
  const unsaved = meta.dirty || upQueue.length;
  const opts = unsaved ? [['keep', 'Sign out (keep my work on this computer)'], ['cancel', 'Cancel']]
    : [['keep', 'Sign out, keep a copy on this computer'], ['wipe', 'Sign out and remove it from this computer'], ['cancel', 'Cancel']];
  const pick = await choose('Sign out?', unsaved
    ? 'Some changes have not uploaded yet (no internet). They stay on this computer, and will upload next time you sign in here.'
    : 'Everything is saved in your account. On a shared computer, remove your notebooks from it so the next person cannot see them.', opts);
  if (pick === 'cancel' || !pick) return;
  if (pick === 'wipe') { await host.wipe(); await lessonWipe(); meta = { uid: null, remoteAt: null, dirty: false, hash: null }; saveMeta(); LS.del(upKey()); }
  await Auth.signOut(); LS.del('mode'); location.reload();
}

/* ---------- dialogs ---------- */
function choose(title, text, options) {
  addCss();
  return new Promise(res => {
    const ov = el('div', { class: 'cbs-ov dim', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    const row = el('div', { class: 'cbs-row' });
    options.forEach(([v, label], i) => row.appendChild(el('button', { class: 'cbs-btn' + (i === 0 ? ' cbs-pri' : ''), type: 'button', text: label, onclick: () => { ov.remove(); res(v); } })));
    ov.appendChild(el('div', { class: 'cbs-card' }, [el('h2', { text: title }), el('p', { text: text }), row]));
    document.body.appendChild(ov);
    const b = row.querySelector('button'); if (b) b.focus();
  });
}
function signInScreen(opts) {
  addCss();
  opts = opts || {};
  // Guests may try the board without an account for 7 days (work stays on this computer only).
  const noLocal = !!opts.locked || localExpired();
  return new Promise(resolve => {
    const asked = LS.get('openForm', ''); LS.del('openForm'); // a guest pressed "Sign in or create a free account"
    let mode = noLocal ? 'in' : asked === 'up' || asked === 'in' ? asked : 'welcome';
    const asGuest = () => { if (!LS.get('localSince', 0)) LS.set('localSince', clockNow()); LS.set('mode', 'local'); ov.remove(); resolve('local'); };
    const ov = el('div', { class: 'cbs-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Sign in' });
    const card = el('form', { class: 'cbs-card', novalidate: '' });
    ov.appendChild(card); document.body.appendChild(ov);
    function render(msg, kind) {
      card.textContent = '';
      const langBtn = () => { if (window.CBLang) card.appendChild(el('button', { class: 'cbs-link', type: 'button', 'data-i18n-skip': '', style: 'align-self:center', text: CBLang.lang === 'ar' ? 'English' : 'العربية', onclick: () => CBLang.toggle() })); };
      if (mode === 'welcome') { // the first screen: try it now, or use an account
        const left = localDaysLeft(), started = !!LS.get('localSince', 0);
        card.appendChild(el('h1', { text: 'Welcome to ' + APP }));
        card.appendChild(el('p', { text: 'Start using the board straight away, or make a free account to save your work.' }));
        card.appendChild(el('button', { class: 'cbs-btn cbs-pri', type: 'button', text: 'Continue as a guest', onclick: asGuest }));
        card.appendChild(el('p', { class: 'cbs-small', style: 'margin:-4px 0 4px', text: started
          ? (left <= 1 ? 'No account needed. Guest use ends after today.' : 'No account needed. ' + left + ' days of guest use left on this computer.')
          : 'No account needed. Your work stays on this computer for 7 days.' }));
        card.appendChild(el('hr', { style: 'border:0;border-top:1px solid rgba(255,255,255,.12);width:100%;margin:2px 0' }));
        card.appendChild(el('p', { class: 'cbs-small', style: 'margin:0', text: 'With a free account your work is saved online, you can open it on any device, and you get the ready-made lessons.' }));
        const row = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' });
        row.appendChild(el('button', { class: 'cbs-btn', type: 'button', style: 'flex:1', text: 'Sign in', onclick: () => { mode = 'in'; render(); } }));
        row.appendChild(el('button', { class: 'cbs-btn', type: 'button', style: 'flex:1', text: 'Create a free account', onclick: () => { mode = 'up'; render(); } }));
        card.appendChild(row);
        langBtn();
        setTimeout(() => { const b = card.querySelector('.cbs-pri'); if (b) b.focus(); }, 30);
        return;
      }
      card.appendChild(el('h1', { text: mode === 'up' ? 'Create your teacher account' : mode === 'reset' ? 'Reset your password' : 'Sign in to ' + APP }));
      if (opts.locked && mode === 'in') card.appendChild(el('div', { class: 'cbs-msg err', role: 'alert', text: opts.locked === 'local'
        ? 'The 7 days of using the board as a guest are over. Please sign in or create a free account to keep using it. Your notebooks are still saved on this computer and will go into your account.'
        :'This copy has not been checked with your account for more than 7 days, so it is paused. Connect to the internet and sign in to keep using it. Your notebooks are still saved on this computer.' }));
      card.appendChild(el('p', { text: mode === 'reset' ? 'We will email you a link to choose a new password.' : 'Your notebooks save on this device and in your account, so you can teach offline and open your work anywhere.' }));
      if (!online()) card.appendChild(el('div', { class: 'cbs-msg info', text: noLocal ? 'You are offline. Connect to the internet to sign in.' : 'You are offline. Signing in needs the internet the first time on each device. You can still use the board on this computer only.' }));
      if (msg) card.appendChild(el('div', { class: 'cbs-msg ' + (kind || 'err'), role: kind === 'ok' ? 'status' : 'alert', text: msg }));
      if (mode === 'up') card.appendChild(el('label', {}, [document.createTextNode('Your name'), el('input', { name: 'name', autocomplete: 'name', required: '' })]));
      card.appendChild(el('label', {}, [document.createTextNode('Email'), el('input', { name: 'email', type: 'email', autocomplete: 'email', required: '', value: LS.get('lastEmail', '') })]));
      if (mode !== 'reset') card.appendChild(el('label', {}, [document.createTextNode('Password' + (mode === 'up' ? ' (at least 8 characters)' : '')), el('input', { name: 'pw', type: 'password', autocomplete: mode === 'up' ? 'new-password' : 'current-password', required: '', minlength: mode === 'up' ? '8' : '1' })]));
      card.appendChild(el('button', { class: 'cbs-btn cbs-pri', type: 'submit', text: mode === 'up' ? 'Create account' : mode === 'reset' ? 'Send the link' : 'Sign in' }));
      const links = el('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px' });
      if (mode === 'in') {
        links.appendChild(el('button', { class: 'cbs-link', type: 'button', text: 'Create an account', onclick: () => { mode = 'up'; render(); } }));
        links.appendChild(el('button', { class: 'cbs-link', type: 'button', text: 'Forgot password?', onclick: () => { mode = 'reset'; render(); } }));
      } else links.appendChild(el('button', { class: 'cbs-link', type: 'button', text: 'Back to sign in', onclick: () => { mode = 'in'; render(); } }));
      card.appendChild(links);
      card.appendChild(el('hr', { style: 'border:0;border-top:1px solid rgba(255,255,255,.12);width:100%;margin:2px 0' }));
      if (!noLocal) card.appendChild(el('button', { class: 'cbs-btn', type: 'button', text: 'Continue as a guest instead', onclick: asGuest }));
      if (noLocal && !online()) card.appendChild(el('button', { class: 'cbs-btn', type: 'button', text: 'Try again', onclick: () => location.reload() }));
      langBtn();
      const first = card.querySelector('input'); if (first) setTimeout(() => (first.value ? (card.querySelector('input[name=pw]') || first) : first).focus(), 30);
    }
    card.addEventListener('submit', async e => {
      e.preventDefault();
      const f = n => { const i = card.querySelector('input[name=' + n + ']'); return i ? i.value.trim() : ''; };
      const email = f('email'), pw = card.querySelector('input[name=pw]') ? card.querySelector('input[name=pw]').value : '';
      if (!/^\S+@\S+\.\S+$/.test(email)) return render('Please type a valid email address.');
      if (mode === 'up' && !f('name')) return render('Please type your name.');
      if (mode === 'up' && pw.length < 8) return render('Please choose a password of at least 8 characters.');
      if (mode === 'in' && !pw) return render('Please type your password.');
      if (!online()) return render('You are offline. Connect to the internet to sign in.');
      LS.set('lastEmail', email);
      const btn = card.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Please wait…';
      try {
        if (mode === 'reset') { await Auth.recover(email); mode = 'in'; return render('If that email has an account, a reset link is on its way.', 'ok'); }
        if (mode === 'up') {
          const r = await Auth.signUp(email, pw, f('name'));
          if (r === 'confirm') { mode = 'in'; return render('Account created. Open the link in the email we sent you, then sign in here.', 'ok'); }
        } else await Auth.signIn(email, pw);
        LS.set('mode', 'account'); ov.remove(); resolve('account');
      } catch (er) { render(er.message || 'Something went wrong. Please try again.'); }
    });
    render();
  });
}

/* ---------- shared boards (view-only links) ---------- */
const Share = {
  newId() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', b = new Uint8Array(22); crypto.getRandomValues(b); return [...b].map(x => a[x % a.length]).join(''); },
  async put(id, title, data) {
    if (!ON) throw new Error('Online saving is not set up.');
    if (!session) throw new Error('Sign in to your account to share a board.');
    if (!online()) throw new Error('You are offline. Connect to the internet to share.');
    const res = await call('/rest/v1/shares?on_conflict=id', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{ id, user_id: uidNow(), title: String(title || '').slice(0, 120), data, updated_at: new Date().toISOString() }])
    });
    if (!res.ok) { const t = errText(await json(res), res); throw new Error(/relation .*shares|does not exist|404/i.test(t + res.status) ? 'Sharing is not switched on in Supabase yet (run supabase-shares.sql).' : t); }
  },
  async get(id) { // works without an account
    const res = await call('/rest/v1/rpc/get_share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ share_id: id }) }, false);
    if (!res.ok) throw new Error(errText(await json(res), res));
    const rows = await json(res); return rows && rows[0] ? rows[0] : null;
  },
  async del(id) {
    const res = await call('/rest/v1/shares?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
    if (!res.ok) throw new Error(errText(await json(res), res));
  }
};

/* ---------- ready-made lessons ----------
   They are not in the app's code (which anyone can read on GitHub). They live in a private Supabase
   Storage bucket "lessons" that only signed-in accounts can read (supabase-lessons.sql), and a copy is
   kept in this device's IndexedDB so lessons still work offline. */
const LESSON_FILE = '/storage/v1/object/authenticated/lessons/lessons.json';
function lessonDb() {
  return new Promise((res, rej) => { const r = indexedDB.open('cb-lessons', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
async function lessonGet() { try { const d = await lessonDb(); return await new Promise(res => { const q = d.transaction('f').objectStore('f').get('pack'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } }
async function lessonPut(v) { try { const d = await lessonDb(); await new Promise(res => { const tx = d.transaction('f', 'readwrite'); tx.objectStore('f').put(v, 'pack'); tx.oncomplete = res; tx.onerror = res; }); } catch (e) { /* storage full or off */ } }
async function lessonWipe() { try { const d = await lessonDb(); await new Promise(res => { const tx = d.transaction('f', 'readwrite'); tx.objectStore('f').clear(); tx.oncomplete = res; tx.onerror = res; }); } catch (e) { /* nothing saved */ } }
/* Calls onPack(lessons) with the saved copy, then again if the account has a newer one.
   Returns 'ok', 'offline' (nothing could be downloaded), 'off' (not signed in) or an error message. */
async function lessons(onPack) {
  if (!ON || !session || LS.get('mode', '') !== 'account') return 'off';
  const saved = await lessonGet();
  if (saved && saved.data && saved.uid === uidNow()) onPack(saved.data);
  if (!online()) return saved ? 'ok' : 'offline';
  try {
    const t = await token(); if (!t) return 'off';
    const headers = { apikey: KEY, Authorization: 'Bearer ' + t };
    if (saved && saved.etag && saved.uid === uidNow()) headers['If-None-Match'] = saved.etag;
    const res = await fetch(BASE + LESSON_FILE, { headers, cache: 'no-store' });
    if (res.status === 304) return 'ok';
    if (!res.ok) { const m = errText(await json(res), res); return saved ? 'ok' : (/not.?found|404|bucket/i.test(m + res.status) ? 'The lessons are not on the server yet.' : m); }
    const data = await res.json();
    await lessonPut({ data, etag: res.headers.get('ETag') || '', uid: uidNow(), at: Date.now() });
    onPack(data); return 'ok';
  } catch (e) { return saved ? 'ok' : 'offline'; }
}

/* ---------- the public interface used by index.html ---------- */
window.CBSync = {
  enabled: ON,
  share: Share,
  lessons,
  /* A guest wants an account: show the sign-in screen (their work on this computer goes into the account). */
  toAccount(form) { LS.set('openForm', form === 'in' ? 'in' : 'up'); LS.del('mode'); location.reload(); },
  signedIn: () => !!(ON && session && LS.get('mode', '') === 'account'),
  /* A student opening a shared link: no sign-in screen, no syncing. */
  viewer() { registerSW(); if (ON) addCss(); },
  attach(h) { host = Object.assign(host, h || {}); },
  /* Called once at start, before the board loads. peekLocal() returns the state saved on this device.
     Returns null (use the local state) or { replace: true, state } (use this instead; state null = a fresh notebook). */
  async ready(peekLocal) {
    registerSW();
    if (!ON) return null;
    addCss();
    let mode = LS.get('mode', '');
    // online: confirm the account now (this also restarts the 7 days)
    if (mode === 'account' && session && online()) { try { await timeout(refresh(true), 6000); } catch (e) { /* slow network: decide on what we know */ } }
    if (mode === 'account' && !session) mode = '';
    const now = clockNow();
    if (mode === 'account') {
      if (!LS.get('okAt', 0)) LS.set('okAt', now); // copies from before this check start their 7 days today
      if (now - LS.get('okAt', now) > GRACE) mode = await signInScreen({ locked: 'account' });
    } else if (mode === 'local') { // a guest: 7 days, then an account is needed
      if (!LS.get('localSince', 0)) LS.set('localSince', now);
      if (localExpired()) mode = await signInScreen({ locked: 'local' });
    }
    if (!mode) mode = await signInScreen();
    makeChip();
    if (mode !== 'account') { setStatus('local'); return null; }
    const uid = uidNow();
    upDone = null;
    if (meta.uid && meta.uid !== uid) { // another teacher used this computer before
      if (meta.dirty) {
        const p = await choose('This computer has unsaved work', 'Someone else signed in here before and some of their changes never uploaded. Continuing will replace that work with your notebooks.', [['go', 'Continue with my account'], ['back', 'Sign out']]);
        if (p === 'back') { await Auth.signOut(); LS.del('mode'); location.reload(); return new Promise(() => {}); }
      }
      meta = { uid, remoteAt: null, dirty: false, hash: null }; saveMeta();
      let remote = null;
      if (online()) { try { remote = await timeout(getRemote(), 8000); } catch (e) { remote = null; } }
      if (remote) { meta.remoteAt = remote.updated_at; meta.hash = hash(JSON.stringify(remote.state)); saveMeta(); }
      setStatus(online() ? 'synced' : 'offline');
      return { replace: true, state: remote ? remote.state : null };
    }
    const first = !meta.uid;
    meta.uid = uid; saveMeta();
    if (!online()) { setStatus(meta.dirty ? 'offline' : 'offline'); return null; }
    let remote;
    setStatus('saving');
    try { remote = await timeout(getRemote(), 8000); }
    catch (e) { setStatus(e.net || e.message === 'timeout' ? 'offline' : 'error', e.message); return null; }
    if (LS.get('forceRemote', false)) {
      LS.del('forceRemote');
      if (remote) { meta.remoteAt = remote.updated_at; meta.hash = hash(JSON.stringify(remote.state)); meta.dirty = false; meta.force = false; saveMeta(); setStatus('synced'); return { replace: true, state: remote.state }; }
    }
    if (!remote) { meta.dirty = true; meta.remoteAt = null; saveMeta(); schedule(1500); return null; } // first upload from here
    if (remote.updated_at === meta.remoteAt) { setStatus(meta.dirty ? 'pending' : 'synced'); if (meta.dirty) schedule(1500); return null; }
    // the account has changes this computer has not seen
    let localWork = false;
    if (first || meta.dirty) { try { localWork = hasWork(await peekLocal()); } catch (e) { localWork = false; } }
    if (localWork && (first || meta.dirty)) {
      const p = await choose(first ? 'Your account already has notebooks' : 'Your notebooks changed on another device',
        first ? 'This computer also has notebooks saved on it. Which do you want to use? The other version will be replaced.'
          : 'This computer has changes that were not uploaded, and your account was changed somewhere else. Which version do you want to keep?',
        [['there', first ? 'Use the notebooks in my account' : 'Load the other device’s version'], ['here', 'Keep this computer’s version']]);
      if (p === 'here') { meta.dirty = true; meta.force = true; saveMeta(); schedule(1500); return null; }
    }
    meta.remoteAt = remote.updated_at; meta.hash = hash(JSON.stringify(remote.state)); meta.dirty = false; meta.force = false; saveMeta();
    setStatus('synced');
    return { replace: true, state: remote.state };
  },
  /* The board finished loading this state. */
  loaded(state) { lastState = state; if (LS.get('mode', '') === 'account' && session && meta.dirty) schedule(1500); },
  /* The board saved its state on this device. */
  onSave(state) {
    lastState = state;
    if (!ON || LS.get('mode', '') !== 'account' || !session) return;
    if (hash(JSON.stringify(state)) === meta.hash && !meta.dirty) return;
    if (!meta.dirty) { meta.dirty = true; saveMeta(); }
    setStatus(online() ? 'pending' : 'offline');
    schedule();
  },
  /* A new picture or PDF page was added on this device. */
  onBlob(id) { if (!ON || LS.get('mode', '') !== 'account' || !session) return; queueBlob(id); schedule(); },
  /* After load: upload pictures this device has that the account lacks; download the ones it lacks. */
  async syncBlobs(usedIds, haveLocally) {
    if (!ON || LS.get('mode', '') !== 'account' || !session) return;
    const missing = [];
    for (const id of usedIds) { if (haveLocally(id)) queueBlob(id); else missing.push(id); }
    if (upQueue.length) schedule(2000);
    if (!online()) return;
    for (const id of missing) {
      try { const v = await downBlob(id); if (v) { upSet().add(id); host.putBlob(id, v); } } catch (e) { if (e.net) break; }
    }
    LS.set(upKey(), [...upSet()]);
  }
};

/* ---------- install for offline use ---------- */
function registerSW() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  navigator.serviceWorker.register('sw.js').catch(() => { /* not available here */ });
}
})();
