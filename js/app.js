// App shell: DOM wiring, HUD, overlays, input and screenshot staging.
import { SCENES } from "./scenes.js";
import { Game } from "./engine.js";
import { SoundKit } from "./audio.js";
import { SCENE_W, SCENE_H } from "./paint-kit.js";

const $ = (id) => document.getElementById(id);
const els = {
  sceneKicker: $("scene-kicker"),
  sceneName: $("scene-name"),
  remaining: $("remaining-count"),
  pips: $("found-pips"),
  timerFill: $("timer-fill"),
  timerText: $("timer-text"),
  score: $("score-text"),
  hearts: $("hearts"),
  hintButton: $("hint-button"),
  hintCount: $("hint-count"),
  pauseButton: $("pause-button"),
  soundButton: $("sound-button"),
  restartButton: $("restart-button"),
  canvasLeft: $("canvas-left"),
  canvasRight: $("canvas-right"),
  overlay: $("overlay"),
  overlayTitle: $("overlay-title"),
  overlayBody: $("overlay-body"),
  overlayStars: $("overlay-stars"),
  overlayActions: $("overlay-actions"),
  levelSelect: $("level-select"),
  stage: $("stage"),
};

const sound = new SoundKit();
const game = new Game(sound);
let staged = false; // screenshot mode: frozen clock, no overlay surprises

// A small toast that names each difference as it is found.
const toast = document.createElement("div");
toast.id = "toast";
els.stage.appendChild(toast);
let toastTimer = 0;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function buildLevelSelect() {
  els.levelSelect.replaceChildren();
  SCENES.forEach((scene, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${index + 1}. ${scene.title}`;
    button.classList.toggle("current", index === game.sceneIndex);
    button.classList.toggle("done", game.completed.has(scene.id));
    button.addEventListener("click", () => {
      sound.ensureContext();
      sound.click();
      startScene(index);
    });
    els.levelSelect.appendChild(button);
  });
}

function syncHud() {
  els.sceneKicker.textContent = `Scene ${game.sceneIndex + 1} of ${SCENES.length}`;
  els.sceneName.textContent = game.scene.title;
  els.remaining.textContent = String(game.remaining);
  [...els.pips.children].forEach((pip, i) => {
    pip.classList.toggle("found", i < game.found.size);
  });
  const fraction = Math.max(0, game.timeLeft / game.scene.timeLimit);
  els.timerFill.style.width = `${fraction * 100}%`;
  els.timerFill.classList.toggle("low", game.timeLeft <= 20);
  els.timerText.textContent = formatTime(game.timeLeft);
  els.timerText.classList.toggle("low", game.timeLeft <= 20);
  const shownScore = game.totalScore + (game.state === "won" ? 0 : game.score);
  els.score.textContent = shownScore.toLocaleString("en-US");
  els.hearts.replaceChildren();
  for (let i = 0; i < 3; i++) {
    const heart = document.createElement("span");
    heart.textContent = "♥";
    if (i >= game.hearts) heart.className = "lost";
    els.hearts.appendChild(heart);
  }
  els.hintCount.textContent = `×${game.hintsLeft}`;
  els.hintButton.disabled = game.hintsLeft <= 0 || game.state !== "playing";
  els.pauseButton.textContent = game.state === "paused" ? "Resume" : "Pause";
}

function showOverlay({ title, body, stars = null, actions }) {
  els.overlayTitle.textContent = title;
  els.overlayBody.textContent = body;
  if (stars === null) {
    els.overlayStars.hidden = true;
  } else {
    els.overlayStars.hidden = false;
    els.overlayStars.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const star = document.createElement("span");
      star.textContent = "★";
      if (i >= stars) star.className = "dim";
      els.overlayStars.appendChild(star);
    }
  }
  els.overlayActions.replaceChildren();
  for (const action of actions) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    if (action.primary) button.className = "primary";
    button.addEventListener("click", () => {
      sound.ensureContext();
      sound.click();
      action.onClick();
    });
    els.overlayActions.appendChild(button);
  }
  els.overlay.hidden = false;
}

function hideOverlay() {
  els.overlay.hidden = true;
}

function startScene(index, { intro = false } = {}) {
  game.loadScene(SCENES[index], index);
  els.pips.replaceChildren();
  for (let i = 0; i < game.totalDifferences; i++) {
    const pip = document.createElement("span");
    pip.className = "pip";
    els.pips.appendChild(pip);
  }
  buildLevelSelect();
  if (intro) {
    game.state = "ready";
    showOverlay({
      title: "Double Take",
      body: "Each scene hides a handful of quiet changes between the two pictures.\n" +
        "Click either picture where they differ — hover to magnify.\n" +
        "Find them all before the clock runs out, and mind your three hearts.",
      actions: [{
        label: `Start: ${game.scene.title}`,
        primary: true,
        onClick: () => { hideOverlay(); game.state = "playing"; },
      }],
    });
  } else {
    hideOverlay();
  }
  syncHud();
}

function showWinOverlay() {
  const isLast = game.sceneIndex === SCENES.length - 1;
  const allDone = SCENES.every((scene) => game.completed.has(scene.id));
  const timeBonus = Math.round(game.timeLeft) * 5;
  const heartBonus = game.hearts * 100;
  const lines = [
    `All ${game.totalDifferences} differences found in ${game.scene.title}.`,
    `Scene score ${game.score.toLocaleString("en-US")} ` +
      `(time bonus ${timeBonus}, hearts bonus ${heartBonus}).`,
  ];
  if (allDone) {
    lines.push(`Campaign complete — total score ${game.totalScore.toLocaleString("en-US")}.`);
  }
  const actions = [];
  if (!isLast) {
    actions.push({
      label: `Next: ${SCENES[game.sceneIndex + 1].title}`,
      primary: true,
      onClick: () => startScene(game.sceneIndex + 1),
    });
  } else if (!allDone) {
    const nextOpen = SCENES.findIndex((scene) => !game.completed.has(scene.id));
    actions.push({
      label: `Next: ${SCENES[nextOpen].title}`,
      primary: true,
      onClick: () => startScene(nextOpen),
    });
  }
  actions.push({ label: "Replay scene", primary: isLast && allDone, onClick: () => startScene(game.sceneIndex) });
  if (allDone) {
    actions.push({
      label: "Play campaign again",
      onClick: () => {
        game.totalScore = 0;
        game.completed.clear();
        startScene(0);
      },
    });
  }
  showOverlay({
    title: allDone && isLast ? "Sharp eyes!" : "Scene complete",
    body: lines.join("\n"),
    stars: game.stars,
    actions,
  });
  buildLevelSelect();
}

function showLoseOverlay(reason) {
  const why = reason === "out-of-hearts"
    ? "Three wrong clicks — the hearts are gone."
    : "The clock ran out.";
  showOverlay({
    title: "So close",
    body: `${why}\n${game.remaining} of ${game.totalDifferences} differences in ${game.scene.title} stayed hidden.`,
    actions: [
      { label: "Try again", primary: true, onClick: () => startScene(game.sceneIndex) },
    ],
  });
}

function togglePause() {
  if (game.state === "playing") {
    game.state = "paused";
    showOverlay({
      title: "Paused",
      body: `${game.scene.title} — ${game.remaining} differences left, ${formatTime(game.timeLeft)} on the clock.`,
      actions: [
        { label: "Resume", primary: true, onClick: () => { hideOverlay(); game.state = "playing"; syncHud(); } },
        { label: "Restart scene", onClick: () => startScene(game.sceneIndex) },
      ],
    });
  } else if (game.state === "paused") {
    hideOverlay();
    game.state = "playing";
  }
  syncHud();
}

// ---------- input ----------
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

for (const [canvas, panel] of [[els.canvasLeft, "left"], [els.canvasRight, "right"]]) {
  canvas.addEventListener("pointermove", (event) => {
    const point = canvasPoint(canvas, event);
    game.pointer = { panel, x: point.x, y: point.y };
  });
  canvas.addEventListener("pointerleave", () => {
    if (game.pointer.panel === panel) game.pointer.panel = null;
  });
  canvas.addEventListener("click", (event) => {
    sound.ensureContext();
    const point = canvasPoint(canvas, event);
    const result = game.click(panel, point.x, point.y);
    if (result.type === "found") {
      showToast(result.difference.label);
      if (game.state === "won") setTimeout(showWinOverlay, 650);
    } else if (result.type === "out-of-hearts" || result.type === "timeout") {
      setTimeout(() => showLoseOverlay(result.type), 450);
    }
    syncHud();
  });
}

els.hintButton.addEventListener("click", () => {
  sound.ensureContext();
  if (game.useHint()) showToast("A hint pulses on both pictures…");
  syncHud();
});
els.pauseButton.addEventListener("click", () => { sound.ensureContext(); togglePause(); });
els.restartButton.addEventListener("click", () => {
  sound.ensureContext();
  sound.click();
  startScene(game.sceneIndex);
});
els.soundButton.addEventListener("click", () => {
  sound.enabled = !sound.enabled;
  els.soundButton.textContent = sound.enabled ? "Sound on" : "Sound off";
  if (sound.enabled) { sound.ensureContext(); sound.click(); }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") els.hintButton.click();
  else if (key === "p" || key === "escape") togglePause();
  else if (key === "r") startScene(game.sceneIndex);
  else if (key === "m") els.soundButton.click();
  else if (["1", "2", "3", "4"].includes(key)) startScene(Number(key) - 1);
  else if ((key === "enter" || key === " ") && !els.overlay.hidden) {
    const primary = els.overlayActions.querySelector("button.primary")
      ?? els.overlayActions.querySelector("button");
    if (primary) { event.preventDefault(); primary.click(); }
  }
});

// ---------- screenshot staging (?shot=cover|kitchen|forest|win) ----------
function stageShot(name) {
  staged = true;
  if (name === "cover") {
    startScene(0);
    game.stageFound(3, { score: 350, timeLeft: 74, hearts: 3 });
    showToast("The big boat's flag changed colour");
  } else if (name === "kitchen") {
    startScene(1);
    game.stageFound(3, { score: 825, timeLeft: 92, hearts: 3 });
    game.pointer = { panel: "right", x: 465, y: 176 }; // magnifier over the jam
    showToast("The clock tells a different time");
  } else if (name === "forest") {
    startScene(2);
    game.stageFound(4, { score: 1420, timeLeft: 98, hearts: 2 });
    showToast("The owl has left its branch");
  } else if (name === "win") {
    startScene(3);
    game.stageFound(9, { score: 1150, timeLeft: 47, hearts: 3 });
    game.state = "won";
    game.stars = 3;
    game.score = 1605;
    game.totalScore = 4215;
    for (const scene of SCENES) game.completed.set(scene.id, 3);
    game.effects.rainConfetti("left");
    game.effects.rainConfetti("right");
    for (let i = 0; i < 30; i++) game.effects.update(1 / 30);
    showWinOverlay();
  } else {
    staged = false;
    return;
  }
  game.state = name === "win" ? "won" : "playing";
  syncHud();
  buildLevelSelect();
}

// ---------- boot and main loop ----------
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) stageShot(shot);
else startScene(0, { intro: true });

const ctxLeft = els.canvasLeft.getContext("2d");
const ctxRight = els.canvasRight.getContext("2d");
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!staged) {
    const event = game.update(dt);
    if (event === "timeout") showLoseOverlay("timeout");
    syncHud();
  }
  game.render(ctxLeft, ctxRight);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
