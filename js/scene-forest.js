// Scene 3 — Forest Camp. Eight differences by firefly light.
import {
  SCENE_W, SCENE_H, makeRng, shade, verticalSky, blob, circle, roundRect, poly, line,
  drawPine, drawLantern,
} from "./paint-kit.js";

export const forestScene = {
  id: "forest",
  title: "Forest Camp",
  subtitle: "Fireflies, an owl, and eight things that moved in the dark.",
  timeLimit: 150,
  differences: [
    { id: "moon", x: 556, y: 74, r: 32, label: "The moon filled itself in" },
    { id: "owl", x: 522, y: 188, r: 25, label: "The owl has left its branch" },
    { id: "flag", x: 202, y: 242, r: 19, label: "The tent flag changed colour" },
    { id: "bulb", x: 315, y: 186, r: 20, label: "One string-light bulb went dark" },
    { id: "mushroom", x: 88, y: 442, r: 22, label: "A mushroom slipped away" },
    { id: "guitar", x: 452, y: 396, r: 27, label: "The guitar is gone" },
    { id: "pack", x: 284, y: 400, r: 25, label: "The backpack was swapped" },
    { id: "sign", x: 46, y: 336, r: 25, label: "The signpost points the other way" },
  ],
  paint(ctx, changed) {
    paintNightSky(ctx, changed);
    paintRidges(ctx);
    paintClearing(ctx);
    paintStringLights(ctx, changed);
    paintTent(ctx, changed);
    paintCampfire(ctx);
    paintCampGear(ctx, changed);
    paintForeground(ctx, changed);
  },
};

function paintNightSky(ctx, changed) {
  verticalSky(ctx, [
    [0, "#101736"], [0.45, "#1d2c56"], [0.72, "#2c4a6e"], [1, "#2c4a6e"],
  ], 330);
  const rng = makeRng(123);
  for (let i = 0; i < 150; i++) {
    const x = rng() * SCENE_W;
    const y = rng() * 270;
    circle(ctx, x, y, rng() * 1.5 + 0.4, `rgba(240,246,255,${0.3 + rng() * 0.7})`);
  }
  // a few brighter stars with cross sparkle
  for (const [x, y] of [[120, 64], [300, 42], [430, 96], [210, 140]]) {
    circle(ctx, x, y, 2.2, "#ffffff");
    line(ctx, x - 8, y, x + 8, y, "rgba(255,255,255,0.55)", 1.6);
    line(ctx, x, y - 8, x, y + 8, "rgba(255,255,255,0.55)", 1.6);
  }
  // moon: crescent, or full in the altered panel
  const glow = ctx.createRadialGradient(556, 74, 8, 556, 74, 92);
  glow.addColorStop(0, "rgba(240,240,210,0.4)");
  glow.addColorStop(1, "rgba(240,240,210,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(452, -30, 210, 210);
  circle(ctx, 556, 74, 30, "#f6efce");
  blob(ctx, 546, 66, 6, 5, "#e6dcb4");
  blob(ctx, 566, 86, 7.5, 6, "#e6dcb4");
  blob(ctx, 560, 58, 4.4, 3.8, "#e6dcb4");
  if (!changed.has("moon")) {
    // bite the crescent out with sky colour
    const bite = ctx.createLinearGradient(0, 30, 0, 120);
    bite.addColorStop(0, "#141c40");
    bite.addColorStop(1, "#22345e");
    circle(ctx, 574, 62, 26, bite);
  }
}

function paintRidges(ctx) {
  poly(ctx, [[0, 330], [0, 238], [110, 196], [210, 244], [330, 188], [450, 246], [560, 206], [640, 240], [640, 330]], "#24365e");
  poly(ctx, [[0, 330], [0, 282], [140, 238], [270, 288], [400, 240], [520, 292], [640, 262], [640, 330]], "#1b2c4a");
  // pine silhouette band along the clearing edge
  const rng = makeRng(55);
  for (let x = 6; x < SCENE_W; x += 26 + rng() * 22) {
    const h = 56 + rng() * 52;
    drawPine(ctx, x, 344, h, ["#14263e", "#182e4a", "#1d3656"]);
  }
}

function paintClearing(ctx) {
  const grad = ctx.createLinearGradient(0, 330, 0, SCENE_H);
  grad.addColorStop(0, "#1e4634");
  grad.addColorStop(1, "#10241a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 330, SCENE_W, SCENE_H - 330);
  // worn dirt around the camp
  blob(ctx, 330, 428, 252, 46, "rgba(122,96,64,0.35)");
  blob(ctx, 330, 428, 196, 34, "rgba(140,112,76,0.3)");
  // firelight pool
  const glow = ctx.createRadialGradient(392, 408, 10, 392, 408, 210);
  glow.addColorStop(0, "rgba(255,170,80,0.34)");
  glow.addColorStop(1, "rgba(255,170,80,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(170, 210, 450, 270);
}

function paintStringLights(ctx, changed) {
  // two framing pines
  drawPine(ctx, 52, 452, 330, ["#173d2c", "#1d4c36", "#245c42"]);
  drawPine(ctx, 592, 456, 344, ["#173d2c", "#1d4c36", "#245c42"]);
  // sagging wire with warm bulbs; the middle bulb can go dark
  const x1 = 74, y1 = 148, x2 = 566, y2 = 140;
  const cx = (x1 + x2) / 2;
  const cy = Math.max(y1, y2) + Math.hypot(x2 - x1, y2 - y1) * 0.12;
  ctx.strokeStyle = "rgba(10,14,30,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  const bulbColors = ["#ffd97a", "#ff9a8a", "#9ae6d8", "#ffc4e0"];
  const bulbs = 11;
  for (let i = 0; i < bulbs; i++) {
    const t = (i + 0.5) / bulbs;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    line(ctx, px, py, px, py + 9, "rgba(10,14,30,0.8)", 2);
    if (changed.has("bulb") && i === 5) {
      circle(ctx, px, py + 15, 5.6, "#3a4460");
      continue;
    }
    const color = bulbColors[i % bulbColors.length];
    const halo = ctx.createRadialGradient(px, py + 15, 1, px, py + 15, 17);
    halo.addColorStop(0, "rgba(255,220,150,0.55)");
    halo.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py + 15, 17, 0, Math.PI * 2);
    ctx.fill();
    circle(ctx, px, py + 15, 5.6, color);
    circle(ctx, px - 1.8, py + 13, 1.8, "rgba(255,255,255,0.85)");
  }
}

function paintTent(ctx, changed) {
  // side wall, then the glowing front triangle
  poly(ctx, [[196, 262], [282, 392], [338, 392], [252, 262]], "#c96a35");
  poly(ctx, [[110, 392], [282, 392], [196, 262]], "#e8823f");
  poly(ctx, [[110, 392], [196, 392], [196, 262]], "#f09a52");
  // door with warm light spilling out
  poly(ctx, [[162, 392], [230, 392], [196, 306]], "#7a3d1e");
  poly(ctx, [[196, 392], [230, 392], [196, 306]], "#ffb35e");
  poly(ctx, [[196, 392], [214, 392], [196, 330]], "#ffd98a");
  // seams and guy ropes with pegs
  line(ctx, 196, 262, 110, 392, "rgba(122,61,30,0.6)", 3);
  line(ctx, 196, 262, 282, 392, "rgba(122,61,30,0.6)", 3);
  line(ctx, 128, 362, 84, 404, "rgba(240,230,210,0.75)", 2);
  line(ctx, 316, 362, 362, 404, "rgba(240,230,210,0.75)", 2);
  circle(ctx, 84, 404, 3.4, "#d8c8a4");
  circle(ctx, 362, 404, 3.4, "#d8c8a4");
  // flag on the apex pole
  line(ctx, 196, 262, 196, 232, "#d8c8a4", 3);
  poly(ctx, [[196, 232], [222, 239], [196, 247]], changed.has("flag") ? "#2ec4b6" : "#ff6b5e");
  // groundsheet shadow
  blob(ctx, 222, 396, 122, 9, "rgba(6,16,10,0.45)");
}

function paintCampfire(ctx) {
  const fx = 392, fy = 420;
  blob(ctx, fx, fy + 12, 58, 10, "rgba(6,16,10,0.5)");
  // stone ring
  const rng = makeRng(9);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const sx = fx + Math.cos(a) * 44;
    const sy = fy + 8 + Math.sin(a) * 11;
    blob(ctx, sx, sy, 9 + rng() * 4, 7 + rng() * 3, i % 2 ? "#6a7086" : "#565e76");
  }
  // crossed logs
  for (const [x1, y1, x2, y2] of [[fx - 30, fy + 8, fx + 26, fy - 6], [fx + 30, fy + 8, fx - 24, fy - 8], [fx - 6, fy + 12, fx + 8, fy - 12]]) {
    line(ctx, x1, y1, x2, y2, "#6e4525", 9);
    circle(ctx, x1, y1, 4.6, "#c99a5b");
  }
  // layered flames
  const flame = (w, h, color, lean) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(fx - w, fy + 2);
    ctx.quadraticCurveTo(fx - w * 0.7, fy - h * 0.55, fx + lean, fy - h);
    ctx.quadraticCurveTo(fx + w * 0.75, fy - h * 0.5, fx + w, fy + 2);
    ctx.quadraticCurveTo(fx, fy + 9, fx - w, fy + 2);
    ctx.fill();
  };
  flame(27, 74, "#e2602e", 5);
  flame(19, 58, "#f28c3c", -3);
  flame(12, 42, "#ffc857", 2);
  flame(6.5, 26, "#fff0bc", 0);
  // sparks drifting up
  for (let i = 0; i < 16; i++) {
    circle(ctx, fx + (rng() - 0.5) * 56, fy - 40 - rng() * 74, 1.4 + rng() * 1.6,
      `rgba(255,196,110,${0.4 + rng() * 0.6})`);
  }
}

function paintCampGear(ctx, changed) {
  // log benches either side of the fire
  for (const [lx, ly] of [[296, 446], [478, 450]]) {
    roundRect(ctx, lx - 52, ly - 13, 104, 24, 11, "#7a5230");
    blob(ctx, lx - 52, ly - 1, 8, 12, "#c99a5b");
    blob(ctx, lx - 52, ly - 1, 4.4, 7, "#a87c44");
    line(ctx, lx - 34, ly - 8, lx + 40, ly - 9, "rgba(70,45,24,0.55)", 2.4);
  }
  // guitar leaning on the right bench
  if (!changed.has("guitar")) {
    ctx.save();
    ctx.translate(452, 404);
    ctx.rotate(0.42);
    blob(ctx, 0, 12, 21, 24, "#c97b3c");
    blob(ctx, 0, -12, 16, 17, "#d88c46");
    circle(ctx, 0, -4, 8, "#5e3a1c");
    roundRect(ctx, -4, -58, 8, 36, 3, "#8a5a2e");
    roundRect(ctx, -6, -68, 12, 13, 3, "#6e4525");
    line(ctx, -2.4, -56, -2.4, 16, "rgba(255,240,210,0.8)", 1.2);
    line(ctx, 2.4, -56, 2.4, 16, "rgba(255,240,210,0.8)", 1.2);
    ctx.restore();
  }
  // backpack by the tent door
  const pack = changed.has("pack") ? "#3a6ac9" : "#c94a4a";
  roundRect(ctx, 262, 372, 44, 52, 13, pack);
  roundRect(ctx, 262, 372, 44, 16, 8, shade(pack, -24));
  roundRect(ctx, 272, 396, 24, 20, 6, shade(pack, 22));
  line(ctx, 272, 404, 296, 404, shade(pack, -30), 2.6);
  ctx.strokeStyle = shade(pack, -30);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(284, 372, 10, Math.PI, 0);
  ctx.stroke();
  // lantern on a stump between tent and fire
  poly(ctx, [[338, 424], [368, 424], [364, 394], [342, 394]], "#6e4a2c");
  blob(ctx, 353, 394, 13, 4.6, "#c99a5b");
  drawLantern(ctx, 353, 376, 0.92);
  // enamel mug on the left bench
  roundRect(ctx, 268, 420, 17, 15, 3, "#e2604f");
  ctx.strokeStyle = "#e2604f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(288, 427, 5.4, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
}

function paintForeground(ctx, changed) {
  // owl branch reaching from the right pine
  ctx.strokeStyle = "#4a3421";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(606, 196);
  ctx.quadraticCurveTo(556, 206, 500, 210);
  ctx.stroke();
  for (const [lx, ly] of [[548, 196], [522, 192], [500, 200], [572, 190]]) {
    blob(ctx, lx, ly, 17, 10, "#1d4c36");
  }
  if (!changed.has("owl")) {
    const ox = 522, oy = 188;
    blob(ctx, ox, oy + 8, 15, 19, "#8a6a4a");
    blob(ctx, ox, oy + 13, 9.5, 12, "#e8dcc2");
    circle(ctx, ox, oy - 12, 13, "#9a7a56");
    poly(ctx, [[ox - 12, oy - 18], [ox - 13, oy - 30], [ox - 4, oy - 22]], "#8a6a4a");
    poly(ctx, [[ox + 12, oy - 18], [ox + 13, oy - 30], [ox + 4, oy - 22]], "#8a6a4a");
    circle(ctx, ox - 5.4, oy - 12, 5.4, "#fff3d6");
    circle(ctx, ox + 5.4, oy - 12, 5.4, "#fff3d6");
    circle(ctx, ox - 5.4, oy - 12, 2.6, "#26233a");
    circle(ctx, ox + 5.4, oy - 12, 2.6, "#26233a");
    poly(ctx, [[ox - 3, oy - 5], [ox + 3, oy - 5], [ox, oy - 1]], "#e8a13c");
    blob(ctx, ox - 13, oy + 8, 5.4, 13, "#7a5a3e");
    blob(ctx, ox + 13, oy + 8, 5.4, 13, "#7a5a3e");
  }
  // signpost at the clearing edge; its arrow can flip
  ctx.fillStyle = "#6e4a2c";
  ctx.fillRect(42, 330, 9, 76);
  const dir = changed.has("sign") ? -1 : 1;
  const bx = 46;
  poly(ctx, [
    [bx - dir * 8, 326], [bx + dir * 34, 326], [bx + dir * 46, 337],
    [bx + dir * 34, 348], [bx - dir * 8, 348],
  ], "#a8743e");
  ctx.fillStyle = "#fff3d6";
  ctx.font = "700 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("CAMP", bx + dir * 13, 342);
  ctx.textAlign = "left";
  // mushroom cluster, foreground left; the tall one can vanish
  const mushroom = (x, y, s, cap) => {
    roundRect(ctx, x - 5 * s, y - 18 * s, 10 * s, 18 * s, 4 * s, "#f0e2c8");
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(x, y - 16 * s, 15 * s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x - 6 * s, y - 22 * s, 2.6 * s, "#fff3d6");
    circle(ctx, x + 5 * s, y - 26 * s, 2.2 * s, "#fff3d6");
    circle(ctx, x + 1 * s, y - 19 * s, 1.8 * s, "#fff3d6");
  };
  mushroom(62, 462, 0.85, "#c94a4a");
  if (!changed.has("mushroom")) mushroom(88, 466, 1.25, "#d95a4a");
  mushroom(116, 464, 0.7, "#e08a3c");
  // grass tufts and tiny night flowers
  const rng = makeRng(71);
  for (let i = 0; i < 70; i++) {
    const x = rng() * SCENE_W;
    const y = 392 + rng() * 84;
    ctx.strokeStyle = `rgba(80,160,110,${0.35 + rng() * 0.4})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 3, y - 9, x - 6, y - 13);
    ctx.moveTo(x + 4, y);
    ctx.quadraticCurveTo(x + 5, y - 10, x + 9, y - 14);
    ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    circle(ctx, rng() * SCENE_W, 408 + rng() * 66, 2.2,
      ["#f49ac1", "#ffd97a", "#c4b4f0"][i % 3]);
  }
  // fireflies wandering the clearing
  for (let i = 0; i < 26; i++) {
    const x = 30 + rng() * 580;
    const y = 250 + rng() * 190;
    circle(ctx, x, y, 4.6, "rgba(220,255,150,0.16)");
    circle(ctx, x, y, 1.7, `rgba(230,255,170,${0.55 + rng() * 0.45})`);
  }
}
