// Scene 4 — Market Morning. Nine differences hidden in the bustle.
import {
  SCENE_W, SCENE_H, makeRng, shade, verticalSky, blob, circle, roundRect, poly, line,
  drawCloud, drawGull, drawBunting, drawAwning, drawCrate, drawBalloon, drawCat,
} from "./paint-kit.js";

export const marketScene = {
  id: "market",
  title: "Market Morning",
  subtitle: "Three stalls, a crowd, and nine things quietly rearranged.",
  timeLimit: 165,
  differences: [
    { id: "awning", x: 320, y: 254, r: 44, label: "The flower stall got a new awning" },
    { id: "balloon", x: 462, y: 350, r: 26, label: "The balloon changed colour" },
    { id: "apples", x: 174, y: 322, r: 26, label: "The green apples ripened overnight" },
    { id: "smoke", x: 102, y: 94, r: 25, label: "A chimney stopped smoking" },
    { id: "clock", x: 320, y: 140, r: 20, label: "The tower clock jumped ahead" },
    { id: "cat", x: 36, y: 366, r: 24, label: "The market cat wandered off" },
    { id: "flag", x: 482, y: 116, r: 19, label: "A bunting flag is missing" },
    { id: "loaf", x: 470, y: 320, r: 22, label: "A loaf left the pile" },
    { id: "hat", x: 238, y: 352, r: 20, label: "Her hat is a different colour" },
  ],
  paint(ctx, changed) {
    paintMorningSky(ctx, changed);
    paintRooftops(ctx, changed);
    paintStalls(ctx, changed);
    paintStreet(ctx, changed);
  },
};

function paintMorningSky(ctx, changed) {
  verticalSky(ctx, [
    [0, "#8ecfeb"], [0.5, "#cdeef7"], [0.78, "#fdf0cd"], [1, "#fdf0cd"],
  ], 300);
  // sun with soft rays, top left
  const glow = ctx.createRadialGradient(74, 62, 8, 74, 62, 120);
  glow.addColorStop(0, "rgba(255,224,130,0.8)");
  glow.addColorStop(1, "rgba(255,224,130,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-50, -60, 250, 250);
  circle(ctx, 74, 62, 27, "#ffd95e");
  circle(ctx, 74, 62, 21, "#ffe98f");
  drawCloud(ctx, 196, 58, 0.9);
  drawCloud(ctx, 452, 44, 0.75);
  drawCloud(ctx, 578, 92, 0.95);
  drawGull(ctx, 268, 96, 0.8, "#4a5a7a");
  drawGull(ctx, 300, 82, 0.65, "#4a5a7a");
  // bunting across the street; one flag can go missing
  drawBunting(ctx, 16, 104, 300, 80, ["#ff6b5e", "#ffc857", "#2ec4b6", "#f49ac1"], 11);
  drawBunting(ctx, 340, 72, 624, 96, ["#2ec4b6", "#f49ac1", "#ff6b5e", "#ffc857"], 11,
    changed.has("flag") ? 5 : -1);
}

function paintRooftops(ctx, changed) {
  // houses behind the stalls, left and right of the clock tower
  const houses = [
    { x: -8, w: 104, top: 176, wall: "#f2d5b8", roof: "#b8574d" },
    { x: 100, w: 96, top: 158, wall: "#f6e7c8", roof: "#8c5a72" },
    { x: 198, w: 92, top: 186, wall: "#d9e6d0", roof: "#5a7d6e" },
    { x: 352, w: 94, top: 182, wall: "#f2d5b8", roof: "#96604a" },
    { x: 450, w: 98, top: 160, wall: "#f6e7c8", roof: "#b8574d" },
    { x: 550, w: 98, top: 180, wall: "#e3d9f2", roof: "#5a4a7a" },
  ];
  for (const house of houses) {
    ctx.fillStyle = house.wall;
    ctx.fillRect(house.x, house.top, house.w, 308 - house.top);
    poly(ctx, [
      [house.x - 6, house.top + 4], [house.x + house.w / 2, house.top - 40],
      [house.x + house.w + 6, house.top + 4],
    ], house.roof);
    // windows with shutters
    for (const fx of [0.22, 0.62]) {
      const wx = house.x + house.w * fx;
      roundRect(ctx, wx, house.top + 26, 20, 28, 3, "#bfe0ea");
      line(ctx, wx + 10, house.top + 26, wx + 10, house.top + 54, shade(house.wall, -40), 2);
      ctx.fillStyle = shade(house.roof, 18);
      ctx.fillRect(wx - 8, house.top + 26, 6, 28);
      ctx.fillRect(wx + 22, house.top + 26, 6, 28);
    }
  }
  // chimneys with curling smoke; the left one can stop
  const chimney = (x, top, smoking) => {
    ctx.fillStyle = "#a86a58";
    ctx.fillRect(x - 9, top - 34, 18, 36);
    ctx.fillRect(x - 12, top - 40, 24, 8);
    if (!smoking) return;
    ctx.strokeStyle = "rgba(250,250,252,0.85)";
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      ctx.lineWidth = 5 + i * 2.4;
      ctx.beginPath();
      ctx.arc(x + 4 + i * 9, top - 52 - i * 15, 7 + i * 3.4, Math.PI * 0.9, Math.PI * 2.05);
      ctx.stroke();
    }
  };
  chimney(92, 150, !changed.has("smoke"));
  chimney(528, 146, true);

  // clock tower in the middle distance
  ctx.fillStyle = "#e8d9bc";
  ctx.fillRect(298, 118, 44, 190);
  ctx.fillStyle = "#d9c8a4";
  ctx.fillRect(330, 118, 12, 190);
  poly(ctx, [[292, 122], [320, 76], [348, 122]], "#4a6a72");
  line(ctx, 320, 76, 320, 62, "#4a4468", 3);
  poly(ctx, [[320, 62], [338, 67], [320, 72]], "#ff6b5e");
  circle(ctx, 320, 140, 19, "#8a5a38");
  circle(ctx, 320, 140, 15.5, "#fff8ec");
  const [hourA, minA] = changed.has("clock")
    ? [(11.08 / 12) * Math.PI * 2, (5 / 60) * Math.PI * 2]
    : [(8.0 / 12) * Math.PI * 2, 0];
  line(ctx, 320, 140, 320 + Math.sin(hourA) * 8.5, 140 - Math.cos(hourA) * 8.5, "#33305a", 3.2);
  line(ctx, 320, 140, 320 + Math.sin(minA) * 12.5, 140 - Math.cos(minA) * 12.5, "#33305a", 2.4);
  circle(ctx, 320, 140, 2.4, "#e2604f");
  roundRect(ctx, 310, 196, 20, 34, 9, "#7a9e5a");
}

function stallFrame(ctx, x, w, awningA, awningB) {
  // posts, counter and striped awning shared by all three stalls
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(x + 4, 262, 7, 146);
  ctx.fillRect(x + w - 11, 262, 7, 146);
  ctx.fillStyle = "#96683c";
  ctx.fillRect(x, 348, w, 60);
  ctx.fillStyle = "#7d552f";
  for (let px = x + 12; px < x + w - 8; px += 30) ctx.fillRect(px, 356, 3, 44);
  roundRect(ctx, x - 5, 340, w + 10, 13, 4, "#b07f45");
  drawAwning(ctx, x - 8, 238, w + 16, 34, awningA, awningB);
}

function fruitCrate(ctx, x, y, fruit, leafy = true) {
  // crate heaped with round fruit
  const rng = makeRng(x * 3 + y);
  for (let row = 0; row < 3; row++) {
    const count = 5 - row;
    for (let i = 0; i < count; i++) {
      const fx = x + 12 + i * 13 + row * 6.5 + (rng() - 0.5) * 3;
      const fy = y - 8 - row * 11;
      circle(ctx, fx, fy, 8.4, fruit);
      circle(ctx, fx - 2.6, fy - 2.8, 2.6, "rgba(255,255,255,0.5)");
      if (leafy && row === 2) blob(ctx, fx + 3, fy - 8, 4.6, 2.8, "#4e9b47");
    }
  }
  drawCrate(ctx, x, y + 16, 68, 30, "#b07f45");
}

function paintStalls(ctx, changed) {
  // left: fruit stall
  stallFrame(ctx, 28, 180, "#e2604f", "#fff3d6");
  fruitCrate(ctx, 36, 330, "#d93a3a");
  fruitCrate(ctx, 104, 330, "#f28c3c");
  fruitCrate(ctx, 68, 306, "#8a5aa0"); // plums, raised behind
  fruitCrate(ctx, 140, 330, changed.has("apples") ? "#d93a3a" : "#7fb069");
  // hanging scale over the fruit
  line(ctx, 118, 272, 118, 292, "#4a4468", 2.4);
  poly(ctx, [[100, 306], [136, 306], [118, 292]], "#c9a24a");
  blob(ctx, 118, 306, 19, 4, "#a8842e");

  // centre: flower stall; its awning can change colour
  stallFrame(ctx, 228, 184, changed.has("awning") ? "#2ec4b6" : "#f49ac1", "#fff8ec");
  const buckets = [
    [252, "#e2604f"], [292, "#ffc857"], [332, "#f49ac1"], [372, "#b49ae0"],
  ];
  for (const [bx, color] of buckets) {
    poly(ctx, [[bx - 15, 344], [bx + 15, 344], [bx + 11, 308], [bx - 11, 308]], "#8a9eb8");
    blob(ctx, bx, 308, 12, 4, "#6e86a4");
    const rng = makeRng(bx);
    for (let i = 0; i < 7; i++) {
      const fx = bx - 14 + rng() * 28;
      const fy = 276 + rng() * 26;
      line(ctx, bx, 310, fx, fy + 6, "#4e9b47", 2.2);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.4, color);
      }
      circle(ctx, fx, fy, 3.4, "#fff3d6");
    }
  }
  // wrapped bouquets leaning on the counter front
  for (const bx of [262, 356]) {
    poly(ctx, [[bx, 404], [bx - 13, 356], [bx + 13, 356]], "#f6e2c0");
    circle(ctx, bx - 6, 352, 6, "#e2604f");
    circle(ctx, bx + 6, 350, 6, "#ffc857");
    circle(ctx, bx, 344, 6.4, "#f49ac1");
  }

  // right: bakery stall with loaves and cheese
  stallFrame(ctx, 432, 180, "#3f7d78", "#fff3d6");
  // keeper behind the counter, flat cap and apron
  drawPerson(ctx, 566, 348, 0.92, { skin: "#c98a5e", top: "#f6e2c0", bottom: "#7a5230", hat: "#5a7d6e", apron: true });
  // loaf pile; one loaf can leave
  const loaf = (x, y, s) => {
    blob(ctx, x, y, 19 * s, 11 * s, "#d8923c");
    blob(ctx, x, y - 3 * s, 15 * s, 8 * s, "#e8a84e");
    for (const dx of [-8, 0, 8]) line(ctx, x + dx * s - 3, y - 8 * s, x + dx * s + 3, y - 3 * s, "#b8742e", 2);
  };
  loaf(452, 336, 1);
  loaf(492, 336, 1);
  if (!changed.has("loaf")) loaf(472, 318, 0.95);
  // baguettes in a tall basket
  poly(ctx, [[508, 344], [540, 344], [534, 306], [514, 306]], "#a8743e");
  for (const [bx, lean] of [[516, -0.16], [526, 0.02], [536, 0.18]]) {
    ctx.save();
    ctx.translate(bx, 312);
    ctx.rotate(lean);
    roundRect(ctx, -5, -44, 10, 48, 5, "#e0a458");
    for (let i = 0; i < 3; i++) line(ctx, -3, -36 + i * 12, 3, -31 + i * 12, "#b8742e", 2);
    ctx.restore();
  }
  // cheese wheels
  for (const [cx, cy, r] of [[576, 330, 17], [600, 336, 13]]) {
    circle(ctx, cx, cy, r, "#f2c14e");
    circle(ctx, cx, cy, r * 0.8, "#f7d06e");
    circle(ctx, cx - r * 0.3, cy - r * 0.2, r * 0.16, "#e0a83c");
    circle(ctx, cx + r * 0.34, cy + r * 0.26, r * 0.13, "#e0a83c");
    circle(ctx, cx + r * 0.1, cy - r * 0.44, r * 0.11, "#e0a83c");
  }
}

// Simple flat figure: head, hair or hat, top, skirt or trousers, arms.
function drawPerson(ctx, x, y, scale, opts) {
  const { skin, top, bottom, hat = null, hair = "#5e4023", dress = false, apron = false } = opts;
  const s = scale;
  if (dress) {
    poly(ctx, [[x - 13 * s, y - 62 * s], [x + 13 * s, y - 62 * s], [x + 22 * s, y], [x - 22 * s, y]], bottom);
    roundRect(ctx, x - 14 * s, y - 92 * s, 28 * s, 34 * s, 9 * s, top);
  } else {
    ctx.fillStyle = bottom;
    ctx.fillRect(x - 13 * s, y - 46 * s, 11 * s, 46 * s);
    ctx.fillRect(x + 2 * s, y - 46 * s, 11 * s, 46 * s);
    roundRect(ctx, x - 16 * s, y - 94 * s, 32 * s, 52 * s, 10 * s, top);
    if (apron) roundRect(ctx, x - 12 * s, y - 84 * s, 24 * s, 44 * s, 5 * s, "#fff8ec");
  }
  // arms
  line(ctx, x - 15 * s, y - 86 * s, x - 26 * s, y - 52 * s, top, 9 * s);
  line(ctx, x + 15 * s, y - 86 * s, x + 26 * s, y - 52 * s, top, 9 * s);
  circle(ctx, x - 27 * s, y - 50 * s, 5 * s, skin);
  circle(ctx, x + 27 * s, y - 50 * s, 5 * s, skin);
  // head and hair
  circle(ctx, x, y - 106 * s, 14 * s, skin);
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(x, y - 109 * s, 14.4 * s, Math.PI * 0.95, Math.PI * 2.05);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x - 5 * s, y - 104 * s, 1.7 * s, "#33305a");
  circle(ctx, x + 5 * s, y - 104 * s, 1.7 * s, "#33305a");
  ctx.strokeStyle = "#a85a44";
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.arc(x, y - 99 * s, 5 * s, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  blob(ctx, x - 9 * s, y - 99 * s, 3.6 * s, 2.4 * s, "rgba(244,140,140,0.65)");
  blob(ctx, x + 9 * s, y - 99 * s, 3.6 * s, 2.4 * s, "rgba(244,140,140,0.65)");
  if (hat) {
    blob(ctx, x, y - 118 * s, 21 * s, 5.4 * s, hat);
    blob(ctx, x, y - 124 * s, 13 * s, 9 * s, hat);
    blob(ctx, x + 13 * s, y - 126 * s, 5 * s, 4 * s, "#fff3d6");
  }
}

function paintStreet(ctx, changed) {
  // cobblestones
  ctx.fillStyle = "#cbb69a";
  ctx.fillRect(0, 408, SCENE_W, SCENE_H - 408);
  const rng = makeRng(31);
  for (let row = 0; row < 4; row++) {
    const y = 420 + row * 17;
    for (let x = (row % 2) * 22 - 10; x < SCENE_W + 20; x += 46) {
      blob(ctx, x + (rng() - 0.5) * 6, y, 21, 7.6, row % 2 ? "#bfa987" : "#d6c2a4");
    }
  }
  // crate stack at the far left with the market cat on top
  drawCrate(ctx, 10, 452, 52, 40, "#a8743e");
  drawCrate(ctx, 16, 412, 44, 36, "#b07f45");
  if (!changed.has("cat")) drawCat(ctx, 38, 376, 0.78, "#e08a3c");
  // sacks and a barrel in the gaps between stalls
  for (const [sx, sy] of [[216, 448], [424, 452]]) {
    blob(ctx, sx, sy - 16, 17, 19, "#d8c8a4");
    roundRect(ctx, sx - 9, sy - 40, 18, 9, 4, "#b8a47e");
  }
  blob(ctx, 618, 436, 16, 20, "#8a5f36");
  ctx.strokeStyle = "#5e4023";
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(618, 424, 15.4, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(618, 448, 15.8, 5.2, 0, 0, Math.PI * 2); ctx.stroke();

  // shopper with a basket; her hat can change colour
  drawPerson(ctx, 238, 474, 1.02, {
    skin: "#f0c8a0", top: "#2ec4b6", bottom: "#e2604f", dress: true,
    hat: changed.has("hat") ? "#7a5aa0" : "#ffc857", hair: "#3a2c1e",
  });
  // basket with a baguette and greens
  poly(ctx, [[262, 428], [294, 428], [288, 456], [268, 456]], "#b07f45");
  ctx.strokeStyle = "#8a5f36";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(278, 428, 15, Math.PI, 0);
  ctx.stroke();
  ctx.save();
  ctx.translate(284, 424);
  ctx.rotate(0.5);
  roundRect(ctx, -4.4, -34, 9, 38, 4.4, "#e0a458");
  ctx.restore();
  blob(ctx, 268, 422, 9, 7, "#4e9b47");
  circle(ctx, 274, 418, 5, "#d93a3a");

  // small dog sitting by her feet, red bandana
  const dx = 196, dy = 474;
  blob(ctx, dx, dy - 13, 17, 14, "#e8dcc2");
  circle(ctx, dx - 14, dy - 30, 11, "#e8dcc2");
  blob(ctx, dx - 20, dy - 34, 5.4, 10, "#b89a6e");
  circle(ctx, dx - 17, dy - 31, 1.9, "#33305a");
  circle(ctx, dx - 24, dy - 26, 2.6, "#33305a");
  poly(ctx, [[dx - 22, dy - 20], [dx - 6, dy - 20], [dx - 14, dy - 9]], "#e2604f");
  ctx.strokeStyle = "#e8dcc2";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(dx + 15, dy - 10);
  ctx.quadraticCurveTo(dx + 30, dy - 16, dx + 27, dy - 30);
  ctx.stroke();
  blob(ctx, dx - 8, dy - 2, 7, 3.4, "#e8dcc2");
  blob(ctx, dx + 9, dy - 2, 7, 3.4, "#e8dcc2");

  // child with a balloon; the balloon can change colour
  drawPerson(ctx, 428, 476, 0.72, {
    skin: "#c98a5e", top: "#ffc857", bottom: "#3a6ac9", hair: "#26233a",
  });
  line(ctx, 447, 440, 460, 392, "rgba(38,35,58,0.6)", 1.6);
  drawBalloon(ctx, 462, 356, 27, changed.has("balloon") ? "#3a6ac9" : "#e2604f");
}
