// Permanent dense panels in every frame: HUD, quests, rival league, catch log,
// market, fight bar — plus the shop overlay and the counted-catch card.
import { BAR_Y, HUD_H, PANEL_W, SCENE, W, roundRect } from './scene.js';
import { RARITY } from './species.js';
import { SPOTS, TIMES, UPGRADES } from './spots.js';
import { seasonOf, upgradePrice, weatherOf } from './state.js';
import { clamp } from './rng.js';
import { drawFish } from './fish-art.js';

const INK = '#f5ead2';
const DIM = '#c9b18a';
const EMBER = '#ffb02e';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18,9,34,0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,176,92,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function header(ctx, text, x, y, color = EMBER) {
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function bar(ctx, x, y, w, h, frac, color, back = 'rgba(255,255,255,0.14)') {
  ctx.fillStyle = back;
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, Math.max(h, w * clamp(frac, 0, 1)), h, h / 2); ctx.fill();
  }
}

export function drawPanels(ctx, G) {
  drawHud(ctx, G);
  drawLeftPanel(ctx, G);
  drawRightPanel(ctx, G);
  drawFightBar(ctx, G);
  if (G.messageT > 0 && G.message) drawToast(ctx, G);
  if (G.catchCard) drawCatchCard(ctx, G);
  if (G.shopOpen) drawShop(ctx, G);
}

function drawHud(ctx, G) {
  ctx.fillStyle = 'rgba(14,7,28,0.96)';
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.strokeStyle = 'rgba(255,176,92,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, HUD_H); ctx.lineTo(W, HUD_H); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '900 25px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = EMBER;
  ctx.fillText('🔥 EMBERWHARF', 14, 32);
  ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('36 species · 14 upgrades · 6 spots', 252, 31);

  const spot = SPOTS[G.spot];
  const items = [
    [`🪙 ${G.coins.toLocaleString()}c`, '#ffd76b'],
    [`Day ${G.day} · ${TIMES[G.tod]}`, INK],
    [`${weatherOf(G).icon} ${weatherOf(G).name}`, '#a8dcff'],
    [`📍 ${spot.name}`, '#7fe8d9'],
    [`🔥 streak ${G.streak}`, G.streak >= 3 ? '#ff8a3c' : INK],
    [`Lv ${G.level}`, '#c792ff'],
  ];
  ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
  let x = 512;
  for (const [text, color] of items) {
    ctx.fillStyle = color;
    ctx.fillText(text, x, 31);
    x += ctx.measureText(text).width + 24;
  }
}

function drawLeftPanel(ctx, G) {
  panel(ctx, 0, HUD_H, PANEL_W, BAR_Y - HUD_H);
  let y = HUD_H + 30;
  header(ctx, '📜 QUESTS', 14, y);
  y += 12;
  for (const q of G.quests) {
    y += 24;
    ctx.font = '700 14.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = q.done ? '#7fd08a' : INK;
    ctx.fillText(`${q.done ? '✓' : '•'} ${q.text}`, 14, y);
    y += 9;
    bar(ctx, 14, y, 128, 10, q.progress / q.target, q.done ? '#7fd08a' : EMBER);
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(`${Math.min(q.progress, q.target)}/${q.target}  +${q.reward}c`, 148, y + 10);
    y += 16;
  }

  y += 22;
  header(ctx, '🏆 RIVAL LEAGUE', 14, y);
  const rows = [
    { name: 'You', points: G.playerPoints, color: EMBER, you: true },
    ...G.rivals.map((r) => ({ name: r.name, points: Math.round(r.points), color: r.color })),
  ].sort((a, b) => b.points - a.points);
  rows.forEach((r, i) => {
    y += 28;
    if (r.you) {
      ctx.fillStyle = 'rgba(255,176,46,0.18)';
      roundRect(ctx, 8, y - 19, PANEL_W - 16, 27, 7); ctx.fill();
    }
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = r.color;
    ctx.fillText(`${i + 1}. ${r.name}`, 14, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.fillText(`${r.points} pts`, PANEL_W - 14, y);
    ctx.textAlign = 'left';
  });

  y += 34;
  header(ctx, '🎣 SPOTS  (1–6)', 14, y);
  SPOTS.forEach((s, i) => {
    y += 24;
    const active = i === G.spot;
    if (active) {
      ctx.fillStyle = 'rgba(127,232,217,0.16)';
      roundRect(ctx, 8, y - 18, PANEL_W - 16, 25, 7); ctx.fill();
    }
    ctx.font = `${active ? '800' : '600'} 14.5px "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = active ? '#7fe8d9' : DIM;
    ctx.fillText(`${i + 1} ${s.name}`, 14, y);
  });

  y += 32;
  ctx.font = '700 13.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`${seasonOf(G)} · ${G.totalCaught} caught`, 14, y);
  ctx.fillText(`best streak ${G.bestStreak} · B shop · S sell`, 14, y + 21);
}

function drawRightPanel(ctx, G) {
  const x0 = W - PANEL_W;
  panel(ctx, x0, HUD_H, PANEL_W, BAR_Y - HUD_H);
  let y = HUD_H + 30;
  header(ctx, '🐟 CATCH LOG', x0 + 14, y);
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.textAlign = 'right';
  ctx.fillText(`${G.log.length} fish`, W - 14, y);
  ctx.textAlign = 'left';
  y += 10;
  const shown = G.log.slice(-7).reverse();
  if (!shown.length) {
    ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText('No catch yet — cast!', x0 + 14, y + 28);
    y += 40;
  }
  for (const entry of shown) {
    y += 34;
    ctx.fillStyle = entry.species.body;
    ctx.beginPath(); ctx.arc(x0 + 22, y - 5, 8, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    const name = entry.species.name.length > 15 ? entry.species.name.slice(0, 14) + '…' : entry.species.name;
    ctx.fillText(name, x0 + 38, y);
    ctx.font = '600 12.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = RARITY[entry.species.rarity].color;
    ctx.fillText(`${'★'.repeat(RARITY[entry.species.rarity].stars)} ${entry.species.rarity}`, x0 + 38, y + 16);
    ctx.textAlign = 'right';
    ctx.font = '800 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#ffd76b';
    ctx.fillText(`${entry.kg.toFixed(1)}kg`, W - 14, y);
    ctx.font = '700 12.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = entry.sold ? '#7fd08a' : DIM;
    ctx.fillText(entry.sold ? `sold ${entry.price}c` : `${entry.price}c`, W - 14, y + 16);
    ctx.textAlign = 'left';
    y += 14;
  }

  const unsold = G.log.filter((e) => !e.sold);
  const haul = unsold.reduce((s, e) => s + e.price, 0);
  y = BAR_Y - 118;
  ctx.strokeStyle = 'rgba(255,176,92,0.35)';
  ctx.beginPath(); ctx.moveTo(x0 + 12, y - 14); ctx.lineTo(W - 12, y - 14); ctx.stroke();
  header(ctx, '⚖ MARKET', x0 + 14, y + 8);
  ctx.font = '700 14.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`Haul value: ${haul.toLocaleString()}c`, x0 + 14, y + 34);
  ctx.fillStyle = DIM;
  ctx.fillText(`Day's worth: ${G.dayWorth.toLocaleString()}c`, x0 + 14, y + 56);
  ctx.fillStyle = haul > 0 ? '#7fd08a' : DIM;
  ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(haul > 0 ? '[S] SELL ALL FISH' : 'Sell after you catch', x0 + 14, y + 84);
}

function drawFightBar(ctx, G) {
  ctx.fillStyle = 'rgba(14,7,28,0.96)';
  ctx.fillRect(0, BAR_Y, W, 720 - BAR_Y);
  ctx.strokeStyle = 'rgba(255,176,92,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, BAR_Y); ctx.lineTo(W, BAR_Y); ctx.stroke();

  ctx.textAlign = 'left';
  if (G.phase === 'fight' && G.hooked) {
    const f = G.hooked;
    ctx.font = '900 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = f.surging ? '#ff6a4a' : EMBER;
    ctx.fillText(f.surging ? '⚠ SURGE — RELEASE TO BRACE!' : 'HOLD TO REEL!', 18, BAR_Y + 40);
    // Tension meter with danger zone.
    const mx = 330, mw = 430;
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText('LINE TENSION', mx, BAR_Y + 22);
    bar(ctx, mx, BAR_Y + 28, mw, 17, 1, 'rgba(255,74,60,0.35)');
    bar(ctx, mx, BAR_Y + 28, mw * 0.78, 17, 1, 'rgba(127,208,138,0.4)');
    const tc = f.tension > 0.85 ? '#ff4a3c' : f.tension > 0.62 ? '#ffb02e' : '#7fd08a';
    bar(ctx, mx, BAR_Y + 28, mw, 17, f.tension, tc, 'rgba(0,0,0,0)');
    // Fish stamina + distance.
    ctx.fillStyle = DIM;
    ctx.fillText('FISH STAMINA', 792, BAR_Y + 22);
    bar(ctx, 792, BAR_Y + 28, 196, 17, f.stamina, '#5fb7e8');
    ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(`${Math.max(0, f.dist).toFixed(0)}m`, 998, BAR_Y + 43);
    ctx.textAlign = 'right';
    ctx.fillStyle = RARITY[f.species.rarity].color;
    ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${f.species.name} ${f.kg.toFixed(1)}kg`, W - 16, BAR_Y + 43);
    ctx.textAlign = 'left';
  } else if (G.phase === 'charging') {
    ctx.font = '900 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = EMBER;
    ctx.fillText('CAST POWER — release to throw!', 18, BAR_Y + 40);
    bar(ctx, 380, BAR_Y + 24, 520, 20, G.castPower, G.castPower > 0.85 ? '#ff8a3c' : '#ffd76b');
    ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(`${Math.round(G.castPower * 100)}%`, 920, BAR_Y + 41);
  } else if (G.phase === 'bite') {
    ctx.font = '900 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#ffd76b';
    ctx.fillText('🎣 BITE! CLICK / SPACE TO HOOK!', 18, BAR_Y + 43);
    bar(ctx, 520, BAR_Y + 24, 420, 20, G.biteWindow, '#ff8a3c');
  } else {
    ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    const hints = {
      idle: 'Hold mouse / Space to charge the cast — deeper casts, rarer fish',
      casting: 'Cast away…',
      waiting: 'Waiting for a bite — watch the bobber, read the shadows…',
      caught: 'Counted in the log! Sell with S, upgrade with B, cast again',
    };
    ctx.fillText(hints[G.phase] || hints.idle, 18, BAR_Y + 40);
    ctx.textAlign = 'right';
    ctx.fillStyle = DIM;
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${SPOTS[G.spot].note} · boss: ${SPOTS[G.spot].boss}`, W - 18, BAR_Y + 40);
    ctx.textAlign = 'left';
  }
}

function drawToast(ctx, G) {
  ctx.font = '800 21px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(G.message).width + 44;
  const x = SCENE.x + SCENE.w / 2;
  ctx.globalAlpha = clamp(G.messageT, 0, 1);
  ctx.fillStyle = 'rgba(16,8,30,0.85)';
  roundRect(ctx, x - w / 2, SCENE.y + 16, w, 40, 12); ctx.fill();
  ctx.strokeStyle = EMBER; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe3a8';
  ctx.fillText(G.message, x, SCENE.y + 43);
  ctx.globalAlpha = 1;
}

function drawCatchCard(ctx, G) {
  const card = G.catchCard;
  const w = 430, h = 252;
  const x = SCENE.x + SCENE.w / 2 - w / 2;
  const y = 196;
  ctx.fillStyle = 'rgba(14,7,28,0.94)';
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = EMBER; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 25px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = EMBER;
  ctx.fillText(card.boss ? '👑 BOSS CAUGHT!' : '🎣 CAUGHT & COUNTED!', x + w / 2, y + 42);
  drawFish(ctx, card.species, x + w / 2, y + 116, 300, -0.12, { wiggle: G.clock * 9, glow: true });
  ctx.font = '900 27px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(card.species.name, x + w / 2, y + 188);
  ctx.font = '800 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = RARITY[card.species.rarity].color;
  ctx.fillText(`${'★'.repeat(RARITY[card.species.rarity].stars)} ${card.species.rarity} · ${card.kg.toFixed(2)} kg · ${card.price}c`, x + w / 2, y + 220);
  ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`catch #${G.totalCaught} · streak ${G.streak} · logged & ready to sell`, x + w / 2, y + 242);
}

function drawShop(ctx, G) {
  const w = 760, h = 496;
  const x = SCENE.x + SCENE.w / 2 - w / 2;
  const y = 104;
  ctx.fillStyle = 'rgba(10,5,22,0.55)';
  ctx.fillRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  ctx.fillStyle = 'rgba(18,9,34,0.97)';
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = EMBER; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = '900 27px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = EMBER;
  ctx.fillText('🧰 TACKLE SHOP — 14 upgrades', x + 26, y + 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd76b';
  ctx.fillText(`🪙 ${G.coins.toLocaleString()}c`, x + w - 26, y + 44);
  ctx.textAlign = 'left';

  UPGRADES.forEach((u, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = x + 22 + col * 368, cy = y + 62 + row * 58;
    const level = G.upgrades[u.id] || 0;
    const maxed = level >= u.max;
    const price = upgradePrice(G, u);
    const afford = G.coins >= price;
    ctx.fillStyle = maxed ? 'rgba(127,208,138,0.14)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, cx, cy, 350, 54, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,176,92,0.3)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(`${u.icon} ${u.name}`, cx + 14, cy + 24);
    ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(u.desc, cx + 14, cy + 44);
    // Level pips.
    for (let p = 0; p < u.max; p++) {
      ctx.fillStyle = p < level ? EMBER : 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(cx + 218 + p * 17, cy + 18, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.textAlign = 'right';
    ctx.font = '900 16px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = maxed ? '#7fd08a' : afford ? '#ffd76b' : '#ff8a7a';
    ctx.fillText(maxed ? 'MAX' : `${price}c`, cx + 336, cy + 44);
    ctx.textAlign = 'left';
    u._box = { x: cx, y: cy, w: 350, h: 54 };
  });

  ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('Click an upgrade to buy · B / Esc to close · sell fish with S', x + 26, y + h - 18);
}
