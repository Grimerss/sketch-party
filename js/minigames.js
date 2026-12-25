// Family Party Mini-Games Engine v3 (1360x800, 2-8 Players via Phones, Keyboard & Bots!)
// Lineup:
// 1. blinking_cubes — Мигающие Кубики! (3-second blinking countdown before random floor cubes fall!)
// 2. first_press    — Кто Первый Нажмёт! (3-round reflex showdown with false-start penalty & ms timer!)
// 3. balloon_race   — Надуй Шарик Быстрее! (Pure high-speed button mashing balloon race to 100%!)
// 4. hot_bomb       — Горячая Бомба! (Crystal-clear tag with big holder banner, fuse counter & pass shield!)
// 5. family_quiz    — Семейная Викторина! (Fun 4-choice trivia on phones!)

const MiniGames = (() => {
  const W = 1360;
  const H = 800;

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

  const CATALOG = [
    {
      id: 'blinking_cubes',
      icon: '🎲',
      controlType: 'joystick',
      title: 'Мигающие Кубики!',
      desc: 'Пол состоит из крупных цветных кубиков! Случайные кубики начинают мигать РОВНО 3 СЕКУНДЫ (3.. 2.. 1..) и падают вниз. Успей перебежать на безопасный кубик!'
    },
    {
      id: 'first_press',
      icon: '⚡',
      controlType: 'reaction',
      title: 'Кто Первый Нажмёт!',
      desc: '3 раунда на реакцию! Жди наготове, пока горит красный свет (не нажми раньше — будет фальстарт!). Как только вспыхнет ЗЕЛЁНАЯ КНОПКА — жми первым!'
    },
    {
      id: 'balloon_race',
      icon: '🎈',
      controlType: 'tapper',
      title: 'Надуй Шарик Быстрее!',
      desc: 'Гонка насосов! Как можно быстрее тапай по огромной кнопке на своём телефоне — победит тот, кто первым накачает свой воздушный шар до 100%!'
    },
    {
      id: 'hot_bomb',
      icon: '💣',
      controlType: 'joystick',
      title: 'Горячая Бомба!',
      desc: 'Сверху написано, у кого сейчас тикает бомба! Если бомба у тебя — догони любого игрока и коснись его, чтобы перекинуть бомбу до конца таймера!'
    },
    {
      id: 'family_quiz',
      icon: '🧠',
      controlType: 'quiz',
      title: 'Семейная Викторина!',
      desc: '3 весёлых вопроса для всей семьи! Выбирай правильный ответ (А, Б, В или Г) на экране своего смартфона быстрее остальных!'
    }
  ];

  const QUIZ_BANK = [
    { q: 'Какое животное спит стоя и видит цветные сны?', opts: ['Лошадь', 'Ёжик', 'Крокодил', 'Пингвин'], ans: 0 },
    { q: 'Сколько цветов в классической радуге?', opts: ['Пять', 'Шесть', 'Семь', 'Восемь'], ans: 2 },
    { q: 'Какая планета Солнечной системы знаменита своими кольцами?', opts: ['Марс', 'Сатурн', 'Венера', 'Меркурий'], ans: 1 },
    { q: 'Кто говорил в мультфильме: «Ребята, давайте жить дружно!»?', opts: ['Кот Матроскин', 'Кот Леопольд', 'Винни-Пух', 'Чебурашка'], ans: 1 },
    { q: 'Какая птица умеет летать хвостом вперёд?', opts: ['Колибри', 'Ласточка', 'Фламинго', 'Тукан'], ans: 0 },
    { q: 'Из чего делают настоящий марципан?', opts: ['Из кокоса', 'Из миндаля', 'Из фундука', 'Из тыквы'], ans: 1 },
    { q: 'У какого морского обитателя сразу три сердца?', opts: ['У дельфина', 'У морской звезды', 'У осьминога', 'У краба'], ans: 2 },
    { q: 'Какой океан самый большой на Земле?', opts: ['Атлантический', 'Индийский', 'Северный Ледовитый', 'Тихий'], ans: 3 },
    { q: 'Что сбрасывает лось каждую зиму?', opts: ['Хвост', 'Рога', 'Копыта', 'Уши'], ans: 1 },
    { q: 'Чем с точки зрения ботаники является банан?', opts: ['Ягодой', 'Орехом', 'Корнеплодом', 'Грибом'], ans: 0 },
    { q: 'Сколько лапок у паука?', opts: ['Шесть', 'Восемь', 'Десять', 'Двенадцать'], ans: 1 },
    { q: 'Какой металл жидкий при комнатной температуре?', opts: ['Олово', 'Серебро', 'Ртуть', 'Титан'], ans: 2 },
    { q: 'В какой стране придумали пиццу «Маргарита»?', opts: ['Франция', 'Испания', 'Греция', 'Италия'], ans: 3 },
    { q: 'Кто быстрее всех бегает по суше?', opts: ['Лев', 'Гепард', 'Страус', 'Кенгуру'], ans: 1 },
    { q: 'На чём играл крокодил Гена?', opts: ['На гитаре', 'На балалайке', 'На гармошке', 'На скрипке'], ans: 2 },
    { q: 'Сколько минут в двух с половиной часах?', opts: ['120 минут', '140 минут', '150 минут', '165 минут'], ans: 2 },
    { q: 'Какого цвета кровь у осьминога?', opts: ['Голубая', 'Зелёная', 'Жёлтая', 'Белая'], ans: 0 },
    { q: 'Что измеряют в децибелах?', opts: ['Скорость ветра', 'Громкость звука', 'Яркость света', 'Давление воды'], ans: 1 },
    { q: 'Кто нарисовал «Мону Лизу»?', opts: ['Пикассо', 'Ван Гог', 'Леонардо да Винчи', 'Микеланджело'], ans: 2 },
    { q: 'Сколько клеток на стандартной шахматной доске?', opts: ['36', '49', '64', '81'], ans: 2 },
    { q: 'Где у кузнечика находятся «уши»?', opts: ['На усиках', 'На передних лапках', 'На крыльях', 'На спинке'], ans: 1 },
    { q: 'Какой газ делает газировку с пузырьками?', opts: ['Кислород', 'Гелий', 'Углекислый газ', 'Азот'], ans: 2 },
    { q: 'Кто потерял хрустальную туфельку на балу?', opts: ['Рапунцель', 'Золушка', 'Белоснежка', 'Русалочка'], ans: 1 },
    { q: 'Какой материк самый холодный на Земле?', opts: ['Австралия', 'Евразия', 'Антарктида', 'Южная Америка'], ans: 2 },
    { q: 'Чем питается большая панда почти весь день?', opts: ['Эвкалиптом', 'Бамбуком', 'Бананами', 'Орехами'], ans: 1 },
    { q: 'Сколько струн у классической гитары?', opts: ['4', '5', '6', '7'], ans: 2 },
    { q: 'Какое животное строит плотины на реках?', opts: ['Выдра', 'Бобр', 'Барсук', 'Енот'], ans: 1 },
    { q: 'Какая планета ближе всех к Солнцу?', opts: ['Венера', 'Марс', 'Меркурий', 'Юпитер'], ans: 2 },
    { q: 'Кто лучший друг Карлсона, который живёт на крыше?', opts: ['Малыш', 'Незнайка', 'Буратино', 'Дядя Фёдор'], ans: 0 },
    { q: 'Как называется деревня из мультфильма про кота Матроскина?', opts: ['Ромашково', 'Простоквашино', 'Сметанино', 'Одуванчиково'], ans: 1 }
  ];

  let usedQuizIndices = new Set();

  function pickQuizQuestions(count = 3) {
    if (usedQuizIndices.size + count > QUIZ_BANK.length) usedQuizIndices.clear();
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

    if (isFirstPress && activeSessionRef && activeSessionRef.phase === 'play') {
      activeSessionRef.actors.forEach((a) => {
        if (a.player.controlMode !== 'local') return;
        const sch = CONTROL_SCHEMES[a.player.localKeyIdx || 0];
        if (!sch) return;
        if (activeSessionRef.gameId === 'balloon_race') {
          if (sch.roll.includes(e.code) || sch.up.includes(e.code)) {
            handleRemoteInput(activeSessionRef, a.player.id, { type: 'rapid_tap' });
          }
        } else if (activeSessionRef.gameId === 'first_press') {
          if (sch.roll.includes(e.code) || sch.up.includes(e.code)) {
            handleRemoteInput(activeSessionRef, a.player.id, { type: 'reaction_press' });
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
    let dx = 0, dy = 0;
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

  // Draw preview illustration on Mini-Game Intro modal
  function drawPreview(canvas, gameId) {
    const ctx = canvas.getContext('2d');
    const pw = canvas.width;
    const ph = canvas.height;
    Sketch.drawNotebookPage(ctx, pw, ph, { doubleSpread: false });

    const t = performance.now() / 1000;
    if (gameId === 'blinking_cubes') {
      const cols = ['#8ce99a', '#ff6b6b', '#74c0fc', '#ffe066'];
      for (let i = 0; i < 4; i++) {
        const blink = i === 1 && Math.floor(t * 6) % 2 === 0;
        Sketch.sketchRoundRect(ctx, 32 + i * 82, 88, 72, 54, 10, {
          fill: blink ? '#ffe066' : cols[i], shadow: true, lineWidth: 2.5
        });
        if (i === 1) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 24px Pangolin, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('2', 68 + i * 82, 122);
        }
      }
      Sketch.drawCharacter(ctx, 'fox', 68, 72, 0.82, { time: t, mood: 'happy' });
      Sketch.drawCharacter(ctx, 'panda', 220, 72, 0.82, { time: t, moving: true });
    } else if (gameId === 'first_press') {
      const isGo = Math.floor(t * 1.2) % 2 === 1;
      Sketch.sketchCircle(ctx, pw / 2, 68, 42, {
        fill: isGo ? '#51cf66' : '#ff6b6b', shadow: true, lineWidth: 3.2
      });
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isGo ? 'ЖМИ!' : 'ЖДИ...', pw / 2, 74);
      Sketch.drawCharacter(ctx, 'cat', 90, 126, 0.82, { time: t, mood: isGo ? 'happy' : 'normal' });
      Sketch.drawCharacter(ctx, 'unicorn', 290, 126, 0.82, { time: t, mood: isGo ? 'happy' : 'normal' });
    } else if (gameId === 'balloon_race') {
      [95, 190, 285].forEach((bx, idx) => {
        const r = 20 + ((t * 14 + idx * 9) % 22);
        const cols = ['#ff8fab', '#74c0fc', '#ffe066'];
        Sketch.sketchCircle(ctx, bx, 54, r, { fill: cols[idx], shadow: true });
        Sketch.sketchLine(ctx, bx, 54 + r, bx, 112, { lineWidth: 2 });
      });
      Sketch.drawCharacter(ctx, 'dog', 95, 128, 0.78, { time: t, moving: true });
      Sketch.drawCharacter(ctx, 'pizza', 190, 128, 0.78, { time: t, moving: true });
      Sketch.drawCharacter(ctx, 'penguin', 285, 128, 0.78, { time: t, moving: true });
    } else if (gameId === 'hot_bomb') {
      Sketch.drawCharacter(ctx, 'dragon', 120, 118, 0.9, {
        time: t, moving: true, mood: 'panic', hasBomb: true, bombUrgent: true, bombSeconds: 5, facing: 1
      });
      Sketch.sketchLine(ctx, 162, 108, 222, 108, { stroke: '#fa5252', dash: [6, 5], lineWidth: 3 });
      Sketch.drawCharacter(ctx, 'hamster', 268, 118, 0.9, {
        time: t, moving: true, mood: 'panic', facing: 1
      });
    } else {
      const cols = ['#ffe066', '#74c0fc', '#8ce99a', '#ff8fab'];
      ['А', 'Б', 'В', 'Г'].forEach((lettr, i) => {
        Sketch.sketchRoundRect(ctx, 35 + i * 80, 32, 68, 42, 10, { fill: cols[i], shadow: true });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 20px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lettr, 69 + i * 80, 59);
      });
      Sketch.drawCharacter(ctx, 'owl', 135, 124, 0.88, { time: t, mood: 'happy' });
      Sketch.drawCharacter(ctx, 'alien', 245, 124, 0.88, { time: t, moving: true });
    }
  }

  function createSession(gameId, players, onComplete) {
    const arena = { left: 86, top: 108, right: W - 86, bottom: H - 48 };
    const aw = arena.right - arena.left;
    const ah = arena.bottom - arena.top;
    const cx = (arena.left + arena.right) / 2;
    const cy = (arena.top + arena.bottom) / 2;

    const actors = players.map((p, idx) => {
      const ang = (idx / players.length) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.cos(ang) * (aw * 0.31);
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
        shield: 0, // pass immunity shield in Hot Bomb!
        facing: Math.cos(ang) >= 0 ? -1 : 1,
        moving: false,
        score: 0,
        balloon: 0,
        pumpAnim: 0,
        finishedAt: null,
        quizChoice: -1,
        quizTime: 0,
        // Reaction mini-game per-round state
        reactState: 'waiting', // 'waiting' | 'pressed' | 'falsestart'
        reactMs: null,
        botReactTarget: 0,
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
      popups: [],
      dirtyPhoneSync: true,
      // 1. Blinking Cubes (8x5 large colorful 3D cubes, 3.0s blinking warning!)
      cubes: [],
      cubeCols: 8,
      cubeRows: 5,
      cubeWaveTimer: 1.2,
      cubeWaveNum: 0,
      maxDuration: 40,
      // 2. First Press Reaction (3 rounds)
      reactRound: 1,
      reactTotalRounds: 3,
      reactSubPhase: 'wait', // 'wait' | 'go' | 'summary'
      reactTimer: 2.5 + Math.random() * 2.4,
      reactGoElapsed: 0,
      reactOrderCount: 0,
      // 3. Balloon Race
      balloonMaxTime: 22,
      // 4. Clear Hot Bomb
      bombHolderIdx: -1,
      bombFuse: 9.5,
      bombMaxFuse: 9.5,
      lastTickSound: 0,
      respawnBombDelay: 0,
      obstacles: [],
      // 5. Family Quiz
      quizQuestions: [],
      quizIdx: 0,
      quizSubPhase: 'ask',
      quizTimer: 12,
      onComplete
    };

    // ---- GAME-SPECIFIC SETUP ----
    if (gameId === 'blinking_cubes') {
      const padX = 28;
      const padY = 20;
      const cellW = (aw - padX * 2) / session.cubeCols;
      const cellH = (ah - padY * 2) / session.cubeRows;
      const palette = ['#a5d8ff', '#b2f2bb', '#ffec99', '#ffd8a8', '#eebefa', '#ffc9c9'];

      for (let r = 0; r < session.cubeRows; r++) {
        for (let c = 0; c < session.cubeCols; c++) {
          session.cubes.push({
            r, c,
            x: arena.left + padX + c * cellW + 5,
            y: arena.top + padY + r * cellH + 5,
            w: cellW - 10,
            h: cellH - 14,
            baseColor: palette[(r + c) % palette.length],
            state: 'solid', // 'solid' | 'blinking' | 'falling' | 'gone'
            blinkTimer: 3.0, // EXACT 3.0 SECONDS BLINKING!
            lastSecBeep: 4,
            fallScale: 1
          });
        }
      }

      // Place up to 8 players cleanly centered on distinct cubes!
      const spawnCells = [
        [1, 1], [6, 1], [1, 3], [6, 3],
        [3, 1], [4, 3], [2, 2], [5, 2]
      ];
      actors.forEach((a, i) => {
        const [cc, rr] = spawnCells[i % spawnCells.length];
        const cube = session.cubes.find((cb) => cb.c === cc && cb.r === rr) || session.cubes[0];
        a.x = cube.x + cube.w / 2;
        a.y = cube.y + cube.h / 2;
      });
    } else if (gameId === 'hot_bomb') {
      session.bombHolderIdx = Math.floor(Math.random() * actors.length);
      // Only 2 clean rounded center pillows so movement is open and unobstructed!
      session.obstacles = [
        { x: W / 2 - 220, y: cy + 10, r: 38, color: '#ffe066' },
        { x: W / 2 + 220, y: cy + 10, r: 38, color: '#74c0fc' }
      ];
    } else if (gameId === 'first_press') {
      resetReactionRound(session, 1);
    } else if (gameId === 'family_quiz') {
      session.quizQuestions = pickQuizQuestions(3);
      session.quizIdx = 0;
      session.quizSubPhase = 'ask';
      session.quizTimer = 12.0;
    }

    activeSessionRef = session;
    return session;
  }

  function resetReactionRound(session, roundNum) {
    session.reactRound = roundNum;
    session.reactSubPhase = 'wait';
    session.reactTimer = 2.2 + Math.random() * 2.8;
    session.reactGoElapsed = 0;
    session.reactOrderCount = 0;
    session.actors.forEach((a) => {
      a.reactState = 'waiting';
      a.reactMs = null;
      a.botReactTarget = 0.30 + Math.random() * 0.42;
    });
    session.dirtyPhoneSync = true;
  }

  function spawnPopup(session, x, y, text, color = '#22252a') {
    session.popups.push({ x, y, text, color, life: 1.15, maxLife: 1.15 });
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
    } else if (payload.type === 'rapid_tap' && session.gameId === 'balloon_race') {
      if (session.phase !== 'play' || actor.finishedAt !== null) return;
      actor.balloon = Math.min(100, actor.balloon + 2.8);
      actor.pumpAnim = 0.18;
      SketchAudio.hop(Math.floor(actor.balloon / 12));
      if (actor.balloon >= 100) {
        actor.balloon = 100;
        actor.finishedAt = session.elapsed;
        SketchAudio.bonus();
        spawnExplosionParticles(session, actor.x, actor.y - 110, '#ffd43b', 24);
        finishSession(session);
      }
    } else if (payload.type === 'reaction_press' && session.gameId === 'first_press') {
      if (session.phase !== 'play' || actor.reactState !== 'waiting') return;
      if (session.reactSubPhase === 'wait') {
        // False start! Pressed too early!
        actor.reactState = 'falsestart';
        SketchAudio.trap();
        session.dirtyPhoneSync = true;
      } else if (session.reactSubPhase === 'go') {
        actor.reactState = 'pressed';
        actor.reactMs = Math.round(session.reactGoElapsed * 1000);
        const place = session.reactOrderCount++;
        const ptsTable = [150, 105, 75, 50, 40, 30, 25, 20];
        const earned = ptsTable[Math.min(place, ptsTable.length - 1)];
        actor.score += earned;
        if (place === 0) SketchAudio.bonus();
        else SketchAudio.click();
        session.dirtyPhoneSync = true;
      }
    } else if (payload.type === 'quiz_answer' && session.gameId === 'family_quiz') {
      if (session.phase === 'play' && session.quizSubPhase === 'ask' && actor.quizChoice < 0) {
        const ans = Number(payload.answerIdx);
        if (ans >= 0 && ans <= 3) {
          actor.quizChoice = ans;
          actor.quizTime = session.quizTimer;
          SketchAudio.click();
        }
      }
    }
  }

  function computeBotInput(session, actor) {
    let dx = 0, dy = 0;
    actor.aiTimer -= 1 / 60;
    if (actor.aiTimer <= 0) {
      actor.aiTimer = 0.25 + Math.random() * 0.35;
      actor.aiWanderAngle += (Math.random() - 0.5) * 1.6;
    }

    if (session.gameId === 'blinking_cubes') {
      // Stand on nearest solid non-blinking cube!
      let bestCube = null;
      let bestDist = Infinity;
      session.cubes.forEach((cb) => {
        if (cb.state !== 'solid') return;
        const cx = cb.x + cb.w / 2;
        const cy = cb.y + cb.h / 2;
        const d = Math.hypot(cx - actor.x, cy - actor.y);
        if (d < bestDist) {
          bestDist = d;
          bestCube = { cx, cy };
        }
      });
      if (bestCube && bestDist > 16) {
        dx = bestCube.cx - actor.x;
        dy = bestCube.cy - actor.y;
      }
    } else if (session.gameId === 'hot_bomb') {
      const isHolder = session.bombHolderIdx === actor.idx;
      let nearest = null;
      let bestD = Infinity;
      session.actors.forEach((other) => {
        if (!other.alive || other === actor || other.shield > 0) return;
        const d = Math.hypot(other.x - actor.x, other.y - actor.y);
        if (d < bestD) { bestD = d; nearest = other; }
      });
      if (isHolder && nearest) {
        dx = nearest.x - actor.x;
        dy = nearest.y - actor.y;
      } else if (!isHolder && session.bombHolderIdx >= 0) {
        const holder = session.actors[session.bombHolderIdx];
        if (holder && holder.alive) {
          dx = actor.x - holder.x + Math.cos(actor.aiWanderAngle) * 70;
          dy = actor.y - holder.y + Math.sin(actor.aiWanderAngle) * 70;
        }
      }
      const margin = 80;
      if (actor.x < session.arena.left + margin) dx += 150;
      if (actor.x > session.arena.right - margin) dx -= 150;
      if (actor.y < session.arena.top + margin) dy += 150;
      if (actor.y > session.arena.bottom - margin) dy -= 150;
    }

    const len = Math.hypot(dx, dy);
    if (len > 0.01) return { dx: dx / len, dy: dy / len };
    return { dx: 0, dy: 0 };
  }

  function finishSession(session) {
    if (session.phase === 'outro') return;
    session.phase = 'outro';
    session.outroTimer = 1.85;
    session.dirtyPhoneSync = true;
    SketchAudio.fanfare();

    let ranked;
    if (session.gameId === 'family_quiz' || session.gameId === 'first_press') {
      ranked = [...session.actors].sort((a, b) => b.score - a.score);
    } else if (session.gameId === 'balloon_race') {
      ranked = [...session.actors].sort((a, b) => {
        if (a.finishedAt !== null && b.finishedAt !== null) return a.finishedAt - b.finishedAt;
        if (a.finishedAt !== null) return -1;
        if (b.finishedAt !== null) return 1;
        return b.balloon - a.balloon;
      });
    } else {
      ranked = [...session.actors].sort((a, b) => {
        if (a.alive !== b.alive) return a.alive ? -1 : 1;
        return b.eliminatedAt - a.eliminatedAt;
      });
    }

    session.rankings = ranked.map((a, idx) => ({
      player: a.player,
      rank: idx + 1,
      scoreNote:
        session.gameId === 'family_quiz' || session.gameId === 'first_press'
          ? `${a.score} очк.`
          : session.gameId === 'balloon_race'
            ? `${Math.round(a.balloon)}%`
            : a.alive
              ? 'Выжил!'
              : `${Math.round(a.eliminatedAt)} сек`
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
    for (let i = session.popups.length - 1; i >= 0; i--) {
      session.popups[i].y -= 32 * dt;
      session.popups[i].life -= dt;
      if (session.popups[i].life <= 0) session.popups.splice(i, 1);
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

    // ======== 1. FIRST PRESS REACTION ========
    if (session.gameId === 'first_press') {
      if (session.reactSubPhase === 'wait') {
        session.reactTimer -= dt;
        if (session.reactTimer <= 0) {
          session.reactSubPhase = 'go';
          session.reactGoElapsed = 0;
          session.dirtyPhoneSync = true;
          SketchAudio.countdown(true);
        }
      } else if (session.reactSubPhase === 'go') {
        session.reactGoElapsed += dt;
        // Bots react around 300..720ms
        actors.forEach((a) => {
          if (a.player.isBot && a.reactState === 'waiting' && session.reactGoElapsed >= a.botReactTarget) {
            handleRemoteInput(session, a.player.id, { type: 'reaction_press' });
          }
        });

        const allDone = actors.every((a) => a.reactState !== 'waiting');
        if (allDone || session.reactGoElapsed >= 3.2) {
          session.reactSubPhase = 'summary';
          session.reactTimer = 2.4;
          session.dirtyPhoneSync = true;
        }
      } else if (session.reactSubPhase === 'summary') {
        session.reactTimer -= dt;
        if (session.reactTimer <= 0) {
          if (session.reactRound >= session.reactTotalRounds) {
            finishSession(session);
          } else {
            resetReactionRound(session, session.reactRound + 1);
          }
        }
      }
      return;
    }

    // ======== 2. PURE BALLOON RACE ========
    if (session.gameId === 'balloon_race') {
      actors.forEach((a) => {
        if (a.pumpAnim > 0) a.pumpAnim -= dt;
        if (a.player.isBot && a.finishedAt === null) {
          if (Math.random() < dt * 4.6) {
            handleRemoteInput(session, a.player.id, { type: 'rapid_tap' });
          }
        }
      });
      if (session.elapsed >= session.balloonMaxTime) {
        finishSession(session);
      }
      return;
    }

    // ======== 3. FAMILY QUIZ ========
    if (session.gameId === 'family_quiz') {
      const qObj = session.quizQuestions[session.quizIdx];
      session.quizTimer -= dt;

      if (session.quizSubPhase === 'ask') {
        actors.forEach((a) => {
          if (a.player.isBot && a.quizChoice < 0 && session.quizTimer < 9.5 && Math.random() < dt * 0.55) {
            a.quizChoice = Math.random() < 0.62 ? qObj.ans : Math.floor(Math.random() * 4);
            a.quizTime = session.quizTimer;
          }
        });

        if (actors.every((a) => a.quizChoice >= 0) || session.quizTimer <= 0) {
          session.quizSubPhase = 'reveal';
          session.quizTimer = 3.2;
          session.dirtyPhoneSync = true;

          let anyRight = false;
          actors.forEach((a) => {
            if (a.quizChoice === qObj.ans) {
              anyRight = true;
              a.score += 100 + Math.round(Math.max(0, a.quizTime) * 5);
            }
          });
          if (anyRight) SketchAudio.bonus();
          else SketchAudio.trap();
        }
      } else if (session.quizSubPhase === 'reveal' && session.quizTimer <= 0) {
        session.quizIdx++;
        if (session.quizIdx >= session.quizQuestions.length) {
          finishSession(session);
        } else {
          session.quizSubPhase = 'ask';
          session.quizTimer = 12.0;
          actors.forEach((a) => { a.quizChoice = -1; a.quizTime = 0; });
          session.dirtyPhoneSync = true;
          SketchAudio.surprise();
        }
      }
      return;
    }

    // ======== JOYSTICK ARENA MOVEMENT (BLINKING CUBES & HOT BOMB) ========
    actors.forEach((a) => {
      if (!a.alive) return;
      if (a.shield > 0) a.shield -= dt;

      let input = { dx: 0, dy: 0 };
      if (a.player.isBot) input = computeBotInput(session, a);
      else if (a.player.controlMode === 'phone') input = a.remoteMove || { dx: 0, dy: 0 };
      else input = getKeyboardMoveVector(a.player.localKeyIdx || 0);

      let baseSpeed = 215;
      if (session.gameId === 'hot_bomb' && session.bombHolderIdx === a.idx) {
        baseSpeed = 272; // Bomb holder has clear speed advantage to catch runners!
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

          const shove = 155;
          a.vx -= nx * shove;
          a.vy -= ny * shove;
          b.vx += nx * shove;
          b.vy += ny * shove;

          // Clear Hot Bomb Pass with 1.2s Immunity Shield!
          if (session.gameId === 'hot_bomb') {
            if (session.bombHolderIdx === a.idx && b.shield <= 0) {
              session.bombHolderIdx = b.idx;
              a.shield = 1.25;
              session.dirtyPhoneSync = true;
              SketchAudio.bombPass();
              spawnPopup(session, (a.x + b.x) / 2, (a.y + b.y) / 2 - 40, `💣 ПЕРЕДАЛ -> ${b.player.shortName || b.player.name}!`, '#c92a2a');
              spawnExplosionParticles(session, (a.x + b.x) / 2, (a.y + b.y) / 2, '#ffd43b', 12);
            } else if (session.bombHolderIdx === b.idx && a.shield <= 0) {
              session.bombHolderIdx = a.idx;
              b.shield = 1.25;
              session.dirtyPhoneSync = true;
              SketchAudio.bombPass();
              spawnPopup(session, (a.x + b.x) / 2, (a.y + b.y) / 2 - 40, `💣 ПЕРЕДАЛ -> ${a.player.shortName || a.player.name}!`, '#c92a2a');
              spawnExplosionParticles(session, (a.x + b.x) / 2, (a.y + b.y) / 2, '#ffd43b', 12);
            }
          } else {
            SketchAudio.bump();
          }
        }
      }
    }

    // ======== 4. BLINKING CUBES (3.0s WARNING!) ========
    if (session.gameId === 'blinking_cubes') {
      session.cubeWaveTimer -= dt;
      if (session.cubeWaveTimer <= 0) {
        session.cubeWaveNum++;
        session.cubeWaveTimer = Math.max(1.85, 2.7 - session.cubeWaveNum * 0.1);

        const solids = session.cubes.filter((c) => c.state === 'solid');
        // Always keep at least 3 safe cubes in late game!
        if (solids.length > 3) {
          const toBlinkCount = Math.min(solids.length - 3, 4 + Math.floor(session.cubeWaveNum * 0.75));
          for (let k = 0; k < toBlinkCount; k++) {
            const pickIdx = Math.floor(Math.random() * solids.length);
            const cube = solids.splice(pickIdx, 1)[0];
            cube.state = 'blinking';
            cube.blinkTimer = 3.0; // EXACT 3 SECONDS BLINK!
            cube.lastSecBeep = 4;
          }
          SketchAudio.bombTick(0.3);
        }
      }

      // Update cubes
      let beepPlayedThisFrame = false;
      session.cubes.forEach((cb) => {
        if (cb.state === 'blinking') {
          cb.blinkTimer -= dt;
          const sec = Math.ceil(cb.blinkTimer);
          if (sec < cb.lastSecBeep && sec >= 1) {
            cb.lastSecBeep = sec;
            if (!beepPlayedThisFrame) {
              beepPlayedThisFrame = true;
              SketchAudio.bombTick((3 - sec) * 0.45);
            }
          }
          if (cb.blinkTimer <= 0) {
            cb.state = 'falling';
            cb.fallScale = 1.0;
            if (!beepPlayedThisFrame) {
              beepPlayedThisFrame = true;
              SketchAudio.erase();
            }
          }
        } else if (cb.state === 'falling') {
          cb.fallScale -= dt * 3.2;
          if (cb.fallScale <= 0.1) {
            cb.state = 'gone';
          }
        }
      });

      // Check if players are over solid or blinking cubes (falling/gone = drop into pit!)
      actors.forEach((a) => {
        if (!a.alive) return;
        let safeSupport = false;
        session.cubes.forEach((cb) => {
          if (cb.state !== 'solid' && cb.state !== 'blinking') return;
          const nearX = Math.max(cb.x, Math.min(a.x, cb.x + cb.w));
          const nearY = Math.max(cb.y, Math.min(a.y, cb.y + cb.h));
          if (Math.hypot(a.x - nearX, a.y - nearY) < 14) {
            safeSupport = true;
          }
        });

        if (!safeSupport) {
          a.alive = false;
          a.eliminatedAt = session.elapsed;
          session.dirtyPhoneSync = true;
          SketchAudio.trap();
          spawnPopup(session, a.x, a.y - 25, `${a.player.shortName || a.player.name} упал!`, '#c92a2a');
          spawnExplosionParticles(session, a.x, a.y, '#ff6b6b', 18);
        }
      });

      if (actors.filter((a) => a.alive).length <= 1 || session.elapsed >= session.maxDuration) {
        finishSession(session);
      }
    }

    // ======== 5. CLEAR HOT BOMB ========
    else if (session.gameId === 'hot_bomb') {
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

      if (session.respawnBombDelay > 0) {
        session.respawnBombDelay -= dt;
        if (session.respawnBombDelay <= 0) {
          const aliveActors = actors.filter((a) => a.alive);
          if (aliveActors.length > 1) {
            const pick = aliveActors[Math.floor(Math.random() * aliveActors.length)];
            session.bombHolderIdx = pick.idx;
            session.bombMaxFuse = 8.5;
            session.bombFuse = 8.5;
            session.dirtyPhoneSync = true;
          }
        }
      } else if (session.bombHolderIdx >= 0) {
        session.bombFuse -= dt;
        const urgency = 1 - Math.max(0, session.bombFuse / session.bombMaxFuse);
        const tickInterval = Math.max(0.14, 0.5 - urgency * 0.35);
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
            spawnPopup(session, victim.x, victim.y - 35, `💥 БАБАХ! ${victim.player.shortName || victim.player.name} выбыл!`, '#c92a2a');
            spawnExplosionParticles(session, victim.x, victim.y, '#ff4d4f', 28);
          }
          session.bombHolderIdx = -1;
          session.dirtyPhoneSync = true;

          if (actors.filter((a) => a.alive).length <= 1) finishSession(session);
          else session.respawnBombDelay = 1.15;
        }
      }
    }
  }

  // ======== RENDERING ON BIG TV SCREEN (1360x800) ========
  function renderSession(ctx, session, timeSec) {
    Sketch.drawNotebookPage(ctx, W, H, { doubleSpread: false });
    const { arena, actors } = session;
    const aw = arena.right - arena.left;
    const ah = arena.bottom - arena.top;
    const meta = CATALOG.find((m) => m.id === session.gameId);

    // Top Header Banner
    Sketch.sketchRoundRect(ctx, W / 2 - 260, 14, 520, 52, 14, {
      fill: '#ffe066', shadow: true, lineWidth: 2.8
    });
    ctx.fillStyle = Sketch.INK;
    ctx.font = 'bold 28px Caveat, Pangolin, cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let headerText = `${meta.icon} ${meta.title}`;
    if (session.gameId === 'balloon_race' && session.phase === 'play') {
      headerText += ` • ${Math.max(0, Math.ceil(session.balloonMaxTime - session.elapsed))} сек`;
    } else if (session.gameId === 'first_press') {
      headerText += ` • Раунд ${session.reactRound}/${session.reactTotalRounds}`;
    } else if (session.gameId === 'family_quiz') {
      headerText += ` • Вопрос ${Math.min(session.quizIdx + 1, session.quizQuestions.length)}/${session.quizQuestions.length}`;
    }
    ctx.fillText(headerText, W / 2, 40);

    // ---- 1. RENDER FIRST PRESS REACTION ----
    if (session.gameId === 'first_press') {
      let boxFill = '#ff6b6b';
      let mainTitle = '🔴 ЖДИ ЗЕЛЁНЫЙ СИГНАЛ...';
      let subTitle = 'Палец над кнопкой — НЕ ЖМИ раньше времени!';

      if (session.reactSubPhase === 'go') {
        boxFill = '#51cf66';
        mainTitle = '🟢⚡ ЖМИ СЕЙЧАС!! ⚡🟢';
        subTitle = 'Кто быстрее всех нажмёт на телефоне?!';
      } else if (session.reactSubPhase === 'summary') {
        boxFill = '#ffe066';
        mainTitle = `Итоги раунда ${session.reactRound}/${session.reactTotalRounds}`;
        subTitle = 'Готовимся к следующему сигналу!';
      }

      Sketch.sketchRoundRect(ctx, W / 2 - 380, 120, 760, 215, 24, {
        fill: boxFill, shadow: true, lineWidth: 4
      });
      ctx.fillStyle = session.reactSubPhase === 'wait' ? '#fff' : Sketch.INK;
      ctx.font = 'bold 46px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(mainTitle, W / 2, 205);
      ctx.font = 'bold 22px Pangolin, sans-serif';
      ctx.fillText(subTitle, W / 2, 265);

      // Lineup of all family players with live millisecond times!
      const spacing = Math.min(152, (W - 180) / Math.max(1, actors.length));
      const startX = W / 2 - ((actors.length - 1) * spacing) / 2;
      actors.forEach((a, i) => {
        const px = startX + i * spacing;
        const py = 640;
        let mood = 'normal';
        let badgeTxt = 'Готов...';
        let badgeCol = '#fff';

        if (a.reactState === 'falsestart') {
          mood = 'dizzy';
          badgeTxt = '🚨 Фальстарт!';
          badgeCol = '#ffc9c9';
        } else if (a.reactState === 'pressed') {
          mood = 'happy';
          badgeTxt = `⚡ ${(a.reactMs / 1000).toFixed(2)} с`;
          badgeCol = '#8ce99a';
        }

        Sketch.sketchRoundRect(ctx, px - 56, py - 108, 112, 30, 9, { fill: badgeCol, shadow: true, lineWidth: 2 });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 15px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(badgeTxt, px, py - 92);

        Sketch.drawCharacter(ctx, a.player.charId, px, py, 0.96, {
          time: timeSec,
          mood,
          moving: a.reactState === 'pressed',
          label: `${a.player.shortName || a.player.name}: ${a.score}`,
          labelColor: a.player.badgeColor,
          seed: i + 1
        });
      });
    }

    // ---- 2. RENDER BALLOON RACE ----
    else if (session.gameId === 'balloon_race') {
      Sketch.sketchRoundRect(ctx, W / 2 - 310, 82, 620, 48, 14, {
        fill: '#8ce99a', shadow: true, lineWidth: 2.8
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 22px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎈 Быстро тапай по кнопке на телефоне! Первый до 100% побеждает!', W / 2, 107);

      // Finish Star Line
      Sketch.sketchLine(ctx, 110, 210, W - 110, 210, {
        stroke: '#e67700', dash: [10, 8], lineWidth: 2.8
      });
      ctx.fillStyle = '#e67700';
      ctx.font = 'bold 16px Pangolin, sans-serif';
      ctx.fillText('★ ФИНИШ ШАРИКОВ — 100% ★', W / 2, 192);

      const spacing = Math.min(152, (W - 180) / Math.max(1, actors.length));
      const startX = W / 2 - ((actors.length - 1) * spacing) / 2;
      actors.forEach((a, i) => {
        const px = startX + i * spacing;
        const py = 660;
        const pct = a.balloon / 100;
        const bRadius = 22 + pct * 54;
        const by = py - 110 - pct * 250;

        Sketch.sketchLine(ctx, px, py - 24, px, by + bRadius, { lineWidth: 2.2, seed: i });
        Sketch.sketchCircle(ctx, px, by, bRadius, {
          fill: a.player.badgeColor, shadow: true, lineWidth: 3, seed: i * 5
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 19px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(a.balloon)}%`, px, by + 2);

        const pumpSquash = a.pumpAnim > 0 ? -8 : 0;
        Sketch.drawCharacter(ctx, a.player.charId, px, py + pumpSquash, 0.94, {
          time: timeSec,
          moving: a.pumpAnim > 0,
          mood: a.balloon >= 100 ? 'happy' : 'normal',
          label: a.player.shortName || a.player.name,
          labelColor: a.player.badgeColor,
          seed: i + 1
        });
      });
    }

    // ---- 3. RENDER FAMILY QUIZ ----
    else if (session.gameId === 'family_quiz') {
      const qObj = session.quizQuestions[Math.min(session.quizIdx, session.quizQuestions.length - 1)];
      if (qObj) {
        Sketch.sketchRoundRect(ctx, 140, 86, W - 280, 124, 16, {
          fill: '#fffef9', shadow: true, lineWidth: 3
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 28px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        wrapText(ctx, qObj.q, W / 2, 136, W - 330, 34);

        if (session.phase === 'play' && session.quizSubPhase === 'ask') {
          const ratio = Math.max(0, session.quizTimer / 12.0);
          ctx.fillStyle = ratio < 0.3 ? '#fa5252' : '#51cf66';
          ctx.fillRect(175, 194, (W - 350) * ratio, 9);
        }

        const optColors = ['#ffe066', '#74c0fc', '#8ce99a', '#ff8fab'];
        const letters = ['А', 'Б', 'В', 'Г'];
        qObj.opts.forEach((opt, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const ox = 155 + col * 535;
          const oy = 236 + row * 102;
          let fill = optColors[idx];
          if (session.quizSubPhase === 'reveal') {
            fill = idx === qObj.ans ? '#69db7c' : '#e9ecef';
          }
          Sketch.sketchRoundRect(ctx, ox, oy, 515, 82, 14, {
            fill, shadow: true, lineWidth: session.quizSubPhase === 'reveal' && idx === qObj.ans ? 4.4 : 2.5
          });
          ctx.fillStyle = Sketch.INK;
          ctx.font = 'bold 24px Pangolin, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`[${letters[idx]}]  ${opt}`, ox + 24, oy + 43);
        });

        const spacing = Math.min(152, (W - 180) / Math.max(1, actors.length));
        const startX = W / 2 - ((actors.length - 1) * spacing) / 2;
        actors.forEach((a, i) => {
          const px = startX + i * spacing;
          const py = 660;
          let mood = 'normal';
          if (session.quizSubPhase === 'reveal') {
            mood = a.quizChoice === qObj.ans ? 'happy' : 'panic';
          }
          Sketch.drawCharacter(ctx, a.player.charId, px, py, 0.94, {
            time: timeSec,
            mood,
            moving: session.quizSubPhase === 'reveal' && a.quizChoice === qObj.ans,
            label: `${a.player.shortName || a.player.name}: ${a.score}`,
            labelColor: a.player.badgeColor,
            seed: i + 1
          });

          let badgeTxt = '🤔...';
          let badgeCol = '#fff';
          if (session.quizSubPhase === 'ask' && a.quizChoice >= 0) {
            badgeTxt = '✅ Ответил!';
            badgeCol = '#d3f9d8';
          } else if (session.quizSubPhase === 'reveal') {
            badgeTxt = a.quizChoice >= 0 ? letters[a.quizChoice] : '—';
            badgeCol = a.quizChoice === qObj.ans ? '#69db7c' : '#ffc9c9';
          }
          Sketch.sketchRoundRect(ctx, px - 48, py - 98, 96, 28, 8, { fill: badgeCol, lineWidth: 2 });
          ctx.fillStyle = Sketch.INK;
          ctx.font = 'bold 15px Pangolin, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(badgeTxt, px, py - 83);
        });
      }
    }

    // ---- 4. RENDER BLINKING CUBES (3-SECOND BLINK!) ----
    else if (session.gameId === 'blinking_cubes') {
      // Dark abyss pit underneath the floating cubes!
      Sketch.sketchRoundRect(ctx, arena.left, arena.top, aw, ah, 20, {
        fill: '#2b2f36', stroke: Sketch.INK, lineWidth: 3.6
      });

      // Draw each 3D floor cube
      session.cubes.forEach((cb, idx) => {
        if (cb.state === 'gone') return;

        ctx.save();
        const cx = cb.x + cb.w / 2;
        const cy = cb.y + cb.h / 2;
        if (cb.state === 'falling') {
          ctx.translate(cx, cy);
          ctx.scale(cb.fallScale, cb.fallScale);
          ctx.translate(-cx, -cy);
        }

        let topFill = cb.baseColor;
        let sideFill = '#ced4da';
        if (cb.state === 'blinking') {
          // Urgent alternating flash (faster as timer approaches 0!)
          const flashRate = cb.blinkTimer < 1.0 ? 14 : 7;
          const flashOn = Math.floor(timeSec * flashRate) % 2 === 0;
          topFill = flashOn ? '#ff4d4f' : '#ffe066';
          sideFill = flashOn ? '#c92a2a' : '#f08c00';
        }

        // 3D Cube bottom lip
        Sketch.sketchRoundRect(ctx, cb.x, cb.y + 9, cb.w, cb.h, 11, {
          fill: sideFill, lineWidth: 2.2, wobble: 0.8, seed: idx + 100
        });
        // 3D Cube top face
        Sketch.sketchRoundRect(ctx, cb.x, cb.y, cb.w, cb.h, 11, {
          fill: topFill, lineWidth: 2.6, wobble: 0.8, seed: idx
        });

        // Draw clear 3.. 2.. 1.. countdown right on blinking cubes!
        if (cb.state === 'blinking') {
          const secLeft = Math.max(1, Math.ceil(cb.blinkTimer));
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = Sketch.INK;
          ctx.lineWidth = 4;
          ctx.font = 'bold 34px Pangolin, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeText(String(secLeft), cx, cy);
          ctx.fillText(String(secLeft), cx, cy);
        }
        ctx.restore();
      });

      drawArenaActors(ctx, session, timeSec);
    }

    // ---- 5. RENDER CRYSTAL-CLEAR HOT BOMB ----
    else if (session.gameId === 'hot_bomb') {
      Sketch.sketchRoundRect(ctx, arena.left, arena.top, aw, ah, 22, {
        fill: 'rgba(255, 254, 246, 0.82)', shadow: true, lineWidth: 3.5
      });

      // Crystal-clear Top Status Strip explaining who has the bomb right now!
      const holder = session.bombHolderIdx >= 0 ? actors[session.bombHolderIdx] : null;
      const stripFill = holder ? '#ffc9c9' : '#d3f9d8';
      const stripMsg = holder && holder.alive
        ? `💣 БОМБА СЕЙЧАС У: ${(holder.player.name || '').toUpperCase()}!  (Взрыв через ${Math.ceil(session.bombFuse)} сек — ДОГОНЯЙ ДРУГИХ!)`
        : '✨ Готовим следующую бомбу — разбегайтесь!';

      Sketch.sketchRoundRect(ctx, W / 2 - 440, 74, 880, 42, 12, {
        fill: stripFill, shadow: true, lineWidth: 2.6
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 20px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stripMsg, W / 2, 96);

      // Center bounce pillows
      session.obstacles.forEach((ob, idx) => {
        Sketch.sketchCircle(ctx, ob.x, ob.y, ob.r, {
          fill: ob.color, shadow: true, lineWidth: 2.8, seed: idx * 9
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 13px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ПОДУШКА', ob.x, ob.y + 4);
      });

      // Pulsing Red Danger Ring & Target Arrow under the Bomb Holder!
      if (holder && holder.alive) {
        const pulseR = 38 + Math.sin(timeSec * 12) * 6;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 77, 79, 0.22)';
        ctx.strokeStyle = '#fa5252';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(holder.x, holder.y + 6, pulseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Find nearest target to show subtle pointer arrow for holder!
        let nearest = null;
        let bestD = Infinity;
        actors.forEach((o) => {
          if (!o.alive || o === holder || o.shield > 0) return;
          const d = Math.hypot(o.x - holder.x, o.y - holder.y);
          if (d < bestD) { bestD = d; nearest = o; }
        });
        if (nearest) {
          const ang = Math.atan2(nearest.y - holder.y, nearest.x - holder.x);
          const ax = holder.x + Math.cos(ang) * 52;
          const ay = holder.y + Math.sin(ang) * 52;
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.fillStyle = '#fa5252';
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(-6, -8);
          ctx.lineTo(-6, 8);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      drawArenaActors(ctx, session, timeSec);
    }

    // Particles & Popups
    session.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      Sketch.sketchCircle(ctx, pt.x, pt.y, pt.r, { fill: pt.color, lineWidth: 1.5 });
      ctx.restore();
    });

    session.popups.forEach((pp) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      ctx.font = 'bold 22px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 5;
      ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    });

    // Countdown / Stop overlays
    if (session.phase === 'countdown') {
      const num = Math.ceil(session.countdown);
      Sketch.sketchCircle(ctx, W / 2, H / 2, 78, { fill: '#ffe066', shadow: true, lineWidth: 4 });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 78px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num), W / 2, H / 2 + 2);
    } else if (session.phase === 'play' && session.elapsed < 0.6 && session.gameId !== 'first_press') {
      ctx.save();
      ctx.font = 'bold 66px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 8;
      ctx.strokeText('СТАРТ!', W / 2, H / 2);
      ctx.fillStyle = '#2b8a3e';
      ctx.fillText('СТАРТ!', W / 2, H / 2);
      ctx.restore();
    } else if (session.phase === 'outro') {
      Sketch.sketchRoundRect(ctx, W / 2 - 180, H / 2 - 50, 360, 100, 18, {
        fill: '#8ce99a', shadow: true, lineWidth: 4
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 56px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('СТОП ИГРА!', W / 2, H / 2);
    }
  }

  function drawArenaActors(ctx, session, timeSec) {
    const sorted = [...session.actors].sort((a, b) => a.y - b.y);
    const charScale = session.actors.length > 5 ? 0.88 : 0.96;

    sorted.forEach((a) => {
      if (!a.alive) return;
      const isBombHolder = session.gameId === 'hot_bomb' && session.bombHolderIdx === a.idx;

      // Draw Blue Pass-Immunity Shield Bubble if recently passed the bomb!
      if (a.shield > 0) {
        ctx.save();
        ctx.strokeStyle = '#339af0';
        ctx.fillStyle = 'rgba(116, 192, 252, 0.22)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(a.x, a.y, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      Sketch.drawCharacter(ctx, a.player.charId, a.x, a.y, charScale, {
        time: timeSec,
        moving: a.moving,
        mood: isBombHolder ? 'panic' : 'normal',
        facing: a.facing,
        hasBomb: isBombHolder,
        bombUrgent: isBombHolder && session.bombFuse < 3.0,
        bombSeconds: isBombHolder ? Math.max(1, Math.ceil(session.bombFuse)) : undefined,
        label: a.player.shortName || a.player.name,
        labelColor: isBombHolder ? '#ff8787' : a.player.badgeColor,
        seed: a.idx * 7 + 1
      });
    });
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
    W,
    H,
    CONTROL_SCHEMES,
    CATALOG,
    drawPreview,
    createSession,
    handleRemoteInput,
    updateSession,
    renderSession
  };
})();
