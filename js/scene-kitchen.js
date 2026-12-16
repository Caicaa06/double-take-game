// Scene 2 — The Bakery Kitchen. Seven differences among the jars and pans.
import {
  SCENE_W, SCENE_H, makeRng, shade, blob, circle, roundRect, poly, line,
  drawCloud, drawBunting, drawJar, drawBottle, drawBook, drawCat,
} from "./paint-kit.js";

export const kitchenScene = {
  id: "kitchen",
  title: "The Bakery Kitchen",
  subtitle: "Warm bread, a watchful cat, and seven quiet changes.",
  timeLimit: 135,
  differences: [
    { id: "clock", x: 352, y: 108, r: 31, label: "The clock tells a different time" },
    { id: "cat", x: 238, y: 270, r: 31, label: "The cat changed its coat" },
    { id: "jam", x: 465, y: 176, r: 23, label: "The jam turned green" },
    { id: "cherry", x: 150, y: 285, r: 19, label: "The cherry left the cake" },
    { id: "flower", x: 590, y: 112, r: 19, label: "A flower is missing from the plant" },
    { id: "board", x: 354, y: 215, r: 44, label: "The menu board changed its mind" },
    { id: "pan", x: 522, y: 88, r: 29, label: "A pan vanished from the rail" },
  ],
  paint(ctx, changed) {
    paintRoom(ctx);
    paintWindow(ctx, changed);
    paintClockAndBoard(ctx, changed);
    paintPansAndShelves(ctx, changed);
    paintCounter(ctx, changed);
  },
};

function paintRoom(ctx) {
  // warm plaster wall with a faint dot pattern
  ctx.fillStyle = "#f6e2c0";
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const rng = makeRng(11);
  ctx.fillStyle = "rgba(214,178,128,0.35)";
  for (let i = 0; i < 130; i++) circle(ctx, rng() * SCENE_W, rng() * 330, 1.6, "rgba(214,178,128,0.35)");
  // teal wainscot with panel mouldings
  ctx.fillStyle = "#3f7d78";
  ctx.fillRect(0, 332, SCENE_W, 92);
  ctx.fillStyle = "#356a66";
  ctx.fillRect(0, 332, SCENE_W, 7);
  ctx.strokeStyle = "rgba(20,50,48,0.45)";
  ctx.lineWidth = 3;
  for (let x = 26; x < SCENE_W - 60; x += 104) ctx.strokeRect(x, 352, 78, 56);
  // floorboards
  ctx.fillStyle = "#a9743f";
  ctx.fillRect(0, 424, SCENE_W, SCENE_H - 424);
  ctx.strokeStyle = "rgba(90,58,30,0.55)";
  ctx.lineWidth = 2;
  for (let x = -40; x < SCENE_W + 40; x += 64) line(ctx, x, 424, x - 26, SCENE_H, "rgba(90,58,30,0.5)", 2);
  line(ctx, 0, 450, SCENE_W, 450, "rgba(90,58,30,0.4)", 2);
  // bunting over the window side
  drawBunting(ctx, 8, 22, 296, 12, ["#ff6b5e", "#ffc857", "#2ec4b6", "#f49ac1"], 10);
  // pendant lamp, centre
  line(ctx, 320, 0, 320, 46, "#4a4468", 3);
  poly(ctx, [[292, 78], [348, 78], [332, 46], [308, 46]], "#e2604f");
  circle(ctx, 320, 82, 9, "#ffe9a8");
  const glow = ctx.createRadialGradient(320, 84, 4, 320, 84, 120);
  glow.addColorStop(0, "rgba(255,214,130,0.35)");
  glow.addColorStop(1, "rgba(255,214,130,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(196, 0, 250, 210);
}

function paintWindow(ctx, changed) {
  const x = 64, y = 58, w = 212, h = 244;
  // arched frame
  ctx.fillStyle = "#8a5a38";
  ctx.beginPath();
  ctx.moveTo(x - 8, y + h);
  ctx.lineTo(x - 8, y + 60);
  ctx.quadraticCurveTo(x - 8, y - 14, x + w / 2, y - 14);
  ctx.quadraticCurveTo(x + w + 8, y - 14, x + w + 8, y + 60);
  ctx.lineTo(x + w + 8, y + h);
  ctx.closePath();
  ctx.fill();
  // morning view, clipped to the arch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x, y - 6, x + w / 2, y - 6);
  ctx.quadraticCurveTo(x + w, y - 6, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#aee3f5");
  sky.addColorStop(0.6, "#fdf3c8");
  sky.addColorStop(1, "#ffe3ae");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 10, w, h + 10);
  circle(ctx, x + 52, y + 58, 21, "#ffd95e");
  circle(ctx, x + 52, y + 58, 15, "#ffe98f");
  drawCloud(ctx, x + 138, y + 52, 0.62, "#ffffff", "rgba(140,170,210,0.3)");
  drawCloud(ctx, x + 66, y + 108, 0.5, "#ffffff", "rgba(140,170,210,0.3)");
  poly(ctx, [[x, y + h], [x, y + 178], [x + 78, y + 142], [x + 150, y + 176], [x + w, y + 150], [x + w, y + h]], "#7fb069");
  poly(ctx, [[x, y + h], [x, y + 208], [x + 96, y + 182], [x + w, y + 206], [x + w, y + h]], "#5d9153");
  // tiny cottage on the hill
  ctx.fillStyle = "#fff3d6";
  ctx.fillRect(x + 140, y + 168, 30, 22);
  poly(ctx, [[x + 136, y + 168], [x + 155, y + 152], [x + 174, y + 168]], "#c8553d");
  roundRect(ctx, x + 150, y + 176, 9, 14, 3, "#7a4a2b");
  ctx.restore();
  // muntins
  line(ctx, x + w / 2, y + 2, x + w / 2, y + h, "#8a5a38", 6);
  line(ctx, x, y + 128, x + w, y + 128, "#8a5a38", 6);
  // curtains, coral with cream dots, tied back
  for (const side of [0, 1]) {
    const cx = side === 0 ? x - 4 : x + w + 4;
    const dir = side === 0 ? 1 : -1;
    ctx.fillStyle = "#e2604f";
    ctx.beginPath();
    ctx.moveTo(cx, y - 2);
    ctx.quadraticCurveTo(cx + dir * 44, y + 70, cx + dir * 30, y + 150);
    ctx.quadraticCurveTo(cx + dir * 40, y + 210, cx + dir * 34, y + h - 6);
    ctx.lineTo(cx - dir * 6, y + h - 6);
    ctx.quadraticCurveTo(cx - dir * 2, y + 120, cx, y - 2);
    ctx.closePath();
    ctx.fill();
    const rng = makeRng(30 + side);
    for (let i = 0; i < 16; i++) {
      circle(ctx, cx + dir * (6 + rng() * 26), y + 16 + rng() * (h - 40), 3, "rgba(255,243,214,0.85)");
    }
    blob(ctx, cx + dir * 26, y + 152, 9, 6, "#ffc857"); // tieback bow
  }
  // sill with a herb pot and the cat
  roundRect(ctx, x - 14, y + h, w + 28, 13, 4, "#a06a3e");
  poly(ctx, [[x + 22, y + h], [x + 52, y + h], [x + 47, y + h - 26], [x + 27, y + h - 26]], "#c8553d");
  for (const [lx, ly] of [[30, -44], [40, -52], [50, -42]]) {
    blob(ctx, x + lx, y + h + ly, 9, 13, "#4e9b47");
  }
  drawCat(ctx, 238, y + h, 0.92, changed.has("cat") ? "#e08a3c" : "#4a4668");
}

function paintClockAndBoard(ctx, changed) {
  // wall clock
  circle(ctx, 352, 108, 37, "#8a5a38");
  circle(ctx, 352, 108, 31, "#fff8ec");
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const r1 = i % 3 === 0 ? 23 : 26;
    line(ctx, 352 + Math.sin(a) * r1, 108 - Math.cos(a) * r1,
      352 + Math.sin(a) * 29, 108 - Math.cos(a) * 29, "#4a4468", i % 3 === 0 ? 3 : 1.6);
  }
  const [hourA, minA] = changed.has("clock")
    ? [(4.58 / 12) * Math.PI * 2, (35 / 60) * Math.PI * 2]
    : [(10.17 / 12) * Math.PI * 2, (10 / 60) * Math.PI * 2];
  line(ctx, 352, 108, 352 + Math.sin(hourA) * 16, 108 - Math.cos(hourA) * 16, "#33305a", 4.4);
  line(ctx, 352, 108, 352 + Math.sin(minA) * 24, 108 - Math.cos(minA) * 24, "#33305a", 3);
  circle(ctx, 352, 108, 3.6, "#e2604f");

  // chalkboard menu
  roundRect(ctx, 298, 166, 112, 100, 6, "#8a5a38");
  roundRect(ctx, 305, 173, 98, 86, 4, "#33514c");
  ctx.fillStyle = "#fdf6e0";
  ctx.textAlign = "center";
  ctx.font = "700 13px Georgia, serif";
  ctx.fillText("— TODAY —", 354, 196);
  ctx.font = "700 19px Georgia, serif";
  ctx.fillText("FRESH", 354, 222);
  ctx.fillText(changed.has("board") ? "CAKE" : "BREAD", 354, 246);
  ctx.strokeStyle = "rgba(253,246,224,0.7)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(322, 254);
  ctx.quadraticCurveTo(354, 260, 386, 254);
  ctx.stroke();
  ctx.textAlign = "left";
}

function paintPansAndShelves(ctx, changed) {
  // rail with three hanging pans
  line(ctx, 428, 42, 616, 42, "#4a4468", 5);
  const pans = [
    { x: 462, r: 25, color: "#b8574d" },
    { x: 522, r: 29, color: "#5a7d9e" },
    { x: 582, r: 24, color: "#7d9e5a" },
  ];
  for (const pan of pans) {
    if (changed.has("pan") && pan.x === 522) continue;
    line(ctx, pan.x, 42, pan.x, 62, "#4a4468", 3.4);
    circle(ctx, pan.x, 62 + pan.r, pan.r, pan.color);
    circle(ctx, pan.x, 62 + pan.r, pan.r * 0.78, shade(pan.color, -16));
    circle(ctx, pan.x, 62 + pan.r, pan.r * 0.6, shade(pan.color, 30));
    circle(ctx, pan.x - pan.r * 0.3, 62 + pan.r * 0.62, pan.r * 0.18, "rgba(255,255,255,0.45)");
  }

  // three stocked shelves
  const shelfYs = [196, 268, 340];
  for (const sy of shelfYs) {
    roundRect(ctx, 420, sy, 196, 9, 3, "#a06a3e");
    poly(ctx, [[434, sy + 9], [446, sy + 9], [434, sy + 24]], "#8a5a38");
    poly(ctx, [[602, sy + 9], [590, sy + 9], [602, sy + 24]], "#8a5a38");
  }
  // top shelf: jam jar (the difference), honey, plant
  drawJar(ctx, 436, 196, 27, 40, "#f2b04a", "#8a5a38");
  drawJar(ctx, 452, 196, 27, 40, changed.has("jam") ? "#5da85a" : "#c93a4a", "#7a3b4a");
  drawJar(ctx, 482, 196, 24, 34, "#7fb069", "#4a6a72");
  drawBottle(ctx, 532, 196, 56, "#7a9e5a");
  drawBottle(ctx, 556, 196, 48, "#c97b4a");
  // potted plant with three flowers; the top one can vanish
  poly(ctx, [[572, 196], [606, 196], [600, 168], [578, 168]], "#c8553d");
  roundRect(ctx, 570, 162, 38, 9, 3, "#a8442f");
  const leaves = [[580, 148], [592, 138], [602, 150], [586, 156], [598, 158]];
  for (const [lx, ly] of leaves) blob(ctx, lx, ly, 10, 14, "#4e9b47");
  const flowers = [[576, 132], [590, 112], [604, 134]];
  for (const [fx, fy] of flowers) {
    if (changed.has("flower") && fx === 590) continue;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, "#f49ac1");
    }
    circle(ctx, fx, fy, 4, "#ffd95e");
  }
  // middle shelf: books and canisters
  const books = [
    [432, 15, 46, "#b8574d"], [449, 12, 40, "#2ec4b6"], [463, 16, 50, "#e8a13c"],
    [481, 12, 42, "#5a7d9e"], [495, 14, 47, "#7a5aa0"],
  ];
  for (const [bx, bw, bh, color] of books) drawBook(ctx, bx, 268, bw, bh, color);
  drawJar(ctx, 524, 268, 30, 44, "#f6e2c0", "#b8574d", 0.9);
  drawJar(ctx, 560, 268, 30, 44, "#e8b4a0", "#4a6a72", 0.85);
  drawBottle(ctx, 606, 268, 52, "#5a8a9e");
  // bottom shelf: bowls, mugs, a small clockwork hen
  for (const [bx, color] of [[448, "#e2604f"], [492, "#2ec4b6"], [536, "#ffc857"]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bx, 318, 20, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    blob(ctx, bx, 318, 20, 4.6, shade(color, 30));
    roundRect(ctx, bx - 8, 336, 16, 4, 2, shade(color, -18));
  }
  for (const [mx, color] of [[578, "#f49ac1"], [602, "#7fb069"]]) {
    roundRect(ctx, mx - 10, 316, 20, 24, 4, color);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(mx + 13, 328, 7, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
}

function paintCounter(ctx, changed) {
  // counter block with sage front and wooden top
  ctx.fillStyle = "#7d9e7a";
  ctx.fillRect(36, 380, 568, 76);
  ctx.strokeStyle = "rgba(50,80,50,0.5)";
  ctx.lineWidth = 3;
  for (let x = 60; x < 560; x += 118) ctx.strokeRect(x, 394, 92, 48);
  roundRect(ctx, 28, 366, 584, 16, 5, "#b07f45");
  ctx.fillStyle = "rgba(255,240,210,0.35)";
  ctx.fillRect(28, 366, 584, 4);
  // rug in front
  blob(ctx, 320, 466, 196, 17, "#c8553d");
  blob(ctx, 320, 466, 158, 12.5, "#e8a13c");
  blob(ctx, 320, 466, 116, 8.5, "#f6e2c0");

  // cake on a stand; its cherry is a difference
  line(ctx, 150, 366, 150, 338, "#8a8fa8", 5);
  blob(ctx, 150, 368, 26, 5, "#8a8fa8");
  blob(ctx, 150, 336, 52, 8, "#dfe6f2");
  roundRect(ctx, 112, 300, 76, 34, 7, "#f49ac1");
  roundRect(ctx, 112, 300, 76, 13, 7, "#fff3f8");
  for (let i = 0; i < 6; i++) blob(ctx, 120 + i * 13, 314, 6, 7, "#fff3f8");
  for (const sx of [128, 150, 172]) circle(ctx, sx, 296, 6.4, "#fff3f8");
  if (!changed.has("cherry")) {
    circle(ctx, 150, 285, 7.5, "#c9183a");
    circle(ctx, 147, 282, 2.4, "rgba(255,255,255,0.75)");
    ctx.strokeStyle = "#5d7a3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(150, 279);
    ctx.quadraticCurveTo(156, 270, 163, 269);
    ctx.stroke();
  }
  // flour sack with a wheat sprig
  roundRect(ctx, 216, 318, 46, 48, 9, "#e8dcc2");
  roundRect(ctx, 216, 318, 46, 12, 6, "#d8c8a4");
  line(ctx, 239, 356, 239, 336, "#c99a3c", 2.6);
  for (let i = 0; i < 4; i++) {
    blob(ctx, 233, 352 - i * 5, 4.4, 6.4, "#e8b84a");
    blob(ctx, 245, 352 - i * 5, 4.4, 6.4, "#e8b84a");
  }
  // mixing bowl with eggs beside it
  ctx.fillStyle = "#5a7d9e";
  ctx.beginPath();
  ctx.arc(322, 338, 34, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  blob(ctx, 322, 338, 34, 7, "#f6e2c0");
  blob(ctx, 322, 336, 26, 5, "#fff8ec");
  line(ctx, 340, 336, 366, 306, "#a06a3e", 5);
  blob(ctx, 368, 304, 7, 9, "#a06a3e");
  for (const [ex, ey] of [[368, 360], [384, 362], [376, 350]]) {
    blob(ctx, ex, ey, 7.5, 9.5, "#fff3d6");
  }
  // rolling pin
  roundRect(ctx, 408, 352, 74, 15, 7, "#d8a860");
  roundRect(ctx, 396, 356, 14, 8, 4, "#a06a3e");
  roundRect(ctx, 480, 356, 14, 8, 4, "#a06a3e");
  // teapot with steam curls
  blob(ctx, 532, 344, 27, 22, "#2ec4b6");
  poly(ctx, [[508, 338], [492, 326], [506, 352]], "#2ec4b6");
  ctx.strokeStyle = "#2ec4b6";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(562, 342, 13, -Math.PI / 2.4, Math.PI / 2.4);
  ctx.stroke();
  blob(ctx, 532, 324, 13, 6, "#25a99b");
  circle(ctx, 532, 317, 5, "#e2604f");
  ctx.strokeStyle = "rgba(160,170,200,0.65)";
  ctx.lineWidth = 3;
  for (const sx of [524, 540]) {
    ctx.beginPath();
    ctx.moveTo(sx, 306);
    ctx.bezierCurveTo(sx - 7, 292, sx + 7, 284, sx, 270);
    ctx.stroke();
  }
  // croissants on a tray
  blob(ctx, 596, 364, 34, 6, "#dfe6f2");
  for (const [cx, cy] of [[580, 352], [602, 350], [591, 340]]) {
    blob(ctx, cx, cy, 15, 9, "#d8923c");
    blob(ctx, cx, cy - 2, 9, 6.4, "#e8a84e");
    line(ctx, cx - 7, cy - 6, cx - 5, cy + 4, "#b8742e", 2);
    line(ctx, cx + 7, cy - 6, cx + 5, cy + 4, "#b8742e", 2);
  }
}
