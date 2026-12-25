// Family Party Mini-Games Engine (Supports 2-8 Players via Phones, Keyboard & Bots!)
const MiniGames = (() => {
  const W = 1200;
  const H = 720;

  const CONTROL_SCHEMES = [
    {
      label: 'W A S D',
      rollHint: 'Пробел / W',
      up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'],
      roll: ['Space', 'KeyW'],
      quizKeys: ['Digit1', 'Digit2', 'Digit3', 'Digit4']
    },
    {
      label: 'Стрелки ↑←↓→',
      rollHint: 'Enter / ↑',
      up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'],
      roll: ['Enter', 'ArrowUp'],
      quizKeys: ['KeyU', 'KeyI', 'KeyO', 'KeyP']
    },
    {
      label: 'I J K L',
      rollHint: 'I',
      up: ['KeyI'], down: ['KeyK'], left: ['KeyJ'], right: ['KeyL'],
      roll: ['KeyI'],
      quizKeys: []
    },
    {
      label: 'T F G H / Num 8456',
      rollHint: 'T / Num8',
      up: ['KeyT', 'Numpad8'], down: ['KeyG', 'Numpad5'], left: ['KeyF', 'Numpad4'], right: ['KeyH', 'Numpad6'],
      roll: ['KeyT', 'Numpad8'],
      quizKeys: []
    }
  ];

  // 5 Diverse Family Mini-Games (Answers + Actions + Arena Survival!)
  const CATALOG = [
    {
      id: 'family_quiz',
      icon: '🧠',
      controlType: 'quiz',
      title: 'Семейная Викторина!',
      desc: 'На экране — 3 весёлых вопроса для всей семьи! Выбирай правильный ответ (А, Б, В или Г) на своём телефоне быстрее остальных!'
    },
    {
      id: 'balloon_pump',
      icon: '🎈',
      controlType: 'tapper',
      title: 'Надуй Шарик!',
      desc: 'Быстро жми кнопку на телефоне, чтобы надуть свой шар до 100%! Но когда просыпается Кактус (СТОП!) — замри, иначе иголка сдует воздух!'
    },
    {
      id: 'hot_bomb',
      icon: '💣',
      controlType: 'joystick',
      title: 'Горячая Бомба!',
      desc: 'Управляй героем с джойстика на телефоне! Если у тебя в руках бомба — догони любого соперника и столкнись с ним до взрыва!'
    },
    {
      id: 'falling_tiles',
      icon: '🧽',
      controlType: 'joystick',
      title: 'Ластик-Лава!',
      desc: 'Бумажные стикеры под ногами стираются ластиком и падают в красную маркерную лаву! Бегай джойстиком, толкай соперников и выживи последним!'
    },
    {
      id: 'bomb_rain',
      icon: '💥',
      controlType: 'joystick',
      title: 'Бомбовый Шторм!',
      desc: 'С неба падают круглые и крестовые бомбы-кляксы! У каждого героя 2 сердечка — уворачивайся от теней и ударных волн!'
    }
  ];

  // Rich bank of 36 fun Russian family trivia questions for all ages!
  const QUIZ_BANK = [
    { q: 'Какое животное спит стоя и видит цветные сны?', opts: ['Лошадь', 'Ёжик', 'Крокодил', 'Пингвин'], ans: 0 },
    { q: 'Сколько цветов в классической радуге?', opts: ['Пять', 'Шесть', 'Семь', 'Восемь'], ans: 2 },
    { q: 'Какая планета Солнечной системы знаменита своими кольцами?', opts: ['Марс', 'Сатурн', 'Венера', 'Меркурий'], ans: 1 },
    { q: 'Кто из героев мультфильмов говорил: «Ребята, давайте жить дружно!»?', opts: ['Кот Матроскин', 'Кот Леопольд', 'Винни-Пух', 'Чебурашка'], ans: 1 },
    { q: 'Какая птица умеет летать хвостом вперёд?', opts: ['Колибри', 'Ласточка', 'Фламинго', 'Тукан'], ans: 0 },
    { q: 'Из чего делают настоящий марципан?', opts: ['Из кокоса', 'Из миндаля', 'Из фундука', 'Из тыквы'], ans: 1 },
    { q: 'У какого морского обитателя три сердца?', opts: ['У дельфина', 'У морской звезды', 'У осьминога', 'У краба'], ans: 2 },
    { q: 'Какой океан самый большой на Земле?', opts: ['Атлантический', 'Индийский', 'Северный Ледовитый', 'Тихий'], ans: 3 },
    { q: 'Что теряет лось каждую зиму?', opts: ['Хвост', 'Рога', 'Копыта', 'Совесть'], ans: 1 },
    { q: 'Какой фрукт или ягода с точки зрения ботаники — это банан?', opts: ['Ягода', 'Орех', 'Корнеплод', 'Гриб'], ans: 0 },
    { q: 'Сколько ног у паука?', opts: ['Шесть', 'Восемь', 'Десять', 'Двенадцать'], ans: 1 },
    { q: 'Какой металл остаётся жидким при комнатной температуре?', opts: ['Олово', 'Серебро', 'Ртуть', 'Титан'], ans: 2 },
    { q: 'В какой стране придумали пиццу «Маргарита»?', opts: ['Франция', 'Испания', 'Греция', 'Италия'], ans: 3 },
    { q: 'Кто быстрее всех бегает по суше?', opts: ['Лев', 'Гепард', 'Страус', 'Кенгуру'], ans: 1 },
    { q: 'Какой музыкальный инструмент был у крокодила Гены?', opts: ['Гитара', 'Балалайка', 'Гармошка', 'Скрипка'], ans: 2 },
    { q: 'Сколько минут в двух с половиной часах?', opts: ['120 минут', '140 минут', '150 минут', '165 минут'], ans: 2 },
    { q: 'Какого цвета кровь у осьминога?', opts: ['Голубая', 'Зелёная', 'Жёлтая', 'Прозрачная'], ans: 0 },
    { q: 'Что измеряют в децибелах?', opts: ['Скорость ветра', 'Громкость звука', 'Яркость света', 'Давление воды'], ans: 1 },
    { q: 'Какая ягода самая крупная в мире по размеру плода?', opts: ['Клубника', 'Арбуз (тыквина)', 'Вишня', 'Малина'], ans: 1 },
    { q: 'Кто нарисовал «Мону Лизу»?', opts: ['Пикассо', 'Ван Гог', 'Леонардо да Винчи', 'Микеланджело'], ans: 2 },
    { q: 'Какое дерево остаётся зелёным зимой, но сбрасывает иголки только лиственница — а кто НЕ сбрасывает?', opts: ['Берёза', 'Сосна', 'Липа', 'Клён'], ans: 1 },
    { q: 'Сколько клеток на стандартной шахматной доске?', opts: ['36', '49', '64', '81'], ans: 2 },
    { q: 'Где у кузнечика находятся «уши» (органы слуха)?', opts: ['На усиках', 'На передних лапках', 'На крыльях', 'На хвосте'], ans: 1 },
    { q: 'Какой газ делает газировку пузырьковой?', opts: ['Кислород', 'Гелий', 'Углекислый газ', 'Азот'], ans: 2 },
    { q: 'Кто потерял хрустальную туфельку на балу?', opts: ['Рапунцель', 'Золушка', 'Белоснежка', 'Русалочка'], ans: 1 },
    { q: 'Какой материк самый холодный на планете?', opts: ['Австралия', 'Евразия', 'Антарктида', 'Южная Америка'], ans: 2 },
    { q: 'Чем питается большая панда почти весь день?', opts: ['Эвкалиптом', 'Бамбуком', 'Бананами', 'Орехами'], ans: 1 },
    { q: 'Сколько струн у классической гитары?', opts: ['4', '5', '6', '7'], ans: 2 },
    { q: 'Какое животное строит плотины на реках?', opts: ['Выдра', 'Бобр', 'Барсук', 'Енот'], ans: 1 },
    { q: 'Какая планета ближе всех к Солнцу?', opts: ['Венера', 'Марс', 'Меркурий', 'Юпитер'], ans: 2 }
  ];

  let usedQuizIndices = new Set();

  function pickQuizQuestions(count = 3) {
    if (usedQuizIndices.size + count > QUIZ_BANK.length) {
      usedQuizIndices.clear();
    }
    const avail = QUIZ_BANK.map((_, i) => i).filter((i) => !usedQuizIndices.has(i));
    const picked = [];
    for (let k = 0; k < count && avail.length > 0; k++) {
      const r = Math.floor(Math.random() * avail.length);
      const idx = avail.splice(r, 1)[0];
      usedQuizIndices.add(idx);
      picked.push(QUIZ_BANK[idx]);
    }
    return picked;
  }

  const keysDown = new Set();
  let activeSessionRef = null;

  window.addEventListener('keydown', (e) => {
    const isFirstPress = !keysDown.has(e.code);
    keysDown.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (document.activeElement && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
      }
    }

    // Keyboard support for Quiz & Tapper for local slots!
    if (isFirstPress && activeSessionRef && activeSessionRef.phase === 'play') {
      activeSessionRef.actors.forEach((a) => {
        if (a.player.controlMode !== 'local') return;
        const sch = CONTROL_SCHEMES[a.player.localKeyIdx || 0];
        if (!sch) return;
        if (activeSessionRef.gameId === 'balloon_pump') {
          if (sch.roll.includes(e.code) || sch.up.includes(e.code)) {
            handleRemoteInput(activeSessionRef, a.player.id, { type: 'rapid_tap' });
          }
        } else if (activeSessionRef.gameId === 'family_quiz') {
          const qi = (sch.quizKeys || []).indexOf(e.code);
          if (qi >= 0) {
            handleRemoteInput(activeSessionRef, a.player.id, {
              type: 'quiz_answer',
              qIndex: activeSessionRef.quizIdx,
              answerIdx: qi
            });
          }
        }
      });
    }
  });

  window.addEventListener('keyup', (e) => {
    keysDown.delete(e.code);
  });

  function getKeyboardMoveVector(localKeyIdx) {
    const scheme = CONTROL_SCHEMES[localKeyIdx] || CONTROL_SCHEMES[0];
    let dx = 0;
    let dy = 0;
    if (scheme.left.some((k) => keysDown.has(k))) dx -= 1;
    if (scheme.right.some((k) => keysDown.has(k))) dx += 1;
    if (scheme.up.some((k) => keysDown.has(k))) dy -= 1;
    if (scheme.down.some((k) => keysDown.has(k))) dy += 1;
    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }
    return { dx, dy };
  }

  // Draw preview doodle on Mini-Game Intro modal
  function drawPreview(canvas, gameId) {
    const ctx = canvas.getContext('2d');
    const pw = canvas.width;
    const ph = canvas.height;
    Sketch.drawNotebookPage(ctx, pw, ph, { doubleSpread: false });

    const t = performance.now() / 1000;
    if (gameId === 'family_quiz') {
      const cols = ['#ffe066', '#74c0fc', '#8ce99a', '#ff8fab'];
      ['А', 'Б', 'В', 'Г'].forEach((lettr, i) => {
        Sketch.sketchRoundRect(ctx, 35 + i * 80, 32, 68, 42, 10, { fill: cols[i], shadow: true });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 20px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lettr, 69 + i * 80, 59);
      });
      Sketch.drawCharacter(ctx, 'owl', 135, 124, 0.9, { time: t, mood: 'happy' });
      Sketch.drawCharacter(ctx, 'dog', 245, 124, 0.9, { time: t, moving: true });
    } else if (gameId === 'balloon_pump') {
      Sketch.sketchCircle(ctx, 115, 58, 28 + Math.sin(t * 6) * 4, { fill: '#ff8fab', shadow: true });
      Sketch.sketchLine(ctx, 115, 86, 115, 105, { lineWidth: 2 });
      Sketch.drawCharacter(ctx, 'cat', 115, 126, 0.82, { time: t, moving: true });

      Sketch.sketchRoundRect(ctx, 215, 36, 120, 44, 10, { fill: '#ff6b6b', shadow: true });
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 17px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛑 СТОП!', 275, 63);
      Sketch.drawCharacter(ctx, 'cactus', 275, 124, 0.88, { time: t, mood: 'panic' });
    } else if (gameId === 'hot_bomb') {
      Sketch.drawCharacter(ctx, 'cat', 125, 112, 0.92, {
        time: t, moving: true, mood: 'panic', hasBomb: true, bombUrgent: true, facing: 1
      });
      Sketch.sketchLine(ctx, 165, 105, 225, 105, { dash: [5, 5], lineWidth: 2.5 });
      Sketch.drawCharacter(ctx, 'dino', 265, 112, 0.92, {
        time: t, moving: true, mood: 'panic', facing: 1
      });
    } else if (gameId === 'falling_tiles') {
      ctx.fillStyle = 'rgba(255, 107, 107, 0.25)';
      ctx.fillRect(0, 125, pw, 45);
      const cols = ['#fff3bf', '#d0bfff', '#8ce99a', '#ffd8a8'];
      for (let i = 0; i < 4; i++) {
        if (i === 2) continue;
        Sketch.sketchRoundRect(ctx, 48 + i * 76, 108, 66, 26, 6, { fill: cols[i], shadow: true });
      }
      Sketch.drawCharacter(ctx, 'frog', 160, 86, 0.85, { time: t, moving: true });
      Sketch.drawCharacter(ctx, 'donut', 240, 98, 0.8, { time: t, mood: 'panic' });
    } else {
      Sketch.sketchCircle(ctx, 110, 130, 26, { fill: 'rgba(255, 77, 79, 0.22)', stroke: '#fa5252', lineWidth: 2 });
      Sketch.sketchCircle(ctx, 110, 62, 16, { fill: '#2b2f36', lineWidth: 2.4 });
      Sketch.sketchStar(ctx, 124, 46, 7, 3, '#ffd43b', 3);
      Sketch.sketchCircle(ctx, 275, 120, 22, { fill: '#ff922b', lineWidth: 2.4 });
      Sketch.drawCharacter(ctx, 'shark', 195, 112, 0.9, { time: t, moving: true, mood: 'panic' });
    }
  }

  // Create active mini-game runtime instance for 2..8 players!
  function createSession(gameId, players, onComplete) {
    const arena = { left: 74, top: 92, right: W - 74, bottom: H - 46 };
    const aw = arena.right - arena.left;
    const ah = arena.bottom - arena.top;
    const cx = (arena.left + arena.right) / 2;
    const cy = (arena.top + arena.bottom) / 2;

    // Symmetric ring spawn supporting up to 8 players!
    const actors = players.map((p, idx) => {
      const ang = (idx / players.length) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.cos(ang) * (aw * 0.32);
      const sy = cy + Math.sin(ang) * (ah * 0.31);
      return {
        player: p,
        idx,
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        remoteMove: { dx: 0, dy: 0 },
        r: players.length > 5 ? 19 : 22,
        alive: true,
        eliminatedAt: 0,
        hp: 2,
        invuln: 0,
        facing: Math.cos(ang) >= 0 ? -1 : 1,
        moving: false,
        score: 0,
        balloon: 0,
        finishedAt: null,
        quizChoice: -1,
        quizTime: 0,
        aiWanderAngle: Math.random() * Math.PI * 2,
        aiTimer: 0
      };
    });

    const meta = CATALOG.find((c) => c.id === gameId) || CATALOG[0];

    const session = {
      gameId,
      controlType: meta.controlType,
      title: meta.title,
      arena,
      actors,
      phase: 'countdown',
      countdown: 3.0,
      lastCountInt: 4,
      elapsed: 0,
      outroTimer: 0,
      particles: [],
      dirtyPhoneSync: true,
      // Hot bomb
      bombHolderIdx: -1,
      bombFuse: players.length >= 5 ? 7.2 : 8.4,
      bombMaxFuse: players.length >= 5 ? 7.2 : 8.4,
      bombPassCooldown: 0,
      lastTickSound: 0,
      respawnBombDelay: 0,
      obstacles: [],
      miniHazards: [],
      hazardSpawnTimer: 2.3,
      // Falling tiles (13x8 grid for up to 8 family members!)
      tilesGrid: [],
      tileCols: 13,
      tileRows: 8,
      tileW: 0,
      tileH: 0,
      autoDecayTimer: 5.5,
      // Bomb rain
      fallingBombs: [],
      blasts: [],
      bombSpawnTimer: 0.6,
      maxDuration: 30,
      // Family Quiz
      quizQuestions: [],
      quizIdx: 0,
      quizSubPhase: 'ask', // 'ask' | 'reveal'
      quizTimer: 11,
      // Balloon Pump
      lightState: 'green', // 'green' | 'warn' | 'red'
      lightTimer: 3.6,
      balloonMaxTime: 28,
      onComplete
    };

    if (gameId === 'hot_bomb') {
      session.bombHolderIdx = Math.floor(Math.random() * actors.length);
      session.obstacles = [
        { x: W / 2 - 210, y: H / 2 + 15, r: 32, color: '#ff8fab' },
        { x: W / 2 + 210, y: H / 2 + 15, r: 32, color: '#74c0fc' },
        { x: W / 2, y: H / 2 - 105, r: 28, color: '#ffe066' },
        { x: W / 2, y: H / 2 + 135, r: 28, color: '#8ce99a' }
      ];
    } else if (gameId === 'falling_tiles') {
      const padX = 20;
      const padY = 16;
      session.tileW = (aw - padX * 2) / session.tileCols;
      session.tileH = (ah - padY * 2) / session.tileRows;
      const palette = ['#fff3bf', '#d0bfff', '#b2f2bb', '#ffd8a8', '#a5d8ff', '#ffc9c9'];

      for (let r = 0; r < session.tileRows; r++) {
        for (let c = 0; c < session.tileCols; c++) {
          session.tilesGrid.push({
            r, c,
            x: arena.left + padX + c * session.tileW,
            y: arena.top + padY + r * session.tileH,
            w: session.tileW - 5,
            h: session.tileH - 5,
            color: palette[(r + c) % palette.length],
            state: 'solid',
            timer: 0.68
          });
        }
      }

      // Place up to 8 actors cleanly on distinct interior tiles!
      const startCells = [
        [1, 1], [11, 1], [1, 6], [11, 6],
        [6, 1], [6, 6], [3, 3], [9, 4]
      ];
      actors.forEach((a, i) => {
        const [cc, rr] = startCells[i % startCells.length];
        a.x = arena.left + padX + (cc + 0.5) * session.tileW - 2;
        a.y = arena.top + padY + (rr + 0.5) * session.tileH - 2;
      });
    } else if (gameId === 'family_quiz') {
      session.quizQuestions = pickQuizQuestions(3);
      session.quizIdx = 0;
      session.quizSubPhase = 'ask';
      session.quizTimer = 11.5;
    } else if (gameId === 'balloon_pump') {
      session.lightState = 'green';
      session.lightTimer = 3.5 + Math.random() * 1.5;
    }

    activeSessionRef = session;
    return session;
  }

  // Receive real-time phone controller input!
  function handleRemoteInput(session, playerId, payload) {
    if (!session) return;
    const actor = session.actors.find((a) => a.player.id === playerId);
    if (!actor) return;

    if (payload.type === 'move') {
      actor.remoteMove = {
        dx: Math.max(-1, Math.min(1, Number(payload.dx) || 0)),
        dy: Math.max(-1, Math.min(1, Number(payload.dy) || 0))
      };
    } else if (payload.type === 'quiz_answer' && session.gameId === 'family_quiz') {
      if (session.phase === 'play' && session.quizSubPhase === 'ask' && actor.quizChoice < 0) {
        const ans = Number(payload.answerIdx);
        if (ans >= 0 && ans <= 3) {
          actor.quizChoice = ans;
          actor.quizTime = session.quizTimer; // remaining time for speed bonus!
          SketchAudio.click();
        }
      }
    } else if (payload.type === 'rapid_tap' && session.gameId === 'balloon_pump') {
      if (session.phase !== 'play' || actor.finishedAt !== null) return;
      if (session.lightState === 'red') {
        // Penalty! Pricked by Cactus!
        actor.balloon = Math.max(0, actor.balloon - 9);
        actor.invuln = 0.55;
        SketchAudio.trap();
        spawnExplosionParticles(session, actor.x, actor.y - 60, '#ff6b6b', 8);
      } else {
        actor.balloon = Math.min(100, actor.balloon + 3.8);
        SketchAudio.hop(Math.floor(actor.balloon / 10));
        if (actor.balloon >= 100) {
          actor.balloon = 100;
          actor.finishedAt = session.elapsed;
          SketchAudio.bonus();
          spawnExplosionParticles(session, actor.x, actor.y - 90, '#ffd43b', 20);
          finishSession(session);
        }
      }
    }
  }

  function spawnExplosionParticles(session, x, y, color = '#ff6b6b', count = 16) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 80 + Math.random() * 200;
      session.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 4 + Math.random() * 7,
        color: i % 2 === 0 ? color : '#2b2f36',
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85
      });
    }
  }

  function computeBotInput(session, actor) {
    let dx = 0, dy = 0;
    actor.aiTimer -= 1 / 60;
    if (actor.aiTimer <= 0) {
      actor.aiTimer = 0.25 + Math.random() * 0.35;
      actor.aiWanderAngle += (Math.random() - 0.5) * 1.8;
    }

    if (session.gameId === 'hot_bomb') {
      const isHolder = session.bombHolderIdx === actor.idx;
      let nearest = null;
      let bestD = Infinity;
      session.actors.forEach((other) => {
        if (!other.alive || other === actor) return;
        const d = Math.hypot(other.x - actor.x, other.y - actor.y);
        if (d < bestD) { bestD = d; nearest = other; }
      });
      if (isHolder && nearest) {
        dx = nearest.x - actor.x;
        dy = nearest.y - actor.y;
      } else if (!isHolder && session.bombHolderIdx >= 0) {
        const holder = session.actors[session.bombHolderIdx];
        if (holder && holder.alive) {
          dx = actor.x - holder.x + Math.cos(actor.aiWanderAngle) * 65;
          dy = actor.y - holder.y + Math.sin(actor.aiWanderAngle) * 65;
        }
      }
      const margin = 75;
      if (actor.x < session.arena.left + margin) dx += 140;
      if (actor.x > session.arena.right - margin) dx -= 140;
      if (actor.y < session.arena.top + margin) dy += 140;
      if (actor.y > session.arena.bottom - margin) dy -= 140;
    } else if (session.gameId === 'falling_tiles') {
      let bestTile = null;
      let bestScore = -Infinity;
      session.tilesGrid.forEach((t) => {
        if (t.state !== 'solid') return;
        const tx = t.x + t.w / 2;
        const ty = t.y + t.h / 2;
        const d = Math.hypot(tx - actor.x, ty - actor.y);
        if (d < 165 && d > 16) {
          const score = -d + Math.sin(tx * 0.05 + actor.aiWanderAngle) * 25;
          if (score > bestScore) { bestScore = score; bestTile = { tx, ty }; }
        }
      });
      if (bestTile) { dx = bestTile.tx - actor.x; dy = bestTile.ty - actor.y; }
      else { dx = Math.cos(actor.aiWanderAngle); dy = Math.sin(actor.aiWanderAngle); }
    } else if (session.gameId === 'bomb_rain') {
      dx = Math.cos(actor.aiWanderAngle) * 40;
      dy = Math.sin(actor.aiWanderAngle) * 40;
      session.fallingBombs.forEach((b) => {
        const d = Math.hypot(actor.x - b.tx, actor.y - b.ty);
        if (d < 130) {
          dx += ((actor.x - b.tx) / Math.max(12, d)) * 220;
          dy += ((actor.y - b.ty) / Math.max(12, d)) * 220;
        }
        if (b.kind === 'cross') {
          if (Math.abs(actor.x - b.tx) < 36 && Math.abs(actor.y - b.ty) < 215) dx += actor.x >= b.tx ? 180 : -180;
          if (Math.abs(actor.y - b.ty) < 36 && Math.abs(actor.x - b.tx) < 215) dy += actor.y >= b.ty ? 180 : -180;
        }
      });
      const margin = 70;
      if (actor.x < session.arena.left + margin) dx += 130;
      if (actor.x > session.arena.right - margin) dx -= 130;
      if (actor.y < session.arena.top + margin) dy += 130;
      if (actor.y > session.arena.bottom - margin) dy -= 130;
    }

    const len = Math.hypot(dx, dy);
    if (len > 0.01) return { dx: dx / len, dy: dy / len };
    return { dx: 0, dy: 0 };
  }

  function finishSession(session) {
    if (session.phase === 'outro') return;
    session.phase = 'outro';
    session.outroTimer = 1.8;
    session.dirtyPhoneSync = true;
    SketchAudio.fanfare();

    let ranked;
    if (session.gameId === 'family_quiz') {
      ranked = [...session.actors].sort((a, b) => b.score - a.score);
    } else if (session.gameId === 'balloon_pump') {
      ranked = [...session.actors].sort((a, b) => {
        if (a.finishedAt !== null && b.finishedAt !== null) return a.finishedAt - b.finishedAt;
        if (a.finishedAt !== null) return -1;
        if (b.finishedAt !== null) return 1;
        return b.balloon - a.balloon;
      });
    } else {
      ranked = [...session.actors].sort((a, b) => {
        if (a.alive !== b.alive) return a.alive ? -1 : 1;
        if (a.alive && b.alive) return b.hp - a.hp;
        return b.eliminatedAt - a.eliminatedAt;
      });
    }

    session.rankings = ranked.map((a, idx) => ({
      player: a.player,
      rank: idx + 1,
      scoreNote: session.gameId === 'family_quiz'
        ? `${a.score} очк.`
        : (session.gameId === 'balloon_pump' ? `${Math.round(a.balloon)}%` : '')
    }));
  }

  function updateSession(session, dt) {
    for (let i = session.particles.length - 1; i >= 0; i--) {
      const p = session.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) session.particles.splice(i, 1);
    }

    if (session.phase === 'countdown') {
      session.countdown -= dt;
      const cInt = Math.ceil(session.countdown);
      if (cInt < session.lastCountInt && cInt >= 1) {
        session.lastCountInt = cInt;
        SketchAudio.countdown(false);
      }
      if (session.countdown <= 0) {
        session.phase = 'play';
        session.dirtyPhoneSync = true;
        SketchAudio.countdown(true);
      }
      return;
    }

    if (session.phase === 'outro') {
      session.outroTimer -= dt;
      if (session.outroTimer <= 0 && session.onComplete) {
        const cb = session.onComplete;
        session.onComplete = null;
        activeSessionRef = null;
        cb(session.rankings);
      }
      return;
    }

    session.elapsed += dt;
    const { arena, actors } = session;

    // ======== GAME 1: FAMILY QUIZ ========
    if (session.gameId === 'family_quiz') {
      const qObj = session.quizQuestions[session.quizIdx];
      session.quizTimer -= dt;

      if (session.quizSubPhase === 'ask') {
        // Bots answer randomly after 2..6s with ~65% accuracy
        actors.forEach((a) => {
          if (a.player.isBot && a.quizChoice < 0) {
            if (session.quizTimer < 9.5 && Math.random() < dt * 0.55) {
              const pick = Math.random() < 0.62 ? qObj.ans : Math.floor(Math.random() * 4);
              a.quizChoice = pick;
              a.quizTime = session.quizTimer;
            }
          }
        });

        const allAnswered = actors.every((a) => a.quizChoice >= 0);
        if (allAnswered || session.quizTimer <= 0) {
          session.quizSubPhase = 'reveal';
          session.quizTimer = 3.1;
          session.dirtyPhoneSync = true;

          let anyRight = false;
          actors.forEach((a) => {
            if (a.quizChoice === qObj.ans) {
              anyRight = true;
              const speedPts = Math.round(Math.max(0, a.quizTime) * 5);
              a.score += 100 + speedPts;
            }
          });
          if (anyRight) SketchAudio.bonus();
          else SketchAudio.trap();
        }
      } else if (session.quizSubPhase === 'reveal') {
        if (session.quizTimer <= 0) {
          session.quizIdx++;
          if (session.quizIdx >= session.quizQuestions.length) {
            finishSession(session);
          } else {
            session.quizSubPhase = 'ask';
            session.quizTimer = 11.5;
            actors.forEach((a) => {
              a.quizChoice = -1;
              a.quizTime = 0;
            });
            session.dirtyPhoneSync = true;
            SketchAudio.surprise();
          }
        }
      }
      return;
    }

    // ======== GAME 2: BALLOON PUMP (RED LIGHT / GREEN LIGHT) ========
    if (session.gameId === 'balloon_pump') {
      session.lightTimer -= dt;
      if (session.lightTimer <= 0) {
        if (session.lightState === 'green') {
          session.lightState = 'warn';
          session.lightTimer = 1.05;
          SketchAudio.bombTick(0.5);
        } else if (session.lightState === 'warn') {
          session.lightState = 'red';
          session.lightTimer = 1.9 + Math.random() * 0.9;
          SketchAudio.bombTick(1.0);
        } else {
          session.lightState = 'green';
          session.lightTimer = 3.0 + Math.random() * 1.8;
          SketchAudio.countdown(true);
        }
        session.dirtyPhoneSync = true;
      }

      // Bots pump during green, rarely slip on red
      actors.forEach((a) => {
        if (a.invuln > 0) a.invuln -= dt;
        if (a.player.isBot && a.finishedAt === null) {
          if (session.lightState === 'green' && Math.random() < dt * 5.2) {
            handleRemoteInput(session, a.player.id, { type: 'rapid_tap' });
          } else if (session.lightState === 'warn' && Math.random() < dt * 2.2) {
            handleRemoteInput(session, a.player.id, { type: 'rapid_tap' });
          }
        }
      });

      if (session.elapsed >= session.balloonMaxTime) {
        finishSession(session);
      }
      return;
    }

    // ======== ACTION ARENA GAMES (JOYSTICK / KEYBOARD / BOT) ========
    actors.forEach((a) => {
      if (!a.alive) return;
      if (a.invuln > 0) a.invuln -= dt;

      let input = { dx: 0, dy: 0 };
      if (a.player.isBot) {
        input = computeBotInput(session, a);
      } else if (a.player.controlMode === 'phone') {
        input = a.remoteMove || { dx: 0, dy: 0 };
      } else {
        input = getKeyboardMoveVector(a.player.localKeyIdx || 0);
      }

      let baseSpeed = 240;
      if (session.gameId === 'hot_bomb' && session.bombHolderIdx === a.idx) {
        baseSpeed = 294;
      }

      a.moving = Math.abs(input.dx) > 0.05 || Math.abs(input.dy) > 0.05;
      if (input.dx < -0.05) a.facing = -1;
      if (input.dx > 0.05) a.facing = 1;

      a.vx *= Math.pow(0.06, dt);
      a.vy *= Math.pow(0.06, dt);

      a.x += (input.dx * baseSpeed + a.vx) * dt;
      a.y += (input.dy * baseSpeed + a.vy) * dt;

      a.x = Math.max(arena.left + a.r, Math.min(arena.right - a.r, a.x));
      a.y = Math.max(arena.top + a.r, Math.min(arena.bottom - a.r, a.y));
    });

    // Player-to-player collisions
    if (session.bombPassCooldown > 0) session.bombPassCooldown -= dt;

    for (let i = 0; i < actors.length; i++) {
      for (let j = i + 1; j < actors.length; j++) {
        const a = actors[i];
        const b = actors[j];
        if (!a.alive || !b.alive) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = a.r + b.r;
        if (dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const shove = session.gameId === 'falling_tiles' ? 230 : 140;
          a.vx -= nx * shove;
          a.vy -= ny * shove;
          b.vx += nx * shove;
          b.vy += ny * shove;

          if (session.gameId === 'hot_bomb' && session.bombPassCooldown <= 0) {
            if (session.bombHolderIdx === a.idx) {
              session.bombHolderIdx = b.idx;
              session.bombPassCooldown = 0.48;
              session.dirtyPhoneSync = true;
              SketchAudio.bombPass();
              spawnExplosionParticles(session, (a.x + b.x) / 2, (a.y + b.y) / 2, '#ffd43b', 10);
            } else if (session.bombHolderIdx === b.idx) {
              session.bombHolderIdx = a.idx;
              session.bombPassCooldown = 0.48;
              session.dirtyPhoneSync = true;
              SketchAudio.bombPass();
              spawnExplosionParticles(session, (a.x + b.x) / 2, (a.y + b.y) / 2, '#ffd43b', 10);
            }
          } else {
            SketchAudio.bump();
          }
        }
      }
    }

    if (session.gameId === 'hot_bomb') {
      session.obstacles.forEach((ob) => {
        actors.forEach((a) => {
          if (!a.alive) return;
          const dx = a.x - ob.x;
          const dy = a.y - ob.y;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d < a.r + ob.r) {
            a.x = ob.x + (dx / d) * (a.r + ob.r);
            a.y = ob.y + (dy / d) * (a.r + ob.r);
          }
        });
      });

      session.hazardSpawnTimer -= dt;
      if (session.hazardSpawnTimer <= 0) {
        session.hazardSpawnTimer = 2.4;
        session.miniHazards.push({
          x: arena.left + 90 + Math.random() * (arena.right - arena.left - 180),
          y: arena.top + 80 + Math.random() * (arena.bottom - arena.top - 160),
          timer: 1.35, maxTimer: 1.35
        });
      }
      for (let i = session.miniHazards.length - 1; i >= 0; i--) {
        const hz = session.miniHazards[i];
        hz.timer -= dt;
        if (hz.timer <= 0) {
          SketchAudio.bump();
          spawnExplosionParticles(session, hz.x, hz.y, '#ffa94d', 10);
          actors.forEach((a) => {
            if (!a.alive) return;
            const d = Math.hypot(a.x - hz.x, a.y - hz.y) || 1;
            if (d < 85) {
              a.vx += ((a.x - hz.x) / d) * 340;
              a.vy += ((a.y - hz.y) / d) * 340;
            }
          });
          session.miniHazards.splice(i, 1);
        }
      }

      if (session.respawnBombDelay > 0) {
        session.respawnBombDelay -= dt;
        if (session.respawnBombDelay <= 0) {
          const aliveActors = actors.filter((a) => a.alive);
          if (aliveActors.length > 1) {
            const pick = aliveActors[Math.floor(Math.random() * aliveActors.length)];
            session.bombHolderIdx = pick.idx;
            session.bombMaxFuse = 6.6;
            session.bombFuse = 6.6;
            session.dirtyPhoneSync = true;
          }
        }
      } else if (session.bombHolderIdx >= 0) {
        session.bombFuse -= dt;
        const urgency = 1 - Math.max(0, session.bombFuse / session.bombMaxFuse);
        const tickInterval = Math.max(0.13, 0.46 - urgency * 0.34);
        if (session.elapsed - session.lastTickSound >= tickInterval) {
          session.lastTickSound = session.elapsed;
          SketchAudio.bombTick(urgency);
        }

        if (session.bombFuse <= 0) {
          const victim = actors[session.bombHolderIdx];
          if (victim && victim.alive) {
            victim.alive = false;
            victim.eliminatedAt = session.elapsed;
            SketchAudio.explode();
            spawnExplosionParticles(session, victim.x, victim.y, '#ff4d4f', 26);
          }
          session.bombHolderIdx = -1;
          session.dirtyPhoneSync = true;

          const survivors = actors.filter((a) => a.alive);
          if (survivors.length <= 1) finishSession(session);
          else session.respawnBombDelay = 1.0;
        }
      }
    } else if (session.gameId === 'falling_tiles') {
      actors.forEach((a) => {
        if (!a.alive) return;
        let standingOnAny = false;
        session.tilesGrid.forEach((t) => {
          if (t.state === 'gone') return;
          const nearX = Math.max(t.x, Math.min(a.x, t.x + t.w));
          const nearY = Math.max(t.y, Math.min(a.y, t.y + t.h));
          if (Math.hypot(a.x - nearX, a.y - nearY) < 13) {
            standingOnAny = true;
            if (t.state === 'solid') t.state = 'cracking';
          }
        });

        if (!standingOnAny) {
          a.alive = false;
          a.eliminatedAt = session.elapsed;
          session.dirtyPhoneSync = true;
          SketchAudio.trap();
          spawnExplosionParticles(session, a.x, a.y, '#ff6b6b', 18);
        }
      });

      session.tilesGrid.forEach((t) => {
        if (t.state === 'cracking') {
          t.timer -= dt;
          if (t.timer <= 0) {
            t.state = 'gone';
            SketchAudio.erase();
            spawnExplosionParticles(session, t.x + t.w / 2, t.y + t.h / 2, t.color, 5);
          }
        }
      });

      session.autoDecayTimer -= dt;
      if (session.autoDecayTimer <= 0) {
        session.autoDecayTimer = 1.8;
        const solids = session.tilesGrid.filter((t) => t.state === 'solid');
        if (solids.length > 6) {
          solids[Math.floor(Math.random() * solids.length)].state = 'cracking';
        }
      }

      if (actors.filter((a) => a.alive).length <= 1) finishSession(session);
    } else if (session.gameId === 'bomb_rain') {
      session.bombSpawnTimer -= dt;
      if (session.bombSpawnTimer <= 0) {
        session.bombSpawnTimer = Math.max(0.28, 0.84 - session.elapsed * 0.018);
        const isCross = Math.random() < 0.36;
        session.fallingBombs.push({
          tx: arena.left + 55 + Math.random() * (arena.right - arena.left - 110),
          ty: arena.top + 55 + Math.random() * (arena.bottom - arena.top - 110),
          fallTime: 1.25, maxFall: 1.25,
          kind: isCross ? 'cross' : 'circle'
        });
      }

      for (let i = session.fallingBombs.length - 1; i >= 0; i--) {
        const b = session.fallingBombs[i];
        b.fallTime -= dt;
        if (b.fallTime <= 0) {
          SketchAudio.explode();
          session.blasts.push({ x: b.tx, y: b.ty, kind: b.kind, life: 0.32, maxLife: 0.32 });
          spawnExplosionParticles(session, b.tx, b.ty, b.kind === 'cross' ? '#ff922b' : '#ff4d4f', 16);

          actors.forEach((a) => {
            if (!a.alive || a.invuln > 0) return;
            let hit = false;
            if (b.kind === 'circle' && Math.hypot(a.x - b.tx, a.y - b.ty) < 74) hit = true;
            if (b.kind === 'cross') {
              const inH = Math.abs(a.y - b.ty) < 30 && Math.abs(a.x - b.tx) < 205;
              const inV = Math.abs(a.x - b.tx) < 30 && Math.abs(a.y - b.ty) < 205;
              if (inH || inV) hit = true;
            }
            if (hit) {
              a.hp -= 1;
              a.invuln = 1.1;
              const ang = Math.atan2(a.y - b.ty, a.x - b.tx);
              a.vx += Math.cos(ang) * 340;
              a.vy += Math.sin(ang) * 340;
              if (a.hp <= 0) {
                a.alive = false;
                a.eliminatedAt = session.elapsed;
                session.dirtyPhoneSync = true;
              }
            }
          });

          session.fallingBombs.splice(i, 1);
        }
      }

      for (let i = session.blasts.length - 1; i >= 0; i--) {
        session.blasts[i].life -= dt;
        if (session.blasts[i].life <= 0) session.blasts.splice(i, 1);
      }

      if (actors.filter((a) => a.alive).length <= 1 || session.elapsed >= session.maxDuration) {
        finishSession(session);
      }
    }
  }

  // ======== RENDERING ON BIG TV SCREEN ========
  function renderSession(ctx, session, timeSec) {
    Sketch.drawNotebookPage(ctx, W, H, { doubleSpread: false });
    const { arena, actors } = session;
    const aw = arena.right - arena.left;
    const ah = arena.bottom - arena.top;
    const meta = CATALOG.find((m) => m.id === session.gameId);

    // Top Header Banner
    Sketch.sketchRoundRect(ctx, W / 2 - 220, 16, 440, 50, 14, {
      fill: '#ffe066', shadow: true, lineWidth: 2.8
    });
    ctx.fillStyle = Sketch.INK;
    ctx.font = 'bold 26px Caveat, Pangolin, cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let headerText = `${meta.icon} ${meta.title}`;
    if (session.gameId === 'bomb_rain' && session.phase === 'play') {
      headerText += ` • ${Math.max(0, Math.ceil(session.maxDuration - session.elapsed))} сек`;
    } else if (session.gameId === 'balloon_pump' && session.phase === 'play') {
      headerText += ` • ${Math.max(0, Math.ceil(session.balloonMaxTime - session.elapsed))} сек`;
    } else if (session.gameId === 'family_quiz') {
      headerText += ` • Вопрос ${Math.min(session.quizIdx + 1, session.quizQuestions.length)}/${session.quizQuestions.length}`;
    }
    ctx.fillText(headerText, W / 2, 41);

    // ---- RENDER FAMILY QUIZ ----
    if (session.gameId === 'family_quiz') {
      const qObj = session.quizQuestions[Math.min(session.quizIdx, session.quizQuestions.length - 1)];
      if (qObj) {
        // Question Sticky Note
        Sketch.sketchRoundRect(ctx, 130, 84, W - 260, 118, 16, {
          fill: '#fffef9', shadow: true, lineWidth: 3
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 26px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        wrapText(ctx, qObj.q, W / 2, 130, W - 310, 32);

        // Timer bar under question
        if (session.phase === 'play' && session.quizSubPhase === 'ask') {
          const ratio = Math.max(0, session.quizTimer / 11.5);
          ctx.fillStyle = ratio < 0.3 ? '#fa5252' : '#51cf66';
          ctx.fillRect(160, 186, (W - 320) * ratio, 8);
        }

        // 4 Option Cards (2x2 grid)
        const optColors = ['#ffe066', '#74c0fc', '#8ce99a', '#ff8fab'];
        const letters = ['А', 'Б', 'В', 'Г'];
        qObj.opts.forEach((opt, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const ox = 140 + col * 470;
          const oy = 224 + row * 94;
          let fill = optColors[idx];
          if (session.quizSubPhase === 'reveal') {
            fill = idx === qObj.ans ? '#69db7c' : '#e9ecef';
          }
          Sketch.sketchRoundRect(ctx, ox, oy, 450, 76, 14, {
            fill, shadow: true, lineWidth: session.quizSubPhase === 'reveal' && idx === qObj.ans ? 4.2 : 2.5
          });
          ctx.fillStyle = Sketch.INK;
          ctx.font = 'bold 22px Pangolin, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`[${letters[idx]}]  ${opt}`, ox + 22, oy + 40);
        });

        // Lineup of all up to 8 family characters at bottom with answer status & score!
        const spacing = Math.min(135, (W - 180) / Math.max(1, actors.length));
        const startX = W / 2 - ((actors.length - 1) * spacing) / 2;
        actors.forEach((a, i) => {
          const px = startX + i * spacing;
          const py = 595;
          let mood = 'normal';
          if (session.quizSubPhase === 'reveal') {
            mood = a.quizChoice === qObj.ans ? 'happy' : 'panic';
          }
          Sketch.drawCharacter(ctx, a.player.charId, px, py, 0.9, {
            time: timeSec,
            mood,
            moving: session.quizSubPhase === 'reveal' && a.quizChoice === qObj.ans,
            label: `${a.player.shortName || a.player.name}: ${a.score}`,
            labelColor: a.player.badgeColor,
            seed: i + 1
          });

          // Status bubble above player
          let badgeTxt = '🤔...';
          let badgeCol = '#fff';
          if (session.quizSubPhase === 'ask' && a.quizChoice >= 0) {
            badgeTxt = '✅ Ответил!';
            badgeCol = '#d3f9d8';
          } else if (session.quizSubPhase === 'reveal') {
            badgeTxt = a.quizChoice >= 0 ? letters[a.quizChoice] : '—';
            badgeCol = a.quizChoice === qObj.ans ? '#69db7c' : '#ffc9c9';
          }
          Sketch.sketchRoundRect(ctx, px - 44, py - 95, 88, 26, 8, { fill: badgeCol, lineWidth: 2 });
          ctx.fillStyle = Sketch.INK;
          ctx.font = 'bold 14px Pangolin, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(badgeTxt, px, py - 81);
        });
      }
    }

    // ---- RENDER BALLOON PUMP ----
    else if (session.gameId === 'balloon_pump') {
      // Traffic Light / Cactus Judge Banner!
      let bannerBg = '#8ce99a';
      let bannerMsg = '🟢 КАЧАЙ! Быстро жми кнопку на телефоне!';
      if (session.lightState === 'warn') {
        bannerBg = '#ffe066';
        bannerMsg = '👀 ВНИМАНИЕ... Кактус просыпается!';
      } else if (session.lightState === 'red') {
        bannerBg = '#ff6b6b';
        bannerMsg = '🛑 СТОП! НЕ НАЖИМАЙ! Кактус смотрит!';
      }
      Sketch.sketchRoundRect(ctx, W / 2 - 290, 86, 580, 56, 16, {
        fill: bannerBg, shadow: true, lineWidth: 3.2
      });
      ctx.fillStyle = session.lightState === 'red' ? '#fff' : Sketch.INK;
      ctx.font = 'bold 24px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bannerMsg, W / 2, 115);

      // Finish Star Line at top of balloons
      Sketch.sketchLine(ctx, 110, 210, W - 110, 210, {
        stroke: '#e67700', dash: [10, 8], lineWidth: 2.5
      });
      ctx.fillStyle = '#e67700';
      ctx.font = 'bold 15px Pangolin, sans-serif';
      ctx.fillText('★ 100% ЛОПНЕТ НА ФИНИШЕ! ★', W / 2, 194);

      // Draw all up to 8 family members & their growing balloons!
      const spacing = Math.min(138, (W - 170) / Math.max(1, actors.length));
      const startX = W / 2 - ((actors.length - 1) * spacing) / 2;
      actors.forEach((a, i) => {
        const px = startX + i * spacing;
        const py = 595;
        const pct = a.balloon / 100;
        const bRadius = 18 + pct * 48;
        const by = py - 95 - pct * 215;

        // String connecting character to balloon
        Sketch.sketchLine(ctx, px, py - 24, px, by + bRadius, { lineWidth: 2, seed: i });

        // Balloon!
        Sketch.sketchCircle(ctx, px, by, bRadius, {
          fill: a.player.badgeColor,
          shadow: true,
          lineWidth: 2.8,
          seed: i * 5
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 16px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(a.balloon)}%`, px, by + 2);

        Sketch.drawCharacter(ctx, a.player.charId, px, py, 0.88, {
          time: timeSec,
          mood: a.invuln > 0 ? 'panic' : (a.balloon >= 100 ? 'happy' : 'normal'),
          label: a.player.shortName || a.player.name,
          labelColor: a.player.badgeColor,
          seed: i + 1
        });
      });
    }

    // ---- RENDER ACTION ARENA GAMES ----
    else {
      if (session.gameId === 'falling_tiles') {
        Sketch.sketchRoundRect(ctx, arena.left, arena.top, aw, ah, 18, {
          fill: '#ffe3e3', stroke: Sketch.INK, lineWidth: 3.2
        });
        for (let i = 0; i < 14; i++) {
          const ly = arena.top + 30 + i * 42;
          const off = Math.sin(timeSec * 3 + i) * 18;
          Sketch.sketchLine(ctx, arena.left + 25 + off, ly, arena.right - 25 + off, ly, {
            stroke: 'rgba(255, 107, 107, 0.35)', lineWidth: 4, seed: i
          });
        }
        session.tilesGrid.forEach((t, idx) => {
          if (t.state === 'gone') return;
          const ox = t.state === 'cracking' ? (Math.random() - 0.5) * 4.5 : 0;
          const oy = t.state === 'cracking' ? (Math.random() - 0.5) * 4.5 : 0;
          Sketch.sketchRoundRect(ctx, t.x + ox, t.y + oy, t.w, t.h, 7, {
            fill: t.state === 'cracking' ? '#ffc9c9' : t.color,
            shadow: true, lineWidth: 2, seed: idx
          });
          if (t.state === 'cracking') {
            Sketch.sketchLine(ctx, t.x + 6, t.y + 6, t.x + t.w - 6, t.y + t.h - 6, { stroke: '#e03131', lineWidth: 2 });
            Sketch.sketchLine(ctx, t.x + t.w - 6, t.y + 6, t.x + 6, t.y + t.h - 6, { stroke: '#e03131', lineWidth: 2 });
          }
        });
      } else {
        Sketch.sketchRoundRect(ctx, arena.left, arena.top, aw, ah, 20, {
          fill: 'rgba(255, 254, 246, 0.72)', shadow: true, lineWidth: 3.4
        });
      }

      if (session.gameId === 'hot_bomb') {
        session.miniHazards.forEach((hz) => {
          const frac = 1 - hz.timer / hz.maxTimer;
          Sketch.sketchCircle(ctx, hz.x, hz.y, 44, {
            fill: 'rgba(255, 169, 77, 0.18)', stroke: '#fd7e14', lineWidth: 2
          });
          Sketch.sketchCircle(ctx, hz.x, hz.y - (1 - frac) * 140, 10, { fill: '#fd7e14', lineWidth: 2 });
        });
        session.obstacles.forEach((ob, idx) => {
          Sketch.sketchCircle(ctx, ob.x, ob.y, ob.r, {
            fill: ob.color, shadow: true, lineWidth: 2.8, seed: idx * 9
          });
          ctx.fillStyle = Sketch.INK;
          ctx.font = 'bold 12px Pangolin, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('ЛАСТИК', ob.x, ob.y + 4);
        });
        if (session.bombHolderIdx >= 0) {
          const ratio = Math.max(0, session.bombFuse / session.bombMaxFuse);
          const bw = 280;
          Sketch.sketchRoundRect(ctx, W / 2 - bw / 2, arena.top + 10, bw, 15, 8, { fill: '#fff', lineWidth: 2 });
          ctx.fillStyle = ratio < 0.32 ? '#fa5252' : '#fab005';
          ctx.fillRect(W / 2 - bw / 2 + 3, arena.top + 13, (bw - 6) * ratio, 9);
        }
      }

      if (session.gameId === 'bomb_rain') {
        session.fallingBombs.forEach((b, idx) => {
          const prog = 1 - b.fallTime / b.maxFall;
          const warnR = b.kind === 'circle' ? 72 : 34;
          Sketch.sketchCircle(ctx, b.tx, b.ty, warnR * (0.45 + prog * 0.55), {
            fill: b.kind === 'cross' ? 'rgba(255, 146, 43, 0.2)' : 'rgba(250, 82, 82, 0.18)',
            stroke: b.kind === 'cross' ? '#f76707' : '#fa5252',
            lineWidth: 2, seed: idx
          });
          if (b.kind === 'cross') {
            Sketch.sketchLine(ctx, b.tx - 195, b.ty, b.tx + 195, b.ty, { stroke: 'rgba(247, 103, 7, 0.45)', dash: [6, 6], lineWidth: 2.5 });
            Sketch.sketchLine(ctx, b.tx, b.ty - 195, b.tx, b.ty + 195, { stroke: 'rgba(247, 103, 7, 0.45)', dash: [6, 6], lineWidth: 2.5 });
          }
          const dropY = b.ty - (1 - prog) * 260;
          Sketch.sketchCircle(ctx, b.tx, dropY, 17, {
            fill: b.kind === 'cross' ? '#ff922b' : '#2b2f36', lineWidth: 2.6
          });
          if (b.kind === 'cross') {
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('✚', b.tx, dropY + 1);
          }
          Sketch.sketchStar(ctx, b.tx + 12, dropY - 14, 6, 3, '#ffd43b', idx);
        });

        session.blasts.forEach((bl) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, bl.life / bl.maxLife);
          if (bl.kind === 'circle') {
            Sketch.sketchCircle(ctx, bl.x, bl.y, 76, {
              fill: 'rgba(255, 77, 79, 0.55)', stroke: '#c92a2a', lineWidth: 3.5
            });
          } else {
            Sketch.sketchRoundRect(ctx, bl.x - 205, bl.y - 26, 410, 52, 14, { fill: 'rgba(255, 146, 43, 0.6)', stroke: '#d9480f' });
            Sketch.sketchRoundRect(ctx, bl.x - 26, bl.y - 205, 52, 410, 14, { fill: 'rgba(255, 146, 43, 0.6)', stroke: '#d9480f' });
          }
          ctx.restore();
        });
      }

      const sorted = [...actors].sort((a, b) => a.y - b.y);
      const charScale = actors.length > 5 ? 0.85 : 0.94;
      sorted.forEach((a) => {
        if (!a.alive) return;
        if (a.invuln > 0 && Math.floor(timeSec * 16) % 2 === 0) return;

        const isBombHolder = session.gameId === 'hot_bomb' && session.bombHolderIdx === a.idx;
        let labelText = a.player.shortName || a.player.name;
        if (session.gameId === 'bomb_rain') {
          labelText += ' ' + '❤️'.repeat(Math.max(0, a.hp));
        }

        Sketch.drawCharacter(ctx, a.player.charId, a.x, a.y, charScale, {
          time: timeSec,
          moving: a.moving,
          mood: isBombHolder || a.invuln > 0 ? 'panic' : 'normal',
          facing: a.facing,
          hasBomb: isBombHolder,
          bombUrgent: isBombHolder && session.bombFuse < 2.5,
          label: labelText,
          labelColor: a.player.badgeColor,
          seed: a.idx * 7 + 1
        });
      });
    }

    // Particles
    session.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      Sketch.sketchCircle(ctx, pt.x, pt.y, pt.r, { fill: pt.color, lineWidth: 1.5 });
      ctx.restore();
    });

    // Countdown / Stop overlays
    if (session.phase === 'countdown') {
      const num = Math.ceil(session.countdown);
      Sketch.sketchCircle(ctx, W / 2, H / 2, 74, { fill: '#ffe066', shadow: true, lineWidth: 4 });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 74px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num), W / 2, H / 2 + 2);
    } else if (session.phase === 'play' && session.elapsed < 0.6) {
      ctx.save();
      ctx.font = 'bold 64px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 8;
      ctx.strokeText('СТАРТ!', W / 2, H / 2);
      ctx.fillStyle = '#2b8a3e';
      ctx.fillText('СТАРТ!', W / 2, H / 2);
      ctx.restore();
    } else if (session.phase === 'outro') {
      Sketch.sketchRoundRect(ctx, W / 2 - 170, H / 2 - 48, 340, 96, 18, {
        fill: '#8ce99a', shadow: true, lineWidth: 4
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 54px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('СТОП ИГРА!', W / 2, H / 2);
    }
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    const lines = [];
    for (let n = 0; n < words.length; n++) {
      const test = line + words[n] + ' ';
      if (ctx.measureText(test).width > maxWidth && n > 0) {
        lines.push(line.trim());
        line = words[n] + ' ';
      } else {
        line = test;
      }
    }
    lines.push(line.trim());
    const offset = ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((l, idx) => {
      ctx.fillText(l, x, y - offset + idx * lineHeight);
    });
  }

  return {
    CONTROL_SCHEMES,
    CATALOG,
    drawPreview,
    createSession,
    handleRemoteInput,
    updateSession,
    renderSession
  };
})();
