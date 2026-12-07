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

  /**
   * Compact roof lights moulded into the Turbo Police car itself.
   * Deliberately lower-profile than the "siren" roof topper so an equipped
   * Turbo Siren still looks like a real upgrade on a police car.
   */
  function drawPoliceRoofLights(ctx, time) {
    const flash = Math.floor(time / 160) % 2 === 0;
    ctx.fillStyle = "#0b1220";
    roundRect(ctx, -3.6, -7.5, 5.6, 15, 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
    ctx.lineWidth = 0.8;
    roundRect(ctx, -3.6, -7.5, 5.6, 15, 2);
    ctx.stroke();

    ctx.fillStyle = flash ? "#f87171" : "#b91c1c";
    roundRect(ctx, -2.9, -6.8, 4.2, 5.4, 1.4);
    ctx.fill();
    ctx.fillStyle = !flash ? "#60c8f8" : "#0369a1";
    roundRect(ctx, -2.9, 1.4, 4.2, 5.4, 1.4);
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(239, 68, 68, ${flash ? 0.22 : 0.06})`;
    ctx.beginPath();
    ctx.arc(-0.8, -4, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(56, 189, 248, ${flash ? 0.06 : 0.22})`;
    ctx.beginPath();
    ctx.arc(-0.8, 4, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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
      // Alternating flash, but BOTH lenses stay lit so the siren still reads
      // as a siren in a still frame (e.g. the garage preview cards).
      const flash = Math.floor(time / 160) % 2 === 0;

      // Shadow under the bar so it sits proud of the roof
      ctx.fillStyle = "rgba(2, 6, 23, 0.5)";
      roundRect(ctx, -8.5, -14, 13, 28, 4.5);
      ctx.fill();

      // Light bar housing
      ctx.fillStyle = "#0b1220";
      roundRect(ctx, -7.5, -13.5, 11, 27, 3.5);
      ctx.fill();
      ctx.strokeStyle = "rgba(226, 232, 240, 0.6)";
      ctx.lineWidth = 1;
      roundRect(ctx, -7.5, -13.5, 11, 27, 3.5);
      ctx.stroke();

      // Glow halos — both on, the flashing side burning brighter
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(239, 68, 68, ${flash ? 0.5 : 0.18})`;
      ctx.beginPath();
      ctx.arc(-2, -7.5, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(56, 189, 248, ${flash ? 0.18 : 0.5})`;
      ctx.beginPath();
      ctx.arc(-2, 7.5, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Red lens
      const redLens = ctx.createLinearGradient(-6, 0, 2, 0);
      redLens.addColorStop(0, flash ? "#fecaca" : "#f87171");
      redLens.addColorStop(0.5, flash ? "#ef4444" : "#dc2626");
      redLens.addColorStop(1, flash ? "#b91c1c" : "#991b1b");
      ctx.fillStyle = redLens;
      roundRect(ctx, -6.3, -12.3, 8.6, 11, 2.4);
      ctx.fill();

      // Blue lens
      const blueLens = ctx.createLinearGradient(-6, 0, 2, 0);
      blueLens.addColorStop(0, !flash ? "#e0f2fe" : "#7dd3fc");
      blueLens.addColorStop(0.5, !flash ? "#38bdf8" : "#0ea5e9");
      blueLens.addColorStop(1, !flash ? "#0369a1" : "#075985");
      ctx.fillStyle = blueLens;
      roundRect(ctx, -6.3, 1.3, 8.6, 11, 2.4);
      ctx.fill();

      // Centre divider + lens glints
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(-6.3, -1.6, 8.6, 3.2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillRect(-5.2, -11.2, 1.8, 8.8);
      ctx.fillRect(-5.2, 2.4, 1.8, 8.8);

      ctx.strokeStyle = "rgba(2, 6, 23, 0.85)";
      ctx.lineWidth = 1;
      roundRect(ctx, -6.3, -12.3, 8.6, 11, 2.4);
      ctx.stroke();
      roundRect(ctx, -6.3, 1.3, 8.6, 11, 2.4);
      ctx.stroke();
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

  // ---------------------------------------------------------------------
  // Colour helpers — cheap, cached shading so bodywork can be lit, not flat
  // ---------------------------------------------------------------------
  const _rgbCache = new Map();
  function toRGB(hex) {
    let cached = _rgbCache.get(hex);
    if (cached) return cached;
    let h = String(hex || "").trim();
    if (h[0] === "#") h = h.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    cached = h.length === 6 && Number.isFinite(n)
      ? [(n >> 16) & 255, (n >> 8) & 255, n & 255]
      : [136, 136, 136];
    _rgbCache.set(hex, cached);
    return cached;
  }

  /** Mix a colour toward white (amt > 0) or black (amt < 0). */
  function shade(hex, amt, alpha = 1) {
    const [r, g, b] = toRGB(hex);
    const target = amt > 0 ? 255 : 0;
    const k = Math.min(1, Math.abs(amt));
    const mix = (c) => Math.round(c + (target - c) * k);
    return `rgba(${mix(r)}, ${mix(g)}, ${mix(b)}, ${alpha})`;
  }

  function withAlpha(hex, alpha) {
    const [r, g, b] = toRGB(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  /**
   * Trace the chassis silhouette for a car style (no fill/stroke).
   * Shared by the contact shadow, the painted body, the gloss clip and the
   * outline so every layer lines up exactly.
   */
  function bodyPath(ctx, style) {
    ctx.beginPath();
    if (style === "f1") {
      ctx.moveTo(-30, -13);
      ctx.quadraticCurveTo(-35, -13, -35, -8.5);
      ctx.lineTo(-35, 8.5);
      ctx.quadraticCurveTo(-35, 13, -30, 13);
      ctx.lineTo(10, 13);
      ctx.quadraticCurveTo(29, 12, 38, 6.5);
      ctx.quadraticCurveTo(41.5, 0, 38, -6.5);
      ctx.quadraticCurveTo(29, -12, 10, -13);
      ctx.closePath();
    } else if (style === "muscle" || style === "monster") {
      roundRect(ctx, -35, -16, 74, 32, 9);
    } else if (style === "hyper") {
      ctx.moveTo(-36, -14);
      ctx.quadraticCurveTo(0, -18.5, 38, -9);
      ctx.quadraticCurveTo(43, 0, 38, 9);
      ctx.quadraticCurveTo(0, 18.5, -36, 14);
      ctx.quadraticCurveTo(-38.5, 0, -36, -14);
      ctx.closePath();
    } else if (style === "jet") {
      ctx.moveTo(-32, -13);
      ctx.quadraticCurveTo(-36, -13, -36, -9);
      ctx.lineTo(-36, 9);
      ctx.quadraticCurveTo(-36, 13, -32, 13);
      ctx.lineTo(14, 13);
      ctx.quadraticCurveTo(34, 7, 43, 1.5);
      ctx.quadraticCurveTo(45, 0, 43, -1.5);
      ctx.quadraticCurveTo(34, -7, 14, -13);
      ctx.closePath();
    } else if (style === "shark") {
      ctx.moveTo(-35, -14);
      ctx.quadraticCurveTo(6, -17, 38, -3.5);
      ctx.quadraticCurveTo(42, 0, 38, 3.5);
      ctx.quadraticCurveTo(6, 17, -35, 14);
      ctx.quadraticCurveTo(-37.5, 0, -35, -14);
      ctx.closePath();
    } else {
      roundRect(ctx, -35, -15, 74, 30, 11);
    }
  }

  /** One wheel: rubber gradient, rolling tread, bright rim and hub. */
  function drawWheel(ctx, wx, wy, ww, wh, car, boost, time, isFront) {
    const r = Math.min(3.4, wh / 2);

    // Rubber with a rounded, lit profile instead of a flat black block
    const tire = ctx.createLinearGradient(0, wy, 0, wy + wh);
    tire.addColorStop(0, "#334155");
    tire.addColorStop(0.42, "#111827");
    tire.addColorStop(1, "#020617");
    ctx.fillStyle = tire;
    roundRect(ctx, wx, wy, ww, wh, r);
    ctx.fill();

    // Rolling tread blocks — speed reads even on a top-down wheel
    ctx.save();
    roundRect(ctx, wx, wy, ww, wh, r);
    ctx.clip();
    const spacing = 5;
    const roll = ((time * (0.035 + boost * 0.09)) % spacing + spacing) % spacing;
    ctx.fillStyle = "rgba(148, 163, 184, 0.3)";
    for (let tx = wx - spacing; tx < wx + ww + spacing; tx += spacing) {
      ctx.fillRect(tx - roll, wy + 1.2, 1.6, wh - 2.4);
    }
    // Sidewall sheen along the top of the tyre
    ctx.fillStyle = "rgba(226, 232, 240, 0.22)";
    ctx.fillRect(wx + 1, wy + 0.8, ww - 2, 1.1);
    ctx.restore();

    // Alloy rim + hub, tinted with the car's accent
    const rimW = Math.max(5, ww * 0.34);
    const rimX = wx + (ww - rimW) / 2;
    const rimY = wy + wh * 0.22;
    const rimH = wh * 0.56;
    const rim = ctx.createLinearGradient(0, rimY, 0, rimY + rimH);
    rim.addColorStop(0, shade(car.accent, 0.68));
    rim.addColorStop(1, shade(car.accent, -0.45));
    ctx.fillStyle = rim;
    roundRect(ctx, rimX, rimY, rimW, rimH, Math.min(2, rimH / 2));
    ctx.fill();
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.fillRect(rimX + rimW / 2 - 0.5, rimY, 1, rimH);

    // Motion blur smear off the back of the tyre under heavy boost
    if (boost > 0.25) {
      const smear = 4 + boost * 10;
      const blur = ctx.createLinearGradient(wx - smear, 0, wx, 0);
      blur.addColorStop(0, "rgba(15, 23, 42, 0)");
      blur.addColorStop(1, `rgba(15, 23, 42, ${0.22 + boost * 0.2})`);
      ctx.fillStyle = blur;
      roundRect(ctx, wx - smear, wy + 0.8, smear + 2, wh - 1.6, r);
      ctx.fill();
    }

    // Contact darkening where rubber meets tarmac
    ctx.fillStyle = "rgba(2, 6, 23, 0.33)";
    roundRect(ctx, wx + 0.6, wy + wh - 1.6, ww - 1.2, 2.2, 1);
    ctx.fill();
    if (isFront && boost > 0.5) {
      // Hint of grip smoke at the front under hard acceleration
      ctx.fillStyle = `rgba(226, 232, 240, ${(boost - 0.5) * 0.18})`;
      ctx.beginPath();
      ctx.arc(wx + ww * 0.2, wy + wh / 2, wh * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Layered exhaust jet with a soft heat bloom; flicker is time-based. */
  function drawExhaustFlame(ctx, flameColors, boost, time, tailX) {
    const flick =
      Math.sin(time * 0.045) * 0.55 +
      Math.sin(time * 0.113 + 1.3) * 0.3 +
      Math.sin(time * 0.237 + 0.7) * 0.15;
    const len = 13 + boost * 38 + flick * 5;
    if (len <= 6) return;
    const count = flameColors.length;

    ctx.save();
    // Heat bloom
    const bloomR = len * 0.85 + 12;
    const bloom = ctx.createRadialGradient(tailX - len * 0.3, 0, 1, tailX - len * 0.3, 0, bloomR);
    bloom.addColorStop(0, withAlpha(flameColors[Math.min(1, count - 1)], 0.38 + boost * 0.22));
    bloom.addColorStop(0.55, withAlpha(flameColors[count - 1], 0.16));
    bloom.addColorStop(1, withAlpha(flameColors[count - 1], 0));
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(tailX - len * 0.3, 0, bloomR, 0, Math.PI * 2);
    ctx.fill();

    // Tapered tongues, widest/darkest outside, hot core inside
    ctx.globalCompositeOperation = "lighter";
    for (let i = count - 1; i >= 0; i--) {
      const ratio = (i + 1) / count;
      const wiggle = Math.sin(time * 0.09 + i * 1.7) * 2.2 * ratio;
      const tip = tailX - len * ratio;
      const halfW = 7 * ratio;
      ctx.fillStyle = withAlpha(flameColors[i], 0.85);
      ctx.beginPath();
      ctx.moveTo(tailX + 1, -halfW);
      ctx.quadraticCurveTo(tip + len * ratio * 0.35, -halfW * 0.72, tip, wiggle);
      ctx.quadraticCurveTo(tip + len * ratio * 0.35, halfW * 0.72, tailX + 1, halfW);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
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

    const style = car.style;
    const isBig = style === "muscle" || style === "monster";

    ctx.save();
    ctx.scale(scale, scale);
    if (wobble) {
      ctx.rotate(Math.sin(wobble * 24) * 0.14 * Math.min(1, wobble));
    }

    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 1. Exhaust jet behind the car
    drawExhaustFlame(ctx, flameColors, boost, time, style === "jet" ? -37 : -36);

    // 2. Soft contact shadow that follows the real silhouette
    ctx.save();
    ctx.translate(1.5, 6);
    ctx.fillStyle = "rgba(2, 6, 23, 0.3)";
    ctx.shadowColor = "rgba(2, 6, 23, 0.45)";
    ctx.shadowBlur = 9;
    bodyPath(ctx, style);
    ctx.fill();
    ctx.restore();

    // 3. Wheels (monster trucks get oversized off-road rubber!)
    const wheels = style === "monster"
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
    wheels.forEach(([wx, wy, ww, wh], i) => {
      drawWheel(ctx, wx, wy, ww, wh, car, boost, time, i >= 2);
    });

    // 4. Swept wings behind the chassis for jet cars
    if (style === "jet") {
      const wing = ctx.createLinearGradient(-32, 0, 8, 0);
      wing.addColorStop(0, shade(car.accent, -0.3));
      wing.addColorStop(1, shade(car.accent, 0.25));
      ctx.fillStyle = wing;
      ctx.strokeStyle = shade(car.accent, -0.6, 0.9);
      ctx.lineWidth = 1.4;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(8, 12 * dir);
        ctx.lineTo(-20, 25 * dir);
        ctx.lineTo(-32, 22 * dir);
        ctx.lineTo(-24, 12 * dir);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // 5. Rear spoiler, mounted under the bodywork so it reads as attached
    const spoilerGrad = ctx.createLinearGradient(0, -17, 0, 17);
    spoilerGrad.addColorStop(0, shade(car.spoiler, 0.35));
    spoilerGrad.addColorStop(0.5, shade(car.spoiler, 0.02));
    spoilerGrad.addColorStop(1, shade(car.spoiler, -0.35));
    ctx.fillStyle = spoilerGrad;
    roundRect(ctx, -40, -17.5, 9.5, 35, 3.5);
    ctx.fill();
    ctx.strokeStyle = shade(car.spoiler, -0.65, 0.85);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = withAlpha(car.accent, 0.95);
    roundRect(ctx, -38.6, -15, 2.6, 30, 1.2);
    ctx.fill();
    // Spoiler endplate highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    roundRect(ctx, -39.4, -16.6, 7.8, 1.6, 0.8);
    ctx.fill();

    // 6. Painted chassis — vertical light ramp gives it volume
    const bodyGrad = ctx.createLinearGradient(0, isBig ? -17 : -16, 0, isBig ? 17 : 16);
    bodyGrad.addColorStop(0, shade(car.body, 0.46));
    bodyGrad.addColorStop(0.16, shade(car.body, 0.2));
    bodyGrad.addColorStop(0.46, shade(car.body, 0.02));
    bodyGrad.addColorStop(0.78, shade(car.body, -0.19));
    bodyGrad.addColorStop(1, shade(car.body, -0.36));
    bodyPath(ctx, style);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // 7. Everything painted on the bodywork is clipped to the silhouette
    ctx.save();
    bodyPath(ctx, style);
    ctx.clip();

    // Racing stripe(s) / livery panels
    ctx.fillStyle = car.stripe;
    if (isBig) {
      ctx.fillRect(-36, -6.5, 76, 4.5);
      ctx.fillRect(-36, 2, 76, 4.5);
      // Bonnet vents
      ctx.fillStyle = shade(car.accent, -0.1);
      ctx.fillRect(-10, -17, 18, 4);
      ctx.fillRect(-10, 13, 18, 4);
      ctx.fillStyle = "rgba(2, 6, 23, 0.4)";
      for (const vy of [-16, 14]) {
        for (let vx = -8; vx < 7; vx += 4) ctx.fillRect(vx, vy, 1.6, 3);
      }
    } else if (style === "police") {
      roundRect(ctx, -18, -16, 32, 32, 5);
      ctx.fill();
      ctx.fillStyle = "rgba(2, 6, 23, 0.14)";
      ctx.fillRect(-18, -16, 2, 32);
      ctx.fillRect(12, -16, 2, 32);
    } else {
      ctx.fillRect(-38, -4, 78, 8);
      ctx.fillStyle = withAlpha(car.stripe, 0.45);
      ctx.fillRect(-38, -7, 78, 2);
      ctx.fillRect(-38, 5, 78, 2);
    }

    // Shoulder shading + panel seams for a moulded, non-flat surface
    const topShade = ctx.createLinearGradient(0, -18, 0, -4);
    topShade.addColorStop(0, "rgba(255, 255, 255, 0.4)");
    topShade.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = topShade;
    ctx.fillRect(-42, -19, 90, 16);

    const botShade = ctx.createLinearGradient(0, 4, 0, 19);
    botShade.addColorStop(0, "rgba(2, 6, 23, 0)");
    botShade.addColorStop(1, "rgba(2, 6, 23, 0.3)");
    ctx.fillStyle = botShade;
    ctx.fillRect(-42, 3, 90, 17);

    ctx.strokeStyle = "rgba(2, 6, 23, 0.22)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-20, -17);
    ctx.lineTo(-20, 17);
    ctx.moveTo(16, -17);
    ctx.lineTo(16, 17);
    ctx.stroke();

    // Long specular gloss running down the car's shoulder
    const gloss = ctx.createLinearGradient(-36, -13, 36, -7);
    gloss.addColorStop(0, "rgba(255, 255, 255, 0)");
    gloss.addColorStop(0.35, "rgba(255, 255, 255, 0.5)");
    gloss.addColorStop(0.7, "rgba(255, 255, 255, 0.12)");
    gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.moveTo(-34, -12.5);
    ctx.quadraticCurveTo(0, -15, 36, -8.5);
    ctx.quadraticCurveTo(0, -11, -34, -8.5);
    ctx.closePath();
    ctx.fill();

    // Nose accent trim (or shark teeth)
    if (style === "shark") {
      ctx.fillStyle = "#ffffff";
      for (const ty of [-6, -2, 2, 6]) {
        ctx.beginPath();
        ctx.moveTo(25, ty - 2.2);
        ctx.lineTo(32, ty);
        ctx.lineTo(25, ty + 2.2);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const trim = ctx.createLinearGradient(0, -10, 0, 10);
      trim.addColorStop(0, shade(car.accent, 0.4));
      trim.addColorStop(1, shade(car.accent, -0.25));
      ctx.fillStyle = trim;
      roundRect(ctx, 20, -10, 12, 20, 4);
      ctx.fill();
    }

    // Tail light bar
    ctx.fillStyle = "rgba(239, 68, 68, 0.95)";
    roundRect(ctx, -34, -11, 3.4, 8, 1.6);
    ctx.fill();
    roundRect(ctx, -34, 3, 3.4, 8, 1.6);
    ctx.fill();
    ctx.fillStyle = "rgba(254, 226, 226, 0.65)";
    ctx.fillRect(-33.4, -10.2, 1.1, 6.4);
    ctx.fillRect(-33.4, 3.8, 1.1, 6.4);

    // Headlamps set into the nose
    const lampX = style === "jet" || style === "shark" ? 28 : 31;
    for (const ly of [-8.8, 8.8]) {
      const lamp = ctx.createRadialGradient(lampX + 1.5, ly, 0.5, lampX + 1.5, ly, 5);
      lamp.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      lamp.addColorStop(0.5, isPlayer ? "rgba(254, 240, 138, 0.9)" : "rgba(226, 232, 240, 0.85)");
      lamp.addColorStop(1, "rgba(148, 163, 184, 0.15)");
      ctx.fillStyle = lamp;
      roundRect(ctx, lampX - 1, ly - 2.7, 5.6, 5.4, 2.2);
      ctx.fill();
      ctx.strokeStyle = "rgba(2, 6, 23, 0.45)";
      ctx.lineWidth = 0.9;
      roundRect(ctx, lampX - 1, ly - 2.7, 5.6, 5.4, 2.2);
      ctx.stroke();
    }
    ctx.restore();

    // 8. Crisp outline so the car separates from the tarmac at any size
    bodyPath(ctx, style);
    ctx.strokeStyle = shade(car.body, -0.62, 0.95);
    ctx.lineWidth = 2;
    ctx.stroke();
    // Rim light along the top edge only, and a dark lip underneath
    ctx.save();
    bodyPath(ctx, style);
    ctx.clip();
    ctx.save();
    ctx.beginPath();
    ctx.rect(-50, -30, 110, 25.5);
    ctx.clip();
    bodyPath(ctx, style);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.rect(-50, 5, 110, 30);
    ctx.clip();
    bodyPath(ctx, style);
    ctx.strokeStyle = "rgba(2, 6, 23, 0.3)";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // 9. Side pectoral fins on the shark body (outside the silhouette)
    if (style === "shark") {
      ctx.fillStyle = shade(car.spoiler, 0.05);
      ctx.strokeStyle = shade(car.spoiler, -0.55, 0.9);
      ctx.lineWidth = 1.3;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(2, 13 * dir);
        ctx.quadraticCurveTo(-6, 21 * dir, -15, 13 * dir);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // 10. Cockpit: moulded canopy, tinted glass, driver's helmet
    ctx.fillStyle = "rgba(2, 6, 23, 0.95)";
    roundRect(ctx, -14.5, -10.5, 27, 21, 8.5);
    ctx.fill();

    const glass = ctx.createLinearGradient(0, -8, 0, 8);
    glass.addColorStop(0, shade(car.cockpit, 0.5));
    glass.addColorStop(0.45, shade(car.cockpit, 0));
    glass.addColorStop(1, shade(car.cockpit, -0.42));
    ctx.fillStyle = glass;
    roundRect(ctx, -10.5, -8, 19.5, 16, 6);
    ctx.fill();

    ctx.save();
    roundRect(ctx, -10.5, -8, 19.5, 16, 6);
    ctx.clip();
    // Driver helmet peeking out of the canopy
    const helmet = ctx.createRadialGradient(-3, -2, 0.5, -2, 0, 5.5);
    helmet.addColorStop(0, shade(car.accent, 0.55));
    helmet.addColorStop(1, shade(car.accent, -0.3));
    ctx.fillStyle = helmet;
    ctx.beginPath();
    ctx.arc(-2, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(2, 6, 23, 0.75)";
    ctx.beginPath();
    ctx.ellipse(1.2, 0, 1.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angled glass reflections across the canopy
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.beginPath();
    ctx.moveTo(2, -9);
    ctx.lineTo(8, -9);
    ctx.lineTo(2, 9);
    ctx.lineTo(-4, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.beginPath();
    ctx.moveTo(6, -9);
    ctx.lineTo(9.5, -9);
    ctx.lineTo(4, 9);
    ctx.lineTo(0.5, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "rgba(226, 232, 240, 0.3)";
    ctx.lineWidth = 1;
    roundRect(ctx, -10.5, -8, 19.5, 16, 6);
    ctx.stroke();

    // 11. Built-in police roof lights, unless a roof topper takes that space
    if (style === "police" && (!topper || topper === "none")) {
      drawPoliceRoofLights(ctx, time);
    }

    // Built-in shark dorsal fin on shark car
    if (style === "shark" && topper === "none") {
      drawCarTopper(ctx, "shark-fin", time);
    }

    // Equipped roof topper!
    drawCarTopper(ctx, topper, time);

    // 12. Headlight beams, fading out instead of ending in a hard edge
    const noseX = style === "jet" ? 44 : 37;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const warm = isPlayer ? "254, 240, 138" : "226, 240, 255";
    for (const dir of [-1, 1]) {
      const beam = ctx.createLinearGradient(noseX - 4, 0, noseX + 32, 0);
      beam.addColorStop(0, `rgba(${warm}, 0.42)`);
      beam.addColorStop(0.35, `rgba(${warm}, 0.16)`);
      beam.addColorStop(1, `rgba(${warm}, 0)`);
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(noseX - 4, 6.5 * dir);
      ctx.quadraticCurveTo(noseX + 6, 8 * dir, noseX + 31, 3 * dir);
      ctx.quadraticCurveTo(noseX + 6, 13.5 * dir, noseX - 4, 11.5 * dir);
      ctx.closePath();
      ctx.fill();
    }
    // Pool of light right in front of the nose
    const pool = ctx.createRadialGradient(noseX + 2, 0, 1, noseX + 2, 0, 16);
    pool.addColorStop(0, `rgba(${warm}, 0.28)`);
    pool.addColorStop(1, `rgba(${warm}, 0)`);
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(noseX + 2, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 13. Player halo ring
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
      const carTags = [];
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

          // Tiny rival badge — queued so no car can paint over it
          carTags.push({ x: rx, y: ry, text: rival.name, isPlayer: false });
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
      carTags.push({ x: playerDrawX, y: py, text: "YOU", isPlayer: true });

      // Draw every name badge last, so they always sit on top of the cars
      for (const tag of carTags) {
        this._drawCarTag(ctx, tag.x, tag.y, tag.text, tag.isPlayer, {
          carScale,
          laneH,
          canvasW: w
        });
      }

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

    /**
     * Name badge for a car. Lanes are only a few pixels taller than the cars
     * themselves (and on phones the cars nearly touch), so a badge above the
     * roof always lands on the car in the next lane. Instead it sits level
     * with its own car, just clear of the nose: vertically it stays inside
     * its own lane, so it can never cover another racer.
     */
    _drawCarTag(ctx, carX, laneY, text, isPlayer, opts = {}) {
      const { carScale = 1, laneH = 46, canvasW = 0 } = opts;
      ctx.save();

      const tagH = Math.max(11, Math.min(16, laneH * 0.42));
      const fontPx = Math.max(8, Math.round(tagH * 0.7));
      ctx.font = `800 ${fontPx}px 'Nunito', system-ui, sans-serif`;
      const tw = ctx.measureText(text).width + fontPx * 1.2;

      // Ahead of the nose by default; the space behind belongs to the flame.
      // If the car is close to an edge, use whichever side still has room.
      const aheadX = carX + (44 + 12) * carScale + tw / 2;
      const behindX = carX - (42 + 16) * carScale - tw / 2;
      const fits = (cx) => !canvasW || (cx - tw / 2 >= 4 && cx + tw / 2 <= canvasW - 4);
      let x = aheadX;
      if (!fits(aheadX)) x = fits(behindX) ? behindX : (carX > canvasW / 2 ? behindX : aheadX);
      if (canvasW) {
        x = Math.max(tw / 2 + 4, Math.min(canvasW - tw / 2 - 4, x));
      }

      ctx.fillStyle = isPlayer ? "#facc15" : "rgba(15, 23, 42, 0.78)";
      ctx.shadowColor = "rgba(2, 6, 23, 0.45)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 1;
      roundRect(ctx, x - tw / 2, laneY - tagH / 2, tw, tagH, tagH / 2);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      ctx.fillStyle = isPlayer ? "#0f172a" : "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, laneY + 0.5);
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
