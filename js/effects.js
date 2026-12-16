// Transient juice: spark bursts, floating scores, confetti, marker rings.
// Everything is in the 640x480 logical space of one panel; each effect
// remembers which panel it belongs to ("left" or "right").

const CONFETTI_COLORS = ["#ff6b5e", "#ffc857", "#2ec4b6", "#f49ac1", "#7fb069", "#b49ae0"];

export class Effects {
  constructor() {
    this.particles = [];
    this.floaters = [];
    this.confetti = [];
  }

  burst(x, y, panel, color = "#ffc857") {
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 46 + Math.random() * 96;
      this.particles.push({
        x, y, panel,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 34,
        life: 0.62 + Math.random() * 0.3,
        age: 0,
        size: 2 + Math.random() * 3.2,
        color: i % 3 === 0 ? "#fff3d6" : color,
      });
    }
  }

  floater(x, y, panel, text, color = "#fff8ec") {
    this.floaters.push({ x, y, panel, text, color, age: 0, life: 1.25 });
  }

  rainConfetti(panel) {
    for (let i = 0; i < 90; i++) {
      this.confetti.push({
        x: Math.random() * 640,
        y: -20 - Math.random() * 190,
        panel,
        vx: (Math.random() - 0.5) * 36,
        vy: 92 + Math.random() * 110,
        size: 5 + Math.random() * 6,
        tilt: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 7,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        age: 0,
        life: 3.4,
      });
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      p.vx *= 1 - 1.6 * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const f of this.floaters) {
      f.age += dt;
      f.y -= 34 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.age < f.life);
    for (const c of this.confetti) {
      c.age += dt;
      c.x += (c.vx + Math.sin(c.age * 3.1 + c.tilt) * 26) * dt;
      c.y += c.vy * dt;
      c.tilt += c.spin * dt;
    }
    this.confetti = this.confetti.filter((c) => c.age < c.life && c.y < 510);
  }

  draw(ctx, panel) {
    for (const c of this.confetti) {
      if (c.panel !== panel) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.tilt);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, c.age - 2.6) / 0.8);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      ctx.restore();
    }
    for (const p of this.particles) {
      if (p.panel !== panel) continue;
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const f of this.floaters) {
      if (f.panel !== panel) continue;
      const fade = Math.min(1, (f.life - f.age) / 0.4);
      ctx.globalAlpha = fade;
      ctx.font = "700 21px Georgia, serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(38,35,58,0.75)";
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
  }
}

// The ring that marks a found difference: pops in with an overshoot,
// then breathes gently so found spots stay readable at a glance.
export function drawFoundMarker(ctx, x, y, r, age) {
  const pop = age < 0.34
    ? 0.4 + 0.85 * easeOutBack(age / 0.34)
    : 1 + Math.sin(age * 2.4) * 0.025;
  const radius = Math.max(6, Math.max(17, r * 0.92) * pop);
  ctx.save();
  ctx.shadowColor = "rgba(255,107,94,0.65)";
  ctx.shadowBlur = 12;
  ctx.strokeStyle = "#ff6b5e";
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,248,236,0.95)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, radius + 3.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// A wrong click: a coral X that stamps in and fades.
export function drawWrongMark(ctx, x, y, age) {
  const life = 0.65;
  if (age > life) return;
  const scale = 1.5 - 0.5 * easeOutCubic(Math.min(1, age / 0.16));
  const size = 13 * scale;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - age / life);
  ctx.strokeStyle = "#ff4a3d";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(255,74,61,0.6)";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(x - size, y - size);
  ctx.lineTo(x + size, y + size);
  ctx.moveTo(x + size, y - size);
  ctx.lineTo(x - size, y + size);
  ctx.stroke();
  ctx.restore();
}

// Hint: concentric pulses closing in on one unfound difference.
export function drawHintPulse(ctx, x, y, r, age) {
  const life = 2.6;
  if (age > life) return;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = ((age * 0.85 + i / 3) % 1);
    const radius = (r + 34) * (1 - phase * 0.62);
    ctx.globalAlpha = (1 - phase) * 0.85 * Math.min(1, (life - age) / 0.5);
    ctx.strokeStyle = "#ffc857";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function easeOutBack(t) {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
