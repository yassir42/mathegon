/* Construction Board — screen recorder.
   Records the whole screen, one window or one browser tab, with the computer's
   sound and the teacher's microphone, and saves the video on this computer.
   Nothing is uploaded: the video stays in the browser until "Download" saves it.
   Works in Chrome and Edge on a computer (Windows, Mac, Chromebook). Phones and
   iPads cannot record the screen from a web page, so the button is hidden there.

   On the board: a small "⏺ Record" button sits above the saving chip, bottom right.
   Nothing of the recorder is in the video: while recording there is only an invisible
   spot in that corner. Clicking it pauses the recording first and then shows the bar
   (Resume / Stop); Resume hides the bar first and then goes on recording.
   On recorder.html (the stand-alone app) set window.CB_RECORDER_PAGE = true and
   put <div id="recApp"></div> in the page. */
(function () {
'use strict';
const PAGE = !!window.CB_RECORDER_PAGE;
const CAN = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && window.MediaRecorder);

function el(tag, attrs, kids) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) {
    if (k === 'text') e.textContent = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] === true) e.setAttribute(k, '');
    else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k]);
  }
  (kids || []).forEach(c => c && e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  return e;
}
const opt = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('cbr.' + k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cbr.' + k, JSON.stringify(v)); } catch (e) { /* storage off */ } }
};
const pad = n => String(n).padStart(2, '0');
function clock(ms) { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ':' + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + pad(s % 60); }
function mb(bytes) { return bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + ' KB' : (bytes / 1048576).toFixed(bytes < 104857600 ? 1 : 0) + ' MB'; }

/* ---------- styles ---------- */
const css = `
#cbrBtn,#cbrBar{position:fixed;bottom:calc(54px + env(safe-area-inset-bottom, 0px));right:12px;z-index:45;display:flex;align-items:center;gap:7px;height:34px;padding:0 12px;border-radius:17px;border:0;background:#1e2731;color:#eef2f6;font:600 12.5px "Inter Tight","Segoe UI",system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}
#cbrBtn[hidden],#cbrBar[hidden]{display:none}
#cbrSpot{position:fixed;bottom:calc(48px + env(safe-area-inset-bottom, 0px));right:0;z-index:45;width:150px;height:46px;border:0;padding:0;margin:0;background:transparent;opacity:0;cursor:default;outline:none;-webkit-tap-highlight-color:transparent}
#cbrTip{position:fixed;bottom:calc(54px + env(safe-area-inset-bottom, 0px));right:12px;z-index:220;height:34px;padding:0 14px;border-radius:17px;background:#ff5a4e;color:#1b0d0e;font:600 13px/34px "Inter Tight","Segoe UI",system-ui,sans-serif;pointer-events:none}
#cbrBtn:hover{background:#2a3542}#cbrBtn:focus-visible,#cbrBar button:focus-visible{outline:3px solid #f2a93b;outline-offset:2px}
#cbrBtn i{width:10px;height:10px;border-radius:50%;background:#ff5a4e;flex:none}
#cbrBar{cursor:default;padding:0 4px 0 12px;gap:4px;background:#2b1416;box-shadow:0 0 0 2px #ff5a4e,0 4px 14px rgba(0,0,0,.3)}
#cbrBar i{width:10px;height:10px;border-radius:50%;background:#ff5a4e;flex:none;animation:cbrBlink 1.2s steps(2,start) infinite}
#cbrBar.paused i{animation:none;background:#f2a93b}#cbrBar.paused{box-shadow:0 0 0 2px #f2a93b,0 4px 14px rgba(0,0,0,.3)}
#cbrBar .t{min-width:44px;font-variant-numeric:tabular-nums;margin-right:4px}
#cbrBar button{height:28px;border-radius:14px;border:0;background:#3a2326;color:#fff;font:600 12.5px inherit;font-family:inherit;padding:0 11px;cursor:pointer}
#cbrBar button:hover{background:#4d2c30}#cbrBar button.stop{background:#ff5a4e;color:#1b0d0e}#cbrBar button.stop:hover{background:#ff7a70}
@keyframes cbrBlink{to{visibility:hidden}}
.cbr-ov{position:fixed;inset:0;z-index:210;background:rgba(10,14,20,.6);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto;font:15px/1.45 "Inter Tight","Segoe UI",system-ui,sans-serif;color:#eef2f6}
.cbr-card{width:min(440px,100%);background:#1e2731;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:26px;box-shadow:0 20px 60px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:14px}
.cbr-card.wide{width:min(760px,100%)}
.cbr-card h2{margin:0;font-size:20px;line-height:1.25}.cbr-card p{margin:0;color:#c3cfdb}.cbr-small{font-size:13px;color:#9fb0c2}
.cbr-check{display:flex;align-items:flex-start;gap:10px;font-size:15px;cursor:pointer;padding:10px 12px;border-radius:11px;background:#25303c}
.cbr-check input{width:20px;height:20px;margin:1px 0 0;accent-color:#f2a93b;flex:none}.cbr-check span{display:flex;flex-direction:column}.cbr-check small{font-size:12.5px;color:#9fb0c2}
.cbr-row{display:flex;gap:8px;flex-wrap:wrap}.cbr-row>*{flex:1}
.cbr-btn{min-height:46px;border-radius:11px;border:1px solid #4a5868;background:#2a3542;color:#eef2f6;font:600 15px inherit;font-family:inherit;cursor:pointer;padding:0 16px;white-space:nowrap}
.cbr-btn:hover{background:#334152}.cbr-btn:focus-visible{outline:3px solid #f2a93b;outline-offset:2px}
.cbr-pri{background:#f2a93b;border-color:#f2a93b;color:#1b222c}.cbr-pri:hover{background:#f5b955}
.cbr-red{background:#ff5a4e;border-color:#ff5a4e;color:#1b0d0e}.cbr-red:hover{background:#ff7a70}
.cbr-card video{width:100%;max-height:60vh;border-radius:10px;background:#000}
.cbr-msg{padding:10px 12px;border-radius:10px;font-size:14px;background:#4a1f1f;color:#ffd2cc}.cbr-msg.info{background:#2a3542;color:#dfe7ef}
.cbr-count{position:fixed;inset:0;z-index:220;display:flex;align-items:center;justify-content:center;pointer-events:none}
.cbr-count b{width:150px;height:150px;border-radius:50%;background:rgba(20,26,34,.85);color:#fff;font:700 76px/150px "Inter Tight","Segoe UI",system-ui,sans-serif;text-align:center;box-shadow:0 0 0 4px #ff5a4e}
html[lang=ar] .cbr-card{direction:rtl;text-align:right}
@media(max-width:700px){#cbrBtn span{display:none}#cbrBtn{padding:0 12px}}`;
function addCss() { if (!document.getElementById('cbrCss')) document.head.appendChild(el('style', { id: 'cbrCss' }, [css])); }

/* ---------- the recording ---------- */
let rec = null;          // { mr, streams, chunks, started, pausedFor, pausedAt, type, ctx }
let tick = null, bar = null, btn = null, spot = null, resuming = 0;
const listeners = new Set();
const notify = () => listeners.forEach(f => { try { f(); } catch (e) { /* ignore */ } });

function pickType() {
  const list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4',
    'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  for (const t of list) { try { if (MediaRecorder.isTypeSupported(t)) return t; } catch (e) { /* ignore */ } }
  return '';
}
function stopAll(streams) { (streams || []).forEach(s => s && s.getTracks().forEach(t => { try { t.stop(); } catch (e) { /* ignore */ } })); }
function elapsed() {
  if (!rec) return 0;
  const now = rec.pausedAt || Date.now();
  return now - rec.started - rec.pausedFor;
}

async function begin(o) {
  if (rec) return;
  let screen, mic = null, notes = [];
  try {
    screen = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: { ideal: 30, max: 30 }, width: { max: 1920 }, height: { max: 1080 } },
      audio: o.sound ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false } : false,
      selfBrowserSurface: 'include', systemAudio: o.sound ? 'include' : 'exclude', surfaceSwitching: 'include'
    });
  } catch (e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return; // the teacher pressed Cancel
    throw new Error('The screen could not be recorded (' + (e && e.message || e) + ').');
  }
  if (o.mic) {
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { notes.push('The microphone could not be used, so this video has no voice. Check that the browser is allowed to use the microphone.'); }
  }
  if (o.sound && !screen.getAudioTracks().length) notes.push('There is no computer sound in this video. To include it, choose “Entire screen” or a browser tab and tick “Share audio”.');

  // Mix the computer sound and the microphone into one sound track.
  const tracks = [screen.getVideoTracks()[0]];
  const sources = [screen, mic].filter(s => s && s.getAudioTracks().length);
  let ctx = null;
  if (sources.length === 1) tracks.push(sources[0].getAudioTracks()[0]);
  else if (sources.length > 1) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const dest = ctx.createMediaStreamDestination();
    sources.forEach(s => ctx.createMediaStreamSource(s).connect(dest));
    tracks.push(dest.stream.getAudioTracks()[0]);
  }

  if (btn) btn.hidden = true;
  if (o.countdown) {
    const ok = await countdown(3, () => screen.getVideoTracks()[0].readyState === 'ended');
    if (!ok) { stopAll([screen, mic]); if (ctx) ctx.close(); if (btn) btn.hidden = false; return; }
  } else await new Promise(r => setTimeout(r, 400)); // the button leaves the screen first

  const type = pickType();
  const mr = new MediaRecorder(new MediaStream(tracks), Object.assign({ videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 }, type ? { mimeType: type } : {}));
  rec = { mr, streams: [screen, mic], chunks: [], started: Date.now(), pausedFor: 0, pausedAt: 0, type: mr.mimeType || type || 'video/webm', ctx, notes };
  mr.ondataavailable = e => { if (e.data && e.data.size) rec.chunks.push(e.data); };
  mr.onstop = finish;
  screen.getVideoTracks()[0].addEventListener('ended', () => stop()); // the browser's own "Stop sharing" button
  mr.start(1000);
  tick = setInterval(paint, 500);
  PAGE ? showBar() : showSpot(); notify();
}
function pause() {
  if (!rec) return;
  if (rec.mr.state === 'recording') { rec.mr.pause(); rec.pausedAt = Date.now(); if (!PAGE) showBar(); } // paused first, then the bar appears
  else if (rec.mr.state === 'paused') {
    if (!PAGE) { // the bar leaves the screen first, then the recording goes on
      if (resuming) return; hideBar(); if (btn) btn.hidden = true;
      const r = rec; resuming = setTimeout(() => { resuming = 0; if (rec === r && r.mr.state === 'paused') { goOn(); showSpot(); } }, 400); return;
    }
    goOn();
  }
  paint(); notify();
}
function goOn() { rec.mr.resume(); rec.pausedFor += Date.now() - rec.pausedAt; rec.pausedAt = 0; notify(); }
function stop() { if (rec && rec.mr.state !== 'inactive') rec.mr.stop(); }
function finish() {
  const r = rec; rec = null;
  clearInterval(tick); tick = null; clearTimeout(resuming); resuming = 0; hideSpot();
  stopAll(r.streams); if (r.ctx) r.ctx.close();
  hideBar(); notify();
  const blob = new Blob(r.chunks, { type: r.type.split(';')[0] });
  const ms = (r.pausedAt || Date.now()) - r.started - r.pausedFor;
  if (!blob.size) { message('The recording is empty', 'Nothing was recorded. Please try again.'); return; }
  result(blob, ms, r.notes);
}

/* ---------- screens ---------- */
function overlay(card, onClose) {
  const ov = el('div', { class: 'cbr-ov', role: 'dialog', 'aria-modal': 'true' }, [card]);
  const close = () => { ov.remove(); document.removeEventListener('keydown', key, true); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); onClose ? onClose(close) : close(); } };
  document.addEventListener('keydown', key, true);
  ov.addEventListener('pointerdown', e => { if (e.target === ov) onClose ? onClose(close) : close(); });
  document.body.appendChild(ov);
  return close;
}
function message(title, text) {
  const card = el('div', { class: 'cbr-card' }, [el('h2', { text: title }), el('p', { text })]);
  const close = overlay(card);
  card.appendChild(el('button', { class: 'cbr-btn cbr-pri', type: 'button', text: 'Close', onclick: () => close() }));
}
function check(key, label, help, def) {
  const box = el('input', { type: 'checkbox' }); box.checked = opt.get(key, def);
  box.addEventListener('change', () => opt.set(key, box.checked));
  return { box, node: el('label', { class: 'cbr-check' }, [box, el('span', {}, [label, el('small', { text: help })])]) };
}
function optionsForm(onStart) {
  const sound = check('sound', 'Computer sound', 'Sound from videos and websites you play.', true);
  const mic = check('mic', 'My microphone', 'Your voice while you explain.', true);
  const cd = check('countdown', 'Count down 3, 2, 1 before starting', 'Gives you a moment to get ready.', true);
  const err = el('div', { class: 'cbr-msg', hidden: true });
  const go = el('button', { class: 'cbr-btn cbr-red', type: 'button', text: '⏺ Choose what to record', onclick: async () => {
    err.hidden = true;
    const o = { sound: sound.box.checked, mic: mic.box.checked, countdown: cd.box.checked };
    if (onStart) onStart();
    try { await begin(o); } catch (e) { if (btn && !rec) btn.hidden = false; err.textContent = e.message; err.hidden = false; if (PAGE) return; message('Recording did not start', e.message); }
  } });
  return { nodes: [sound.node, mic.node, cd.node, err, go], go };
}
function setup() {
  if (rec) return;
  if (!CAN) { message('Screen recording is not available here', 'Please open the board in Chrome or Edge on a computer. Phones and iPads cannot record the screen from a web page.'); return; }
  let close;
  const f = optionsForm(() => close());
  const card = el('div', { class: 'cbr-card' }, [
    el('h2', { text: 'Record your screen' }),
    el('p', { text: 'Next, the browser asks what to record: the entire screen, one window, or this tab. The video is saved on this computer only.' }),
    el('p', { class: 'cbr-small', text: 'The buttons are hidden while you record, so they never appear in the video. To pause or stop, click the bottom right corner of the board, or use the browser’s “Stop sharing” button.' }),
    ...f.nodes,
    el('button', { class: 'cbr-btn', type: 'button', text: 'Cancel', onclick: () => close() })
  ]);
  close = overlay(card);
  f.go.focus();
}
function countdown(n, cancelled) {
  return new Promise(res => {
    const b = el('b'); const box = el('div', { class: 'cbr-count', 'aria-live': 'assertive' }, [b]);
    document.body.appendChild(box);
    const tip = PAGE ? null : el('div', { id: 'cbrTip', text: 'To stop, click here' }); if (tip) document.body.appendChild(tip);
    const gone = () => { box.remove(); if (tip) tip.remove(); };
    const step = () => {
      if (cancelled()) { gone(); res(false); return; }
      if (n === 0) { gone(); setTimeout(() => res(true), 400); return; } // let the number and the tip leave the screen first
      b.textContent = n--; setTimeout(step, 1000);
    };
    step();
  });
}
function fileName(type) {
  const d = new Date();
  const ext = /mp4/.test(type) ? 'mp4' : 'webm';
  return `Screen recording ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}-${pad(d.getMinutes())}.${ext}`;
}
function result(blob, ms, notes) {
  const url = URL.createObjectURL(blob);
  const name = fileName(blob.type);
  let saved = false;
  const video = el('video', { src: url, controls: true, playsinline: true, preload: 'metadata' });
  const kids = [
    el('h2', { text: 'Your recording is ready' }),
    video,
    el('p', { class: 'cbr-small', text: clock(ms) + ' · ' + mb(blob.size) + ' · ' + name.split('.').pop().toUpperCase(), 'data-i18n-skip': true })
  ];
  (notes || []).forEach(t => kids.push(el('div', { class: 'cbr-msg info', text: t })));
  kids.push(el('p', { class: 'cbr-small', text: 'It is not saved yet. Press “Download” to keep it in your Downloads folder.' }));
  const card = el('div', { class: 'cbr-card wide' }, kids);
  const done = () => { video.pause(); close(); setTimeout(() => URL.revokeObjectURL(url), 60000); };
  const ask = c => { if (saved || confirm('Close without downloading? The recording will be lost.')) done(); };
  const close = overlay(card, ask);
  const dl = el('button', { class: 'cbr-btn cbr-pri', type: 'button', text: '⬇ Download', onclick: () => {
    const a = el('a', { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove();
    saved = true; dl.textContent = '✓ Downloaded';
  } });
  card.appendChild(el('div', { class: 'cbr-row' }, [
    dl,
    el('button', { class: 'cbr-btn', type: 'button', text: 'Record again', onclick: () => { if (saved || confirm('Record again without downloading? This recording will be lost.')) { done(); PAGE ? null : setup(); } } }),
    el('button', { class: 'cbr-btn', type: 'button', text: 'Close', onclick: ask })
  ]));
  dl.focus();
}

/* ---------- the small button and the recording bar ---------- */
function paint() {
  if (!bar || !rec) return;
  bar.querySelector('.t').textContent = clock(elapsed());
  const p = rec.mr.state === 'paused';
  bar.classList.toggle('paused', p);
  bar.querySelector('.p').textContent = p ? '▶ Resume' : '❚❚ Pause';
}
function showSpot() { // the invisible place to click while recording
  if (btn) btn.hidden = true; hideSpot();
  spot = el('button', { id: 'cbrSpot', type: 'button', 'aria-label': 'Pause or stop the recording', onclick: pause });
  document.body.appendChild(spot);
}
function hideSpot() { if (spot) { spot.remove(); spot = null; } }
function showBar() {
  if (btn) btn.hidden = true; hideSpot();
  if (bar) bar.remove();
  bar = el('div', { id: 'cbrBar', role: 'toolbar', 'aria-label': 'Recording' }, [
    el('i'), el('span', { class: 't', 'data-i18n-skip': true, 'aria-live': 'off', text: '0:00' }),
    el('button', { class: 'p', type: 'button', text: '❚❚ Pause', onclick: pause }),
    el('button', { class: 'stop', type: 'button', text: '■ Stop', onclick: stop })
  ]);
  document.body.appendChild(bar);
  paint();
}
function hideBar() { if (bar) { bar.remove(); bar = null; } if (btn) btn.hidden = false; }
window.addEventListener('beforeunload', e => { if (rec) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- the stand-alone page ---------- */
function pageApp(root) {
  const f = CAN ? optionsForm() : null;
  const status = el('div', { class: 'cbr-msg info', hidden: true });
  const card = el('div', { class: 'cbr-card' }, [
    el('h2', { text: 'Record your screen' }),
    el('p', { text: 'Record the entire screen, one window or a browser tab, with sound and your voice. Videos are saved on this computer only.' }),
    ...(f ? f.nodes : [el('div', { class: 'cbr-msg', text: 'Please open this page in Chrome or Edge on a computer. Phones and iPads cannot record the screen from a web page.' })]),
    status
  ]);
  root.appendChild(card);
  listeners.add(() => {
    if (f) f.go.disabled = !!rec;
    status.hidden = !rec;
    status.textContent = rec ? 'Recording… use the red bar at the bottom right, or the browser’s “Stop sharing” button, to finish.' : '';
  });
}

function start() {
  addCss();
  if (PAGE) { const root = document.getElementById('recApp'); if (root) pageApp(root); return; }
  if (!CAN || matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) return; // phones and tablets
  btn = el('button', { id: 'cbrBtn', type: 'button', title: 'Press to record your screen', onclick: setup }, [el('i'), el('span', { text: 'Record screen' })]);
  document.body.appendChild(btn);
}
window.CBRecorder = { open: setup, stop, get recording() { return !!rec; } };
if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
