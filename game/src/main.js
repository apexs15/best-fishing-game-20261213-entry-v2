// EMBERWHARF entry: game loop, keyboard/mouse input, screenshot presets, self-test.
import { newGame, loadGame, say } from './state.js';
import { drawScene, WATER_Y } from './scene.js';
import { drawPanels } from './panels.js';
import {
  buyUpgrade, hookAttempt, landFish, releaseCast, sellAll, splash,
  startCharge, updateFishing,
} from './fight.js';
import { speciesByName } from './species.js';
import { UPGRADES } from './spots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const G = newGame(seed);
const shot = params.get('shot');
if (!shot && !params.get('test')) loadGame(G);
if (shot) {
  applyShotPreset(G, shot);
  document.getElementById('hint').style.display = 'none';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.clock += dt;
  if (!G.shotMode) updateFishing(G, dt);
  ctx.fillStyle = '#0d0620';
  ctx.fillRect(0, 0, 1280, 720);
  drawScene(ctx, G);
  drawPanels(ctx, G);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- input -----------------------------------------------------------------
function press() {
  if (G.shopOpen) return;
  if (G.phase === 'bite') hookAttempt(G);
  else if (G.phase === 'fight') G.held = true;
  else startCharge(G);
}
function release() {
  if (G.phase === 'charging') releaseCast(G);
  G.held = false;
}

canvas.addEventListener('pointerdown', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (1280 / rect.width);
  const y = (ev.clientY - rect.top) * (720 / rect.height);
  if (G.shopOpen) {
    for (const u of UPGRADES) {
      const b = u._box;
      if (b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        buyUpgrade(G, u);
        return;
      }
    }
    return;
  }
  press();
});
window.addEventListener('pointerup', release);
window.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  if (ev.code === 'Space') { ev.preventDefault(); press(); }
  else if (ev.key >= '1' && ev.key <= '6' && G.phase !== 'fight') {
    G.spot = Number(ev.key) - 1;
    G.shadows = [];
    if (G.phase === 'waiting' || G.phase === 'bite') G.phase = 'idle';
    say(G, `📍 Moved to spot ${ev.key}`);
  } else if (ev.key === 'b' || ev.key === 'B') G.shopOpen = !G.shopOpen;
  else if (ev.key === 'Escape') G.shopOpen = false;
  else if (ev.key === 's' || ev.key === 'S') sellAll(G);
});
window.addEventListener('keyup', (ev) => {
  if (ev.code === 'Space') release();
});

// ---- screenshot presets: real game state, frozen at its best moment ---------
function richLog(G, names) {
  G.log = names.map(([name, kg, sold]) => {
    const species = speciesByName(name);
    return { species, kg, price: Math.round(kg * species.price), sold: !!sold };
  });
}

function applyShotPreset(G, shot) {
  G.shotMode = shot;
  G.clock = 4.2;
  G.messageT = 999;
  G.coins = 1840; G.day = 3; G.level = 4; G.streak = 5; G.bestStreak = 7;
  G.totalCaught = 26; G.playerPoints = 612; G.dayWorth = 940;
  G.rivals.forEach((r, i) => { r.points = [588, 540, 565, 640][i]; });
  G.quests = [
    { id: 'catch5', text: 'Land 5 fish', target: 5, reward: 150, kind: 'catch', progress: 4, done: false },
    { id: 'rare2', text: 'Land 2 Rare+ fish', target: 2, reward: 300, kind: 'rare', progress: 1, done: false },
    { id: 'kg20', text: 'Haul 20 kg total', target: 20, reward: 250, kind: 'kg', progress: 16, done: false },
  ];
  richLog(G, [
    ['Amber Koi', 3.1, true], ['Copperfin Bass', 2.8, true], ['Violet Darter', 1.4, false],
    ['Emberstripe Mullet', 2.6, false], ['Pearlscale Ide', 1.9, false],
    ['Copper Crown Salmon', 5.4, false], ['Amber Koi', 3.3, false],
  ]);
  G.shadows = [
    { species: speciesByName('Amber Koi'), x: 700, y: WATER_Y + 74, vx: 20, len: 104, phase: 1 },
    { species: speciesByName('Violet Darter'), x: 920, y: WATER_Y + 118, vx: -16, len: 82, phase: 4 },
    { species: speciesByName('Dockside Perch'), x: 580, y: WATER_Y + 132, vx: 12, len: 70, phase: 7 },
  ];

  if (shot === 'cover') {
    G.spot = 0; G.tod = 2; G.weather = 0;
    G.phase = 'fight';
    G.message = '✦ PERFECT HOOK — Emberheart Dragonfish!';
    G.hooked = {
      species: speciesByName('Emberheart Dragonfish'), kg: 8.4, boss: false,
      dist: 17, stamina: 0.58, tension: 0.57, surging: false, surgeIn: 2, surgeT: 0,
      warnT: 0, snapT: 0, x: 838, y: 318, angle: -0.52, len: 332, perfect: true,
    };
    splash(G, 838, WATER_Y, 26);
  } else if (shot === 'boss') {
    G.spot = 5; G.tod = 3; G.weather = 3; G.streak = 7;
    G.phase = 'fight';
    G.message = '👑 BOSS FISH — Violet Abyss Angler!';
    G.hooked = {
      species: speciesByName('Violet Abyss Angler'), kg: 16.2, boss: true,
      dist: 24, stamina: 0.36, tension: 0.87, surging: true, surgeIn: 0, surgeT: 0.8,
      warnT: 0, snapT: 0, x: 856, y: 296, angle: -0.66, len: 344, perfect: false,
    };
    splash(G, 856, WATER_Y, 34);
  } else if (shot === 'shop') {
    G.spot = 1; G.tod = 2; G.weather = 1; G.coins = 2360;
    G.phase = 'waiting';
    G.shopOpen = true;
    G.message = '🧰 Sell the haul, upgrade the gear';
    G.bobber = { x: 768, y: WATER_Y + 2, vx: 0, vy: 0, landed: true };
    Object.assign(G.upgrades, { rod: 3, reel: 2, line: 3, lure: 2, hat: 1, scales: 2, hook: 1, brazier: 2 });
  } else if (shot === 'catch') {
    G.spot = 3; G.tod = 0; G.weather = 0; G.streak = 6; G.totalCaught = 27;
    G.phase = 'caught';
    G.catchT = 999;
    G.message = '★ Rare catch counted in the log!';
    const species = speciesByName('Violet Emperor Koi');
    G.catchCard = { species, kg: 6.24, price: 343, boss: false };
    G.log.push({ species, kg: 6.24, price: 343, sold: false });
  }
}

// ---- headless self-test (?test=1): scripted casts through the real logic ----
if (params.get('test')) {
  const errors = [];
  window.addEventListener('error', (e) => errors.push(String(e.message)));
  const out = document.createElement('div');
  out.id = 'test-result';
  document.body.appendChild(out);
  try {
    let landed = 0;
    for (let attempt = 0; attempt < 14 && landed < 3; attempt++) {
      startCharge(G);
      G.castPower = 0.82;
      releaseCast(G);
      let guard = 0;
      while (G.phase !== 'bite' && guard++ < 400) { G.clock += 0.05; updateFishing(G, 0.05); }
      if (G.phase !== 'bite') continue;
      hookAttempt(G);
      guard = 0;
      while (G.phase === 'fight' && guard++ < 2400) {
        G.held = G.hooked && G.hooked.tension < 0.68 && !G.hooked.surging;
        G.clock += 0.05;
        updateFishing(G, 0.05);
      }
      G.held = false;
      if (G.phase === 'caught') { landed++; G.phase = 'idle'; G.catchCard = null; }
    }
    const sold = sellAll(G);
    G.coins += 5000;
    const bought = buyUpgrade(G, UPGRADES[0]);
    const ok = landed >= 2 && sold > 0 && bought && errors.length === 0;
    out.textContent = `TEST ${ok ? 'PASS' : 'FAIL'} landed=${landed} log=${G.log.length} sold=${sold} bought=${bought} errors=${errors.join(';')}`;
  } catch (err) {
    out.textContent = `TEST FAIL exception=${err && err.message}`;
  }
}

export { G, landFish };
