// Hand-drawn Sketchbook Canvas Renderer & 10 Family Doodle Characters
const Sketch = (() => {
  const INK = '#22252a';

  // 10 funny hand-drawn notebook characters (plenty for a 7-8 person family!)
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
    },
    {
      id: 'dog',
      name: 'Пёсель Шарик',
      color: '#ffd8a8',
      accent: '#d9822b',
      quirk: 'Виляет хвостом быстрее всех в семье!'
    },
    {
      id: 'owl',
      name: 'Сова Умник',
      color: '#66d9e8',
      accent: '#ffe066',
      quirk: 'Знает ответы на все вопросы викторины'
    },
    {
      id: 'donut',
      name: 'Пончик Глазурь',
      color: '#faa2c1',
      accent: '#f3d9fa',
      quirk: 'Сладкий чемпион с цветной посыпкой'
    },
    {
      id: 'shark',
      name: 'Акула Бульк',
      color: '#91a7ff',
      accent: '#e7f5ff',
      quirk: 'Улыбается во все тридцать два зуба!'
    }
  ];

  function hash(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function boilTick(timeSec = performance.now() / 1000) {
    return Math.floor(timeSec * 8);
  }

  function drawNotebookPage(ctx, w, h, opts = {}) {
    const doubleSpread = opts.doubleSpread !== false;

    ctx.fillStyle = '#fcfaf2';
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(205,190,155,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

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

  function drawPaperDice(ctx, cx, cy, size, value = 6, angle = 0, bonus = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const half = size / 2;
    const depth = size * 0.18;

    ctx.fillStyle = 'rgba(34, 37, 42, 0.2)';
    ctx.beginPath();
    ctx.roundRect(-half + 6, -half + 10, size + depth * 0.7, size + depth * 0.5, 12);
    ctx.fill();

    ctx.fillStyle = '#e9e0c9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(half, -half + 4);
    ctx.lineTo(half + depth, -half - depth * 0.5 + 4);
    ctx.lineTo(half + depth, half - depth * 0.5);
    ctx.lineTo(half, half);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f3ebd6';
    ctx.beginPath();
    ctx.moveTo(-half + 4, -half);
    ctx.lineTo(-half + depth + 4, -half - depth * 0.5);
    ctx.lineTo(half + depth, -half - depth * 0.5 + 4);
    ctx.lineTo(half, -half + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    sketchRoundRect(ctx, -half, -half, size, size, 12, {
      fill: '#fffef8',
      stroke: INK,
      lineWidth: 3.2,
      seed: 42 + value
    });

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

  function drawEyes(ctx, lx, rx, y, mood, seed) {
    if (mood === 'dizzy') {
      [[lx, y], [rx, y]].forEach(([ex, ey]) => {
        sketchLine(ctx, ex - 4, ey - 4, ex + 4, ey + 4, { lineWidth: 2.3, wobble: 0.4, seed });
        sketchLine(ctx, ex + 4, ey - 4, ex - 4, ey + 4, { lineWidth: 2.3, wobble: 0.4, seed: seed + 2 });
      });
      return;
    }
    if (mood === 'happy') {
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

  // Draw any of the 10 hand-drawn family characters!
  function drawCharacter(ctx, charId, x, y, scale = 1, state = {}) {
    const char = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
    const t = state.time !== undefined ? state.time : performance.now() / 1000;
    const moving = state.moving || false;
    const mood = state.mood || 'normal';
    const facing = state.facing || 1;
    const seed = state.seed || 1;
    const waveJump = state.waveJump || 0; // extra jump when player taps "Wave!" on phone

    const bounce = (moving ? Math.abs(Math.sin(t * 14)) * 5 : Math.sin(t * 3.2 + seed) * 2) + waveJump;
    const legSwing = moving ? Math.sin(t * 16) * 7 : 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (state.shadow !== false) {
      ctx.fillStyle = 'rgba(34, 37, 42, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 26, 20, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, -bounce);
    ctx.scale(facing, 1);

    if (char.id !== 'ghost') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, 14);
      ctx.lineTo(-9 - legSwing * 0.5, 25);
      ctx.lineTo(-14 - legSwing * 0.5, 25);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(8, 14);
      ctx.lineTo(9 + legSwing * 0.5, 25);
      ctx.lineTo(14 + legSwing * 0.5, 25);
      ctx.stroke();
    }

    // ---- 10 CHARACTER BODIES ----
    if (char.id === 'cat') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      const tailWag = Math.sin(t * 6 + seed) * 5;
      ctx.moveTo(-16, 10);
      ctx.quadraticCurveTo(-30, 2 + tailWag, -25, -10 + tailWag);
      ctx.stroke();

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

      sketchCircle(ctx, 0, -2, 20, { fill: char.color, seed });
      drawEyes(ctx, -7, 7, -6, mood, seed);

      sketchLine(ctx, -16, -2, -26, -5, { lineWidth: 1.8, seed: 1 });
      sketchLine(ctx, -16, 2, -26, 4, { lineWidth: 1.8, seed: 2 });
      sketchLine(ctx, 16, -2, 26, -5, { lineWidth: 1.8, seed: 3 });
      sketchLine(ctx, 16, 2, 26, 4, { lineWidth: 1.8, seed: 4 });

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (mood === 'panic') ctx.arc(0, 6, 4.5, 0, Math.PI * 2);
      else {
        ctx.moveTo(-6, 4);
        ctx.quadraticCurveTo(-3, 8, 0, 4);
        ctx.quadraticCurveTo(3, 8, 7, 3);
      }
      ctx.stroke();
    } else if (char.id === 'cactus') {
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

      sketchRoundRect(ctx, -25, -13, 11, 8, 4, { fill: char.color, seed: seed + 4 });
      sketchRoundRect(ctx, 14, -17, 11, 8, 4, { fill: char.color, seed: seed + 5 });
      sketchRoundRect(ctx, -14, -26, 28, 31, 13, { fill: char.color, seed });

      [[-15, -20, -19, -23], [15, -22, 19, -25], [-15, -6, -19, -7], [15, -7, 19, -8]].forEach(([a, b, c, d]) => {
        sketchLine(ctx, a, b, c, d, { lineWidth: 1.8, wobble: 0.4 });
      });

      sketchCircle(ctx, 0, -29, 5.5, { fill: '#ff8fab', lineWidth: 2, seed: 8 });
      drawEyes(ctx, -6, 6, -13, mood, seed);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (mood === 'panic') ctx.arc(0, -4, 4, 0, Math.PI * 2);
      else ctx.arc(0, -6, 5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (char.id === 'dino') {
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

      sketchCircle(ctx, -2, 0, 19, { fill: char.color, seed });
      sketchRoundRect(ctx, 2, -18, 20, 15, 7, { fill: char.color, seed: seed + 2 });
      sketchLine(ctx, 11, 4, 19, 1, { lineWidth: 2.6, seed: 3 });
      sketchLine(ctx, 19, 1, 18, 5, { lineWidth: 2.2, seed: 4 });
      drawEyes(ctx, -3, 7, -12, mood, seed);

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

      sketchRoundRect(ctx, -15, -28, 26, 9, 4, { fill: '#ff8fab', seed: 11 });
      sketchLine(ctx, -15, -21, -26, -20, { lineWidth: 3.5 });
      drawEyes(ctx, -6, 7, -8, mood, seed);

      ctx.fillStyle = '#ff6b6b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(2, 3, 4.8, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (char.id === 'robot') {
      sketchLine(ctx, 0, -20, -3, -27, { lineWidth: 2.2 });
      sketchLine(ctx, -3, -27, 3, -31, { lineWidth: 2.2 });
      sketchCircle(ctx, 1, -34, 4.5, { fill: '#ffe066', lineWidth: 2 });
      sketchRoundRect(ctx, -23, -10, 5, 10, 2, { fill: '#adb5bd' });
      sketchRoundRect(ctx, 18, -10, 5, 10, 2, { fill: '#adb5bd' });
      sketchRoundRect(ctx, -18, -20, 36, 36, 7, { fill: char.color, seed });
      sketchRoundRect(ctx, -13, -14, 26, 15, 4, { fill: '#e7f5ff', lineWidth: 2 });
      drawEyes(ctx, -6, 6, -7, mood, seed);

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(-3, 6);
      ctx.lineTo(2, 10);
      ctx.lineTo(8, 7);
      ctx.stroke();
    } else if (char.id === 'frog') {
      sketchCircle(ctx, 0, 1, 20, { fill: char.color, seed });
      sketchCircle(ctx, -10, -18, 8.5, { fill: char.color, seed: seed + 1 });
      sketchCircle(ctx, 10, -18, 8.5, { fill: char.color, seed: seed + 2 });
      drawEyes(ctx, -10, 10, -18, mood, seed);

      ctx.fillStyle = 'rgba(255, 135, 135, 0.55)';
      ctx.beginPath();
      ctx.arc(-12, 2, 4.2, 0, Math.PI * 2);
      ctx.arc(12, 2, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (mood === 'panic') ctx.arc(0, 4, 5, 0, Math.PI * 2);
      else ctx.arc(0, -1, 11, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (char.id === 'dog') {
      // Wagging puppy tail
      const wag = Math.sin(t * 14 + seed) * 6;
      sketchLine(ctx, -17, 6, -27, -4 + wag, { lineWidth: 4, seed: 3 });

      // Floppy brown puppy ears
      sketchRoundRect(ctx, -23, -16, 9, 20, 4, { fill: '#c97a3e', seed: 1 });
      sketchRoundRect(ctx, 14, -16, 9, 20, 4, { fill: '#c97a3e', seed: 2 });

      // Puppy head
      sketchCircle(ctx, 0, -2, 19.5, { fill: char.color, seed });
      drawEyes(ctx, -7, 7, -7, mood, seed);

      // Cute black nose + happy tongue
      sketchCircle(ctx, 0, 1, 3.8, { fill: INK, lineWidth: 1.5 });
      ctx.fillStyle = '#ff8787';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 7, 4.2, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (char.id === 'owl') {
      // Little wings
      sketchRoundRect(ctx, -24, -6, 8, 16, 4, { fill: '#3bc9db', seed: 4 });
      sketchRoundRect(ctx, 16, -6, 8, 16, 4, { fill: '#3bc9db', seed: 5 });

      // Plump owl body
      sketchCircle(ctx, 0, -2, 20, { fill: char.color, seed });
      // Ear tufts
      sketchLine(ctx, -13, -19, -18, -28, { lineWidth: 3 });
      sketchLine(ctx, 13, -19, 18, -28, { lineWidth: 3 });

      // Big round professor glasses!
      sketchCircle(ctx, -8, -6, 8, { fill: '#fff', lineWidth: 2.4 });
      sketchCircle(ctx, 8, -6, 8, { fill: '#fff', lineWidth: 2.4 });
      sketchLine(ctx, -1, -6, 1, -6, { lineWidth: 2.4 });
      drawEyes(ctx, -8, 8, -6, mood, seed);

      // Golden beak
      ctx.fillStyle = '#fab005';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, 1);
      ctx.lineTo(4, 1);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (char.id === 'donut') {
      // Outer golden dough ring + pink frosting
      sketchCircle(ctx, 0, -2, 21, { fill: '#f0b27a', seed });
      sketchCircle(ctx, 0, -3, 18, { fill: char.color, lineWidth: 2, seed: seed + 1 });
      // Donut hole center
      sketchCircle(ctx, 0, 2, 5.2, { fill: '#fcfaf2', lineWidth: 2, seed: seed + 2 });

      // Colorful sprinkles!
      sketchLine(ctx, -11, -13, -7, -15, { stroke: '#ffd43b', lineWidth: 2.6 });
      sketchLine(ctx, 8, -14, 12, -11, { stroke: '#4dabf7', lineWidth: 2.6 });
      sketchLine(ctx, -13, 4, -10, 8, { stroke: '#69db7c', lineWidth: 2.6 });
      sketchLine(ctx, 11, 5, 14, 2, { stroke: '#fff', lineWidth: 2.6 });

      drawEyes(ctx, -7, 7, -7, mood, seed);
    } else if (char.id === 'shark') {
      // Dorsal fin on top & tail fin
      ctx.fillStyle = char.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, -20);
      ctx.lineTo(2, -33);
      ctx.lineTo(10, -19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      sketchCircle(ctx, 0, -1, 20, { fill: char.color, seed });
      // White shark belly
      ctx.fillStyle = '#edf2ff';
      ctx.beginPath();
      ctx.arc(1, 5, 13, 0, Math.PI);
      ctx.fill();

      drawEyes(ctx, -7, 8, -8, mood, seed);

      // Big toothy grin!
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(1, 2, 9, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      sketchLine(ctx, -4, 4, -2, 8, { lineWidth: 1.6 });
      sketchLine(ctx, 1, 4, 1, 9, { lineWidth: 1.6 });
      sketchLine(ctx, 6, 4, 4, 8, { lineWidth: 1.6 });
    }

    ctx.scale(facing, 1);

    // Golden Crown
    if (state.crown) {
      ctx.save();
      ctx.translate(0, -38);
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

    // Sizzling cartoon bomb overhead
    if (state.hasBomb) {
      const pulse = 1 + Math.sin(t * 18) * 0.09;
      ctx.save();
      ctx.translate(0, -45);
      ctx.scale(pulse, pulse);
      sketchCircle(ctx, 0, 0, 14, { fill: '#2b2f36', stroke: INK, lineWidth: 2.5 });
      ctx.strokeStyle = '#c97a3e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(6, -11);
      ctx.quadraticCurveTo(14, -18, 17, -14);
      ctx.stroke();
      sketchStar(ctx, 18, -15, 7, 3, state.bombUrgent ? '#ff4d4f' : '#ffd43b', Math.floor(t * 20));
      ctx.restore();
    }

    // Player Name Tag Badge (auto-widens for real family names like "Мама", "Дедушка"!)
    if (state.label) {
      ctx.save();
      ctx.font = 'bold 12px Pangolin, sans-serif';
      const textW = ctx.measureText(state.label).width;
      const bw = Math.max(36, Math.min(108, textW + 14));
      const badgeY = state.hasBomb ? -70 : (state.crown ? -55 : -41);
      sketchRoundRect(ctx, -bw / 2, badgeY - 10, bw, 19, 6, {
        fill: state.labelColor || '#fff',
        lineWidth: 2
      });
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.label, 0, badgeY - 0.5);
      ctx.restore();
    }

    // Live Emoji Reaction Speech Bubble sent from Phone!
    if (state.reactionEmoji) {
      ctx.save();
      const ry = state.hasBomb ? -98 : -74;
      sketchCircle(ctx, 18, ry, 17, {
        fill: '#fff',
        shadow: true,
        lineWidth: 2.2
      });
      ctx.font = '19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.reactionEmoji, 18, ry + 1);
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
