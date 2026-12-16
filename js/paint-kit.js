// Shared flat-illustration helpers every scene painter draws with.
// Scenes are painted in a 640x480 logical space and scaled by the engine.

export const SCENE_W = 640;
export const SCENE_H = 480;

// Deterministic little RNG so a scene paints identically on every load.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 0xff) + amount);
  const b = clamp((n & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}

export function verticalSky(ctx, stops, height = SCENE_H) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, height);
}

export function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  blob(ctx, x, y, r, r, color);
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// A puffy three-lobed cloud with a soft shaded belly.
export function drawCloud(ctx, x, y, scale, color = "#ffffff", belly = "rgba(120,110,180,0.18)") {
  blob(ctx, x, y + 7 * scale, 34 * scale, 13 * scale, belly);
  blob(ctx, x - 24 * scale, y + 3 * scale, 22 * scale, 14 * scale, color);
  blob(ctx, x + 24 * scale, y + 3 * scale, 24 * scale, 15 * scale, color);
  blob(ctx, x, y - 7 * scale, 27 * scale, 19 * scale, color);
}

// A distant gull: two arcs meeting at the body.
export function drawGull(ctx, x, y, scale, color = "#3b3a55") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 8 * scale, y, 8 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 8 * scale, y, 8 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

export function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// Layered pine: trunk plus three shrinking triangles with a lit left edge.
export function drawPine(ctx, x, y, h, greens = ["#1f5c46", "#27755a", "#2f8a68"]) {
  const w = h * 0.46;
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(x - h * 0.035, y - h * 0.14, h * 0.07, h * 0.14);
  for (let i = 0; i < 3; i++) {
    const tierY = y - h * (0.1 + i * 0.27);
    const tierW = w * (1 - i * 0.24);
    const tierH = h * 0.42;
    poly(ctx, [[x - tierW / 2, tierY], [x + tierW / 2, tierY], [x, tierY - tierH]], greens[i]);
    poly(ctx, [[x - tierW / 2, tierY], [x, tierY], [x, tierY - tierH]], shade(greens[i], 14));
  }
}

// Round-canopy tree with a few darker leaf clusters.
export function drawRoundTree(ctx, x, y, h, leaf = "#3e9b4f", dark = "#2f7d3e") {
  ctx.fillStyle = "#7a5230";
  ctx.beginPath();
  ctx.moveTo(x - h * 0.045, y);
  ctx.quadraticCurveTo(x - h * 0.02, y - h * 0.4, x - h * 0.09, y - h * 0.55);
  ctx.lineTo(x - h * 0.03, y - h * 0.58);
  ctx.quadraticCurveTo(x, y - h * 0.42, x + h * 0.03, y - h * 0.58);
  ctx.lineTo(x + h * 0.09, y - h * 0.55);
  ctx.quadraticCurveTo(x + h * 0.02, y - h * 0.4, x + h * 0.045, y);
  ctx.closePath();
  ctx.fill();
  const cy = y - h * 0.72;
  circle(ctx, x - h * 0.2, cy + h * 0.08, h * 0.21, dark);
  circle(ctx, x + h * 0.2, cy + h * 0.08, h * 0.21, dark);
  circle(ctx, x, cy - h * 0.1, h * 0.27, leaf);
  circle(ctx, x - h * 0.14, cy - h * 0.02, h * 0.17, shade(leaf, 12));
  circle(ctx, x + h * 0.15, cy - h * 0.04, h * 0.15, shade(leaf, 6));
}

// Cottage with pitched roof, door, and lit windows.
export function drawHouse(ctx, x, y, w, h, wall, roof, opts = {}) {
  const { door = "#7a4a2b", lit = "#ffd97a", windows = 2 } = opts;
  ctx.fillStyle = shade(wall, -18);
  ctx.fillRect(x + w * 0.82, y - h, w * 0.18, h);
  ctx.fillStyle = wall;
  ctx.fillRect(x, y - h, w * 0.84, h);
  poly(ctx, [[x - w * 0.06, y - h], [x + w * 0.42, y - h * 1.42], [x + w * 1.06, y - h]], roof);
  poly(ctx, [[x - w * 0.06, y - h], [x + w * 0.42, y - h * 1.42], [x + w * 0.42, y - h]], shade(roof, 16));
  // door
  roundRect(ctx, x + w * 0.36, y - h * 0.52, w * 0.17, h * 0.52, 4, door);
  circle(ctx, x + w * 0.49, y - h * 0.27, 2.2, "#ffd97a");
  // windows
  const spots = windows === 1 ? [0.14] : [0.12, 0.62];
  for (const fx of spots) {
    roundRect(ctx, x + w * fx, y - h * 0.78, w * 0.16, h * 0.3, 3, lit);
    line(ctx, x + w * (fx + 0.08), y - h * 0.78, x + w * (fx + 0.08), y - h * 0.48, shade(wall, -30), 2);
    line(ctx, x + w * fx, y - h * 0.63, x + w * (fx + 0.16), y - h * 0.63, shade(wall, -30), 2);
  }
}

// Little sailboat: hull, mast, two sails, flag.
export function drawSailboat(ctx, x, y, scale, hull, sail = "#fff6e3", flag = "#ff6b5e") {
  const s = scale;
  poly(ctx, [[x - 34 * s, y], [x + 34 * s, y], [x + 24 * s, y + 14 * s], [x - 24 * s, y + 14 * s]], hull);
  ctx.fillStyle = shade(hull, -22);
  ctx.fillRect(x - 34 * s, y - 3 * s, 68 * s, 4 * s);
  line(ctx, x, y, x, y - 62 * s, "#6b4a2f", 3 * s);
  poly(ctx, [[x + 3 * s, y - 60 * s], [x + 3 * s, y - 8 * s], [x + 30 * s, y - 8 * s]], sail);
  poly(ctx, [[x - 3 * s, y - 54 * s], [x - 3 * s, y - 8 * s], [x - 24 * s, y - 8 * s]], shade(sail, -14));
  poly(ctx, [[x, y - 62 * s], [x + 14 * s, y - 58 * s], [x, y - 54 * s]], flag);
}

// String of triangular bunting between two points, sagging in the middle.
// skipIndex leaves one flag off the string (a difference in the market).
export function drawBunting(ctx, x1, y1, x2, y2, colors, flags = 9, skipIndex = -1) {
  const sag = Math.hypot(x2 - x1, y2 - y1) * 0.12;
  ctx.strokeStyle = "rgba(38,35,58,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / flags;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const w = 13;
    const h = 17;
    poly(ctx, [[px - w / 2, py], [px + w / 2, py], [px, py + h]], colors[i % colors.length]);
  }
}

// Glass jar with contents and a lid; contents fill fraction 0..1.
export function drawJar(ctx, x, y, w, h, contents, lid = "#b8574d", fill = 0.72) {
  roundRect(ctx, x, y - h, w, h, 5, "rgba(210,235,240,0.55)");
  const fh = (h - 8) * fill;
  roundRect(ctx, x + 3, y - 3 - fh, w - 6, fh, 4, contents);
  roundRect(ctx, x - 2, y - h - 7, w + 4, 9, 3, lid);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(x + 4, y - h + 6, 4, h - 16);
}

// Bottle with neck, label band and cork.
export function drawBottle(ctx, x, y, h, glass, label = "#fff3d6") {
  const w = h * 0.34;
  roundRect(ctx, x - w / 2, y - h * 0.72, w, h * 0.72, 6, glass);
  poly(ctx, [[x - w / 2, y - h * 0.7], [x - w * 0.18, y - h * 0.92], [x + w * 0.18, y - h * 0.92], [x + w / 2, y - h * 0.7]], glass);
  ctx.fillStyle = glass;
  ctx.fillRect(x - w * 0.18, y - h, w * 0.36, h * 0.1);
  ctx.fillStyle = "#c99a5b";
  ctx.fillRect(x - w * 0.16, y - h - 5, w * 0.32, 7);
  roundRect(ctx, x - w / 2 + 3, y - h * 0.52, w - 6, h * 0.26, 3, label);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillRect(x - w / 2 + 4, y - h * 0.68, 3.5, h * 0.6);
}

// Upright book with a lighter spine band.
export function drawBook(ctx, x, y, w, h, cover) {
  roundRect(ctx, x, y - h, w, h, 2, cover);
  ctx.fillStyle = shade(cover, 26);
  ctx.fillRect(x + 3, y - h + 6, w - 6, 4);
  ctx.fillRect(x + 3, y - 12, w - 6, 4);
}

// Sitting cat silhouette with tail curl and ear triangles.
export function drawCat(ctx, x, y, scale, color = "#3a3654", eye = "#ffd97a") {
  const s = scale;
  blob(ctx, x, y - 16 * s, 17 * s, 17 * s, color); // body
  circle(ctx, x, y - 40 * s, 13 * s, color); // head
  poly(ctx, [[x - 12 * s, y - 47 * s], [x - 10 * s, y - 60 * s], [x - 3 * s, y - 50 * s]], color);
  poly(ctx, [[x + 12 * s, y - 47 * s], [x + 10 * s, y - 60 * s], [x + 3 * s, y - 50 * s]], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 14 * s, y - 6 * s);
  ctx.quadraticCurveTo(x + 34 * s, y - 4 * s, x + 30 * s, y - 22 * s);
  ctx.stroke();
  circle(ctx, x - 5 * s, y - 41 * s, 1.8 * s, eye);
  circle(ctx, x + 5 * s, y - 41 * s, 1.8 * s, eye);
  blob(ctx, x - 9 * s, y - 2 * s, 7 * s, 3.4 * s, color);
  blob(ctx, x + 9 * s, y - 2 * s, 7 * s, 3.4 * s, color);
}

// Striped market awning over a stall counter.
export function drawAwning(ctx, x, y, w, h, colorA, colorB) {
  const stripes = 7;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw + 6, y + h);
    ctx.lineTo(x + i * sw + 6, y + h);
    ctx.closePath();
    ctx.fill();
    blob(ctx, x + i * sw + sw / 2 + 6, y + h, sw / 2, 6, i % 2 === 0 ? colorA : colorB);
  }
}

// Wooden crate with cross braces.
export function drawCrate(ctx, x, y, w, h, wood = "#b07f45") {
  ctx.fillStyle = wood;
  ctx.fillRect(x, y - h, w, h);
  ctx.strokeStyle = shade(wood, -34);
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y - h + 1.5, w - 3, h - 3);
  line(ctx, x + 3, y - h + 3, x + w - 3, y - 3, shade(wood, -34), 3);
  line(ctx, x + w - 3, y - h + 3, x + 3, y - 3, shade(wood, -34), 3);
}

// Round balloon with knot and wavy string.
export function drawBalloon(ctx, x, y, r, color) {
  blob(ctx, x, y, r * 0.86, r, color);
  blob(ctx, x - r * 0.3, y - r * 0.34, r * 0.26, r * 0.4, "rgba(255,255,255,0.4)");
  poly(ctx, [[x - 4, y + r - 1], [x + 4, y + r - 1], [x, y + r + 7]], shade(color, -24));
  ctx.strokeStyle = "rgba(38,35,58,0.6)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + r + 7);
  ctx.bezierCurveTo(x - 8, y + r + 26, x + 8, y + r + 40, x, y + r + 60);
  ctx.stroke();
}

// Glowing lantern: cap, warm glass, base. Glow is a translucent halo.
export function drawLantern(ctx, x, y, scale, glass = "#ffca6a") {
  const s = scale;
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 46 * s);
  glow.addColorStop(0, "rgba(255,196,96,0.5)");
  glow.addColorStop(1, "rgba(255,196,96,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 46 * s, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, x - 10 * s, y - 15 * s, 20 * s, 30 * s, 5 * s, glass);
  roundRect(ctx, x - 12 * s, y - 20 * s, 24 * s, 7 * s, 3 * s, "#4a4468");
  roundRect(ctx, x - 12 * s, y + 14 * s, 24 * s, 6 * s, 3 * s, "#4a4468");
  circle(ctx, x, y, 5 * s, "#fff3cf");
  line(ctx, x - 10 * s, y - 15 * s, x - 10 * s, y + 15 * s, "#4a4468", 2.4 * s);
  line(ctx, x + 10 * s, y - 15 * s, x + 10 * s, y + 15 * s, "#4a4468", 2.4 * s);
}
