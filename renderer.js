// TURBO TIMES — High-DPI Canvas 2D Racetrack & Car Renderer

window.TurboRenderer = (() => {
  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawCarTopper(ctx, topperId, time) {
    if (!topperId || topperId === "none") return;

    if (topperId === "champ-1") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(-2, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 12px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("1", -2, 0.5);
    } else if (topperId === "siren") {
      const flash = Math.floor(time / 160) % 2 === 0;
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, -6, -11, 8, 22, 3);
      ctx.fill();
      ctx.fillStyle = flash ? "#ef4444" : "#7f1d1d";
      roundRect(ctx, -5, -10, 6, 9, 2);
      ctx.fill();
      ctx.fillStyle = !flash ? "#38bdf8" : "#1e3a8a";
      roundRect(ctx, -5, 1, 6, 9, 2);
      ctx.fill();
      // Glow halo
      ctx.fillStyle = flash ? "rgba(239, 68, 68, 0.35)" : "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.arc(-2, flash ? -6 : 6, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (topperId === "shark-fin") {
      ctx.fillStyle = "#38bdf8";
      ctx.strokeStyle = "#0c4a6e";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.quadraticCurveTo(-4, -3, -18, 0);
      ctx.quadraticCurveTo(-4, 3, 8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (topperId === "dino-spikes") {
      ctx.fillStyle = "#84cc16";
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 1.4;
      for (const sx of [-18, -8, 2, 12]) {
        ctx.beginPath();
        ctx.moveTo(sx + 5, 0);
        ctx.lineTo(sx - 3, -5);
        ctx.lineTo(sx - 3, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (topperId === "mini-rocket") {
      // Miniature roof booster rocket with live flickering flame
      const fl = 8 + Math.sin(time * 0.05) * 3;
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-18, -3.5);
      ctx.lineTo(-18 - fl, 0);
      ctx.lineTo(-18, 3.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ef4444";
      roundRect(ctx, -18, -5, 22, 10, 4);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-10, -5, 5, 10);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.lineTo(12, 0);
      ctx.lineTo(4, 5);
      ctx.closePath();
      ctx.fill();
    } else if (topperId === "lightning") {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.lineTo(0, -4);
      ctx.lineTo(-3, -9);
      ctx.lineTo(14, 1);
      ctx.lineTo(0, 1);
      ctx.lineTo(3, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (topperId === "gold-crown") {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-11, -8);
      ctx.lineTo(-4, -4);
      ctx.lineTo(2, -10);
      ctx.lineTo(8, -4);
      ctx.lineTo(8, 4);
      ctx.lineTo(2, 10);
      ctx.lineTo(-4, 4);
      ctx.lineTo(-11, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ruby gem center
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(-1, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (topperId === "dragon-wings") {
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 1.6;
      // Top swept wing
      ctx.beginPath();
      ctx.moveTo(4, -8);
      ctx.lineTo(-12, -26);
      ctx.lineTo(-24, -22);
      ctx.lineTo(-15, -14);
      ctx.lineTo(-22, -11);
      ctx.lineTo(-10, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Bottom swept wing
      ctx.beginPath();
      ctx.moveTo(4, 8);
      ctx.lineTo(-12, 26);
      ctx.lineTo(-24, 22);
      ctx.lineTo(-15, 14);
      ctx.lineTo(-22, 11);
      ctx.lineTo(-10, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  /**
   * Draw a sleek top-down race car facing right (+X), centered at (0, 0).
   * scale = 1 draws roughly 78px long x 36px wide.
   */
  function drawCarSprite(ctx, car, opts = {}) {
    const {
      scale = 1,
      boost = 0,
      flameColors = ["#fff7ed", "#facc15", "#f97316", "#ef4444"],
      wobble = 0,
      time = 0,
      isPlayer = false,
      topper = "none"
    } = opts;

    ctx.save();
    ctx.scale(scale, scale);
    if (wobble) {
      ctx.rotate(Math.sin(wobble * 24) * 0.14 * Math.min(1, wobble));
    }

    // Dynamic exhaust jet behind car
    const flameLen = 14 + boost * 36 + Math.sin(time * 0.04) * 5;
    if (flameLen > 8) {
      for (let i = flameColors.length - 1; i >= 0; i--) {
        const ratio = (i + 1) / flameColors.length;
        ctx.fillStyle = flameColors[i];
        ctx.beginPath();
        ctx.moveTo(-36, -7 * ratio);
        ctx.lineTo(-36 - flameLen * ratio, (Math.random() - 0.5) * 3);
        ctx.lineTo(-36, 7 * ratio);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Drop shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    roundRect(ctx, -38, -16, 78, 36, 12);
    ctx.fill();

    // Wheels (monster trucks get oversized off-road wheels!)
    ctx.fillStyle = "#0f172a";
    const wheels = car.style === "monster"
      ? [
          [-32, -25, 22, 11],
          [-32, 14, 22, 11],
          [11, -25, 22, 11],
          [11, 14, 22, 11]
        ]
      : [
          [-28, -20, 16, 7],
          [-28, 13, 16, 7],
          [14, -19, 15, 7],
          [14, 12, 15, 7]
        ];
    for (const [wx, wy, ww, wh] of wheels) {
      roundRect(ctx, wx, wy, ww, wh, 3);
      ctx.fill();
      // Tire tread highlight
      ctx.fillStyle = "#334155";
      ctx.fillRect(wx + 3, wy + 2, ww - 6, 2);
      if (car.style === "monster") {
        ctx.fillRect(wx + 3, wy + wh - 4, ww - 6, 2);
      }
      ctx.fillStyle = "#0f172a";
    }

    // Swept wings behind chassis for jet cars
    if (car.style === "jet") {
      ctx.fillStyle = car.accent;
      ctx.beginPath();
      ctx.moveTo(8, -12);
      ctx.lineTo(-20, -25);
      ctx.lineTo(-32, -22);
      ctx.lineTo(-24, -12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, 12);
      ctx.lineTo(-20, 25);
      ctx.lineTo(-32, 22);
      ctx.lineTo(-24, 12);
      ctx.closePath();
      ctx.fill();
    }

    // Main Chassis shape by style
    ctx.fillStyle = car.body;
    if (car.style === "f1") {
      // Sleek tapered F1 nose
      ctx.beginPath();
      ctx.moveTo(-34, -13);
      ctx.lineTo(12, -13);
      ctx.lineTo(40, -6);
      ctx.lineTo(40, 6);
      ctx.lineTo(12, 13);
      ctx.lineTo(-34, 13);
      ctx.closePath();
      ctx.fill();
      // Front wing
      ctx.fillStyle = car.accent;
      roundRect(ctx, 30, -16, 8, 32, 3);
      ctx.fill();
    } else if (car.style === "muscle" || car.style === "monster") {
      // Wide muscular hood
      roundRect(ctx, -35, -16, 74, 32, 8);
      ctx.fill();
      // Side vents
      ctx.fillStyle = car.accent;
      ctx.fillRect(-10, -16, 18, 4);
      ctx.fillRect(-10, 12, 18, 4);
    } else if (car.style === "hyper") {
      // Futuristic sculpted hypercar
      ctx.beginPath();
      ctx.moveTo(-36, -15);
      ctx.quadraticCurveTo(0, -18, 39, -9);
      ctx.quadraticCurveTo(43, 0, 39, 9);
      ctx.quadraticCurveTo(0, 18, -36, 15);
      ctx.closePath();
      ctx.fill();
    } else if (car.style === "jet") {
      // Pointed supersonic jet fuselage
      ctx.beginPath();
      ctx.moveTo(-36, -13);
      ctx.lineTo(14, -13);
      ctx.lineTo(44, 0);
      ctx.lineTo(14, 13);
      ctx.lineTo(-36, 13);
      ctx.closePath();
      ctx.fill();
    } else if (car.style === "shark") {
      // Curved shark body + toothy snout
      ctx.beginPath();
      ctx.moveTo(-35, -14);
      ctx.quadraticCurveTo(6, -17, 42, 0);
      ctx.quadraticCurveTo(6, 17, -35, 14);
      ctx.closePath();
      ctx.fill();
      // Side pectoral fins
      ctx.fillStyle = car.spoiler;
      ctx.beginPath();
      ctx.moveTo(2, -13);
      ctx.lineTo(-10, -22);
      ctx.lineTo(-15, -13);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, 13);
      ctx.lineTo(-10, 22);
      ctx.lineTo(-15, 13);
      ctx.closePath();
      ctx.fill();
    } else {
      // GT coupe / police
      roundRect(ctx, -35, -15, 74, 30, 11);
      ctx.fill();
    }

    // Racing stripe(s)
    ctx.fillStyle = car.stripe;
    if (car.style === "muscle" || car.style === "monster") {
      ctx.fillRect(-33, -6, 68, 4);
      ctx.fillRect(-33, 2, 68, 4);
    } else if (car.style === "police") {
      // White doors / roof panel for interceptor look
      roundRect(ctx, -18, -14, 32, 28, 5);
      ctx.fill();
    } else {
      ctx.fillRect(-32, -3.5, 66, 7);
    }

    // Accent trim on nose (or shark teeth)
    if (car.style === "shark") {
      ctx.fillStyle = "#ffffff";
      for (const ty of [-6, -2, 2, 6]) {
        ctx.beginPath();
        ctx.moveTo(26, ty - 2);
        ctx.lineTo(32, ty);
        ctx.lineTo(26, ty + 2);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.fillStyle = car.accent;
      roundRect(ctx, 20, -10, 12, 20, 4);
      ctx.fill();
    }

    // Rear spoiler
    ctx.fillStyle = car.spoiler;
    roundRect(ctx, -39, -17, 9, 34, 3);
    ctx.fill();
    ctx.fillStyle = car.accent;
    ctx.fillRect(-38, -15, 3, 30);

    // Cockpit / Windshield
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, -14, -10, 26, 20, 8);
    ctx.fill();
    ctx.fillStyle = car.cockpit;
    roundRect(ctx, -10, -8, 19, 16, 6);
    ctx.fill();
    // Windshield shine
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    roundRect(ctx, 0, -6, 6, 12, 3);
    ctx.fill();

    // Built-in police siren bar if police car & no custom siren topper
    if (car.style === "police" && topper !== "siren") {
      drawCarTopper(ctx, "siren", time);
    }

    // Built-in shark dorsal fin on shark car
    if (car.style === "shark" && topper === "none") {
      drawCarTopper(ctx, "shark-fin", time);
    }

    // Equipped roof topper!
    drawCarTopper(ctx, topper, time);

    // Headlight glow cones
    ctx.fillStyle = isPlayer ? "rgba(254, 240, 138, 0.45)" : "rgba(255, 255, 255, 0.28)";
    ctx.beginPath();
    ctx.moveTo(37, -11);
    ctx.lineTo(64, -18);
    ctx.lineTo(64, -4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(37, 11);
    ctx.lineTo(64, 4);
    ctx.lineTo(64, 18);
    ctx.closePath();
    ctx.fill();

    // Player subtle halo ring
    if (isPlayer) {
      ctx.strokeStyle = boost > 0.2 ? "rgba(250, 204, 21, 0.85)" : "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      roundRect(ctx, -44, -24, 90, 48, 16);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  /**
   * Draw animated car preview inside Lobby or Garage canvases.
   */
  function drawPreviewCanvas(canvas, car, flame, track, time, topper = "none") {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(140, Math.round(rect.width || canvas.width));
    const h = Math.max(80, Math.round(rect.height || canvas.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    // Track themed mini backdrop
    ctx.fillStyle = track.bg;
    ctx.fillRect(0, 0, w, h);

    // Mini road strip
    const roadTop = h * 0.16;
    const roadH = h * 0.68;
    ctx.fillStyle = track.road;
    ctx.fillRect(0, roadTop, w, roadH);

    // Curbs
    const curbW = 24;
    const offset = (time * 0.14) % (curbW * 2);
    for (let x = -curbW * 2; x < w + curbW * 2; x += curbW) {
      const idx = Math.floor((x + offset) / curbW);
      ctx.fillStyle = idx % 2 === 0 ? track.curbA : track.curbB;
      ctx.fillRect(x - (offset % curbW), roadTop - 6, curbW, 6);
      ctx.fillRect(x - (offset % curbW), roadTop + roadH, curbW, 6);
    }

    // Moving lane dashes
    ctx.fillStyle = track.laneLine;
    const dashOffset = (time * 0.22) % 52;
    for (let x = -52; x < w + 52; x += 52) {
      ctx.fillRect(x - dashOffset, h / 2 - 2, 26, 4);
    }

    // Car gently bobbing
    const bobY = Math.sin(time * 0.006) * 3;
    ctx.save();
    ctx.translate(w * 0.54, h * 0.5 + bobY);
    drawCarSprite(ctx, car, {
      scale: Math.min(1.5, w / 185, h / 82),
      boost: 0.45 + Math.sin(time * 0.008) * 0.25,
      flameColors: flame.colors,
      time,
      isPlayer: false,
      topper
    });
    ctx.restore();

    ctx.restore();
  }

  /**
   * Main Race Canvas Renderer class
   */
  class RaceCanvasRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.scrollX = 0;
      this.particles = [];
      this.popups = [];
      this.speedLines = [];
      this.confetti = [];
      this.props = this._generateProps();
      this.shake = 0;
    }

    _generateProps() {
      const props = [];
      for (let i = 0; i < 28; i++) {
        props.push({
          x: i * 110 + Math.random() * 60,
          side: i % 2 === 0 ? "top" : "bottom",
          size: 0.75 + Math.random() * 0.55,
          variant: Math.floor(Math.random() * 3)
        });
      }
      return props;
    }

    reset() {
      this.scrollX = 0;
      this.particles = [];
      this.popups = [];
      this.speedLines = [];
      this.confetti = [];
      this.shake = 0;
    }

    triggerTurbo(x, y, flameColors, label) {
      this.shake = 5;
      // Burst of flame & star particles
      for (let i = 0; i < 24; i++) {
        const color = flameColors[Math.floor(Math.random() * flameColors.length)];
        this.particles.push({
          x: x - 34,
          y: y + (Math.random() - 0.5) * 18,
          vx: -(180 + Math.random() * 260),
          vy: (Math.random() - 0.5) * 90,
          size: 4 + Math.random() * 7,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          color,
          kind: "flame"
        });
      }
      // Speed lines
      for (let i = 0; i < 12; i++) {
        this.speedLines.push({
          x: 800 + Math.random() * 300,
          y: Math.random() * 300,
          len: 50 + Math.random() * 90,
          speed: 900 + Math.random() * 500,
          life: 0.45
        });
      }
      if (label) {
        this.popups.push({
          x,
          y: y - 30,
          text: label,
          color: "#fef08a",
          life: 1.05,
          maxLife: 1.05
        });
      }
    }

    triggerBump(x, y) {
      this.shake = 6;
      for (let i = 0; i < 14; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 24,
          y: y + (Math.random() - 0.5) * 18,
          vx: -(40 + Math.random() * 100),
          vy: (Math.random() - 0.5) * 90,
          size: 7 + Math.random() * 8,
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.8,
          color: "rgba(226, 232, 240, 0.85)",
          kind: "smoke"
        });
      }
    }

    triggerConfetti(w, h) {
      const palette = ["#facc15", "#ef4444", "#38bdf8", "#4ade80", "#f472b6", "#a855f7"];
      for (let i = 0; i < 70; i++) {
        this.confetti.push({
          x: w * 0.55 + (Math.random() - 0.5) * w * 0.6,
          y: h * 0.35 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 320,
          vy: -(120 + Math.random() * 240),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 12,
          size: 6 + Math.random() * 5,
          color: palette[i % palette.length],
          life: 2.2
        });
      }
    }

    resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(180, Math.round(rect.height));
      if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
      }
      return { w, h, dpr };
    }

    render(dt, state, time) {
      const { w, h, dpr } = this.resize();
      const ctx = this.ctx;
      const track = state.track;

      // Scroll speed reacts to player turbo boost
      const scrollSpeed = state.running
        ? 280 + state.player.boost * 420 + Math.min(state.streak, 8) * 18
        : 45;
      this.scrollX += scrollSpeed * dt;

      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 24);

      ctx.save();
      ctx.scale(dpr, dpr);

      if (this.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      }

      // 1. Background Grass / Terrain
      ctx.fillStyle = track.bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle scrolling grass stripes
      const stripeW = 90;
      const stripeOff = this.scrollX % (stripeW * 2);
      ctx.fillStyle = track.grassAlt;
      for (let x = -stripeW * 2; x < w + stripeW * 2; x += stripeW * 2) {
        ctx.fillRect(x - stripeOff, 0, stripeW, h);
      }

      // Road bounds (4 crisp lanes)
      const roadMarginY = Math.max(24, h * 0.14);
      const roadTop = roadMarginY;
      const roadH = h - roadMarginY * 2;
      const laneH = roadH / 4;

      // 2. Scenery Props (top & bottom strips)
      this._drawProps(ctx, track, w, h, roadTop, roadH);

      // 3. Road Surface & Edges
      ctx.fillStyle = track.roadEdge;
      ctx.fillRect(0, roadTop - 10, w, roadH + 20);
      ctx.fillStyle = track.road;
      ctx.fillRect(0, roadTop, w, roadH);

      // Racing Curbs
      const curbW = 28;
      const curbOff = this.scrollX % (curbW * 2);
      for (let x = -curbW * 2; x < w + curbW * 2; x += curbW) {
        const idx = Math.floor((x + curbOff) / curbW);
        ctx.fillStyle = idx % 2 === 0 ? track.curbA : track.curbB;
        ctx.fillRect(x - (curbOff % curbW), roadTop - 8, curbW, 8);
        ctx.fillRect(x - (curbOff % curbW), roadTop + roadH, curbW, 8);
      }

      // Dashed Lane Dividers
      ctx.fillStyle = track.laneLine;
      const dashStep = 64;
      const dashOff = this.scrollX % dashStep;
      for (let lane = 1; lane < 4; lane++) {
        const ly = roadTop + lane * laneH - 1.5;
        for (let x = -dashStep; x < w + dashStep; x += dashStep) {
          ctx.fillRect(x - dashOff, ly, 30, 3);
        }
      }

      // 4. Finish Line Gantry (slides into view as player nears progress 1.0)
      const playerAnchorX = w * 0.42;
      const pxPerUnit = Math.max(w * 1.45, 760);
      const finishScreenX = playerAnchorX + (1.0 - state.player.visualProgress) * pxPerUnit;
      if (finishScreenX > -60 && finishScreenX < w + 80) {
        this._drawCheckeredLine(ctx, finishScreenX, roadTop, roadH);
      }

      // Also draw Start Line near beginning
      const startScreenX = playerAnchorX + (0.0 - state.player.visualProgress) * pxPerUnit;
      if (startScreenX > -60 && startScreenX < w + 80) {
        this._drawStartLine(ctx, startScreenX, roadTop, roadH);
      }

      // 5. Continuous exhaust particles for player when running
      const carScale = Math.max(0.68, Math.min(1.05, laneH / 46));
      const playerLaneY = roadTop + laneH * 2.5;
      const playerDrawX = Math.min(
        w * 0.78,
        Math.max(w * 0.22, playerAnchorX + state.player.boost * 55)
      );

      if (state.running && Math.random() < 0.65) {
        const colors = state.flame.colors;
        this.particles.push({
          x: playerDrawX - 34 * carScale,
          y: playerLaneY + (Math.random() - 0.5) * 8,
          vx: -(120 + state.player.boost * 240),
          vy: (Math.random() - 0.5) * 26,
          size: 3 + state.player.boost * 5 + Math.random() * 3,
          life: 0.25 + state.player.boost * 0.2,
          maxLife: 0.45,
          color: colors[Math.floor(Math.random() * colors.length)],
          kind: "flame"
        });
      }

      // Update & draw particles behind cars
      this._updateAndDrawParticles(ctx, dt);

      // 6. Draw Rival Cars (lanes 0, 1, 3)
      const rivalLanes = [0, 1, 3];
      state.rivals.forEach((rival, idx) => {
        const laneIdx = rivalLanes[idx];
        const ry = roadTop + (laneIdx + 0.5) * laneH + Math.sin(time * 0.005 + idx * 2) * 2;
        const delta = rival.progress - state.player.visualProgress;
        const rx = playerDrawX + delta * pxPerUnit;

        if (rx > -90 && rx < w + 90) {
          ctx.save();
          ctx.translate(rx, ry);
          drawCarSprite(ctx, rival, {
            scale: carScale * 0.94,
            boost: 0.15,
            flameColors: ["#fff7ed", "#fb923c", "#ef4444"],
            time: time + idx * 300,
            isPlayer: false
          });
          ctx.restore();

          // Tiny rival badge
          this._drawCarTag(ctx, rx, ry - 24 * carScale, rival.name, false);
        }
      });

      // 7. Draw Player Car (lane 2)
      const py = playerLaneY + Math.sin(time * 0.009) * 1.5;
      ctx.save();
      ctx.translate(playerDrawX, py);
      drawCarSprite(ctx, state.car, {
        scale: carScale,
        boost: state.player.boost + (state.streak >= 3 ? 0.3 : 0),
        flameColors: state.flame.colors,
        wobble: state.player.wobble,
        time,
        isPlayer: true,
        topper: state.topper || "none"
      });
      ctx.restore();
      this._drawCarTag(ctx, playerDrawX, py - 26 * carScale, "YOU", true);

      // Save player screen coords for particle triggers
      this.lastPlayerPos = { x: playerDrawX, y: py };

      // 8. Speed Lines
      this._updateAndDrawSpeedLines(ctx, dt, w);

      // 9. Popups
      this._updateAndDrawPopups(ctx, dt);

      // 10. Confetti
      this._updateAndDrawConfetti(ctx, dt);

      ctx.restore();
    }

    _drawCarTag(ctx, x, y, text, isPlayer) {
      ctx.save();
      ctx.font = "800 11px 'Nunito', system-ui, sans-serif";
      const tw = ctx.measureText(text).width + 12;
      ctx.fillStyle = isPlayer ? "#facc15" : "rgba(15, 23, 42, 0.72)";
      roundRect(ctx, x - tw / 2, y - 9, tw, 17, 8);
      ctx.fill();
      ctx.fillStyle = isPlayer ? "#0f172a" : "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    _drawCheckeredLine(ctx, x, roadTop, roadH) {
      const sq = 12;
      const cols = 3;
      const rows = Math.ceil(roadH / sq);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#0f172a";
          const y = roadTop + r * sq;
          const h = Math.min(sq, roadTop + roadH - y);
          ctx.fillRect(x + c * sq, y, sq, h);
        }
      }
      // Gantry pillars
      ctx.fillStyle = "#facc15";
      ctx.fillRect(x + 8, roadTop - 16, 16, 10);
      ctx.fillRect(x + 8, roadTop + roadH + 6, 16, 10);
    }

    _drawStartLine(ctx, x, roadTop, roadH) {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillRect(x, roadTop, 6, roadH);
    }

    _drawProps(ctx, track, w, h, roadTop, roadH) {
      const wrapW = 28 * 110;
      for (const p of this.props) {
        let sx = (p.x - this.scrollX * 0.85) % wrapW;
        if (sx < -60) sx += wrapW;
        if (sx > w + 60) continue;

        const sy = p.side === "top" ? roadTop * 0.44 : roadTop + roadH + (h - (roadTop + roadH)) * 0.56;
        const r = 11 * p.size;

        if (track.propType === "trees") {
          ctx.fillStyle = "rgba(0,0,0,0.18)";
          ctx.beginPath();
          ctx.arc(sx + 2, sy + 3, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = p.variant === 0 ? "#15803d" : "#166534";
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#4ade80";
          ctx.beginPath();
          ctx.arc(sx - r * 0.25, sy - r * 0.25, r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (track.propType === "cacti") {
          ctx.fillStyle = "#15803d";
          ctx.beginPath();
          ctx.arc(sx, sy, r * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#86efac";
          ctx.beginPath();
          ctx.arc(sx - 2, sy - 2, r * 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else if (track.propType === "neon") {
          ctx.fillStyle = p.variant % 2 === 0 ? "#ec4899" : "#22d3ee";
          roundRect(ctx, sx - 12, sy - 5, 24, 10, 4);
          ctx.fill();
        } else if (track.propType === "lava") {
          ctx.fillStyle = p.variant === 0 ? "#f97316" : "#dc2626";
          ctx.beginPath();
          ctx.ellipse(sx, sy, r * 1.1, r * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.ellipse(sx, sy, r * 0.45, r * 0.25, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (track.propType === "snow") {
          ctx.fillStyle = "#0284c7";
          ctx.beginPath();
          ctx.arc(sx, sy, r * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(sx - r * 0.15, sy - r * 0.15, r * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (track.propType === "beach") {
          if (p.variant === 0) {
            // Beach umbrella
            ctx.fillStyle = "#ef4444";
            ctx.beginPath();
            ctx.arc(sx, sy, r * 0.85, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.arc(sx, sy, r * 0.85, 0, Math.PI * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.arc(sx, sy, r * 0.85, Math.PI, Math.PI * 1.5);
            ctx.closePath();
            ctx.fill();
          } else {
            // Palm tree fronds
            ctx.fillStyle = "#16a34a";
            for (let a = 0; a < 5; a++) {
              const ang = (a / 5) * Math.PI * 2;
              ctx.beginPath();
              ctx.ellipse(sx + Math.cos(ang) * r * 0.5, sy + Math.sin(ang) * r * 0.5, r * 0.55, r * 0.24, ang, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = "#92400e";
            ctx.beginPath();
            ctx.arc(sx, sy, r * 0.24, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (track.propType === "jungle") {
          ctx.fillStyle = "#052e16";
          ctx.beginPath();
          ctx.arc(sx + 2, sy + 2, r * 1.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = p.variant === 0 ? "#15803d" : "#4d7c0f";
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#a3e635";
          ctx.beginPath();
          ctx.arc(sx - r * 0.2, sy - r * 0.2, r * 0.35, 0, Math.PI * 2);
          ctx.fill();
        } else if (track.propType === "space") {
          if (p.variant === 0) {
            // Mini ringed planet
            ctx.fillStyle = "#f472b6";
            ctx.beginPath();
            ctx.arc(sx, sy, r * 0.65, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(sx, sy, r * 1.15, r * 0.3, -0.35, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            // Twinkling star
            ctx.fillStyle = p.variant === 1 ? "#fef08a" : "#38bdf8";
            ctx.beginPath();
            ctx.arc(sx, sy, r * 0.32, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    _updateAndDrawParticles(ctx, dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.kind === "smoke" ? 1.5 - alpha * 0.5 : alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _updateAndDrawSpeedLines(ctx, dt) {
      for (let i = this.speedLines.length - 1; i >= 0; i--) {
        const s = this.speedLines[i];
        s.life -= dt;
        s.x -= s.speed * dt;
        if (s.life <= 0 || s.x + s.len < 0) {
          this.speedLines.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.6, s.life * 1.4)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + s.len, s.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    _updateAndDrawPopups(ctx, dt) {
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.life -= dt;
        p.y -= 36 * dt;
        if (p.life <= 0) {
          this.popups.splice(i, 1);
          continue;
        }
        const alpha = Math.min(1, p.life * 2);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = "900 18px 'Fredoka', 'Nunito', sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 5;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }
    }

    _updateAndDrawConfetti(ctx, dt) {
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life -= dt;
        if (c.life <= 0) {
          this.confetti.splice(i, 1);
          continue;
        }
        c.vy += 380 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = Math.min(1, c.life);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.6);
        ctx.restore();
      }
    }
  }

  return {
    drawCarSprite,
    drawPreviewCanvas,
    RaceCanvasRenderer
  };
})();
