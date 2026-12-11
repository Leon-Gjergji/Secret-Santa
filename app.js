const NAMES = ['Ajsela','Arjon','Atida','Edona','Ester','Gridi','Jorik','Leon','Lek','Omar','Orest','Regis','Rei','Ron','Samuel','Sara','Serina','Suisa','Xhoana','Zhaklina'];
const $ = id => document.getElementById(id);
const COLS = ['#ff3b3b','#ffcf4a','#3bff7a','#4ab8ff','#ff7ae0'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Dekorimet ----------
$('bulbs').innerHTML = Array.from({ length: 24 }, (_, i) =>
  `<i class="bulb" style="color:${COLS[i % 5]};background:${COLS[i % 5]};--d:${(i % 5) * .25}s;--y:${8 + Math.abs(Math.sin(i * 1.31)) * 14}px"></i>`).join('');

$('orns').innerHTML = [['#ffcf4a',60],['#2fa36b',110],['#fff8f0',40],['#4ab8ff',90],['#ffcf4a',130],['#ff7ae0',70],['#2fa36b',50]]
  .map(([c, l]) => `<svg width="34" height="${l + 40}" class="orn" style="--d:${Math.random() * 2}s">
    <line x1="17" y1="0" x2="17" y2="${l}" stroke="#ffcf4a" stroke-width="1.5"/>
    <rect x="12" y="${l - 2}" width="10" height="7" fill="#c9a43a"/>
    <circle cx="17" cy="${l + 19}" r="15" fill="${c}"/>
    <circle cx="11" cy="${l + 13}" r="4" fill="#fff" opacity=".6"/></svg>`).join('');

const TL = [[150,170],[200,190],[250,165],[115,265],[170,290],[230,295],[290,268],[85,385],[140,405],[200,415],[260,405],[320,380],[200,120],[175,240],[225,245],[120,350],[280,350]];
$('tlights').innerHTML = TL.map(([x, y], i) =>
  `<circle class="tl" cx="${x}" cy="${y}" r="9" fill="${COLS[i % 5]}" style="color:${COLS[i % 5]};--d:${(i % 4) * .3}s"/>`).join('');

// ---------- Numërimi deri në Krishtlindje ----------
function countdown() {
  const now = new Date();
  let xmas = new Date(now.getFullYear(), 11, 25);
  if (now - xmas > 864e5) xmas = new Date(now.getFullYear() + 1, 11, 25);
  const s = Math.max(0, Math.floor((xmas - now) / 1000));
  $('cd-d').textContent = Math.floor(s / 86400);
  $('cd-h').textContent = Math.floor(s % 86400 / 3600);
  $('cd-m').textContent = Math.floor(s % 3600 / 60);
  $('cd-s').textContent = s % 60;
}
countdown();
setInterval(countdown, 1000);

// ---------- Bora + konfetit ----------
const snow = $('snow'), sx = snow.getContext('2d');
const conf = $('conf'), cx = conf.getContext('2d');
let flakes = [], bits = [];

function resize() {
  snow.width = conf.width = innerWidth;
  snow.height = conf.height = innerHeight;
  flakes = Array.from({ length: Math.min(160, innerWidth / 6) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: 1 + Math.random() * 3.5, s: .4 + Math.random() * 1.3, w: Math.random() * 6
  }));
}
addEventListener('resize', resize);
resize();

function loop() {
  sx.clearRect(0, 0, snow.width, snow.height);
  sx.fillStyle = 'rgba(255,255,255,.85)';
  for (const f of flakes) {
    f.y += f.s; f.w += .02; f.x += Math.sin(f.w) * .6;
    if (f.y > snow.height) { f.y = -5; f.x = Math.random() * snow.width; }
    sx.beginPath(); sx.arc(f.x, f.y, f.r, 0, 7); sx.fill();
  }
  cx.clearRect(0, 0, conf.width, conf.height);
  bits = bits.filter(b => b.y < conf.height + 20);
  for (const b of bits) {
    b.vy += .25; b.x += b.vx; b.y += b.vy; b.a += b.va;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a);
    cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    cx.restore();
  }
  requestAnimationFrame(loop);
}
if (!reduce) loop();

function confetti() {
  if (reduce) return;
  for (let i = 0; i < 180; i++) {
    const a = Math.random() * 6.28, v = 6 + Math.random() * 12;
    bits.push({ x: innerWidth / 2, y: innerHeight / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6,
      a: 0, va: Math.random() * .4 - .2, s: 8 + Math.random() * 8, c: [...COLS, '#fff'][i % 6] });
  }
}

// ---------- Zgjedhja e emrit ----------
let me = null;
$('names').innerHTML = NAMES.map(n => `<button type="button" data-n="${n}" aria-pressed="false">${n}</button>`).join('');

$('names').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  me = b.dataset.n;
  for (const x of $('names').children) x.setAttribute('aria-pressed', x === b);
  $('go').disabled = false;
  $('go').textContent = me + ', tërhiq emrin!';
});

async function loadStatus() {
  try {
    const { drawn } = await (await fetch('/api/status')).json();
    for (const b of $('names').children) b.classList.toggle('done', drawn.includes(b.dataset.n));
  } catch {}
}
loadStatus();
setInterval(loadStatus, 10000);

// ---------- Tërheqja ----------
async function draw() {
  if (!me) return;
  $('go').disabled = true;
  $('err').textContent = '';
  $('result').style.display = 'none';
  $('names').style.pointerEvents = 'none';

  let data;
  try {
    const res = await fetch('/api/draw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: me })
    });
    const text = await res.text();
    try { data = JSON.parse(text); } catch { throw new Error('Serveri ktheu gabim (' + res.status + ')'); }
    if (!res.ok) throw new Error(data.error);
  } catch (e) {
    $('err').textContent = 'Diçka shkoi keq: ' + (e.message || 'provo përsëri');
    $('go').disabled = false;
    $('names').style.pointerEvents = '';
    return;
  }

  // rrota e emrave
  const others = NAMES.filter(n => n !== me);
  const list = Array.from({ length: 34 }, () => others[Math.floor(Math.random() * others.length)]);
  list.push(data.receiver);
  const reel = $('reel');
  reel.innerHTML = list.map(n => `<div>${n}</div>`).join('');
  $('reelwrap').style.display = 'block';
  reel.style.transition = 'none';
  reel.style.transform = 'translateY(0)';
  $('reelwrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  reel.offsetHeight;
  const dur = reduce ? 0 : 3800;
  reel.style.transition = `transform ${dur}ms cubic-bezier(.12,.75,.12,1)`;
  reel.style.transform = `translateY(-${(list.length - 1) * 96}px)`;

  setTimeout(() => {
    $('restext').textContent = data.already
      ? `${me}, ti ke tërhequr tashmë. Personi yt është:`
      : `${me}, ti i bën dhuratë:`;
    $('who').textContent = data.receiver;
    $('reelwrap').style.display = 'none';
    $('result').style.display = 'block';
    $('names').style.pointerEvents = '';
    $('result').scrollIntoView({ behavior: 'smooth', block: 'center' });
    confetti();
    loadStatus();
  }, dur + 150);
}
$('go').addEventListener('click', draw);

$('again').addEventListener('click', () => {
  $('result').style.display = 'none';
  me = null;
  for (const x of $('names').children) x.setAttribute('aria-pressed', 'false');
  $('go').disabled = true;
  $('go').textContent = 'Zgjidh emrin tënd fillimisht';
});

// ---------- Paneli i fshehtë (5 klikime mbi yll) ----------
let clicks = [], adminCode = '';
$('star').addEventListener('click', () => {
  const now = Date.now();
  clicks = clicks.filter(t => now - t < 3000);
  clicks.push(now);
  if (clicks.length >= 5) { clicks = []; openModal(); }
});

function openModal() {
  $('modal').hidden = false;
  $('msg').textContent = '';
  if (adminCode) loadPairs(); else $('code').focus();
}
$('close').addEventListener('click', () => $('modal').hidden = true);

async function admin(action) {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: adminCode, action })
  });
  let data;
  try { data = await res.json(); } catch { throw new Error('Serveri ktheu gabim (' + res.status + ')'); }
  if (!res.ok) throw new Error(data.error);
  return data;
}

async function loadPairs() {
  try {
    const { pairs } = await admin('pairs');
    $('login').hidden = true;
    $('reset').hidden = false;
    $('pairs').innerHTML = NAMES.map((n, i) => pairs[n]
      ? `<div class="pair" style="--d:${(i % 7) * .08}s"><b>${n}</b>→<span>${pairs[n]}</span></div>`
      : `<div class="pair wait" style="--d:${(i % 7) * .08}s"><b>${n}</b>→<span>ende jo</span></div>`).join('');
    confetti();
  } catch (e) {
    adminCode = '';
    $('msg').textContent = e.message;
  }
}

$('enter').addEventListener('click', () => { adminCode = $('code').value; $('code').value = ''; loadPairs(); });
$('code').addEventListener('keydown', e => { if (e.key === 'Enter') $('enter').click(); });

let resetArmed = false;
$('reset').addEventListener('click', async () => {
  if (!resetArmed) {
    resetArmed = true;
    $('reset').textContent = 'Je i sigurt? Kliko përsëri për t\'i fshirë të gjitha';
    return;
  }
  resetArmed = false;
  $('reset').textContent = 'Fshi të gjitha tërheqjet';
  try { await admin('reset'); $('msg').textContent = 'U fshinë të gjitha.'; loadPairs(); loadStatus(); }
  catch (e) { $('msg').textContent = e.message; }
});
