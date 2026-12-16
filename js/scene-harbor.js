// Scene 1 — Harbor at Dusk. Six gentle differences to learn the ropes.
import {
  SCENE_W, SCENE_H, makeRng, shade, verticalSky, blob, circle, roundRect, poly, line,
  drawCloud, drawGull, drawHouse, drawSailboat, drawCrate, drawLantern,
} from "./paint-kit.js";

const HORIZON = 302;

export const harborScene = {
  id: "harbor",
  title: "Harbor at Dusk",
  subtitle: "The fleet is in, the lamps are lit, and something is off.",
  timeLimit: 120,
  differences: [
    { id: "beam", x: 468, y: 176, r: 50, label: "The lighthouse beam has gone out" },
    { id: "flag", x: 404, y: 296, r: 21, label: "The big boat's flag changed colour" },
    { id: "gull", x: 128, y: 92, r: 21, label: "One gull has flown away" },
    { id: "window", x: 245, y: 255, r: 19, label: "A harbour window went dark" },
    { id: "crate", x: 77, y: 418, r: 25, label: "A crate is missing from the dock" },
    { id: "hull", x: 505, y: 422, r: 27, label: "The little boat was repainted" },
  ],
  paint(ctx, changed) {
    paintSky(ctx, changed);
    paintSea(ctx);
    paintHeadland(ctx, changed);
    paintQuay(ctx, changed);
    paintBoats(ctx, changed);
    paintDock(ctx, changed);
  },
};

function paintSky(ctx, changed) {
  verticalSky(ctx, [
    [0, "#2c3560"], [0.34, "#6d558c"], [0.55, "#c96f8e"], [0.66, "#ffb37a"], [1, "#ffb37a"],
  ], HORIZON);
  // early stars up top
  const rng = makeRng(41);
  for (let i = 0; i < 46; i++) {
    const x = rng() * SCENE_W;
    const y = rng() * 120;
    circle(ctx, x, y, rng() * 1.3 + 0.5, `rgba(255,246,220,${0.25 + rng() * 0.55})`);
  }
  // low sun with a halo, sinking toward the water between town and headland
  const glow = ctx.createRadialGradient(366, 268, 6, 366, 268, 130);
  glow.addColorStop(0, "rgba(255,190,110,0.75)");
  glow.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(226, 128, 290, 190);
  circle(ctx, 366, 270, 33, "#ffd98a");
  circle(ctx, 366, 270, 27, "#ffe9b0");

  drawCloud(ctx, 108, 66, 1.05, "#f6c9c0", "rgba(90,70,130,0.35)");
  drawCloud(ctx, 332, 48, 0.85, "#eec3cf", "rgba(90,70,130,0.3)");
  drawCloud(ctx, 502, 80, 1.15, "#f2bcc4", "rgba(90,70,130,0.35)");
  drawCloud(ctx, 252, 124, 0.65, "#f9d3b8", "rgba(90,70,130,0.28)");
  drawCloud(ctx, 596, 146, 0.75, "#e8b7c6", "rgba(90,70,130,0.3)");
  drawCloud(ctx, 64, 168, 0.7, "#f4c4ae", "rgba(90,70,130,0.3)");

  // gulls heading home; one of them is a difference
  const gulls = [
    [92, 108, 0.9], [128, 92, 1.05], [164, 112, 0.8], [420, 96, 0.85], [458, 78, 0.7],
  ];
  for (const [x, y, s] of gulls) {
    if (changed.has("gull") && x === 128) continue;
    drawGull(ctx, x, y, s, "#37345a");
  }
}

function paintSea(ctx) {
  const grad = ctx.createLinearGradient(0, HORIZON, 0, SCENE_H);
  grad.addColorStop(0, "#7a6a9e");
  grad.addColorStop(0.25, "#46648c");
  grad.addColorStop(1, "#22355c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, HORIZON, SCENE_W, SCENE_H - HORIZON);
  // sun glitter path
  const rng = makeRng(97);
  for (let i = 0; i < 90; i++) {
    const y = HORIZON + 6 + rng() * (SCENE_H - HORIZON - 14);
    const spread = 16 + (y - HORIZON) * 0.55;
    const x = 366 + (rng() - 0.5) * 2 * spread;
    const w = 6 + rng() * 22 * (0.4 + (y - HORIZON) / 180);
    ctx.fillStyle = `rgba(255,196,120,${0.16 + rng() * 0.4})`;
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }
  // cool wave dashes elsewhere
  for (let i = 0; i < 110; i++) {
    const x = rng() * SCENE_W;
    const y = HORIZON + 8 + rng() * (SCENE_H - HORIZON - 16);
    const w = 8 + rng() * 26;
    ctx.fillStyle = `rgba(190,220,240,${0.1 + rng() * 0.22})`;
    ctx.fillRect(x, y, w, 2);
  }
}

function paintHeadland(ctx, changed) {
  // dark hills rolling in from the right
  poly(ctx, [[392, HORIZON], [470, 252], [548, 238], [640, 262], [640, HORIZON]], "#3c3a63");
  poly(ctx, [[470, 252], [548, 238], [640, 262], [640, HORIZON], [560, HORIZON]], "#46426e");
  // pine silhouettes along the ridge, catching the last light
  for (const [px, py, ph] of [[486, 256, 44], [516, 248, 56], [604, 262, 48], [628, 270, 38]]) {
    poly(ctx, [[px - ph * 0.2, py], [px + ph * 0.2, py], [px, py - ph]], "#2c2a4e");
  }
  line(ctx, 470, 252, 548, 238, "rgba(255,179,122,0.5)", 2.4);
  // rocks at the lighthouse foot
  blob(ctx, 540, HORIZON - 2, 52, 13, "#2e2c4e");
  blob(ctx, 596, HORIZON, 44, 11, "#353258");

  const lx = 556;
  const base = HORIZON - 4;
  // beam first, so the tower paints over its root
  if (!changed.has("beam")) {
    const beam = ctx.createLinearGradient(lx, 190, 392, 176);
    beam.addColorStop(0, "rgba(255,236,170,0.55)");
    beam.addColorStop(1, "rgba(255,236,170,0)");
    ctx.fillStyle = beam;
    poly(ctx, [[lx - 6, 186], [392, 138], [392, 216], [lx - 6, 198]], beam);
  }
  // striped tower, tapering
  const towerH = 104;
  const bands = ["#f4ead8", "#d9534a", "#f4ead8", "#d9534a", "#f4ead8"];
  for (let i = 0; i < bands.length; i++) {
    const yTop = base - towerH + (i * towerH) / bands.length;
    const yBot = base - towerH + ((i + 1) * towerH) / bands.length;
    const wTop = 15 + (i / bands.length) * 7;
    const wBot = 15 + ((i + 1) / bands.length) * 7;
    poly(ctx, [
      [lx - wTop / 2, yTop], [lx + wTop / 2, yTop],
      [lx + wBot / 2, yBot], [lx - wBot / 2, yBot],
    ], bands[i]);
  }
  // gallery, lamp room, cap
  ctx.fillStyle = "#33305a";
  ctx.fillRect(lx - 14, base - towerH - 6, 28, 6);
  roundRect(ctx, lx - 9, base - towerH - 24, 18, 18, 3, "#ffe9a8");
  circle(ctx, lx, base - towerH - 15, 5.5, "#fff7d6");
  poly(ctx, [[lx - 13, base - towerH - 24], [lx + 13, base - towerH - 24], [lx, base - towerH - 40]], "#33305a");
  // door and one small window
  roundRect(ctx, lx - 5, base - 20, 10, 20, 4, "#33305a");
  circle(ctx, lx, base - 62, 4, "#ffe9a8");
}

function paintQuay(ctx, changed) {
  // row of harbour houses
  const houses = [
    { x: 14, w: 64, h: 62, wall: "#e8b4a0", roof: "#8c4a56" },
    { x: 82, w: 56, h: 50, wall: "#a8c8bc", roof: "#4a6a72" },
    { x: 142, w: 52, h: 70, wall: "#f0d9a8", roof: "#a85a44" },
    { x: 198, w: 70, h: 76, wall: "#c4b4dc", roof: "#5a4a7a" },
    { x: 272, w: 58, h: 56, wall: "#eec9a8", roof: "#96604a" },
  ];
  for (const house of houses) {
    drawHouse(ctx, house.x, HORIZON, house.w, house.h, house.wall, house.roof);
  }
  // the tall lavender house loses one lit window
  if (changed.has("window")) {
    const house = houses[3];
    const wx = house.x + house.w * 0.62;
    const wy = HORIZON - house.h * 0.78;
    roundRect(ctx, wx, wy, house.w * 0.16, house.h * 0.3, 3, "#3a3654");
    line(ctx, wx + house.w * 0.08, wy, wx + house.w * 0.08, wy + house.h * 0.3, shade(house.wall, -30), 2);
    line(ctx, wx, wy + house.h * 0.15, wx + house.w * 0.16, wy + house.h * 0.15, shade(house.wall, -30), 2);
  }
  // stone quay edge and its reflection smudge
  ctx.fillStyle = "#57506e";
  ctx.fillRect(0, HORIZON - 3, 348, 9);
  ctx.fillStyle = "rgba(255,217,122,0.28)";
  const rng = makeRng(7);
  for (let i = 0; i < 26; i++) {
    ctx.fillRect(16 + rng() * 320, HORIZON + 10 + rng() * 26, 5 + rng() * 14, 2);
  }
  // two quay lamps
  for (const x of [118, 306]) {
    line(ctx, x, HORIZON, x, HORIZON - 52, "#33305a", 4);
    drawLantern(ctx, x, HORIZON - 60, 0.85);
  }
}

function paintBoats(ctx, changed) {
  // distant boat near the headland
  drawSailboat(ctx, 468, 332, 0.42, "#5a6a96", "#e8ddc8", "#e8ddc8");
  // teal boat, left of centre
  drawSailboat(ctx, 252, 402, 0.85, "#2e7d86", "#fff6e3", "#ffc857");
  blob(ctx, 252, 424, 34, 5, "rgba(20,30,60,0.35)");
  // the big boat, centre stage
  blob(ctx, 395, 392, 46, 6, "rgba(20,30,60,0.4)");
  drawSailboat(ctx, 395, 368, 1.15, "#c84b4b", "#fff6e3", changed.has("flag") ? "#2ec4b6" : "#ff6b5e");
  // little boat, right; repainted in the altered panel
  blob(ctx, 505, 432, 28, 5, "rgba(20,30,60,0.35)");
  drawSailboat(ctx, 505, 415, 0.62, changed.has("hull") ? "#7a5aa0" : "#e0a458", "#fdf0d8", "#ff6b5e");
}

function paintDock(ctx, changed) {
  // foreground jetty sweeping in from the bottom left
  poly(ctx, [[0, 480], [228, 480], [168, 406], [0, 424]], "#6e5138");
  poly(ctx, [[0, 424], [168, 406], [176, 420], [0, 440]], "#82603f");
  const rng = makeRng(23);
  ctx.strokeStyle = "rgba(50,34,20,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    line(ctx, 6 + t * 150, 436 + t * -8, 26 + t * 190, 478, "rgba(50,34,20,0.45)", 2);
  }
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(255,220,170,${0.05 + rng() * 0.08})`;
    ctx.fillRect(rng() * 200, 420 + rng() * 56, 10 + rng() * 22, 2);
  }
  // mooring posts
  for (const [x, y] of [[158, 414], [196, 446]]) {
    ctx.fillStyle = "#543e2a";
    ctx.fillRect(x - 5, y - 26, 10, 30);
    blob(ctx, x, y - 26, 6, 3.4, "#6e5138");
  }
  // crates: two below, one on top (the top one can vanish)
  drawCrate(ctx, 36, 472, 46, 38);
  drawCrate(ctx, 86, 472, 42, 34, "#a8743e");
  if (!changed.has("crate")) drawCrate(ctx, 56, 434, 40, 32, "#bd8a4e");
  // barrels beside them
  for (const [x, y] of [[146, 470], [172, 474]]) {
    blob(ctx, x, y - 15, 13, 16, "#8a5f36");
    ctx.strokeStyle = "#5e4023";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(x, y - 24, 12.4, 4.4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 7, 12.8, 4.6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // dock lantern on its post
  line(ctx, 118, 446, 118, 398, "#43331f", 5);
  drawLantern(ctx, 118, 388, 1);
}
