// Cast, bite and tension-fight logic: read the bite, reel in the sweet zone,
// brace the surge or the line snaps. Also economy: sell, buy, quests, rivals.
import { SPECIES, biteWeight, speciesByName } from './species.js';
import { SPOTS, TIMES, UPGRADES, WEATHERS } from './spots.js';
import { freshQuests, saveGame, say, statLevel, upgradePrice } from './state.js';
import { clamp } from './rng.js';
import { WATER_Y, rodTip } from './scene.js';
import { sfx } from './audio.js';

export function startCharge(G) {
  if (G.phase !== 'idle' && G.phase !== 'caught') return;
  G.phase = 'charging';
  G.castPower = 0;
  G.castDir = 1;
  G.catchCard = null;
}

export function releaseCast(G) {
  if (G.phase !== 'charging') return;
  const tip = rodTip(G);
  const power = 0.25 + G.castPower * 0.75;
  const dist = 14 + power * (34 + statLevel(G, 'cast') * 4);
  G.bobber = { x: tip.x, y: tip.y, vx: 190 + power * 330, vy: -330 - power * 190, landed: false };
  G.castDist = dist;
  G.phase = 'casting';
  G.casts++;
  sfx.cast();
  advanceTime(G);
}

function advanceTime(G) {
  const tod = (2 + Math.floor(G.casts / 2)) % 4;
  if (tod === 0 && G.tod === 3) {
    G.day++;
    G.dayWorth = 0;
    say(G, `☀ Day ${G.day} — rivals fished through the night`);
    for (const r of G.rivals) r.points += Math.round(G.rng.range(30, 90) * r.pace);
  }
  G.tod = tod;
  if (G.rng.chance(0.3)) {
    G.weather = G.rng.int(0, WEATHERS.length - 1);
    say(G, `${WEATHERS[G.weather].icon} Weather: ${WEATHERS[G.weather].name}`);
  }
}

export function updateFishing(G, dt) {
  const t = G.clock;
  if (G.phase === 'charging') {
    G.castPower += G.castDir * dt * 0.85;
    if (G.castPower >= 1) { G.castPower = 1; G.castDir = -1; }
    if (G.castPower <= 0) { G.castPower = 0; G.castDir = 1; }
  } else if (G.phase === 'casting') {
    const b = G.bobber;
    b.vy += 760 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= WATER_Y + 2 && b.vy > 0) {
      b.y = WATER_Y + 2;
      b.landed = true;
      G.phase = 'waiting';
      const biteStat = statLevel(G, 'bite');
      G.biteIn = G.rng.range(1.6, 4.2) / (WEATHERS[G.weather].bite * (1 + biteStat * 0.12));
      spawnShadows(G);
      splash(G, b.x, WATER_Y, 16);
      sfx.splash();
    }
  } else if (G.phase === 'waiting') {
    G.bobber.y = WATER_Y + 2 + Math.sin(t * 3.2) * 3;
    G.biteIn -= dt;
    if (G.biteIn <= 0) startBite(G);
  } else if (G.phase === 'bite') {
    G.bobber.y = WATER_Y + 8 + Math.sin(t * 16) * 4;
    G.biteWindow -= dt / G.biteWindowMax;
    if (G.biteWindow <= 0) {
      G.phase = 'idle';
      G.streak = 0;
      G.pendingFish = null;
      say(G, 'It slipped the hook… cast again');
      sfx.snap();
    }
  } else if (G.phase === 'fight' && G.hooked) {
    updateFight(G, dt);
  } else if (G.phase === 'caught') {
    G.catchT -= dt;
    if (G.catchT <= 0) { G.phase = 'idle'; G.catchCard = null; }
  }
  updateShadows(G, dt);
  updateParticles(G, dt);
  if (G.messageT > 0) G.messageT -= dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 26);
}

function spawnShadows(G) {
  G.shadows = [];
  const n = G.rng.int(3, 5);
  for (let i = 0; i < n; i++) {
    const species = pickSpecies(G);
    G.shadows.push({
      species,
      x: G.bobber.x + G.rng.range(-260, 300),
      y: WATER_Y + G.rng.range(46, 150),
      vx: G.rng.range(14, 42) * (G.rng.chance(0.5) ? 1 : -1),
      len: G.rng.range(56, 120),
      phase: G.rng.range(0, 9),
    });
  }
}

function updateShadows(G, dt) {
  for (const s of G.shadows) {
    s.x += s.vx * dt;
    if (G.phase === 'waiting' || G.phase === 'bite') {
      s.x += clamp(G.bobber.x - s.x, -1, 1) * 16 * dt;
      s.y += clamp(WATER_Y + 42 - s.y, -1, 1) * 9 * dt;
    }
    if (s.x < 240) s.vx = Math.abs(s.vx);
    if (s.x > 1040) s.vx = -Math.abs(s.vx);
  }
}

export function pickSpecies(G, forceBoss = false) {
  const spot = SPOTS[G.spot];
  if (forceBoss) return speciesByName(spot.boss);
  const luck = statLevel(G, 'luck') + statLevel(G, 'depth') * 0.5;
  const bossChance = 0.006 + statLevel(G, 'boss') * 0.012 + (G.streak >= 4 ? 0.01 : 0);
  if (G.rng.chance(bossChance)) return speciesByName(spot.boss);
  return G.rng.weighted(SPECIES, (s) => biteWeight(s, G.spot, TIMES[G.tod], WEATHERS[G.weather], luck));
}

function startBite(G) {
  const species = pickSpecies(G);
  const kg = G.rng.range(species.minKg, species.maxKg);
  G.pendingFish = { species, kg, boss: species.name === SPOTS[G.spot].boss };
  G.phase = 'bite';
  G.biteWindowMax = 0.85 + statLevel(G, 'hook') * 0.16;
  G.biteWindow = 1;
  splash(G, G.bobber.x, WATER_Y, 22);
  sfx.bite();
}

export function hookAttempt(G) {
  if (G.phase !== 'bite' || !G.pendingFish) return false;
  const perfect = G.biteWindow > 0.62;
  const { species, kg, boss } = G.pendingFish;
  G.pendingFish = null;
  G.phase = 'fight';
  G.hooked = {
    species, kg, boss,
    dist: Math.max(12, G.castDist || 26),
    stamina: clamp(0.35 + species.strength * 0.075, 0.4, 1.25),
    tension: perfect ? 0.34 : 0.52,
    surging: false, surgeIn: G.rng.range(1.6, 2.8), surgeT: 0, warnT: 0,
    snapT: 0, x: G.bobber.x, y: WATER_Y - 30, angle: -0.5,
    len: clamp(96 + Math.sqrt(kg) * 58, 110, 340),
    perfect,
  };
  say(G, perfect ? '✦ PERFECT HOOK!' : `Hooked: ${species.name}!`);
  splash(G, G.bobber.x, WATER_Y, 30);
  G.shake = 5;
  sfx.hook();
  questProgress(G, 'boss', boss ? 1 : 0);
  return true;
}

function updateFight(G, dt) {
  const f = G.hooked;
  const reelPower = 5.2 + statLevel(G, 'reel') * 0.9;
  const lineStrength = 1 + statLevel(G, 'line') * 0.16;
  const strength = f.species.strength;

  // Surge cycle: warn, then surge.
  if (!f.surging) {
    f.surgeIn -= dt;
    f.warnT = f.surgeIn < 0.45 ? f.surgeIn : 0;
    if (f.surgeIn <= 0) {
      f.surging = true;
      f.surgeT = G.rng.range(0.75, 1.15);
      sfx.surge();
    }
  } else {
    f.surgeT -= dt;
    if (f.surgeT <= 0) {
      f.surging = false;
      f.surgeIn = G.rng.range(1.7, 3.1) * (12 / (6 + strength));
    }
  }

  if (G.held) {
    const pull = reelPower * (f.surging ? 0.25 : 1);
    f.dist -= pull * dt;
    f.tension += dt * (0.34 + strength * 0.028) * (f.surging ? 1.9 : 1) / lineStrength;
    if (f.tension > 0.3 && f.tension < 0.85) f.stamina -= dt * 0.16;
    if (Math.random() < dt * 9) sfx.reel();
  } else {
    f.tension -= dt * 0.55;
    f.dist += dt * (f.surging ? 3.4 + strength * 0.22 : 0.7);
    f.stamina -= dt * 0.02;
  }
  f.tension = clamp(f.tension, 0.04, 1.15);
  f.dist = clamp(f.dist, 0, 64);

  if (f.tension >= 1) {
    f.snapT += dt;
    G.shake = 7;
    if (f.snapT > 0.38) {
      G.phase = 'idle';
      G.hooked = null;
      G.streak = 0;
      say(G, '💥 Line snapped! Brace the surge next time');
      sfx.snap();
      return;
    }
  } else f.snapT = Math.max(0, f.snapT - dt * 2);

  // Position: distance maps across the scene; fish leaps as it nears / surges.
  const u = clamp(f.dist / 52, 0, 1);
  f.x = 560 + u * 430;
  const leap = Math.max(0, Math.sin(G.clock * (f.surging ? 5.2 : 3.1))) * (f.surging ? 120 : 74);
  f.y = WATER_Y - 26 - leap - (1 - u) * 40;
  f.angle = -0.62 + Math.sin(G.clock * 4.2) * 0.34 + (f.surging ? -0.18 : 0);
  if (Math.random() < dt * 6) splash(G, f.x, WATER_Y, 10);

  if (f.dist <= 1.6 || (f.stamina <= 0 && f.dist < 9)) landFish(G);
}

export function landFish(G) {
  const f = G.hooked;
  if (!f) return;
  const marketBonus = 1 + statLevel(G, 'market') * 0.09;
  const streakBonus = 1 + Math.min(G.streak, 8) * 0.03 * (1 + statLevel(G, 'streak') * 0.4);
  const price = Math.max(1, Math.round(f.kg * f.species.price * marketBonus * streakBonus));
  G.log.push({ species: f.species, kg: f.kg, price, sold: false });
  if (G.log.length > 40) G.log.splice(0, G.log.length - 40);
  G.totalCaught++;
  G.totalKg += f.kg;
  G.streak++;
  G.bestStreak = Math.max(G.bestStreak, G.streak);
  const points = Math.round(10 + f.kg * 4 + (f.boss ? 160 : 0) + (f.perfect ? 15 : 0));
  G.playerPoints += points;
  for (const r of G.rivals) r.points += G.rng.range(2, 13) * r.pace;
  G.xp += Math.round(6 + f.kg * 3);
  while (G.xp >= G.level * 60) { G.xp -= G.level * 60; G.level++; say(G, `⭐ Level ${G.level}!`); }
  questProgress(G, 'catch', 1);
  questProgress(G, 'rare', f.species.rarity !== 'Common' && f.species.rarity !== 'Uncommon' ? 1 : 0);
  questProgress(G, 'kg', f.kg);
  questProgress(G, 'streak', 0, G.streak);
  G.catchCard = { species: f.species, kg: f.kg, price, boss: f.boss };
  G.phase = 'caught';
  G.catchT = 3.4;
  G.hooked = null;
  G.shadows = [];
  splash(G, 520, WATER_Y, 36);
  burst(G, 560, WATER_Y - 90, '#ffb02e', 26);
  sfx.caught(f.boss || f.kg > 6);
  saveGame(G);
}

export function questProgress(G, kind, amount, absolute = null) {
  for (const q of G.quests) {
    if (q.done || q.kind !== kind) continue;
    q.progress = absolute !== null ? Math.max(q.progress, absolute) : q.progress + amount;
    if (q.progress >= q.target) {
      q.done = true;
      G.coins += q.reward;
      say(G, `📜 Quest done: ${q.text} (+${q.reward}c)`);
      sfx.quest();
    }
  }
  if (G.quests.every((q) => q.done)) G.quests = freshQuests(G.rng);
}

export function sellAll(G) {
  const unsold = G.log.filter((e) => !e.sold);
  if (!unsold.length) { say(G, 'Nothing to sell yet'); return 0; }
  const total = unsold.reduce((s, e) => s + e.price, 0);
  for (const e of unsold) e.sold = true;
  G.coins += total;
  G.dayWorth += total;
  questProgress(G, 'sell', total);
  say(G, `⚖ Sold ${unsold.length} fish for ${total.toLocaleString()}c`);
  sfx.coin();
  saveGame(G);
  return total;
}

export function buyUpgrade(G, upgrade) {
  const level = G.upgrades[upgrade.id] || 0;
  if (level >= upgrade.max) { say(G, `${upgrade.name} is maxed`); return false; }
  const price = upgradePrice(G, upgrade);
  if (G.coins < price) { say(G, `Need ${price}c for ${upgrade.name}`); return false; }
  G.coins -= price;
  G.upgrades[upgrade.id] = level + 1;
  say(G, `${upgrade.icon} ${upgrade.name} Lv ${level + 1}!`);
  sfx.coin();
  saveGame(G);
  return true;
}

export function splash(G, x, y, n) {
  for (let i = 0; i < n; i++) {
    G.particles.push({
      x, y, vx: G.rng.range(-130, 130), vy: G.rng.range(-240, -40),
      r: G.rng.range(1.6, 4.2), life: G.rng.range(0.4, 0.9), color: '#dff4ff', grav: 620,
    });
  }
  G.ripples.push({ x, r: 14, life: 1 });
}

export function burst(G, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = G.rng.range(0, Math.PI * 2), sp = G.rng.range(40, 220);
    G.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      r: G.rng.range(2, 4.6), life: G.rng.range(0.5, 1.1), color, grav: 260,
    });
  }
}

function updateParticles(G, dt) {
  for (const p of G.particles) {
    p.life -= dt;
    p.vy += (p.grav || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  G.particles = G.particles.filter((p) => p.life > 0);
  for (const r of G.ripples) { r.r += dt * 66; r.life -= dt * 0.8; }
  G.ripples = G.ripples.filter((r) => r.life > 0);
}

export { UPGRADES };
