'use strict';
const $ = id => document.getElementById(id);
const N = GRID.length, sol = GRID.join('').split(''), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cell = [], words = [], at = sol.map(() => ({}));
let cur = 0, dir = 'A', secs = 0, playing = false, done = false, nagged = false;
let mine = sol.map(() => ''), shown = sol.map(() => false);
const KEY = 'crossword-v2-' + GRID.join('').length + sol.slice(0, 8).join('');
try { localStorage.removeItem('crossword-' + GRID.join('').length + sol.slice(0, 8).join('')); } catch {}   // drop progress saved before v2
if (location.search === '?reset') { try { localStorage.removeItem(KEY); } catch {} history.replaceState(null, '', location.pathname); }   // open with ?reset to start over
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ mine, shown, secs, done })); } catch {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.mine.length === sol.length) ({ mine, shown, secs, done } = s); } catch {}

/* number the grid */
const open = (r, c) => r >= 0 && c >= 0 && r < N && c < N && sol[r * N + c] !== '#';
let num = 0; const nums = {};
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
  if (!open(r, c)) continue; const a = !open(r, c - 1) && open(r, c + 1), d = !open(r - 1, c) && open(r + 1, c); if (!a && !d) continue;
  nums[r * N + c] = ++num;
  for (const [yes, k, dr, dc] of [[a, 'A', 0, 1], [d, 'D', 1, 0]]) if (yes) {
    const cells = []; for (let y = r, x = c; open(y, x); y += dr, x += dc) cells.push(y * N + x);
    const text = cells.map(i => sol[i]).join(''), w = { n: num, dir: k, cells, text, clue: CLUES[text] || '(no clue)' }; words.push(w); cells.forEach(i => at[i][k] = w);
  }
}
words.sort((a, b) => a.dir < b.dir ? -1 : a.dir > b.dir ? 1 : a.n - b.n);
const word = () => at[cur][dir] || at[cur][dir === 'A' ? 'D' : 'A'];
const full = w => w.cells.every(i => mine[i]);

/* build the page */
document.documentElement.style.setProperty('--n', N);
sol.forEach((ch, i) => {
  const e = document.createElement('div'); e.className = 'c' + (ch === '#' ? ' x' : ''); if (ch !== '#') { e.setAttribute('role', 'gridcell'); if (nums[i]) e.innerHTML = `<i>${nums[i]}</i>`; e.append(document.createElement('span')); e.onclick = () => { if (done) return; if (cur === i && at[i].A && at[i].D) dir = dir === 'A' ? 'D' : 'A'; cur = i; paint(); }; }
  $('board').append(e); cell.push(e);
});
['QWERTYUIOP', 'ASDFGHJKL', '+ZXCVBNM<'].forEach(row => {
  const d = document.createElement('div');
  for (const k of row) {
    const b = document.createElement('button'); b.type = 'button';
    if (k === '<') { b.className = 'wide'; b.setAttribute('aria-label', 'Delete'); b.innerHTML = '<svg viewBox="0 0 28 20"><path d="M9 2h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H9L2 10z M13 7l7 6 M20 7l-7 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; }
    else if (k === '+') { b.className = 'wide'; b.setAttribute('aria-label', 'Switch between across and down'); b.innerHTML = '<svg viewBox="0 0 26 26"><path d="M3 9h18l-5-5M23 17H5l5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; }
    else b.textContent = k;
    b.onpointerdown = e => { e.preventDefault(); press(k); }; b.onclick = e => { if (e.detail === 0) press(k); }; d.append(b);
  }
  $('keys').append(d);
});
for (const [k, title] of [['A', 'Across'], ['D', 'Down']]) {
  const s = document.createElement('section'); s.innerHTML = `<h2>${title}</h2>`;
  words.filter(w => w.dir === k).forEach(w => { const b = w.li = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${w.n}</b><span></span>`; b.lastChild.textContent = w.clue; b.onclick = () => go(w); s.append(b); });
  $('lists').append(s);
}

function paint() {
  const w = word(); dir = w.dir;
  cell.forEach((e, i) => { if (sol[i] === '#') return; e.lastElementChild.textContent = mine[i]; e.classList.toggle('word', !done && w.cells.includes(i)); e.classList.toggle('here', !done && i === cur); e.classList.toggle('shown', shown[i]); e.setAttribute('aria-label', `row ${(i / N | 0) + 1} column ${i % N + 1} ${mine[i] || 'blank'}`); });
  $('clue').innerHTML = `<b>${w.n}${w.dir}</b>`; $('clue').append(w.clue);
  words.forEach(x => { x.li.classList.toggle('on', x === w); x.li.classList.toggle('done', full(x)); });
  if (w.li.offsetParent) { const s = w.li.parentNode; s.scrollTop = Math.max(0, w.li.offsetTop - s.offsetTop - s.clientHeight / 2); }
}
function go(w) { dir = w.dir; cur = w.cells.find(i => !mine[i]) ?? w.cells[0]; paint(); }
function hop(step) {
  const i = words.indexOf(word()), blank = words.some(w => !full(w));
  for (let k = 1; k <= words.length; k++) { const w = words[(i + step * k + words.length * 2) % words.length]; if (!blank || !full(w)) return go(w); }
}
function press(k) {
  if (done || !playing) return; const w = word(), p = w.cells.indexOf(cur);
  if (k === '+') { if (at[cur].A && at[cur].D) dir = dir === 'A' ? 'D' : 'A'; return paint(); }
  if (k === '<') { if (mine[cur] && !shown[cur]) mine[cur] = ''; else if (p > 0) { cur = w.cells[p - 1]; if (!shown[cur]) mine[cur] = ''; } cell[cur].classList.remove('bad'); save(); return paint(); }
  const wasFull = full(w); if (!shown[cur]) mine[cur] = k; cell[cur].classList.remove('bad'); save();
  if (finished()) return;
  if (!wasFull && full(w)) words.every(full) ? paint() : hop(1); else { const later = w.cells.slice(p + 1).find(i => !mine[i]) ?? w.cells.find(i => !mine[i]); cur = wasFull ? w.cells[Math.min(p + 1, w.cells.length - 1)] : later; paint(); }
}
function arrow(dr, dc) {
  const want = dr ? 'D' : 'A'; if (dir !== want && at[cur][want]) { dir = want; return paint(); }
  let r = cur / N | 0, c = cur % N; do { r += dr; c += dc; } while (r >= 0 && c >= 0 && r < N && c < N && !open(r, c)); if (open(r, c)) { cur = r * N + c; paint(); }
}
addEventListener('keydown', e => {
  if (!playing || done || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
  if (/^[a-z]$/i.test(k)) press(k.toUpperCase()); else if (k === 'Backspace') press('<'); else if (k === 'Tab') { hop(e.shiftKey ? -1 : 1); }
  else if (k === ' ') press('+'); else if (k.startsWith('Arrow')) arrow({ ArrowUp: -1, ArrowDown: 1 }[k] || 0, { ArrowLeft: -1, ArrowRight: 1 }[k] || 0); else return;
  e.preventDefault();
});
$('prev').onclick = () => hop(-1); $('next').onclick = () => hop(1); $('clue').onclick = () => press('+');
let tt; function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2400); }
$('check').onclick = () => { if (done) return; let bad = 0; mine.forEach((m, i) => { const b = m && m !== sol[i]; cell[i].classList.toggle('bad', !!b); if (b) bad++; }); toast(bad ? `${bad} to fix` : mine.some(Boolean) ? 'All good so far!' : 'Nothing to check yet'); };
$('reveal').onclick = () => { if (done) return; word().cells.forEach(i => { if (mine[i] !== sol[i]) { mine[i] = sol[i]; shown[i] = true; } cell[i].classList.remove('bad'); }); save(); if (!finished()) hop(1); };

/* the ending */
const clock = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, wait = ms => new Promise(r => setTimeout(r, ms));
function finished() {
  if (sol.some((s, i) => s !== '#' && !mine[i])) return false;
  if (sol.some((s, i) => s !== '#' && mine[i] !== s)) { if (!nagged) toast("So close! Something's not right yet. Try Check."); nagged = true; setTimeout(() => nagged = false, 2500); return false; }
  done = true; playing = false; save(); finale(); return true;
}
async function finale() {
  paint(); $('clue').textContent = 'You solved it! Now read the message…'; tune(); await wait(900);
  for (const m of MESSAGE) { const w = words.find(x => x.text === m); for (const i of w.cells) { cell[i].classList.add('msg'); note(440 + i * 6); await wait(calm ? 10 : 85); } await wait(calm ? 100 : 420); }
  await wait(1500); front();
}
function front() {
  $('game').hidden = true; $('cover').hidden = true; $('paper').hidden = false; scrollTo(0, 0); $('solved').textContent = clock(secs);
  $('figure').replaceChildren(...SAY.map(line => { const d = document.createElement('div'); [...line].forEach(ch => { const s = document.createElement('span'); if (ch === ' ') s.style.cssText = 'width:9px;background:none;border:0'; s.textContent = ch; d.append(s); }); return d; }));
  setTimeout(confetti, calm ? 0 : 900);
}
$('back').onclick = () => { $('paper').hidden = true; $('game').hidden = false; paint(); MESSAGE.forEach(m => words.find(x => x.text === m).cells.forEach(i => cell[i].classList.add('msg'))); $('clue').textContent = 'Solved in ' + clock(secs) + '. Tap here to go back.'; $('clue').onclick = front; $('prev').onclick = $('next').onclick = front; };

let ac; const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} };
function note(f, t = 0, len = .16, v = .05) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + len); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len); }
const tune = () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .35, .09));
function confetti() {
  const c = $('confetti'), g = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; c.width = W * d; c.height = H * d; g.scale(d, d);
  const cols = ['#ffda00', '#a7d8ff', '#6493e6', '#000', '#fff', '#b5e352', '#ff8fb1'], L = 'FREEGAMES';
  let bits = Array.from({ length: calm ? 25 : 130 }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * .9, v: 90 + Math.random() * 140, s: 12 + Math.random() * 12, r: Math.random() * 6, w: Math.random() * 3 - 1.5, c: cols[Math.random() * cols.length | 0], t: L[Math.random() * L.length | 0] }));
  let last = performance.now(); (function f(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; g.clearRect(0, 0, W, H);
    for (const b of bits) { b.y += b.v * dt; b.r += b.w * dt; b.x += Math.sin(b.y / 60) * 22 * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 2, b.s, b.s); g.strokeStyle = '#000'; g.strokeRect(-b.s / 2, -b.s / 2, b.s, b.s); g.fillStyle = b.c === '#000' ? '#fff' : '#000'; g.font = `600 ${b.s * .75}px Franklin, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.t, 0, 1); g.restore(); }
    bits = bits.filter(b => b.y < H + 30); if (bits.length) requestAnimationFrame(f); else g.clearRect(0, 0, W, H); })(last);
}

/* start */
const day = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
$('today').textContent = day; $('pdate').textContent = day.replace(/^\w+, /, '');
if (mine.some(Boolean)) $('play').textContent = done ? 'See the news' : 'Keep playing';
$('play').onclick = () => { wake(); if (done) return front(); $('cover').hidden = true; $('game').hidden = false; playing = true; const f = words.find(w => !full(w)) || words[0]; go(f); };
setInterval(() => { if (playing && !document.hidden) { secs++; $('time').textContent = clock(secs); if (secs % 5 === 0) save(); } }, 1000); $('time').textContent = clock(secs);
if (location.search === '?win') { secs = secs || 312; front(); }      // peek at the front page without solving
