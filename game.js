const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

// ---------- الحفظ ----------
const KEY = 'jox-racer';
const save = {
  coins: 0, best: 0, owned: [0], car: 0,
  settings: { sfx: true, music: true, volume: 60, move: 'lane', steer: 6, level: 'normal', vibrate: true },
};
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old) Object.assign(save, old, { settings: { ...save.settings, ...old.settings } });
} catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
Sound.settings = save.settings;

// ---------- الشاشة ----------
const canvas = $('#game');
const ctx = canvas.getContext('2d');
const W = 400;            // عرض منطقي ثابت
let H = 700;
function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  H = W * rect.height / rect.width;
  ctx.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
}
window.addEventListener('resize', resize);

// ---------- حالة اللعبة ----------
const ROAD_X = 40, LANE_W = 80, LANES = 4;
const laneX = (i) => ROAD_X + LANE_W * i + LANE_W / 2;
const LEVELS = {
  easy:   { speed: 260, max: 520, gap: 1.0,  fill: 0.45 },
  normal: { speed: 330, max: 700, gap: 0.78, fill: 0.65 },
  hard:   { speed: 420, max: 880, gap: 0.62, fill: 0.85 },
};
let state = 'menu';
let lane, x, speed, distance, earned, things, nextRow, safeLane, road = 0, held = 0, last = 0;

const playerY = () => H - 175;

function show(...ids) {
  $$('.screen').forEach((s) => s.classList.toggle('active', ids.includes(s.id)));
}

function updateUI() {
  $$('.coins').forEach((e) => (e.textContent = save.coins));
  $('#best').textContent = save.best;
  $('#carName').textContent = CARS[save.car].name;
}

function start() {
  resize();
  state = 'play';
  lane = 1; x = laneX(1); safeLane = 1; held = 0;
  speed = LEVELS[save.settings.level].speed;
  distance = 0; earned = 0; things = []; nextRow = 200;
  show('hud');
  updateUI();
  $('#score').textContent = 0;
  Sound.init();
  Sound.startMusic();
}

// كل صف فيه دايماً حارة فاضية قريبة من اللي قبلها، فمفيش موقف مستحيل
function spawnRow() {
  const level = LEVELS[save.settings.level];
  const options = [safeLane - 1, safeLane, safeLane + 1].filter((i) => i >= 0 && i < LANES);
  safeLane = options[Math.floor(Math.random() * options.length)];
  const blocked = [...Array(LANES).keys()].filter((i) => i !== safeLane).sort(() => Math.random() - 0.5);
  let count = 1;
  for (let i = 1; i < blocked.length; i++) if (Math.random() < level.fill) count++;
  const kinds = ['car', 'car', 'cone', 'rock', 'barrier', 'oil'];
  blocked.slice(0, count).forEach((i) => {
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    things.push({
      kind, x: laneX(i), y: -80,
      h: kind === 'car' ? 90 : 46,
      look: CARS[Math.floor(Math.random() * 22)],
    });
  });
  if (Math.random() < 0.7) things.push({ kind: 'coin', x: laneX(safeLane), y: -80, h: 30 });
}

function steer(dir) {
  if (state !== 'play' || save.settings.move !== 'lane') return;
  const next = Math.max(0, Math.min(LANES - 1, lane + dir));
  if (next !== lane) { lane = next; Sound.play('move'); }
}

function update(dt) {
  const level = LEVELS[save.settings.level];
  speed = Math.min(level.max, speed + dt * 7);
  road += speed * dt;
  distance += speed * dt / 40;
  $('#score').textContent = Math.floor(distance);

  const move = (250 + save.settings.steer * 70) * dt;
  if (save.settings.move === 'lane') {
    const d = laneX(lane) - x;
    x += Math.sign(d) * Math.min(Math.abs(d), move);
  } else {
    x = Math.max(laneX(0), Math.min(laneX(LANES - 1), x + held * move * 0.8));
  }

  nextRow -= speed * dt;
  if (nextRow <= 0) {
    spawnRow();
    nextRow = speed * level.gap * 0.55 + 150;
  }

  const [cw, ch] = SHAPES[CARS[save.car].type];
  const py = playerY();
  for (const t of things) {
    t.y += speed * dt;
    const dx = Math.abs(t.x - x), dy = Math.abs(t.y - py);
    if (t.kind === 'coin') {
      if (!t.taken && dx < 40 && dy < ch / 2 + 15) {
        t.taken = true;
        earned += 10; save.coins += 10;
        Sound.play('coin');
        updateUI();
        persist();
      }
    } else if (dx < cw / 2 + 16 && dy < (ch + t.h) / 2 - 10) {
      return crash();
    }
  }
  things = things.filter((t) => t.y < H + 100 && !t.taken);
}

function crash() {
  state = 'over';
  Sound.stopMusic();
  Sound.play('crash');
  if (save.settings.vibrate && navigator.vibrate) navigator.vibrate(250);
  const score = Math.floor(distance);
  const record = score > save.best;
  if (record) save.best = score;
  persist();
  updateUI();
  $('#finalScore').textContent = score;
  $('#earned').textContent = earned;
  $('#record').textContent = record ? '🎉 رقم قياسي جديد!' : '';
  show('over');
}

// ---------- الرسم ----------
function drawRoad() {
  // لون الأرض بيتغير كل 500 متر
  const themes = ['#2d9d3a', '#d99a45', '#4a4e9c', '#8fd3e8', '#9b2c77'];
  ctx.fillStyle = themes[Math.floor((distance || 0) / 500) % themes.length];
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#33343f';
  ctx.fillRect(ROAD_X, 0, LANE_W * LANES, H);

  for (let y = (road % 40) - 40; y < H; y += 40) {
    ctx.fillStyle = '#ff2e4d';
    ctx.fillRect(ROAD_X - 8, y, 8, 20);
    ctx.fillRect(W - ROAD_X, y, 8, 20);
    ctx.fillStyle = '#fff';
    ctx.fillRect(ROAD_X - 8, y + 20, 8, 20);
    ctx.fillRect(W - ROAD_X, y + 20, 8, 20);
  }
  ctx.fillStyle = '#ffffffaa';
  for (let i = 1; i < LANES; i++)
    for (let y = (road % 80) - 80; y < H; y += 80) ctx.fillRect(ROAD_X + i * LANE_W - 3, y, 6, 40);

  // شجر على الجناب
  for (let i = 0, y = (road % 130) - 130; y < H + 40; y += 130, i++) {
    for (const tx of [15, W - 15]) {
      ctx.fillStyle = '#14532d';
      ctx.beginPath(); ctx.arc(tx, y, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.arc(tx - 4, y - 4, 7, 0, 7); ctx.fill();
    }
  }
}

function drawThing(t) {
  const circle = (cx, cy, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  };
  if (t.kind === 'car') {
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(Math.PI);
    drawCar(ctx, t.look, 0, 0, 90 / Math.max(90, SHAPES[t.look.type][1]));
    ctx.restore();
  } else if (t.kind === 'coin') {
    const wide = Math.abs(Math.cos(Date.now() / 200)) * 11 + 4;
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.ellipse(t.x, t.y, wide, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke();
  } else if (t.kind === 'cone') {
    box(ctx, t.x - 23, t.y - 23, 46, 46, 8, '#e85d04');
    circle(t.x, t.y, 16, '#fff');
    circle(t.x, t.y, 10, '#ff7b00');
  } else if (t.kind === 'rock') {
    circle(t.x, t.y, 25, '#6c757d');
    circle(t.x - 7, t.y - 7, 12, '#adb5bd');
    circle(t.x + 10, t.y + 8, 7, '#495057');
  } else if (t.kind === 'barrier') {
    box(ctx, t.x - 33, t.y - 18, 66, 36, 6, '#ffd60a');
    ctx.fillStyle = '#111';
    for (let i = -25; i < 25; i += 20) ctx.fillRect(t.x + i, t.y - 18, 10, 36);
  } else {
    ctx.fillStyle = '#0b0b12';
    ctx.beginPath(); ctx.ellipse(t.x, t.y, 31, 22, 0.3, 0, 7); ctx.fill();
    circle(t.x - 9, t.y - 6, 6, '#7b61ff99');
  }
}

function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.033);
  last = now;
  if (state === 'play') update(dt);
  if (state === 'menu') road += 120 * dt;
  drawRoad();
  if (state !== 'menu') {
    things.forEach(drawThing);
    drawCar(ctx, CARS[save.car], x, playerY());
    if (state === 'over') {
      ctx.font = '70px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💥', x, playerY() - 30);
    }
  } else {
    drawPreview();
  }
  requestAnimationFrame(loop);
}

function drawPreview() {
  const c = $('#preview').getContext('2d');
  c.clearRect(0, 0, 220, 280);
  drawCar(c, CARS[save.car], 110, 140, 2.2);
}

// ---------- المتجر ----------
function renderStore() {
  const grid = $('#cars');
  grid.innerHTML = '';
  for (const car of CARS) {
    const owned = save.owned.includes(car.id);
    const using = save.car === car.id;
    const card = document.createElement('div');
    card.className = 'card' + (using ? ' selected' : '');
    card.innerHTML = '<canvas width="180" height="230"></canvas><h3></h3><button></button>';
    card.querySelector('h3').textContent = car.name;
    const button = card.querySelector('button');
    button.textContent = using ? '✔ مستخدمة' : owned ? 'استخدم' : `🪙 ${car.price}`;
    button.className = using ? 'using' : owned ? 'owned' : save.coins < car.price ? 'locked' : '';
    button.onclick = () => {
      Sound.init();
      if (!owned) {
        if (save.coins < car.price) {
          button.textContent = `ناقصك ${car.price - save.coins} 🪙`;
          return;
        }
        save.coins -= car.price;
        save.owned.push(car.id);
        Sound.play('coin');
      } else Sound.play('click');
      save.car = car.id;
      persist();
      updateUI();
      const scroll = $('#store').scrollTop;
      renderStore();
      $('#store').scrollTop = scroll;
    };
    grid.appendChild(card);
    drawCar(card.querySelector('canvas').getContext('2d'), car, 90, 115, 1.8);
  }
}

// ---------- الأزرار ----------
function tap(selector, action) {
  $$(selector).forEach((el) => el.addEventListener('click', () => {
    Sound.init();
    Sound.play('click');
    action();
  }));
}
function home() { state = 'menu'; distance = 0; Sound.stopMusic(); updateUI(); show('menu'); }
function pause() { if (state === 'play') { state = 'pause'; held = 0; Sound.stopMusic(); show('hud', 'pause'); } }

tap('#startBtn', start);
tap('#againBtn', start);
tap('#shopBtn', () => { renderStore(); show('store'); $('#store').scrollTop = 0; });
tap('#settingsBtn', () => show('settings'));
tap('.back', home);
tap('.homeBtn', home);
tap('#pauseBtn', pause);
tap('#resumeBtn', () => { state = 'play'; show('hud'); Sound.startMusic(); });

for (const [id, dir] of [['#leftBtn', -1], ['#rightBtn', 1]]) {
  const el = $(id);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); held = dir; steer(dir); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave'])
    el.addEventListener(ev, () => { if (held === dir) held = 0; });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}
window.addEventListener('keydown', (e) => {
  const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (!dir || state !== 'play') return;
  e.preventDefault();
  held = dir;
  if (!e.repeat) steer(dir);
});
window.addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow')) held = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---------- الإعدادات ----------
$$('[data-set]').forEach((input) => {
  const key = input.dataset.set;
  const check = input.type === 'checkbox';
  input[check ? 'checked' : 'value'] = save.settings[key];
  input.addEventListener('change', () => {
    save.settings[key] = check ? input.checked : input.type === 'range' ? Number(input.value) : input.value;
    persist();
    Sound.init();
    Sound.play('click');
  });
});

resize();
updateUI();
requestAnimationFrame((t) => { last = t; loop(t); });
