// Main Host Coordinator v3 — 45-85 Step Boards, Slower Pawn Pacing, 18 Heroes, 16 Emotions & 5 Mini-Games
(() => {
  if (MobileController.init()) {
    return;
  }

  const MAX_PLAYERS = 8;
  const BADGE_COLORS = [
    '#74c0fc', '#ff8fab', '#8ce99a', '#ffa94d',
    '#d0bfff', '#ffe066', '#66d9e8', '#ffc078'
  ];

  const roster = [];
  let nextPlayerId = 1;
  let mapLength = 65; // Default 65 steps (45 / 65 / 85 options)

  let mode = 'lobby';
  let practiceMode = false;
  let boardState = null;
  let mgSession = null;
  let lastMgIdx = -1;
  let pendingMgId = null;
  let lastMgRecipients = [];
  let activeSurpriseChoice = null;

  const screenLobby = document.getElementById('screen-lobby');
  const screenGame = document.getElementById('screen-game');
  const lobbyGrid = document.getElementById('lobby-players-grid');
  const rosterCountLabel = document.getElementById('roster-count-label');
  const gameCanvas = document.getElementById('game-canvas');
  const gameCtx = gameCanvas.getContext('2d');

  const boardHud = document.getElementById('board-hud');
  const hudPlayers = document.getElementById('hud-players');
  const hudRoundBadge = document.getElementById('hud-round-badge');
  const boardActionPanel = document.getElementById('board-action-panel');
  const turnBanner = document.getElementById('turn-banner');
  const btnRollDice = document.getElementById('btn-roll-dice');
  const rollKeyHint = document.getElementById('roll-key-hint');
  const boardToast = document.getElementById('board-toast');

  const modalQrPopup = document.getElementById('modal-qr-popup');
  const modalMgIntro = document.getElementById('modal-mg-intro');
  const mgIntroTitle = document.getElementById('mg-intro-title');
  const mgPreviewCanvas = document.getElementById('mg-preview-canvas');
  const mgIntroDesc = document.getElementById('mg-intro-desc');
  const mgRewardText = document.getElementById('mg-reward-text');
  const mgControlsList = document.getElementById('mg-controls-list');
  const btnStartMinigame = document.getElementById('btn-start-minigame');

  const modalMgResult = document.getElementById('modal-mg-result');
  const mgResultHeadline = document.getElementById('mg-result-headline');
  const mgResultList = document.getElementById('mg-result-list');
  const btnMgContinue = document.getElementById('btn-mg-continue');

  const modalPractice = document.getElementById('modal-practice');
  const practiceMgGrid = document.getElementById('practice-mg-grid');

  const modalVictory = document.getElementById('modal-victory');
  const victoryTitle = document.getElementById('victory-title');
  const victoryCanvas = document.getElementById('victory-canvas');
  const victoryStandings = document.getElementById('victory-standings');

  const btnQrOverlay = document.getElementById('btn-qr-overlay');
  const btnSound = document.getElementById('btn-sound');
  const btnPracticeMenu = document.getElementById('btn-practice-menu');
  const btnRestartTop = document.getElementById('btn-restart-top');

  // ================= QR ROOM HOST INITIALIZATION =================
  let joinBaseUrl = window.location.origin + window.location.pathname;
  let fullJoinUrl = '';

  async function refreshQrDisplay(code) {
    joinBaseUrl = await PartyNet.resolveJoinBaseUrl();
    const sep = joinBaseUrl.includes('?') ? '&' : '?';
    fullJoinUrl = `${joinBaseUrl}${sep}room=${code}`;

    document.getElementById('lobby-room-code').textContent = code;
    document.getElementById('popup-room-code').textContent = code;
    document.getElementById('lobby-join-url').textContent = fullJoinUrl;

    PartyNet.renderQRToCanvas(document.getElementById('lobby-qr-canvas'), fullJoinUrl);
    PartyNet.renderQRToCanvas(document.getElementById('popup-qr-canvas'), fullJoinUrl);
  }

  const initialCode = PartyNet.startHost({
    onStatus(st) {
      const pill = document.getElementById('lobby-net-status');
      if (st.roomCode) refreshQrDisplay(st.roomCode);
      if (st.online) {
        pill.textContent = '🟢 Онлайн-комната активна (Wi-Fi / 4G)';
        pill.style.background = '#d3f9d8';
      } else {
        pill.textContent = '🟡 Локальная комната активна';
        pill.style.background = '#fff3bf';
      }
    },
    onJoin(token, payload) {
      handlePhoneJoin(token, payload);
    },
    onInput(token, payload) {
      handlePhoneAction(token, payload);
    },
    onLeave(token) {
      const p = findPlayerByToken(token);
      if (p) p.connected = false;
      if (mode === 'lobby') renderLobbyCards();
    }
  });
  refreshQrDisplay(initialCode);

  document.getElementById('btn-open-phone-tab').addEventListener('click', () => {
    const localTestUrl = `${window.location.origin}${window.location.pathname}?room=${PartyNet.getRoomCode()}`;
    window.open(localTestUrl, '_blank');
  });

  btnQrOverlay.addEventListener('click', () => {
    SketchAudio.click();
    modalQrPopup.classList.remove('hidden');
  });
  document.getElementById('btn-close-qr-popup').addEventListener('click', () => {
    SketchAudio.click();
    modalQrPopup.classList.add('hidden');
  });

  // ================= ROSTER & PHONE HANDLERS =================
  function findPlayerByToken(token) {
    const list = boardState ? boardState.players : roster;
    return list.find((p) => p.token === token) || null;
  }

  function pickUnusedCharIdx() {
    const used = new Set(roster.map((r) => r.charId));
    const idx = Sketch.CHARACTERS.findIndex((c) => !used.has(c.id));
    return idx >= 0 ? idx : roster.length % Sketch.CHARACTERS.length;
  }

  function handlePhoneJoin(token, payload) {
    const charObj = Sketch.CHARACTERS.find((c) => c.id === payload.charId) || Sketch.CHARACTERS[0];
    const cleanName = (payload.name || charObj.name.split(' ')[0]).trim().slice(0, 12);

    let existing = findPlayerByToken(token);
    if (existing) {
      existing.connected = true;
      existing.name = cleanName;
      existing.shortName = cleanName.slice(0, 10);
      existing.charId = charObj.id;
      existing.charName = charObj.name;
      if (mode === 'lobby') renderLobbyCards();
      else updateBoardHud();
      syncPhones();
      return;
    }

    const targetList = boardState ? boardState.players : roster;
    if (targetList.length >= MAX_PLAYERS) return;

    const slotIdx = targetList.length;
    const newPlayer = {
      id: nextPlayerId++,
      idx: slotIdx,
      token,
      connected: true,
      controlMode: 'phone',
      isBot: false,
      localKeyIdx: 0,
      name: cleanName,
      shortName: cleanName.slice(0, 10),
      charId: charObj.id,
      charName: charObj.name,
      badgeColor: BADGE_COLORS[slotIdx % BADGE_COLORS.length],
      tile: 0,
      stepsLeft: 0,
      diceBonus: 0,
      mgWins: 0,
      animating: false,
      renderPos: null,
      facing: 1,
      mood: 'normal',
      waveUntil: performance.now() / 1000 + 1.3
    };

    if (boardState) {
      boardState.players.push(newPlayer);
      roster.push({ ...newPlayer });
      updateBoardHud();
      showBoardToast(`📱 ${cleanName} присоединился к партии!`, '#8ce99a');
    } else {
      roster.push(newPlayer);
      renderLobbyCards();
    }

    SketchAudio.bonus();
    syncPhones();
  }

  function handlePhoneAction(token, payload) {
    if (!payload) return;
    if (payload.type === 'ping_check') {
      syncPhones();
      return;
    }

    const player = findPlayerByToken(token);
    if (!player) return;

    const nowSec = performance.now() / 1000;

    if (payload.type === 'wave') {
      player.waveUntil = nowSec + 1.4;
      player.reactionEmoji = '👋';
      player.reactionUntil = nowSec + 2.2;
      SketchAudio.hop(2);
      if (mode === 'lobby') renderLobbyCards();
    } else if (payload.type === 'emoji') {
      // Expressive 16-emoji reaction: changes character face, makes them jump & bursts floating emojis on TV!
      player.reactionEmoji = payload.emoji;
      player.reactionUntil = nowSec + 3.4;
      player.waveUntil = nowSec + 0.95;
      SketchAudio.hop(4);

      if (mode === 'board' && boardState) {
        const t = boardState.tiles[Math.min(boardState.tiles.length - 1, Math.max(0, player.tile))];
        for (let k = 0; k < 3; k++) {
          boardState.particles.push({
            x: t.x + (Math.random() - 0.5) * 44,
            y: t.y - 42 - k * 10,
            vx: (Math.random() - 0.5) * 35,
            vy: -42 - Math.random() * 25,
            text: payload.emoji,
            font: '26px sans-serif',
            life: 1.5,
            maxLife: 1.5
          });
        }
      }
    } else if (payload.type === 'start_match') {
      if (mode === 'lobby' && roster.length >= 2) {
        startMatch();
      }
    } else if (payload.type === 'roll_dice') {
      if (mode === 'board' && boardState && boardState.waitingForRoll) {
        const active = boardState.players[boardState.currentPlayerIdx];
        if (active && active.token === token) {
          triggerDiceRoll();
        }
      }
    } else if (payload.type === 'surprise_target') {
      if (activeSurpriseChoice && activeSurpriseChoice.chooserToken === token) {
        activeSurpriseChoice.resolve(Number(payload.targetId));
      }
    } else if (payload.type === 'modal_confirm') {
      if (!modalMgIntro.classList.contains('hidden')) {
        launchPendingMiniGame();
      } else if (!modalMgResult.classList.contains('hidden')) {
        closeMiniGameResults();
      } else if (!modalVictory.classList.contains('hidden')) {
        startMatch();
      }
    } else if (mode === 'minigame' && mgSession) {
      MiniGames.handleRemoteInput(mgSession, player.id, payload);
    }
  }

  function syncPhones() {
    const list = boardState ? boardState.players : roster;

    let modalInfo = null;
    if (!modalMgIntro.classList.contains('hidden')) {
      modalInfo = {
        title: mgIntroTitle.textContent,
        desc: mgIntroDesc.textContent,
        btnText: '🚀 ПОГНАЛИ!'
      };
    } else if (!modalMgResult.classList.contains('hidden')) {
      modalInfo = {
        title: mgResultHeadline.textContent,
        desc: 'Мини-игра завершена!',
        btnText: 'Назад на карту! ➔'
      };
    } else if (!modalVictory.classList.contains('hidden')) {
      modalInfo = {
        title: victoryTitle.textContent,
        desc: 'Партия окончена!',
        btnText: '🔄 Новая партия!'
      };
    }

    let mgInfo = null;
    if (mode === 'minigame' && mgSession) {
      const qObj = mgSession.gameId === 'family_quiz'
        ? mgSession.quizQuestions[Math.min(mgSession.quizIdx, mgSession.quizQuestions.length - 1)]
        : null;
      const holder = mgSession.bombHolderIdx >= 0 ? mgSession.actors[mgSession.bombHolderIdx] : null;
      mgInfo = {
        gameId: mgSession.gameId,
        controlType: mgSession.controlType,
        title: mgSession.title,
        bombHolderName: holder && holder.alive ? holder.player.name : '',
        bombSeconds: holder && holder.alive ? Math.max(1, Math.ceil(mgSession.bombFuse)) : 0,
        reactRound: mgSession.reactRound,
        reactSubPhase: mgSession.reactSubPhase,
        qIndex: mgSession.quizIdx,
        phase: mgSession.quizSubPhase,
        question: qObj ? qObj.q : '',
        options: qObj ? qObj.opts : [],
        correctText: qObj ? qObj.opts[qObj.ans] : ''
      };
    }

    const activeTurnPlayer = boardState ? boardState.players[boardState.currentPlayerIdx] : null;

    list.forEach((p) => {
      if (!p.token) return;
      let actor = null;
      if (mgSession) {
        actor = mgSession.actors.find((a) => a.player.id === p.id);
      }

      PartyNet.hostBroadcast(
        {
          mode,
          playerCount: list.length,
          totalTiles: boardState ? boardState.totalTiles : mapLength,
          round: boardState ? boardState.round : 1,
          isMyTurn: Boolean(activeTurnPlayer && activeTurnPlayer.id === p.id),
          waitingForRoll: Boolean(boardState && boardState.waitingForRoll),
          turnText: activeTurnPlayer ? `Сейчас ходит: ${activeTurnPlayer.name}` : '',
          surpriseChoice: activeSurpriseChoice
            ? {
                chooserToken: activeSurpriseChoice.chooserToken,
                prompt: activeSurpriseChoice.prompt,
                targets: activeSurpriseChoice.targets
              }
            : null,
          modal: modalInfo,
          mg: mgInfo,
          me: {
            id: p.id,
            name: p.name,
            charName: p.charName,
            badgeColor: p.badgeColor,
            tile: p.tile || 0,
            diceBonus: p.diceBonus || 0,
            mgAlive: actor ? actor.alive : true,
            hasBomb: Boolean(mgSession && actor && mgSession.bombHolderIdx === actor.idx),
            balloonPct: actor ? Math.round(actor.balloon || 0) : 0,
            reactState: actor ? actor.reactState : 'waiting',
            reactMs: actor ? actor.reactMs : null
          }
        },
        p.token
      );
    });
  }

  function addLocalOrBotSlot(isBot) {
    if (roster.length >= MAX_PLAYERS) return;
    SketchAudio.click();
    const cIdx = pickUnusedCharIdx();
    const char = Sketch.CHARACTERS[cIdx];
    const localCount = roster.filter((r) => r.controlMode === 'local').length;
    const slotIdx = roster.length;
    const name = isBot ? `Бот ${char.name.split(' ')[0]}` : `Игрок ${slotIdx + 1}`;

    roster.push({
      id: nextPlayerId++,
      idx: slotIdx,
      token: null,
      connected: true,
      controlMode: isBot ? 'bot' : 'local',
      isBot,
      localKeyIdx: localCount % MiniGames.CONTROL_SCHEMES.length,
      name,
      shortName: name.slice(0, 10),
      charId: char.id,
      charName: char.name,
      badgeColor: BADGE_COLORS[slotIdx % BADGE_COLORS.length],
      tile: 0,
      stepsLeft: 0,
      diceBonus: 0,
      mgWins: 0
    });
    renderLobbyCards();
    syncPhones();
  }

  document.getElementById('btn-add-bot').addEventListener('click', () => addLocalOrBotSlot(true));
  document.getElementById('btn-add-local').addEventListener('click', () => addLocalOrBotSlot(false));

  // ================= LOBBY RENDERING =================
  const lobbyCanvases = [];

  function renderLobbyCards() {
    rosterCountLabel.textContent = `Участники в комнате (${roster.length} / ${MAX_PLAYERS}):`;
    lobbyGrid.innerHTML = '';
    lobbyCanvases.length = 0;

    if (roster.length === 0) {
      lobbyGrid.innerHTML = `
        <div class="empty-roster-card">
          <div style="font-size:2.2rem">📱✨</div>
          <strong>Ждём подключения семьи!</strong>
          <span>Наведите камеру телефона на QR-код слева — каждый выберет своё имя и одного из 18 героев!</span>
          <span style="font-size:0.88rem">(Или нажмите «+ С клавиатуры» / «+ Бот» выше)</span>
        </div>
      `;
      return;
    }

    roster.forEach((p, i) => {
      p.idx = i;
      p.badgeColor = BADGE_COLORS[i % BADGE_COLORS.length];
      const char = Sketch.CHARACTERS.find((c) => c.id === p.charId) || Sketch.CHARACTERS[0];

      let ctrlLabel = '📱 Смартфон';
      if (p.controlMode === 'bot') ctrlLabel = '🤖 Компьютер';
      else if (p.controlMode === 'local') {
        ctrlLabel = `⌨️ ${MiniGames.CONTROL_SCHEMES[p.localKeyIdx || 0].label}`;
      }

      const card = document.createElement('div');
      card.className = 'player-card';
      card.innerHTML = `
        <div class="player-card-header">
          <span class="player-badge" style="background:${p.badgeColor}">${p.name}</span>
          <button type="button" class="kick-btn" data-idx="${i}" title="Убрать">✕</button>
        </div>
        <div class="char-preview-row">
          ${p.controlMode !== 'phone' ? `<button type="button" class="char-arrow-btn" data-dir="-1" data-idx="${i}">◀</button>` : ''}
          <canvas width="96" height="96" class="char-avatar-canvas"></canvas>
          ${p.controlMode !== 'phone' ? `<button type="button" class="char-arrow-btn" data-dir="1" data-idx="${i}">▶</button>` : ''}
        </div>
        <div class="char-name-title">${char.name}</div>
        <div class="controls-chip">${ctrlLabel}</div>
      `;

      lobbyGrid.appendChild(card);
      const cv = card.querySelector('canvas');
      lobbyCanvases.push({ cv, ctx: cv.getContext('2d'), player: p });
    });

    lobbyGrid.querySelectorAll('.kick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SketchAudio.click();
        roster.splice(Number(btn.dataset.idx), 1);
        renderLobbyCards();
        syncPhones();
      });
    });

    lobbyGrid.querySelectorAll('.char-arrow-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SketchAudio.click();
        const p = roster[Number(btn.dataset.idx)];
        const dir = Number(btn.dataset.dir);
        const len = Sketch.CHARACTERS.length;
        const cur = Sketch.CHARACTERS.findIndex((c) => c.id === p.charId);
        const next = Sketch.CHARACTERS[(cur + dir + len) % len];
        p.charId = next.id;
        p.charName = next.name;
        if (p.isBot) {
          p.name = `Бот ${next.name.split(' ')[0]}`;
          p.shortName = p.name.slice(0, 10);
        }
        renderLobbyCards();
      });
    });
  }

  document.querySelectorAll('#map-length-btns .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      SketchAudio.click();
      document.querySelectorAll('#map-length-btns .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mapLength = Number(btn.dataset.len);
    });
  });

  btnSound.addEventListener('click', () => {
    const muted = SketchAudio.toggleMute();
    btnSound.textContent = muted ? '🔇' : '🔊';
  });

  function ensureMinimumPlayers() {
    if (roster.length === 0) {
      addLocalOrBotSlot(false);
      addLocalOrBotSlot(true);
    } else if (roster.length === 1) {
      addLocalOrBotSlot(true);
    }
  }

  function buildActivePlayersCopy() {
    ensureMinimumPlayers();
    return roster.map((r, idx) => ({
      ...r,
      idx,
      badgeColor: BADGE_COLORS[idx % BADGE_COLORS.length],
      tile: 0,
      stepsLeft: 0,
      diceBonus: 0,
      mgWins: 0,
      animating: false,
      renderPos: null,
      facing: 1,
      mood: 'normal'
    }));
  }

  // ================= BOARD GAME FLOW (SLOWER DELIBERATE HOPS!) =================
  let toastTimer = null;
  function showBoardToast(msg, bg = '#ffe066', duration = 2600) {
    boardToast.textContent = msg;
    boardToast.style.background = bg;
    boardToast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      boardToast.classList.add('hidden');
    }, duration);
  }

  function spawnBoardText(x, y, text, color = '#22252a') {
    if (!boardState) return;
    boardState.particles.push({
      x, y, vx: 0, vy: -34, text, color, life: 1.45, maxLife: 1.45
    });
  }

  function updateBoardHud() {
    if (!boardState) return;
    hudRoundBadge.textContent = `Раунд ${boardState.round} • Финиш: ${boardState.totalTiles}`;
    hudPlayers.innerHTML = boardState.players
      .map((p, idx) => {
        const active = idx === boardState.currentPlayerIdx ? 'active-turn' : '';
        const bonusTag = p.diceBonus > 0 ? `<span class="hud-bonus-pill">+${p.diceBonus}🎲</span>` : '';
        const icon = p.controlMode === 'phone' ? '📱' : (p.isBot ? '🤖' : '⌨️');
        return `
          <div class="hud-p-card ${active}">
            <span class="hud-dot" style="background:${p.badgeColor}"></span>
            <strong>${icon} ${p.name}</strong>
            <span>${p.tile}/${boardState.totalTiles}</span>
            ${bonusTag}
          </div>
        `;
      })
      .join('');
  }

  function startMatch() {
    SketchAudio.click();
    practiceMode = false;
    const players = buildActivePlayersCopy();
    boardState = {
      roomCode: PartyNet.getRoomCode(),
      totalTiles: mapLength,
      tiles: BoardGame.buildBoard(mapLength),
      players,
      currentPlayerIdx: 0,
      round: 1,
      waitingForRoll: true,
      diceAnim: null,
      particles: []
    };

    mode = 'board';
    screenLobby.classList.remove('active');
    screenGame.classList.add('active');
    boardHud.classList.remove('hidden');
    btnQrOverlay.classList.remove('hidden');
    btnPracticeMenu.classList.remove('hidden');
    btnRestartTop.classList.remove('hidden');
    hideAllModals();

    beginPlayerTurn();
  }

  function beginPlayerTurn() {
    if (!boardState) return;
    activeSurpriseChoice = null;
    updateBoardHud();
    const p = boardState.players[boardState.currentPlayerIdx];
    boardState.waitingForRoll = true;

    const bonusStr = p.diceBonus > 0 ? ` (Бонус +${p.diceBonus} к кубику!)` : '';
    turnBanner.textContent = `Ходит ${p.name} — ${p.charName}${bonusStr}`;
    turnBanner.style.background = p.badgeColor;

    if (p.controlMode === 'phone') {
      rollKeyHint.textContent = '📱 Жми на телефоне!';
    } else if (p.controlMode === 'local') {
      rollKeyHint.textContent = MiniGames.CONTROL_SCHEMES[p.localKeyIdx || 0].rollHint;
    }

    syncPhones();

    if (p.isBot) {
      boardActionPanel.classList.add('hidden');
      setTimeout(() => {
        if (mode === 'board' && boardState && boardState.waitingForRoll) {
          triggerDiceRoll();
        }
      }, 900);
    } else {
      boardActionPanel.classList.remove('hidden');
    }
  }

  function triggerDiceRoll() {
    if (!boardState || !boardState.waitingForRoll) return;
    boardState.waitingForRoll = false;
    boardActionPanel.classList.add('hidden');
    syncPhones();

    const p = boardState.players[boardState.currentPlayerIdx];
    const finalValue = 1 + Math.floor(Math.random() * 6);
    const bonus = p.diceBonus;
    p.diceBonus = 0;

    boardState.diceAnim = {
      active: true,
      elapsed: 0,
      rollDuration: 0.85,
      holdDuration: 0.85,
      progress: 0,
      shownValue: 1,
      finalValue,
      bonus,
      angle: 0,
      shakeX: 0,
      shakeY: 0,
      settled: false,
      lastShakeTick: 0
    };
    updateBoardHud();
  }

  btnRollDice.addEventListener('click', triggerDiceRoll);

  // Smooth, relaxed step-by-step board movement (~0.49s per hop + live stepsLeft counter!)
  function movePawnSteps(player, stepsDelta, onDone) {
    if (stepsDelta === 0) {
      onDone();
      return;
    }
    const dir = stepsDelta > 0 ? 1 : -1;
    let remaining = Math.abs(stepsDelta);
    player.animating = true;
    player.stepsLeft = remaining;

    function nextHop() {
      const targetIdx = Math.max(0, Math.min(boardState.totalTiles, player.tile + dir));
      if (remaining <= 0 || targetIdx === player.tile) {
        player.animating = false;
        player.stepsLeft = 0;
        player.renderPos = null;
        updateBoardHud();
        onDone();
        return;
      }

      const fromTile = boardState.tiles[player.tile];
      const toTile = boardState.tiles[targetIdx];
      player.facing = toTile.x >= fromTile.x ? 1 : -1;
      player.stepsLeft = remaining;

      const hopDur = 370; // Gentle, easy-to-follow jump arc!
      const startT = performance.now();
      SketchAudio.hop(targetIdx);

      function stepFrame(now) {
        const rawT = Math.min(1, (now - startT) / hopDur);
        // Smooth ease-in-out horizontal, high parabolic hop vertical
        const ease = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        const arc = Math.sin(rawT * Math.PI) * -28;
        player.renderPos = {
          x: fromTile.x + (toTile.x - fromTile.x) * ease,
          y: fromTile.y - 10 + (toTile.y - fromTile.y) * ease + arc
        };
        if (rawT < 1) {
          requestAnimationFrame(stepFrame);
        } else {
          player.tile = targetIdx;
          remaining--;
          player.stepsLeft = remaining;
          updateBoardHud();
          if (player.tile >= boardState.totalTiles) {
            player.animating = false;
            player.stepsLeft = 0;
            player.renderPos = null;
            showVictoryScreen(player);
            return;
          }
          setTimeout(nextHop, 115); // Comfortable beat between each tile landing!
        }
      }
      requestAnimationFrame(stepFrame);
    }

    nextHop();
  }

  function resolveLandingTile(player) {
    if (player.tile >= boardState.totalTiles) {
      showVictoryScreen(player);
      return;
    }

    const tile = boardState.tiles[player.tile];
    if (tile.type === 'boost') {
      SketchAudio.bonus();
      player.mood = 'happy';
      showBoardToast(`🚀 Самолётик! ${player.name} летит ещё на +${tile.value} шага!`, '#8ce99a');
      spawnBoardText(tile.x, tile.y - 38, `+${tile.value} ВПЕРЁД!`, '#2b8a3e');
      setTimeout(() => {
        movePawnSteps(player, tile.value, () => {
          player.mood = 'normal';
          advanceTurn();
        });
      }, 950);
    } else if (tile.type === 'trap') {
      SketchAudio.trap();
      player.mood = 'panic';
      showBoardToast(`💦 Чернильная клякса! ${tile.value} шага назад!`, '#ff8787');
      spawnBoardText(tile.x, tile.y - 38, `${tile.value} НАЗАД!`, '#c92a2a');
      setTimeout(() => {
        movePawnSteps(player, tile.value, () => {
          player.mood = 'normal';
          advanceTurn();
        });
      }, 950);
    } else if (tile.type === 'shortcut' && tile.shortcutTo !== null) {
      const jump = tile.shortcutTo - player.tile;
      SketchAudio.bonus();
      player.mood = 'happy';
      showBoardToast(`📎 Скрепка-мостик! Срезаем путь на +${jump} шага!`, '#74c0fc');
      spawnBoardText(tile.x, tile.y - 38, 'СРЕЗКА!', '#1864ab');
      setTimeout(() => {
        movePawnSteps(player, jump, () => {
          player.mood = 'normal';
          advanceTurn();
        });
      }, 950);
    } else if (tile.type === 'reroll') {
      SketchAudio.bonus();
      showBoardToast(`🎲 Пружинка! ${player.name} бросает кубик ещё раз!`, '#ffe066');
      spawnBoardText(tile.x, tile.y - 38, 'ЕЩЁ ХОД!', '#e67700');
      setTimeout(beginPlayerTurn, 1050);
    } else if (tile.type === 'surprise') {
      SketchAudio.surprise();
      const others = boardState.players.filter((o) => o.id !== player.id && o.tile > 0);
      if (player.controlMode === 'phone' && others.length > 0 && Math.random() < 0.58) {
        promptPhoneSurpriseTarget(player, others);
        return;
      }

      const roll = Math.floor(Math.random() * 3);
      if (roll === 0) {
        showBoardToast('🎁 Сюрприз: Реактивный карандаш! +4 шага вперёд!', '#d0bfff');
        spawnBoardText(tile.x, tile.y - 38, 'СЮРПРИЗ +4!', '#5f3dc4');
        setTimeout(() => movePawnSteps(player, 4, advanceTurn), 950);
      } else if (roll === 1) {
        player.diceBonus += 3;
        updateBoardHud();
        showBoardToast(`🎁 Золотой запас для ${player.name}: +3 к следующему кубику!`, '#ffe066');
        spawnBoardText(tile.x, tile.y - 38, '+3 К КУБИКУ!', '#e67700');
        setTimeout(advanceTurn, 1100);
      } else {
        const ahead = boardState.players
          .filter((o) => o !== player && o.tile > player.tile)
          .sort((a, b) => a.tile - b.tile)[0];
        if (ahead) {
          const tmp = player.tile;
          player.tile = ahead.tile;
          ahead.tile = tmp;
          updateBoardHud();
          showBoardToast(`🎁 Рокировка! ${player.name} поменялся местами с ${ahead.name}!`, '#d0bfff');
          setTimeout(advanceTurn, 1250);
        } else {
          showBoardToast('🎁 Бонус лидера: +3 шага вперёд!', '#8ce99a');
          setTimeout(() => movePawnSteps(player, 3, advanceTurn), 950);
        }
      }
    } else {
      setTimeout(advanceTurn, 520);
    }
  }

  function promptPhoneSurpriseTarget(player, others) {
    showBoardToast(`📱 ${player.name} выбирает на телефоне, кому кинуть кляксу (-3 шага)!`, '#d0bfff', 9500);
    let resolved = false;
    const autoTimeout = setTimeout(() => {
      if (!resolved) finishPick(others[0].id);
    }, 10500);

    function finishPick(targetId) {
      if (resolved) return;
      resolved = true;
      clearTimeout(autoTimeout);
      activeSurpriseChoice = null;
      syncPhones();
      const victim = boardState.players.find((p) => p.id === targetId) || others[0];
      SketchAudio.trap();
      showBoardToast(`💦 ${player.name} подбросил кляксу игроку ${victim.name} (-3 шага)!`, '#ff8787');
      movePawnSteps(victim, -3, advanceTurn);
    }

    activeSurpriseChoice = {
      chooserToken: player.token,
      prompt: '💦 Кому подбросить кляксу (-3 шага)?',
      targets: others.map((o) => ({ id: o.id, name: o.name, tile: o.tile, badgeColor: o.badgeColor })),
      resolve: finishPick
    };
    syncPhones();
  }

  function advanceTurn() {
    if (!boardState || mode !== 'board') return;
    boardState.currentPlayerIdx++;
    if (boardState.currentPlayerIdx >= boardState.players.length) {
      boardState.currentPlayerIdx = 0;
      boardState.round++;
      updateBoardHud();
      openNextMiniGameIntro(false);
    } else {
      beginPlayerTurn();
    }
  }

  // ================= MINI-GAMES FLOW =================
  function hideAllModals() {
    modalQrPopup.classList.add('hidden');
    modalMgIntro.classList.add('hidden');
    modalMgResult.classList.add('hidden');
    modalPractice.classList.add('hidden');
    modalVictory.classList.add('hidden');
  }

  function openNextMiniGameIntro(isPractice, explicitId = null) {
    practiceMode = isPractice;
    let chosenIdx;
    if (explicitId) {
      chosenIdx = MiniGames.CATALOG.findIndex((m) => m.id === explicitId);
    } else {
      const candidates = MiniGames.CATALOG.map((_, i) => i).filter((i) => i !== lastMgIdx);
      chosenIdx = candidates[Math.floor(Math.random() * candidates.length)];
    }
    lastMgIdx = chosenIdx;
    const meta = MiniGames.CATALOG[chosenIdx];
    pendingMgId = meta.id;

    mgIntroTitle.textContent = `${meta.icon} ${meta.title}`;
    mgIntroDesc.textContent = meta.desc;

    const activePlayers = isPractice ? buildActivePlayersCopy() : boardState.players;
    mgRewardText.textContent = isPractice
      ? 'Тренировочный раунд всей семьёй!'
      : activePlayers.length >= 5
        ? '🥇 1 м: +3 шага и +2🎲 • 🥈 2 м: +2 шага и +1🎲 • 🥉 3 м: +1🎲'
        : '🥇 1 место: +3 шага вперёд и +2 к кубику! (🥈 2 место: +1 к кубику)';

    mgControlsList.innerHTML = activePlayers
      .map((p) => {
        const how = p.controlMode === 'phone'
          ? '📱 Свой телефон'
          : (p.isBot ? '🤖 Бот' : `⌨️ ${MiniGames.CONTROL_SCHEMES[p.localKeyIdx || 0].label}`);
        return `
          <div class="mg-ctrl-item">
            <span><strong style="color:#22252a">${p.name}</strong></span>
            <span>${how}</span>
          </div>
        `;
      })
      .join('');

    boardActionPanel.classList.add('hidden');
    modalMgIntro.classList.remove('hidden');
    SketchAudio.surprise();
    syncPhones();
  }

  function launchPendingMiniGame() {
    if (!pendingMgId) return;
    SketchAudio.click();
    modalMgIntro.classList.add('hidden');

    if (practiceMode) {
      screenLobby.classList.remove('active');
      screenGame.classList.add('active');
      btnQrOverlay.classList.remove('hidden');
      btnRestartTop.classList.remove('hidden');
    }
    boardHud.classList.add('hidden');
    boardActionPanel.classList.add('hidden');

    const participants = practiceMode ? buildActivePlayersCopy() : boardState.players;
    mode = 'minigame';
    mgSession = MiniGames.createSession(pendingMgId, participants, (rankings) => {
      showMiniGameResults(rankings);
    });
    syncPhones();
  }

  btnStartMinigame.addEventListener('click', launchPendingMiniGame);

  function showMiniGameResults(rankings) {
    const winner = rankings[0].player;
    winner.mgWins = (winner.mgWins || 0) + 1;
    mgResultHeadline.textContent = `🏆 Победил ${winner.name} (${winner.charName})!`;

    const bigFamily = rankings.length >= 5;
    lastMgRecipients = [];

    mgResultList.innerHTML = rankings
      .map((r) => {
        let rewardLabel = 'Участие';
        if (practiceMode) {
          rewardLabel = r.rank === 1 ? '🥇 Чемпион!' : `${r.rank} место`;
        } else if (r.rank === 1) {
          rewardLabel = '🥇 +3 шага и +2 🎲';
        } else if (r.rank === 2 && rankings.length >= 3) {
          rewardLabel = bigFamily ? '🥈 +2 шага и +1 🎲' : '🥈 +1 🎲';
        } else if (r.rank === 3 && bigFamily) {
          rewardLabel = '🥉 +1 🎲';
        }

        const note = r.scoreNote ? ` (${r.scoreNote})` : '';
        return `
          <div class="result-row ${r.rank === 1 ? 'rank-1' : ''}">
            <span><strong>#${r.rank}</strong> • ${r.player.name}${note}</span>
            <span><strong>${rewardLabel}</strong></span>
          </div>
        `;
      })
      .join('');

    if (!practiceMode && boardState) {
      rankings.forEach((r) => {
        if (r.rank === 1) {
          r.player.diceBonus += 2;
          lastMgRecipients.push({ player: r.player, steps: 3 });
        } else if (r.rank === 2 && rankings.length >= 3) {
          r.player.diceBonus += 1;
          if (bigFamily) lastMgRecipients.push({ player: r.player, steps: 2 });
        } else if (r.rank === 3 && bigFamily) {
          r.player.diceBonus += 1;
        }
      });
    }

    modalMgResult.classList.remove('hidden');
    syncPhones();
  }

  function closeMiniGameResults() {
    SketchAudio.click();
    modalMgResult.classList.add('hidden');
    mgSession = null;

    if (practiceMode) {
      returnToLobby();
      openPracticePicker();
      return;
    }

    mode = 'board';
    boardHud.classList.remove('hidden');
    updateBoardHud();

    const queue = [...lastMgRecipients];
    lastMgRecipients = [];

    function runNextBonusMove() {
      if (queue.length === 0 || mode !== 'board') {
        if (mode === 'board') beginPlayerTurn();
        return;
      }
      const item = queue.shift();
      showBoardToast(`🏆 Награда мини-игры: ${item.player.name} шагает на +${item.steps}!`, '#ffe066');
      movePawnSteps(item.player, item.steps, runNextBonusMove);
    }

    runNextBonusMove();
  }

  btnMgContinue.addEventListener('click', closeMiniGameResults);

  // ================= PRACTICE & VICTORY =================
  function openPracticePicker() {
    SketchAudio.click();
    practiceMgGrid.innerHTML = MiniGames.CATALOG.map(
      (m) => `
        <div class="practice-mg-item" data-id="${m.id}">
          <div class="practice-mg-icon">${m.icon}</div>
          <strong>${m.title}</strong>
          <span style="font-size:0.82rem;color:#4e545f">${m.desc.slice(0, 82)}...</span>
        </div>
      `
    ).join('');

    practiceMgGrid.querySelectorAll('.practice-mg-item').forEach((el) => {
      el.addEventListener('click', () => {
        modalPractice.classList.add('hidden');
        openNextMiniGameIntro(true, el.dataset.id);
      });
    });

    modalPractice.classList.remove('hidden');
  }

  document.getElementById('btn-open-minigames').addEventListener('click', openPracticePicker);
  btnPracticeMenu.addEventListener('click', openPracticePicker);
  document.getElementById('btn-close-practice').addEventListener('click', () => {
    SketchAudio.click();
    modalPractice.classList.add('hidden');
  });

  function showVictoryScreen(champion) {
    mode = 'victory';
    boardActionPanel.classList.add('hidden');
    SketchAudio.fanfare();

    victoryTitle.textContent = `🏆 Победил ${champion.name} (${champion.charName})!`;

    const sorted = [...boardState.players].sort((a, b) => b.tile - a.tile || b.mgWins - a.mgWins);
    victoryStandings.innerHTML = sorted
      .map(
        (p, idx) => `
        <div class="result-row ${idx === 0 ? 'rank-1' : ''}">
          <span><strong>${idx + 1} место</strong> • ${p.name} (${p.charName})</span>
          <span>Шаг ${p.tile}/${boardState.totalTiles} • Побед: ${p.mgWins}</span>
        </div>
      `
      )
      .join('');

    drawVictoryPodium(sorted);
    modalVictory.classList.remove('hidden');
    syncPhones();
  }

  function drawVictoryPodium(sorted) {
    const ctx = victoryCanvas.getContext('2d');
    const vw = victoryCanvas.width;
    const vh = victoryCanvas.height;
    Sketch.drawNotebookPage(ctx, vw, vh, { doubleSpread: false });

    for (let i = 0; i < 14; i++) {
      const cx = 30 + ((i * 89) % (vw - 60));
      const cy = 22 + ((i * 47) % 75);
      Sketch.sketchStar(ctx, cx, cy, 9, 4, i % 2 === 0 ? '#ffd43b' : '#ff8fab', i);
    }

    const slots = [
      { rankIdx: 0, x: vw / 2, h: 78, color: '#ffd43b', label: '1' },
      { rankIdx: 1, x: vw / 2 - 122, h: 54, color: '#dee2e6', label: '2' },
      { rankIdx: 2, x: vw / 2 + 122, h: 40, color: '#ffc078', label: '3' }
    ];

    slots.forEach((sl) => {
      const pl = sorted[sl.rankIdx];
      if (!pl) return;
      const py = vh - sl.h - 12;
      Sketch.sketchRoundRect(ctx, sl.x - 48, py, 96, sl.h, 8, {
        fill: sl.color, shadow: true, lineWidth: 2.6
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 26px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.fillText(sl.label, sl.x, py + sl.h / 2 + 8);

      Sketch.drawCharacter(ctx, pl.charId, sl.x, py - 26, 0.92, {
        mood: sl.rankIdx === 0 ? 'happy' : 'normal',
        crown: sl.rankIdx === 0,
        label: pl.shortName || pl.name,
        labelColor: pl.badgeColor
      });
    });
  }

  function returnToLobby() {
    SketchAudio.click();
    hideAllModals();
    mgSession = null;
    boardState = null;
    activeSurpriseChoice = null;
    mode = 'lobby';
    screenGame.classList.remove('active');
    screenLobby.classList.add('active');
    btnQrOverlay.classList.add('hidden');
    btnPracticeMenu.classList.add('hidden');
    btnRestartTop.classList.add('hidden');
    renderLobbyCards();
    syncPhones();
  }

  document.getElementById('btn-start-game').addEventListener('click', startMatch);
  document.getElementById('btn-play-again').addEventListener('click', startMatch);
  document.getElementById('btn-back-lobby').addEventListener('click', returnToLobby);
  btnRestartTop.addEventListener('click', returnToLobby);

  window.addEventListener('keydown', (e) => {
    if (!modalMgIntro.classList.contains('hidden')) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        launchPendingMiniGame();
      }
      return;
    }
    if (!modalMgResult.classList.contains('hidden')) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        closeMiniGameResults();
      }
      return;
    }
    if (mode === 'board' && boardState && boardState.waitingForRoll) {
      const p = boardState.players[boardState.currentPlayerIdx];
      if (!p.isBot) {
        const scheme = MiniGames.CONTROL_SCHEMES[p.localKeyIdx || 0];
        if (e.code === 'Space' || (p.controlMode === 'local' && scheme.roll.includes(e.code))) {
          e.preventDefault();
          triggerDiceRoll();
        }
      }
    }
  });

  // ================= MAIN 60FPS HOST LOOP =================
  let lastTime = performance.now();
  let phoneSyncAccum = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const timeSec = now / 1000;

    if (mode === 'lobby') {
      lobbyCanvases.forEach(({ cv, ctx, player }) => {
        ctx.clearRect(0, 0, cv.width, cv.height);
        const waveJump = player.waveUntil && player.waveUntil > timeSec
          ? Math.abs(Math.sin((player.waveUntil - timeSec) * 16)) * 14
          : 0;
        const activeEmoji = player.reactionUntil && player.reactionUntil > timeSec ? player.reactionEmoji : null;
        Sketch.drawCharacter(ctx, player.charId, cv.width / 2, cv.height / 2 + 14, 1.05, {
          time: timeSec,
          waveJump,
          reactionEmoji: activeEmoji,
          seed: player.id
        });
      });
    } else if (mode === 'board' && boardState) {
      for (let i = boardState.particles.length - 1; i >= 0; i--) {
        const pt = boardState.particles[i];
        pt.x += (pt.vx || 0) * dt;
        pt.y += (pt.vy || 0) * dt;
        pt.life -= dt;
        if (pt.life <= 0) boardState.particles.splice(i, 1);
      }

      const da = boardState.diceAnim;
      if (da && da.active) {
        da.elapsed += dt;
        if (!da.settled) {
          da.progress = Math.min(1, da.elapsed / da.rollDuration);
          da.angle = da.elapsed * 14 * (1 - da.progress * 0.6);
          da.shakeX = (Math.random() - 0.5) * 14 * (1 - da.progress);
          da.shakeY = (Math.random() - 0.5) * 10 * (1 - da.progress);
          if (da.elapsed - da.lastShakeTick > 0.075) {
            da.lastShakeTick = da.elapsed;
            da.shownValue = 1 + Math.floor(Math.random() * 6);
            SketchAudio.diceShake();
          }
          if (da.elapsed >= da.rollDuration) {
            da.settled = true;
            da.shownValue = da.finalValue;
            da.angle = -0.05;
            da.shakeX = 0;
            da.shakeY = 0;
            SketchAudio.diceLand();
          }
        } else if (da.elapsed >= da.rollDuration + da.holdDuration) {
          da.active = false;
          const totalSteps = da.finalValue + da.bonus;
          const activePlayer = boardState.players[boardState.currentPlayerIdx];
          movePawnSteps(activePlayer, totalSteps, () => {
            resolveLandingTile(activePlayer);
          });
        }
      }

      BoardGame.renderBoard(gameCtx, boardState, timeSec);
    } else if (mode === 'minigame' && mgSession) {
      MiniGames.updateSession(mgSession, dt);
      MiniGames.renderSession(gameCtx, mgSession, timeSec);

      phoneSyncAccum += dt;
      if (mgSession.dirtyPhoneSync || phoneSyncAccum >= 0.22) {
        mgSession.dirtyPhoneSync = false;
        phoneSyncAccum = 0;
        syncPhones();
      }
    } else if (mode === 'victory' && boardState) {
      BoardGame.renderBoard(gameCtx, boardState, timeSec);
    }

    if (!modalMgIntro.classList.contains('hidden') && pendingMgId) {
      MiniGames.drawPreview(mgPreviewCanvas, pendingMgId);
    }

    requestAnimationFrame(frame);
  }

  renderLobbyCards();
  requestAnimationFrame(frame);
})();
