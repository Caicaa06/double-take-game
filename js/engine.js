// Game engine: state, scoring, timer, hit-testing and panel rendering.
// Scenes paint into offscreen canvases once; each frame composites the
// picture, found markers, effects and the hover magnifier.
import { SCENE_W, SCENE_H } from "./paint-kit.js";
import { Effects, drawFoundMarker, drawWrongMark, drawHintPulse } from "./effects.js";

const RENDER_SCALE = 2; // offscreen supersampling for crisp panels
const DISPLAY_SCALE = 1.5; // 640x480 logical -> 960x720 canvas pixels
const COMBO_WINDOW = 6; // seconds between finds to keep a combo alive
const WRONG_TIME_PENALTY = 5;
const HINT_COST = 150;

export class Game {
  constructor(sound) {
    this.sound = sound;
    this.effects = new Effects();
    this.state = "ready"; // ready | playing | paused | won | lost
    this.scene = null;
    this.sceneIndex = 0;
    this.totalScore = 0;
    this.completed = new Map(); // scene id -> stars earned
    this.pointer = { panel: null, x: 0, y: 0 };
    this.scratch = document.createElement("canvas");
    this.scratch.width = SCENE_W * DISPLAY_SCALE;
    this.scratch.height = SCENE_H * DISPLAY_SCALE;
  }

  loadScene(scene, index) {
    this.scene = scene;
    this.sceneIndex = index;
    this.found = new Map(); // difference id -> seconds since found
    this.wrongMarks = []; // {x, y, panel, age}
    this.hintTarget = null; // {difference, age}
    this.score = 0;
    this.combo = 0;
    this.lastFindAgo = Infinity;
    this.hearts = 3;
    this.mistakes = 0;
    this.hintsLeft = 3;
    this.hintsUsed = 0;
    this.timeLeft = scene.timeLimit;
    this.elapsed = 0;
    this.lastWholeSecond = Math.ceil(this.timeLeft);
    this.state = "playing";
    this.panels = {
      left: this.renderOffscreen(new Set()),
      right: this.renderOffscreen(new Set(scene.differences.map((d) => d.id))),
    };
  }

  renderOffscreen(changed) {
    const canvas = document.createElement("canvas");
    canvas.width = SCENE_W * RENDER_SCALE;
    canvas.height = SCENE_H * RENDER_SCALE;
    const ctx = canvas.getContext("2d");
    ctx.scale(RENDER_SCALE, RENDER_SCALE);
    this.scene.paint(ctx, changed);
    return canvas;
  }

  get remaining() {
    return this.scene.differences.length - this.found.size;
  }

  get totalDifferences() {
    return this.scene.differences.length;
  }

  // Advance timers and animations. Returns "timeout" once when time runs out.
  update(dt) {
    this.effects.update(dt);
    for (const [id, age] of this.found) this.found.set(id, age + dt);
    for (const mark of this.wrongMarks) mark.age += dt;
    this.wrongMarks = this.wrongMarks.filter((mark) => mark.age < 0.7);
    if (this.hintTarget) {
      this.hintTarget.age += dt;
      if (this.hintTarget.age > 2.7) this.hintTarget = null;
    }
    if (this.state !== "playing") return null;
    this.elapsed += dt;
    this.lastFindAgo += dt;
    if (this.lastFindAgo > COMBO_WINDOW) this.combo = 0;
    this.timeLeft -= dt;
    const whole = Math.ceil(this.timeLeft);
    if (whole !== this.lastWholeSecond) {
      this.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) this.sound.tick();
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.state = "lost";
      this.sound.lose();
      return "timeout";
    }
    return null;
  }

  // A click on either panel, in logical scene coordinates.
  click(panel, x, y) {
    if (this.state !== "playing") return { type: "ignored" };
    const hit = this.scene.differences.find(
      (d) => Math.hypot(d.x - x, d.y - y) <= Math.max(24, d.r),
    );
    if (hit && !this.found.has(hit.id)) {
      this.found.set(hit.id, 0);
      this.combo = this.lastFindAgo <= COMBO_WINDOW ? this.combo + 1 : 0;
      this.lastFindAgo = 0;
      const gained = 100 + Math.min(this.combo, 6) * 25;
      this.score += gained;
      this.sound.found(this.combo);
      this.effects.burst(hit.x, hit.y, panel, "#ffc857");
      this.effects.burst(hit.x, hit.y, panel === "left" ? "right" : "left", "#2ec4b6");
      const label = this.combo >= 2 ? `+${gained} combo ×${this.combo + 1}` : `+${gained}`;
      this.effects.floater(hit.x, hit.y - hit.r - 8, panel, label, "#ffe9a8");
      if (this.hintTarget && this.hintTarget.difference.id === hit.id) this.hintTarget = null;
      if (this.remaining === 0) this.winLevel();
      return { type: "found", difference: hit, gained };
    }
    if (hit) return { type: "already", difference: hit };
    // a genuine miss: heart, time and points
    this.mistakes += 1;
    this.hearts -= 1;
    this.combo = 0;
    this.score = Math.max(0, this.score - 40);
    this.timeLeft = Math.max(0, this.timeLeft - WRONG_TIME_PENALTY);
    this.wrongMarks.push({ x, y, panel, age: 0 });
    this.effects.floater(x, y - 22, panel, `−${WRONG_TIME_PENALTY}s`, "#ff9a8a");
    this.sound.wrong();
    if (this.hearts <= 0) {
      this.state = "lost";
      this.sound.lose();
      return { type: "out-of-hearts" };
    }
    if (this.timeLeft <= 0) {
      this.state = "lost";
      this.sound.lose();
      return { type: "timeout" };
    }
    return { type: "wrong" };
  }

  useHint() {
    if (this.state !== "playing" || this.hintsLeft <= 0) return null;
    const unfound = this.scene.differences.filter((d) => !this.found.has(d.id));
    if (unfound.length === 0) return null;
    const target = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - HINT_COST);
    this.hintTarget = { difference: target, age: 0 };
    this.sound.hint();
    return target;
  }

  winLevel() {
    this.state = "won";
    const timeBonus = Math.round(this.timeLeft) * 5;
    const heartBonus = this.hearts * 100;
    this.score += timeBonus + heartBonus;
    this.totalScore += this.score;
    this.stars = this.mistakes === 0 && this.timeLeft >= this.scene.timeLimit * 0.3
      ? 3
      : this.mistakes <= 1 || this.timeLeft >= this.scene.timeLimit * 0.15
        ? 2
        : 1;
    const previous = this.completed.get(this.scene.id) ?? 0;
    this.completed.set(this.scene.id, Math.max(previous, this.stars));
    this.sound.win();
    this.effects.rainConfetti("left");
    this.effects.rainConfetti("right");
  }

  // Screenshot staging: pretend some differences were found a while ago.
  stageFound(count, { score = 0, timeLeft = null, hearts = 3 } = {}) {
    const picks = this.scene.differences.slice(0, count);
    picks.forEach((d, i) => this.found.set(d.id, 3.4 - i * 0.3));
    this.score = score;
    this.hearts = hearts;
    this.mistakes = 3 - hearts;
    if (timeLeft !== null) this.timeLeft = timeLeft;
    this.hintsLeft = 2;
  }

  render(ctxLeft, ctxRight) {
    this.renderPanel(ctxLeft, "left");
    this.renderPanel(ctxRight, "right");
  }

  renderPanel(ctx, panel) {
    const hovered = this.pointer.panel === panel && this.state === "playing";
    const target = hovered ? this.scratch.getContext("2d") : ctx;
    target.setTransform(DISPLAY_SCALE, 0, 0, DISPLAY_SCALE, 0, 0);
    target.drawImage(this.panels[panel], 0, 0, SCENE_W, SCENE_H);
    for (const d of this.scene.differences) {
      if (this.found.has(d.id)) drawFoundMarker(target, d.x, d.y, d.r, this.found.get(d.id));
    }
    if (this.hintTarget) {
      const d = this.hintTarget.difference;
      drawHintPulse(target, d.x, d.y, d.r, this.hintTarget.age);
    }
    for (const mark of this.wrongMarks) {
      if (mark.panel === panel) drawWrongMark(target, mark.x, mark.y, mark.age);
    }
    this.effects.draw(target, panel);
    if (!hovered) return;
    // magnifier lens sampling the composited panel
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.scratch, 0, 0);
    const px = this.pointer.x * DISPLAY_SCALE;
    const py = this.pointer.y * DISPLAY_SCALE;
    const lensR = 68 * DISPLAY_SCALE;
    const zoom = 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, lensR, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      this.scratch,
      px - lensR / zoom, py - lensR / zoom, (lensR * 2) / zoom, (lensR * 2) / zoom,
      px - lensR, py - lensR, lensR * 2, lensR * 2,
    );
    ctx.restore();
    ctx.strokeStyle = "#26233a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(px, py, lensR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,248,236,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, lensR - 4, 0, Math.PI * 2);
    ctx.stroke();
    // little handle nub
    ctx.strokeStyle = "#26233a";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px + lensR * 0.72, py + lensR * 0.72);
    ctx.lineTo(px + lensR * 0.72 + 26, py + lensR * 0.72 + 26);
    ctx.stroke();
  }
}
