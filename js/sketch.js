// Hand-drawn Sketchbook Canvas Renderer & Doodle Characters
const Sketch = (() => {
  const INK = '#22252a';

  // 6 funny hand-drawn notebook characters
  const CHARACTERS = [
    {
      id: 'cat',
      name: 'Кот Клякса',
      color: '#5ec2ff',
      accent: '#fff3bf',
      quirk: 'Нарисован на полях учебника физики'
    },
    {
      id: 'cactus',
      name: 'Кактус Вася',
      color: '#74e38a',
      accent: '#ffa94d',
      quirk: 'Колючий, но очень дружелюбный горшочек'
    },
    {
      id: 'dino',
      name: 'Дино Рекс',
      color: '#ffa94d',
      accent: '#ffe066',
      quirk: 'Короткие лапки не мешают кидать кубик!'
    },
    {
      id: 'ghost',
      name: 'Призрак Бу',
      color: '#d0bfff',
      accent: '#ff8fab',
      quirk: 'Каракуля в кепке, обожает сюрпризы'
    },
    {
      id: 'robot',
      name: 'Робот Болтик',
      color: '#ff8787',
      accent: '#a5d8ff',
      quirk: 'Собран из картона, скрепок и пружинки'
    },
    {
      id: 'frog',
      name: 'Лягуш Квак',
      color: '#b2f2bb',
      accent: '#ffec99',
      quirk: 'Смотрит сразу на старт и на финиш'
    }
  ];

  // Deterministic hash in [-1, 1] for boiling-line hand-drawn jitter
  function hash(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function boilTick(timeSec = performance.now() / 1000) {
    return Math.floor(timeSec * 8); // 8 fps hand-drawn line boil
  }

  // Draw notebook paper background with grid, margins, spiral binding & doodles
  function drawNotebookPage(ctx, w, h, opts = {}) {
    const doubleSpread = opts.doubleSpread !== false;

    // Warm paper fill
    ctx.fillStyle = '#fcfaf2';
    ctx.fillRect(0, 0, w, h);

    // Subtle paper vignette
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(205,190,155,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Blue notebook graph cells
    const cell = 26;
    ctx.strokeStyle = 'rgba(110, 158, 212, 0.23)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = cell; x < w; x += cell) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = cell; y < h; y += cell) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Red vertical margin lines
    ctx.strokeStyle = 'rgba(232, 88, 88, 0.42)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(46, 0);
    ctx.lineTo(46, h);
    if (doubleSpread) {
      ctx.moveTo(w - 46, 0);
      ctx.lineTo(w - 46, h);
    }
    ctx.stroke();

    // Optional center notebook spine & metal rings for double-page spread
    if (doubleSpread) {
      const cx = w / 2;
      const spineGrad = ctx.createLinearGradient(cx - 22, 0, cx + 22, 0);
      spineGrad.addColorStop(0, 'rgba(0,0,0,0)');
      spineGrad.addColorStop(0.5, 'rgba(80,70,55,0.14)');
      spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spineGrad;
      ctx.fillRect(cx - 22, 0, 44, h);

      ctx.strokeStyle = 'rgba(90, 85, 75, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.stroke();

      // Spiral rings down center spine
      for (let y = 28; y < h - 20; y += 44) {
        ctx.fillStyle = '#3c4048';
        ctx.beginPath();
        ctx.arc(cx - 11, y, 4.2, 0, Math.PI * 2);
        ctx.arc(cx + 11, y, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#656b75';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx - 11, y - 1);
        ctx.quadraticCurveTo(cx, y - 6, cx + 11, y - 1);
        ctx.stroke();
      }
    }

    // Faint coffee cup stain doodle in corner
    ctx.save();
    ctx.strokeStyle = 'rgba(165, 120, 72, 0.14)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w - 92, h - 76, 44, 0.2, Math.PI * 1.85);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(w - 95, h - 74, 48, 0.8, Math.PI * 2.1);
    ctx.stroke();
    ctx.restore();
  }

  // Wobbly hand-drawn line
  function sketchLine(ctx, x1, y1, x2, y2, opts = {}) {
    const stroke = opts.stroke || INK;
    const width = opts.lineWidth || 2.5;
    const seed = (opts.seed || 1) + boilTick() * 0.37;
    const amp = opts.wobble !== undefined ? opts.wobble : 1.6;

    const mx = (x1 + x2) / 2 + hash(seed) * amp * 1.5;
    const my = (y1 + y2) / 2 + hash(seed + 5.1) * amp * 1.5;

    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (opts.dash) ctx.setLineDash(opts.dash);
    ctx.beginPath();
    ctx.moveTo(x1 + hash(seed + 1.1) * amp * 0.5, y1 + hash(seed + 2.2) * amp * 0.5);
    ctx.quadraticCurveTo(mx, my, x2 + hash(seed + 3.3) * amp * 0.5, y2 + hash(seed + 4.4) * amp * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  // Wobbly circle with slightly offset marker fill + double ink pass
  function sketchCircle(ctx, x, y, r, opts = {}) {
    const seed = (opts.seed || 1) + boilTick() * 0.23;
    const amp = opts.wobble !== undefined ? opts.wobble : 1.5;

    ctx.save();
    if (opts.shadow) {
      ctx.fillStyle = 'rgba(34, 37, 42, 0.16)';
      ctx.beginPath();
      ctx.ellipse(x + 3, y + 4, r, r * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (opts.fill) {
      // Offset marker fill (like coloring slightly outside the ink lines!)
      ctx.fillStyle = opts.fill;
      ctx.beginPath();
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const rr = r + hash(seed + i * 1.7) * amp * 0.8;
        const px = x + 1.6 + Math.cos(a) * rr;
        const py = y + 1.4 + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Ink outline (1.5 passes for hand-drawn pen feel)
    ctx.strokeStyle = opts.stroke || INK;
    ctx.lineWidth = opts.lineWidth || 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      if (pass === 1) ctx.lineWidth = (opts.lineWidth || 2.6) * 0.55;
      ctx.beginPath();
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const rr = r + hash(seed + pass * 13 + i * 2.3) * amp;
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Wobbly rounded sticky-note rectangle
  function sketchRoundRect(ctx, x, y, w, h, r = 10, opts = {}) {
    const seed = (opts.seed || 1) + boilTick() * 0.19;
    const amp = opts.wobble !== undefined ? opts.wobble : 1.4;

    function buildPath(ox, oy, s) {
      const j = (k) => hash(s + k) * amp;
      ctx.beginPath();
      ctx.moveTo(x + ox + r + j(1), y + oy + j(2));
      ctx.lineTo(x + ox + w - r + j(3), y + oy + j(4));
      ctx.quadraticCurveTo(x + ox + w + j(5), y + oy + j(6), x + ox + w + j(7), y + oy + r + j(8));
      ctx.lineTo(x + ox + w + j(9), y + oy + h - r + j(10));
      ctx.quadraticCurveTo(x + ox + w + j(11), y + oy + h + j(12), x + ox + w - r + j(13), y + oy + h + j(14));
      ctx.lineTo(x + ox + r + j(15), y + oy + h + j(16));
      ctx.quadraticCurveTo(x + ox + j(17), y + oy + h + j(18), x + ox + j(19), y + oy + h - r + j(20));
      ctx.lineTo(x + ox + j(21), y + oy + r + j(22));
      ctx.quadraticCurveTo(x + ox + j(23), y + oy + j(24), x + ox + r + j(1), y + oy + j(2));
      ctx.closePath();
    }

    ctx.save();
    if (opts.shadow) {
      ctx.fillStyle = opts.shadowColor || 'rgba(34, 37, 42, 0.22)';
      buildPath(4, 4, seed + 50);
      ctx.fill();
    }

    if (opts.fill) {
      ctx.fillStyle = opts.fill;
      buildPath(1.5, 1.5, seed + 20);
      ctx.fill();
    }

    if (opts.stroke !== null) {
      ctx.strokeStyle = opts.stroke || INK;
      ctx.lineWidth = opts.lineWidth || 2.5;
      ctx.lineJoin = 'round';
      buildPath(0, 0, seed);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Hand-drawn 5-point star
  function sketchStar(ctx, cx, cy, outerR, innerR, fill = '#ffd43b', seed = 1) {
    const s = seed + boilTick() * 0.3;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r + hash(s + i) * 1.1;
      const py = cy + Math.sin(a) * r + hash(s + i + 9) * 1.1;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // Draw hand-drawn 3D paper dice
  function drawPaperDice(ctx, cx, cy, size, value = 6, angle = 0, bonus = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const half = size / 2;
    const depth = size * 0.18;

    // Drop shadow on paper
    ctx.fillStyle = 'rgba(34, 37, 42, 0.2)';
    ctx.beginPath();
    ctx.roundRect(-half + 6, -half + 10, size + depth * 0.7, size + depth * 0.5, 12);
    ctx.fill();

    // 3D side extrude faces (hand-shaded cream paper)
    ctx.fillStyle = '#e9e0c9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';

    // Right face
    ctx.beginPath();
    ctx.moveTo(half, -half + 4);
    ctx.lineTo(half + depth, -half - depth * 0.5 + 4);
    ctx.lineTo(half + depth, half - depth * 0.5);
    ctx.lineTo(half, half);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top face
    ctx.fillStyle = '#f3ebd6';
    ctx.beginPath();
    ctx.moveTo(-half + 4, -half);
    ctx.lineTo(-half + depth + 4, -half - depth * 0.5);
    ctx.lineTo(half + depth, -half - depth * 0.5 + 4);
    ctx.lineTo(half, -half + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main front face
    sketchRoundRect(ctx, -half, -half, size, size, 12, {
      fill: '#fffef8',
      stroke: INK,
      lineWidth: 3.2,
      seed: 42 + value
    });

    // Draw pips (dots 1..6)
    const o = size * 0.25;
    const pipMap = {
      1: [[0, 0]],
      2: [[-o, -o], [o, o]],
      3: [[-o, -o], [0, 0], [o, o]],
      4: [[-o, -o], [o, -o], [-o, o], [o, o]],
      5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
      6: [[-o, -o], [o, -o], [-o, 0], [o, 0], [-o, o], [o, o]]
    };
    const pips = pipMap[value] || pipMap[6];
    const pipR = value === 1 ? size * 0.115 : size * 0.082;
    pips.forEach(([px, py], idx) => {
      sketchCircle(ctx, px, py, pipR, {
        fill: value === 1 ? '#fa5252' : INK,
        stroke: INK,
        lineWidth: 1.5,
        wobble: 0.7,
        seed: idx + value * 7
      });
    });

    // Optional golden bonus sticker on corner
    if (bonus > 0) {
      sketchCircle(ctx, half + 6, -half - 4, 18, {
        fill: '#ffd43b',
        stroke: INK,
        lineWidth: 2.4,
        seed: 99
      });
      ctx.fillStyle = INK;
      ctx.font = 'bold 17px Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${bonus}`, half + 6, -half - 3);
    }

    ctx.restore();
  }

  // Draw eyes helper based on mood
  function drawEyes(ctx, lx, rx, y, mood, seed) {
    if (mood === 'dizzy') {
      // X X eyes
      [[lx, y], [rx, y]].forEach(([ex, ey]) => {
        sketchLine(ctx, ex - 4, ey - 4, ex + 4, ey + 4, { lineWidth: 2.3, wobble: 0.4, seed });
        sketchLine(ctx, ex + 4, ey - 4, ex - 4, ey + 4, { lineWidth: 2.3, wobble: 0.4, seed: seed + 2 });
      });
      return;
    }
    if (mood === 'happy') {
      // Happy ^ ^ arches
      [[lx, y], [rx, y]].forEach(([ex, ey]) => {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ex, ey + 2, 5, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      });
      return;
    }

    const r = mood === 'panic' ? 5.8 : 4.6;
    sketchCircle(ctx, lx, y, r, { fill: '#fff', lineWidth: 2, wobble: 0.5, seed });
    sketchCircle(ctx, rx, y, r, { fill: '#fff', lineWidth: 2, wobble: 0.5, seed: seed + 3 });

    const jitterX = mood === 'panic' ? hash(boilTick() + seed) * 1.8 : 0.7;
    const pupilR = mood === 'panic' ? 2.0 : 2.5;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(lx + jitterX, y, pupilR, 0, Math.PI * 2);
    ctx.arc(rx + jitterX, y, pupilR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw any of the 6 hand-drawn characters!
  function drawCharacter(ctx, charId, x, y, scale = 1, state = {}) {
    const char = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
    const t = state.time !== undefined ? state.time : performance.now() / 1000;
    const moving = state.moving || false;
    const mood = state.mood || 'normal';
    const facing = state.facing || 1;
    const seed = state.seed || 1;

    const bounce = moving ? Math.abs(Math.sin(t * 14)) * 5 : Math.sin(t * 3.2 + seed) * 2;
    const legSwing = moving ? Math.sin(t * 16) * 7 : 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Ground pencil shadow
    if (state.shadow !== false) {
      ctx.fillStyle = 'rgba(34, 37, 42, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 26, 20, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, -bounce);
    ctx.scale(facing, 1);

    // Stick legs (except ghost which floats!)
    if (char.id !== 'ghost') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      // Left leg
      ctx.beginPath();
      ctx.moveTo(-8, 14);
      ctx.lineTo(-9 - legSwing * 0.5, 25);
      ctx.lineTo(-14 - legSwing * 0.5, 25);
      ctx.stroke();
      // Right leg
      ctx.beginPath();
      ctx.moveTo(8, 14);
      ctx.lineTo(9 + legSwing * 0.5, 25);
      ctx.lineTo(14 + legSwing * 0.5, 25);
      ctx.stroke();
    }

    // ---- CHARACTER BODIES ----
    if (char.id === 'cat') {
      // Curvy spring tail
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      const tailWag = Math.sin(t * 6 + seed) * 5;
      ctx.moveTo(-16, 10);
      ctx.quadraticCurveTo(-30, 2 + tailWag, -25, -10 + tailWag);
      ctx.stroke();

      // Ears
      ctx.fillStyle = char.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      [[-15, -14, -19, -31, -4, -20], [15, -14, 19, -31, 4, -20]].forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Chubby cat head/body
      sketchCircle(ctx, 0, -2, 20, { fill: char.color, seed });
      drawEyes(ctx, -7, 7, -6, mood, seed);

      // Whiskers & crooked grin
      sketchLine(ctx, -16, -2, -26, -5, { lineWidth: 1.8, seed: 1 });
      sketchLine(ctx, -16, 2, -26, 4, { lineWidth: 1.8, seed: 2 });
      sketchLine(ctx, 16, -2, 26, -5, { lineWidth: 1.8, seed: 3 });
      sketchLine(ctx, 16, 2, 26, 4, { lineWidth: 1.8, seed: 4 });

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (mood === 'panic') {
        ctx.arc(0, 6, 4.5, 0, Math.PI * 2);
      } else {
        ctx.moveTo(-6, 4);
        ctx.quadraticCurveTo(-3, 8, 0, 4);
        ctx.quadraticCurveTo(3, 8, 7, 3);
      }
      ctx.stroke();
    } else if (char.id === 'cactus') {
      // Terracotta pot bottom
      ctx.fillStyle = '#e88d5a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-15, 4);
      ctx.lineTo(15, 4);
      ctx.lineTo(12, 17);
      ctx.lineTo(-12, 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cactus arms
      sketchRoundRect(ctx, -25, -13, 11, 8, 4, { fill: char.color, seed: seed + 4 });
      sketchRoundRect(ctx, 14, -17, 11, 8, 4, { fill: char.color, seed: seed + 5 });

      // Main cactus body
      sketchRoundRect(ctx, -14, -26, 28, 31, 13, { fill: char.color, seed });

      // Prickly pencil spikes
      [[-15, -20, -19, -23], [15, -22, 19, -25], [-15, -6, -19, -7], [15, -7, 19, -8]].forEach(([a, b, c, d]) => {
        sketchLine(ctx, a, b, c, d, { lineWidth: 1.8, wobble: 0.4 });
      });

      // Little pink flower on head
      sketchCircle(ctx, 0, -29, 5.5, { fill: '#ff8fab', lineWidth: 2, seed: 8 });

      drawEyes(ctx, -6, 6, -13, mood, seed);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (mood === 'panic') ctx.arc(0, -4, 4, 0, Math.PI * 2);
      else ctx.arc(0, -6, 5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (char.id === 'dino') {
      // Tail & back spikes
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      [[-15, -18], [-17, -9], [-16, 0]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4);
        ctx.lineTo(sx - 8, sy);
        ctx.lineTo(sx, sy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Chubby dino body + snout
      sketchCircle(ctx, -2, 0, 19, { fill: char.color, seed });
      sketchRoundRect(ctx, 2, -18, 20, 15, 7, { fill: char.color, seed: seed + 2 });

      // Tiny T-rex arms
      sketchLine(ctx, 11, 4, 19, 1, { lineWidth: 2.6, seed: 3 });
      sketchLine(ctx, 19, 1, 18, 5, { lineWidth: 2.2, seed: 4 });

      drawEyes(ctx, -3, 7, -12, mood, seed);

      // Cute fang tooth
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(10, -3);
      ctx.lineTo(13, 3);
      ctx.lineTo(16, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (char.id === 'ghost') {
      // Wavy floating ghost sheet
      const wave = Math.sin(t * 7 + seed) * 2.5;
      ctx.fillStyle = char.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.7;
      ctx.beginPath();
      ctx.arc(0, -7, 19, Math.PI, 0);
      ctx.lineTo(19, 16);
      ctx.quadraticCurveTo(13, 10 + wave, 7, 17);
      ctx.quadraticCurveTo(0, 10 - wave, -7, 17);
      ctx.quadraticCurveTo(-13, 10 + wave, -19, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Backwards doodle cap
      sketchRoundRect(ctx, -15, -28, 26, 9, 4, { fill: '#ff8fab', seed: 11 });
      sketchLine(ctx, -15, -21, -26, -20, { lineWidth: 3.5 });

      drawEyes(ctx, -6, 7, -8, mood, seed);

      // Cheeky stuck-out tongue
      ctx.fillStyle = '#ff6b6b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(2, 3, 4.8, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (char.id === 'robot') {
      // Spring antenna + glowing bulb
      sketchLine(ctx, 0, -20, -3, -27, { lineWidth: 2.2 });
      sketchLine(ctx, -3, -27, 3, -31, { lineWidth: 2.2 });
      sketchCircle(ctx, 1, -34, 4.5, { fill: '#ffe066', lineWidth: 2 });

      // Ear bolts
      sketchRoundRect(ctx, -23, -10, 5, 10, 2, { fill: '#adb5bd' });
      sketchRoundRect(ctx, 18, -10, 5, 10, 2, { fill: '#adb5bd' });

      // Boxy cardboard head/body
      sketchRoundRect(ctx, -18, -20, 36, 36, 7, { fill: char.color, seed });
      // Inner screen visor
      sketchRoundRect(ctx, -13, -14, 26, 15, 4, { fill: '#e7f5ff', lineWidth: 2 });

      drawEyes(ctx, -6, 6, -7, mood, seed);

      // Zig-zag robot mouth
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(-3, 6);
      ctx.lineTo(2, 10);
      ctx.lineTo(8, 7);
      ctx.stroke();
    } else if (char.id === 'frog') {
      // Wide froggy body
      sketchCircle(ctx, 0, 1, 20, { fill: char.color, seed });

      // Big popped eyes on top of head
      sketchCircle(ctx, -10, -18, 8.5, { fill: char.color, seed: seed + 1 });
      sketchCircle(ctx, 10, -18, 8.5, { fill: char.color, seed: seed + 2 });
      drawEyes(ctx, -10, 10, -18, mood, seed);

      // Rosy cheeks
      ctx.fillStyle = 'rgba(255, 135, 135, 0.55)';
      ctx.beginPath();
      ctx.arc(-12, 2, 4.2, 0, Math.PI * 2);
      ctx.arc(12, 2, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Big goofy frog smile
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (mood === 'panic') {
        ctx.arc(0, 4, 5, 0, Math.PI * 2);
      } else {
        ctx.arc(0, -1, 11, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();
    }

    ctx.scale(facing, 1); // unflip for overhead props/labels

    // Golden Crown if leader or winner
    if (state.crown) {
      ctx.save();
      ctx.translate(0, -37);
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-11, 6);
      ctx.lineTo(-13, -6);
      ctx.lineTo(-5, 0);
      ctx.lineTo(0, -9);
      ctx.lineTo(5, 0);
      ctx.lineTo(13, -6);
      ctx.lineTo(11, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Sizzling cartoon bomb overhead (for Hot Bomb mini-game!)
    if (state.hasBomb) {
      const pulse = 1 + Math.sin(t * 18) * 0.09;
      ctx.save();
      ctx.translate(0, -44);
      ctx.scale(pulse, pulse);
      sketchCircle(ctx, 0, 0, 14, { fill: '#2b2f36', stroke: INK, lineWidth: 2.5 });
      // Fuse + spark
      ctx.strokeStyle = '#c97a3e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(6, -11);
      ctx.quadraticCurveTo(14, -18, 17, -14);
      ctx.stroke();
      sketchStar(ctx, 18, -15, 7, 3, state.bombUrgent ? '#ff4d4f' : '#ffd43b', Math.floor(t * 20));
      ctx.restore();
    }

    // Player tag badge (P1..P4)
    if (state.label) {
      ctx.save();
      const badgeY = state.hasBomb ? -68 : (state.crown ? -54 : -40);
      sketchRoundRect(ctx, -18, badgeY - 10, 36, 18, 6, {
        fill: state.labelColor || '#fff',
        lineWidth: 2
      });
      ctx.fillStyle = INK;
      ctx.font = 'bold 12px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.label, 0, badgeY - 1);
      ctx.restore();
    }

    ctx.restore();
  }

  return {
    INK,
    CHARACTERS,
    hash,
    boilTick,
    drawNotebookPage,
    sketchLine,
    sketchCircle,
    sketchRoundRect,
    sketchStar,
    drawPaperDice,
    drawCharacter
  };
})();
