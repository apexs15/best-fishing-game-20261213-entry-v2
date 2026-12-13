// The dusk dock scene: sky, water cross-section, dock, angler, line and fish.
// Layout is fixed so panels frame the scene the same way in every screenshot.
import { SPOTS, TIMES } from './spots.js';
import { drawFish, drawShadow } from './fish-art.js';
import { clamp } from './rng.js';

export const W = 1280, H = 720;
export const HUD_H = 46, PANEL_W = 212, BAR_Y = 656;
export const SCENE = { x: PANEL_W, y: HUD_H, w: W - PANEL_W * 2, h: BAR_Y - HUD_H };
export const WATER_Y = 452;
export const ANGLER = { x: 408, feetY: WATER_Y - 6 };

export function rodTip(G) {
  const bend = G.phase === 'fight' && G.hooked ? G.hooked.tension * 46 : G.phase === 'charging' ? G.castPower * 18 : 6;
  const lift = G.phase === 'charging' ? -G.castPower * 30 : 0;
  return { x: ANGLER.x + 168 - bend * 0.4, y: ANGLER.feetY - 238 + bend + lift };
}

const TOD_TINT = {
  dawn: ['#2e2a5e', '#8f4a7a', '#ffb36b'],
  day: ['#2a5a8f', '#5fa8c9', '#ffd76b'],
  dusk: null, // spot palette
  night: ['#060a24', '#1c2a5e', '#5a6ab8'],
};

export function drawScene(ctx, G) {
  const spot = SPOTS[G.spot];
  const tod = TIMES[G.tod];
  const sky = TOD_TINT[tod] || spot.sky;
  const t = G.clock;
  ctx.save();
  ctx.beginPath();
  ctx.rect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  ctx.clip();
  if (G.shake > 0) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);

  // Sky, sun/moon, clouds, far shore.
  const skyGrad = ctx.createLinearGradient(0, SCENE.y, 0, WATER_Y);
  skyGrad.addColorStop(0, sky[0]); skyGrad.addColorStop(0.62, sky[1]); skyGrad.addColorStop(1, sky[2]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(SCENE.x, SCENE.y, SCENE.w, WATER_Y - SCENE.y);

  if (tod === 'night' || G.weather === 3) drawStars(ctx, t);
  const sunX = SCENE.x + SCENE.w * 0.68, sunY = tod === 'day' ? 150 : tod === 'dawn' ? 330 : tod === 'night' ? 140 : 372;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, tod === 'night' ? 'rgba(210,224,255,0.85)' : 'rgba(255,190,92,0.95)');
  glow.addColorStop(0.25, tod === 'night' ? 'rgba(150,170,240,0.35)' : 'rgba(255,140,60,0.45)');
  glow.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = tod === 'night' ? '#e8eeff' : '#ffe3a8';
  ctx.beginPath(); ctx.arc(sunX, sunY, tod === 'night' ? 30 : 42, 0, Math.PI * 2); ctx.fill();
  if (tod === 'night') {
    ctx.fillStyle = sky[0];
    ctx.beginPath(); ctx.arc(sunX + 16, sunY - 8, 26, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = 'rgba(30,16,52,0.55)';
  for (let i = 0; i < 5; i++) {
    const cx = SCENE.x + ((i * 230 + t * (4 + i)) % (SCENE.w + 240)) - 120;
    const cy = 96 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 86, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 6, 62, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far shore hills + tiny boats.
  ctx.fillStyle = 'rgba(24,12,44,0.85)';
  ctx.beginPath();
  ctx.moveTo(SCENE.x, WATER_Y);
  for (let x = 0; x <= SCENE.w; x += 40) {
    ctx.lineTo(SCENE.x + x, WATER_Y - 34 - Math.sin(x * 0.011 + G.spot) * 26 - Math.sin(x * 0.004) * 18);
  }
  ctx.lineTo(SCENE.x + SCENE.w, WATER_Y);
  ctx.closePath(); ctx.fill();
  drawBoat(ctx, SCENE.x + SCENE.w * 0.82, WATER_Y - 8, 0.8, t);
  drawBoat(ctx, SCENE.x + SCENE.w * 0.55, WATER_Y - 4, 0.55, t + 2);
  // Birds.
  ctx.strokeStyle = 'rgba(20,10,36,0.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const bx = SCENE.x + 140 + i * 90 + Math.sin(t * 0.4 + i) * 16;
    const by = 130 + i * 22 + Math.cos(t * 0.7 + i * 2) * 6;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  // Water: surface band + underwater cross-section.
  const waterGrad = ctx.createLinearGradient(0, WATER_Y, 0, BAR_Y);
  waterGrad.addColorStop(0, spot.water[0]); waterGrad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(SCENE.x, WATER_Y, SCENE.w, BAR_Y - WATER_Y);
  // Sun glitter path.
  ctx.fillStyle = tod === 'night' ? 'rgba(200,218,255,0.28)' : 'rgba(255,190,92,0.38)';
  for (let i = 0; i < 22; i++) {
    const gy = WATER_Y + 10 + i * 8.5;
    const gw = 18 + i * 3.2 + Math.sin(t * 2.4 + i * 1.9) * 18;
    ctx.fillRect(sunX - gw / 2 + Math.sin(t * 1.6 + i * 2.7) * 22, gy, Math.max(8, gw), 2.6);
  }
  // Light rays + seaweed + rocks under water.
  ctx.fillStyle = 'rgba(160,230,255,0.07)';
  for (let i = 0; i < 4; i++) {
    const rx = SCENE.x + 180 + i * 190;
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y); ctx.lineTo(rx + 54, WATER_Y);
    ctx.lineTo(rx + 120, BAR_Y); ctx.lineTo(rx + 30, BAR_Y);
    ctx.closePath(); ctx.fill();
  }
  drawSeaweed(ctx, G, t);
  ctx.fillStyle = 'rgba(8,30,40,0.9)';
  for (const [rx, rw] of [[300, 130], [640, 170], [950, 140]]) {
    ctx.beginPath();
    ctx.ellipse(SCENE.x + rx - 212 + 212, BAR_Y + 6, rw / 2, 34, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Shadow fish cruising under the surface.
  for (const s of G.shadows) {
    drawShadow(ctx, s.species, s.x, s.y, s.len, s.vx < 0, t * 7 + s.phase);
  }

  drawSpotProps(ctx, G, t);
  drawDock(ctx, G, t);
  drawAngler(ctx, G, t);
  drawLineAndFish(ctx, G, t);
  drawParticles(ctx, G);
  if (G.weather === 1) drawRain(ctx, t);
  if (G.weather === 2) drawMist(ctx, t);
  drawEmbers(ctx, G, t);

  ctx.restore();
  // Scene frame.
  ctx.strokeStyle = 'rgba(255,176,92,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(SCENE.x + 1, SCENE.y + 1, SCENE.w - 2, SCENE.h - 2);
}

function drawStars(ctx, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 70; i++) {
    const x = SCENE.x + ((i * 137) % SCENE.w);
    const y = SCENE.y + ((i * 89) % 300);
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i));
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
}

function drawBoat(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.4) * 2.5);
  ctx.scale(s, s);
  ctx.fillStyle = '#1c1030';
  ctx.beginPath();
  ctx.moveTo(-46, 0); ctx.lineTo(46, 0); ctx.lineTo(32, 16); ctx.lineTo(-30, 16);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -52, 4, 52);
  ctx.fillStyle = 'rgba(243,231,211,0.9)';
  ctx.beginPath();
  ctx.moveTo(3, -50); ctx.lineTo(3, -6); ctx.lineTo(34, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb02e';
  ctx.beginPath(); ctx.arc(-38, -8, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSeaweed(ctx, G, t) {
  ctx.strokeStyle = 'rgba(46,160,110,0.75)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = SCENE.x + 60 + i * 72 + Math.sin(i * 7.3) * 18;
    const hgt = 52 + (i % 4) * 22;
    ctx.beginPath();
    ctx.moveTo(x, BAR_Y);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.2 + i) * 12, BAR_Y - hgt * 0.6, x + Math.sin(t * 1.5 + i * 2) * 16, BAR_Y - hgt);
    ctx.stroke();
  }
}

function drawSpotProps(ctx, G, t) {
  // Per-spot silhouettes so each spot reads differently at a glance.
  ctx.fillStyle = 'rgba(18,8,34,0.92)';
  if (G.spot === 2) { // Sunken Orchard: drowned trees
    for (const x of [760, 880, 990]) {
      ctx.fillRect(x, WATER_Y - 120, 13, 150);
      ctx.beginPath(); ctx.arc(x + 6, WATER_Y - 138, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb36b';
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x - 26 + i * 12, WATER_Y - 150 + (i % 3) * 18, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(18,8,34,0.92)';
    }
  } else if (G.spot === 3) { // Glassreed Marsh: tall reeds right side
    ctx.strokeStyle = 'rgba(20,60,52,0.95)';
    ctx.lineWidth = 6;
    for (let i = 0; i < 9; i++) {
      const x = 900 + i * 19;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y + 26);
      ctx.quadraticCurveTo(x + Math.sin(t + i) * 8, WATER_Y - 80, x + Math.sin(t * 1.3 + i) * 14, WATER_Y - 150 - (i % 3) * 26);
      ctx.stroke();
    }
  } else if (G.spot === 5) { // Moonmilk Cove: rock arch
    ctx.beginPath();
    ctx.moveTo(1020, WATER_Y + 30);
    ctx.quadraticCurveTo(1068, WATER_Y - 190, 1010, WATER_Y - 210);
    ctx.lineTo(950, WATER_Y - 150);
    ctx.quadraticCurveTo(990, WATER_Y - 60, 960, WATER_Y + 30);
    ctx.closePath(); ctx.fill();
  } else if (G.spot === 1) { // Violet Pier: lamp posts
    for (const x of [700, 860, 1000]) {
      ctx.fillRect(x, WATER_Y - 96, 7, 110);
      const g = ctx.createRadialGradient(x + 3, WATER_Y - 104, 2, x + 3, WATER_Y - 104, 44);
      g.addColorStop(0, 'rgba(216,180,255,0.95)'); g.addColorStop(1, 'rgba(160,90,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + 3, WATER_Y - 104, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(18,8,34,0.92)';
    }
  }
}

function drawDock(ctx, G, t) {
  const x0 = SCENE.x, x1 = 486, y = WATER_Y - 6;
  // Posts into the water.
  ctx.fillStyle = '#3a2415';
  for (const px of [x0 + 26, x0 + 120, x0 + 214, x1 - 18]) ctx.fillRect(px, y, 15, 120);
  // Planks.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#6e4525' : '#7d512c';
    ctx.fillRect(x0 + i * 31, y - 13, 29, 15);
  }
  ctx.fillStyle = '#8a5f34';
  ctx.fillRect(x0, y - 16, x1 - x0, 5);
  // Crates, barrel, coiled rope.
  ctx.fillStyle = '#8a5f34'; ctx.fillRect(x0 + 18, y - 58, 44, 42);
  ctx.strokeStyle = '#5c3c1c'; ctx.lineWidth = 3; ctx.strokeRect(x0 + 18, y - 58, 44, 42);
  ctx.beginPath(); ctx.moveTo(x0 + 18, y - 58); ctx.lineTo(x0 + 62, y - 16); ctx.stroke();
  ctx.fillStyle = '#6e4525';
  ctx.beginPath(); ctx.ellipse(x0 + 92, y - 34, 19, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x0 + 150, y - 18, 24, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x0 + 150, y - 23, 17, 5, 0, 0, Math.PI * 2); ctx.stroke();
  // Ember braziers: the EMBERWHARF signature glow.
  for (const bx of [x0 + 40, x1 - 34]) {
    ctx.fillStyle = '#2c1a10';
    ctx.fillRect(bx - 4, y - 52, 8, 38);
    ctx.beginPath(); ctx.ellipse(bx, y - 54, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
    const fl = 1 + Math.sin(t * 9 + bx) * 0.16;
    const fg = ctx.createRadialGradient(bx, y - 66, 2, bx, y - 66, 46 * fl);
    fg.addColorStop(0, 'rgba(255,214,120,0.95)');
    fg.addColorStop(0.4, 'rgba(255,122,40,0.55)');
    fg.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(bx, y - 66, 46 * fl, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76b';
    ctx.beginPath();
    ctx.moveTo(bx - 8, y - 56);
    ctx.quadraticCurveTo(bx, y - 92 * fl, bx + 8, y - 56);
    ctx.quadraticCurveTo(bx, y - 64, bx - 8, y - 56);
    ctx.fill();
  }
  // String of ember bulbs over the dock.
  ctx.strokeStyle = 'rgba(20,10,30,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0 + 8, y - 176);
  ctx.quadraticCurveTo((x0 + x1) / 2, y - 128, x1 - 6, y - 182);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const bx = (1 - u) * (1 - u) * (x0 + 8) + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * (x1 - 6);
    const by = (1 - u) * (1 - u) * (y - 176) + 2 * (1 - u) * u * (y - 128) + u * u * (y - 182);
    ctx.fillStyle = i % 2 ? '#ffb02e' : '#ff7a3c';
    ctx.beginPath(); ctx.arc(bx, by + 7, 5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.3;
    ctx.beginPath(); ctx.arc(bx, by + 7, 12, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(x0 + 4, y - 182, 8, 168);
  ctx.fillRect(x1 - 12, y - 188, 8, 174);
}

function drawAngler(ctx, G, t) {
  const { x, feetY } = ANGLER;
  const lean = G.phase === 'fight' ? -8 : G.phase === 'charging' ? 6 : Math.sin(t * 1.6) * 2;
  ctx.save();
  ctx.translate(x, feetY);
  // Shadow + boots + legs.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(4, 4, 52, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2c38';
  ctx.fillRect(-26, -62, 17, 56); ctx.fillRect(10, -62, 17, 56);
  ctx.fillStyle = '#17171f';
  ctx.fillRect(-32, -10, 30, 11); ctx.fillRect(6, -10, 32, 11);
  // Ember-orange coat.
  ctx.translate(lean * 0.4, 0);
  const coat = ctx.createLinearGradient(0, -168, 0, -56);
  coat.addColorStop(0, '#f0762e'); coat.addColorStop(1, '#c24a14');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -58);
  ctx.quadraticCurveTo(-36, -130, -22, -158);
  ctx.quadraticCurveTo(0, -170, 24, -158);
  ctx.quadraticCurveTo(38, -126, 32, -58);
  ctx.quadraticCurveTo(0, -48, -30, -58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d2c08'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd76b';
  ctx.fillRect(-3, -156, 6, 96);
  // Violet scarf flowing.
  ctx.strokeStyle = '#8b5fd6';
  ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -152);
  ctx.quadraticCurveTo(-44, -146 + Math.sin(t * 3) * 5, -62, -122 + Math.sin(t * 3.6) * 8);
  ctx.stroke();
  // Head + hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(4, -176, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2415';
  ctx.beginPath(); ctx.arc(12, -180, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a86a44'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(13, -168, 7, 0.3, 2.2); ctx.stroke();
  ctx.fillStyle = '#5a3496';
  ctx.beginPath(); ctx.ellipse(2, -194, 34, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-16, -220, 38, 28);
  ctx.fillStyle = '#ffb02e';
  ctx.fillRect(-16, -198, 38, 7);
  // Arms to the rod grip.
  ctx.strokeStyle = '#d95f1e';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(18, -140); ctx.quadraticCurveTo(52, -128, 74, -112); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -122); ctx.quadraticCurveTo(44, -108, 62, -98); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(76, -111, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(63, -97, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod: butt at hands, tip bent by tension.
  const tip = rodTip(G);
  const grip = { x: x + 70, y: feetY - 106 };
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 34, feetY - 82);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2 + 26, (grip.y + tip.y) / 2 - 34, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86b'; ctx.lineWidth = 2.4;
  for (let i = 1; i <= 4; i++) {
    const u = i / 5;
    const gx = (1 - u) * (1 - u) * (x + 34) + 2 * (1 - u) * u * ((grip.x + tip.x) / 2 + 26) + u * u * tip.x;
    const gy = (1 - u) * (1 - u) * (feetY - 82) + 2 * (1 - u) * u * ((grip.y + tip.y) / 2 - 34) + u * u * tip.y;
    ctx.beginPath(); ctx.arc(gx, gy, 4.5, 0, Math.PI * 2); ctx.stroke();
  }
  // Reel.
  ctx.fillStyle = '#8b5fd6';
  ctx.beginPath(); ctx.arc(x + 58, feetY - 92, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcff';
  ctx.beginPath(); ctx.arc(x + 58, feetY - 92, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndFish(ctx, G, t) {
  const tip = rodTip(G);
  ctx.lineCap = 'round';
  if (G.phase === 'fight' && G.hooked) {
    const f = G.hooked;
    // Taut diagonal line, colour = tension.
    const tension = clamp(f.tension, 0, 1);
    ctx.strokeStyle = tension > 0.78 ? '#ff4a3c' : tension > 0.55 ? '#ffb02e' : '#f5ead2';
    ctx.lineWidth = 3;
    const mouthX = f.x + Math.cos(f.angle) * f.len * 0.46;
    const mouthY = f.y + Math.sin(f.angle) * f.len * 0.46;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, Math.min(tip.y, mouthY) - 18 + tension * 16, mouthX, mouthY);
    ctx.stroke();
    drawFish(ctx, f.species, f.x, f.y, f.len, f.angle, { wiggle: t * 11, glow: f.boss });
    if (f.y > WATER_Y - 30) drawSplash(ctx, f.x, WATER_Y + 4, f.len * 0.4, t);
    // Name plate over a boss / big fish.
    if (f.boss || f.kg > 6) {
      ctx.font = '800 19px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      const label = `${f.boss ? '👑 ' : ''}${f.species.name} · ${f.kg.toFixed(1)} kg`;
      const w = ctx.measureText(label).width + 26;
      ctx.fillStyle = 'rgba(16,8,30,0.82)';
      roundRect(ctx, f.x - w / 2, f.y - f.len * 0.34 - 44, w, 32, 9); ctx.fill();
      ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffe3a8';
      ctx.fillText(label, f.x, f.y - f.len * 0.34 - 21);
    }
  } else if (G.phase === 'casting' || G.phase === 'waiting' || G.phase === 'bite') {
    const b = G.bobber;
    ctx.strokeStyle = 'rgba(245,234,210,0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) - 60, b.x, b.y);
    ctx.stroke();
    if (b.landed) {
      ctx.strokeStyle = 'rgba(220,245,255,0.55)';
      for (let i = 0; i < 3; i++) {
        const r = 12 + ((t * 26 + i * 15) % 44);
        ctx.globalAlpha = 0.6 - r / 90;
        ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 5, r, r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // Bobber: ember top, white belly.
    ctx.fillStyle = '#f5ead2';
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e84a1e';
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7d2c08'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.stroke();
    if (G.phase === 'bite') {
      ctx.font = '900 54px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd76b';
      ctx.strokeStyle = '#7d2c08'; ctx.lineWidth = 7;
      const by = b.y - 56 + Math.sin(t * 18) * 5;
      ctx.strokeText('!', b.x, by);
      ctx.fillText('!', b.x, by);
      drawSplash(ctx, b.x, WATER_Y + 4, 34, t);
    }
  } else {
    // Idle / charging: lure dangling from the tip, power arc when charging.
    const sway = Math.sin(t * 2.2) * 8;
    ctx.strokeStyle = 'rgba(245,234,210,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x + sway, tip.y + 74); ctx.stroke();
    ctx.fillStyle = '#ffb02e';
    ctx.beginPath(); ctx.arc(tip.x + sway, tip.y + 82, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e84a1e';
    ctx.beginPath(); ctx.arc(tip.x + sway, tip.y + 82, 8, Math.PI, Math.PI * 2); ctx.fill();
    if (G.phase === 'charging') {
      ctx.strokeStyle = 'rgba(255,176,46,0.85)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(ANGLER.x + 30, ANGLER.feetY - 120, 118, -Math.PI * 0.72, -Math.PI * 0.72 + G.castPower * Math.PI * 0.95);
      ctx.stroke();
    }
  }
  // Ripples left by jumps.
  for (const r of G.ripples) {
    ctx.strokeStyle = 'rgba(220,245,255,0.6)';
    ctx.globalAlpha = clamp(r.life, 0, 1) * 0.7;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(r.x, WATER_Y + 5, r.r, r.r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawSplash(ctx, x, y, size, t) {
  ctx.fillStyle = 'rgba(230,248,255,0.92)';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI - Math.PI;
    const d = size * (0.5 + 0.5 * Math.abs(Math.sin(t * 7 + i * 2.3)));
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.55 - Math.abs(Math.sin(t * 9 + i)) * 16;
    ctx.beginPath(); ctx.arc(px, py, 3.6 - (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(230,248,255,0.8)';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(x, y, size * 0.85, size * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawParticles(ctx, G) {
  for (const p of G.particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawEmbers(ctx, G, t) {
  // Rising ember motes: the accent no teal/pink dock in the field has.
  for (let i = 0; i < 34; i++) {
    const speed = 14 + (i % 5) * 6;
    const x = SCENE.x + ((i * 173 + Math.sin(t * 0.9 + i) * 26) % SCENE.w);
    const y = BAR_Y - ((t * speed + i * 67) % (BAR_Y - SCENE.y - 40));
    ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 2.6 + i * 1.7));
    ctx.fillStyle = i % 3 ? '#ffb02e' : '#ff7a3c';
    ctx.beginPath(); ctx.arc(x, y, 2.2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(190,225,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = SCENE.x + ((i * 97 + t * 260) % SCENE.w);
    const y = SCENE.y + ((i * 61 + t * 520) % SCENE.h);
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
  }
  ctx.stroke();
}

function drawMist(ctx, t) {
  ctx.fillStyle = 'rgba(220,232,245,0.16)';
  for (let i = 0; i < 4; i++) {
    const y = WATER_Y - 46 + i * 30;
    const x = SCENE.x + Math.sin(t * 0.24 + i * 2) * 60;
    ctx.beginPath(); ctx.ellipse(x + SCENE.w / 2, y, SCENE.w * 0.55, 17, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
