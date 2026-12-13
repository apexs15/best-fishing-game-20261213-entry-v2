// Game state: one object the loop mutates, plus save/load and derived gear stats.
import { makeRng } from './rng.js';
import { QUEST_TEMPLATES, RIVALS, UPGRADES, WEATHERS } from './spots.js';

export function newGame(seed) {
  const rng = makeRng(seed);
  return {
    rng, seed, clock: 0,
    phase: 'idle', shopOpen: false,
    spot: 0, day: 1, tod: 2, casts: 0, weather: 0,
    coins: 240, level: 1, xp: 0, streak: 0, bestStreak: 0,
    totalCaught: 0, totalKg: 0, dayWorth: 0,
    log: [], quests: freshQuests(rng),
    rivals: RIVALS.map((r) => ({ ...r, points: rng.int(120, 420) })),
    playerPoints: 260,
    upgrades: Object.fromEntries(UPGRADES.map((u) => [u.id, 0])),
    castPower: 0, castDir: 1,
    bobber: { x: 0, y: 0, vx: 0, vy: 0, landed: false },
    waitT: 0, biteIn: 0, biteWindow: 0, hooked: null,
    message: 'Hold to charge your cast', messageT: 0,
    catchCard: null, particles: [], shadows: [], ripples: [],
    shake: 0, flash: 0, held: false, shotMode: null,
  };
}

export function freshQuests(rng) {
  const pool = [...QUEST_TEMPLATES];
  const chosen = [];
  while (chosen.length < 3 && pool.length) {
    chosen.push(pool.splice(Math.floor(rng.next() * pool.length), 1)[0]);
  }
  return chosen.map((q) => ({ ...q, progress: 0, done: false }));
}

export function statLevel(G, stat) {
  let sum = 0;
  for (const u of UPGRADES) if (u.stat === stat) sum += G.upgrades[u.id] || 0;
  return sum;
}

export function upgradePrice(G, upgrade) {
  const level = G.upgrades[upgrade.id] || 0;
  return Math.round(upgrade.price * Math.pow(1.75, level));
}

export function weatherOf(G) { return WEATHERS[G.weather]; }
export function seasonOf(G) {
  return ['Ember Season', 'Violet Season', 'Harvest Season', 'Frost Season'][Math.floor((G.day - 1) / 7) % 4];
}

export function say(G, text) { G.message = text; G.messageT = 3.2; }

export function saveGame(G) {
  try {
    localStorage.setItem('emberwharf-save', JSON.stringify({
      coins: G.coins, day: G.day, level: G.level, xp: G.xp,
      upgrades: G.upgrades, totalCaught: G.totalCaught, bestStreak: G.bestStreak,
      playerPoints: G.playerPoints,
    }));
  } catch { /* private mode: play on without saving */ }
}

export function loadGame(G) {
  try {
    const raw = localStorage.getItem('emberwharf-save');
    if (!raw) return;
    const s = JSON.parse(raw);
    Object.assign(G, {
      coins: s.coins ?? G.coins, day: s.day ?? 1, level: s.level ?? 1, xp: s.xp ?? 0,
      totalCaught: s.totalCaught ?? 0, bestStreak: s.bestStreak ?? 0,
      playerPoints: s.playerPoints ?? G.playerPoints,
    });
    if (s.upgrades) G.upgrades = { ...G.upgrades, ...s.upgrades };
  } catch { /* corrupted save: start fresh */ }
}
