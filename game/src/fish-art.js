// Procedural fish art: one big readable silhouette per species, coloured and patterned
// from its data so a koi, a marlin and a phantom ray never look alike in a thumbnail.

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

// Draw a fish centred at (x, y), `len` px nose-to-tail, facing right before rotation.
export function drawFish(ctx, species, x, y, len, angle, opts = {}) {
  const wiggle = opts.wiggle ?? 0;
  const h = len * 0.315;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(-1, 1);
  ctx.lineJoin = 'round';

  if (opts.glow || species.pattern === 'glow') {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.62, h * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const body = opts.silhouette ? 'rgba(6,24,34,0.55)' : species.body;
  const belly = opts.silhouette ? 'rgba(6,24,34,0.35)' : species.belly;
  const fin = opts.silhouette ? 'rgba(6,24,34,0.6)' : species.fin;
  const bend = Math.sin(wiggle) * len * 0.05;

  // Tail fin, swept with the wiggle.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.34, 0);
  ctx.quadraticCurveTo(-len * 0.52, -h * 0.55 + bend, -len * 0.58, -h * 0.78 + bend);
  ctx.quadraticCurveTo(-len * 0.46, bend * 0.6, -len * 0.58, h * 0.78 + bend);
  ctx.quadraticCurveTo(-len * 0.52, h * 0.55 + bend, -len * 0.34, 0);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.2, -h * 0.4);
  ctx.quadraticCurveTo(len * 0.0, -h * 0.3, -len * 0.18, -h * 0.42);
  ctx.closePath();
  ctx.fill();

  // Body: fat ellipse tapering to the tail, blunt round head.
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, opts.silhouette ? body : shade(species.body, 1.18));
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.42, -h * 0.52, len * 0.05, -h * 0.58, -len * 0.2, -h * 0.4);
  ctx.bezierCurveTo(-len * 0.36, -h * 0.26, -len * 0.4, -h * 0.1, -len * 0.4, 0);
  ctx.bezierCurveTo(-len * 0.4, h * 0.1, -len * 0.36, h * 0.26, -len * 0.2, h * 0.4);
  ctx.bezierCurveTo(len * 0.05, h * 0.58, len * 0.42, h * 0.52, len * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  if (!opts.silhouette) {
    ctx.strokeStyle = shade(species.body, 0.55);
    ctx.lineWidth = Math.max(2, len * 0.012);
    ctx.stroke();
  }

  // Pattern, clipped to the body.
  if (!opts.silhouette && species.pattern !== 'plain') {
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.55;
    if (species.pattern === 'stripes' || species.pattern === 'bands') {
      ctx.fillStyle = shade(species.fin, 0.9);
      const n = species.pattern === 'bands' ? 4 : 6;
      for (let i = 0; i < n; i++) {
        const sx = len * 0.32 - i * len * 0.13;
        ctx.beginPath();
        ctx.ellipse(sx, 0, len * 0.035, h * 0.62, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'spots') {
      ctx.fillStyle = species.belly;
      const spots = [[0.28, -0.18], [0.1, 0.14], [-0.05, -0.2], [-0.2, 0.1], [0.18, 0.28], [-0.28, -0.12]];
      for (const [fx, fy] of spots) {
        ctx.beginPath();
        ctx.ellipse(len * fx, h * fy, len * 0.07, h * 0.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.pattern === 'glow') {
      ctx.fillStyle = '#fff6d8';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(len * (0.3 - i * 0.1), Math.sin(i * 1.7) * h * 0.22, Math.max(2, len * 0.016), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, h * 0.16);
  ctx.quadraticCurveTo(len * 0.02, h * 0.52, -len * 0.08, h * 0.5);
  ctx.quadraticCurveTo(len * 0.02, h * 0.24, len * 0.16, h * 0.16);
  ctx.closePath();
  ctx.fill();

  if (!opts.silhouette) {
    ctx.strokeStyle = shade(species.body, 0.6);
    ctx.lineWidth = Math.max(2, len * 0.014);
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, len * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14100c';
    ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.14, len * 0.026, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.385, -h * 0.17, len * 0.01, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shade(species.body, 0.5);
    ctx.beginPath();
    ctx.arc(len * 0.47, h * 0.06, len * 0.045, 0.4, 2.4);
    ctx.stroke();
  }
  ctx.restore();
}

// Underwater shadow fish cruising toward the bobber.
export function drawShadow(ctx, species, x, y, len, flip, wiggle) {
  drawFish(ctx, species, x, y, len, flip ? Math.PI : 0, { silhouette: true, wiggle, flip: false });
}
