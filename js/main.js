// Main Coordinator for Sketch Party (Lobby -> Board Race -> Mini-Games -> Podium)
(() => {
  const PLAYER_BADGE_COLORS = ['#74c0fc', '#ff8fab', '#8ce99a', '#ffa94d'];

  // Lobby Configuration State
  let playerCount = 2;
  let mapLength = 34;
  const lobbySlots = [
    { charIdx: 0, isBot: false },
    { charIdx: 2, isBot: false },
    { charIdx: 1, isBot: false },
    { charIdx: 3, isBot: false }
  ];

  // Active Match State
  let mode = 'lobby'; // 'lobby' | 'board' | 'minigame'
  let practiceMode = false;
  let boardState = null;
  let mgSession = null;
  let lastMgIdx = -1;
  let pendingMgId = null;
  let lastMgWinner = null;

  // DOM Elements
  const screenLobby = document.getElementById('screen-lobby');
  const screenGame = document.getElementById('screen-game');
  const lobbyGrid = document.getElementById('lobby-players-grid');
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

  const btnSound = document.getElementById('btn-sound');
  const btnPracticeMenu = document.getElementById('btn-practice-menu');
  const btnRestartTop = document.getElementById('btn-restart-top');

  // ================= LOBBY RENDERING =================
  const lobbyCanvases = [];

  function renderLobbyCards() {
    lobbyGrid.innerHTML = '';
    lobbyCanvases.length = 0;

    for (let i = 0; i < playerCount; i++) {
      const slot = lobbySlots[i];
      const char = Sketch.CHARACTERS[slot.charIdx];
      const ctrl = MiniGames.CONTROL_SCHEMES[i];

      const card = document.createElement('div');
      card.className = 'player-card';

      card.innerHTML = `
        <div class="player-card-header">
          <span class="player-badge" style="background:${PLAYER_BADGE_COLORS[i]}">Игрок ${i + 1}</span>
          <button type="button" class="bot-toggle-btn ${slot.isBot ? 'is-bot' : ''}" data-slot="${i}">
            ${slot.isBot ? '🤖 Бот' : '👤 Человек'}
          </button>
        </div>
        <div class="char-preview-row">
          <button type="button" class="char-arrow-btn" data-dir="-1" data-slot="${i}">◀</button>
          <canvas width="110" height="110" class="char-avatar-canvas"></canvas>
          <button type="button" class="char-arrow-btn" data-dir="1" data-slot="${i}">▶</button>
        </div>
        <div class="char-name-title">${char.name}</div>
        <div class="char-quirk">${char.quirk}</div>
        <div class="controls-chip">
          ${slot.isBot ? 'Управляется компьютером' : `Бег: <strong>${ctrl.label}</strong>`}
        </div>
      `;

      lobbyGrid.appendChild(card);
      const cv = card.querySelector('canvas');
      lobbyCanvases.push({ cv, ctx: cv.getContext('2d'), slotIdx: i });
    }

    lobbyGrid.querySelectorAll('.char-arrow-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SketchAudio.click();
        const s = Number(btn.dataset.slot);
        const dir = Number(btn.dataset.dir);
        const len = Sketch.CHARACTERS.length;
        lobbySlots[s].charIdx = (lobbySlots[s].charIdx + dir + len) % len;
        renderLobbyCards();
      });
    });

    lobbyGrid.querySelectorAll('.bot-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SketchAudio.click();
        const s = Number(btn.dataset.slot);
        lobbySlots[s].isBot = !lobbySlots[s].isBot;
        renderLobbyCards();
      });
    });
  }

  // Segmented option buttons
  document.querySelectorAll('#player-count-btns .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      SketchAudio.click();
      document.querySelectorAll('#player-count-btns .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      playerCount = Number(btn.dataset.count);
      renderLobbyCards();
    });
  });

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

  // ================= BUILD PLAYERS LIST =================
  function createMatchPlayers() {
    const list = [];
    for (let i = 0; i < playerCount; i++) {
      const slot = lobbySlots[i];
      const char = Sketch.CHARACTERS[slot.charIdx];
      list.push({
        id: i + 1,
        idx: i,
        name: `Игрок ${i + 1}`,
        charName: char.name,
        charId: char.id,
        badgeColor: PLAYER_BADGE_COLORS[i],
        isBot: slot.isBot,
        tile: 0,
        diceBonus: 0,
        mgWins: 0,
        animating: false,
        renderPos: null,
        facing: 1,
        mood: 'normal'
      });
    }
    return list;
  }

  // ================= BOARD GAME FLOW =================
  let toastTimer = null;
  function showBoardToast(msg, bg = '#ffe066', duration = 2200) {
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
      x,
      y,
      vx: 0,
      vy: -38,
      text,
      color,
      life: 1.3,
      maxLife: 1.3
    });
  }

  function updateBoardHud() {
    if (!boardState) return;
    hudRoundBadge.textContent = `Раунд ${boardState.round} • Финиш: ${boardState.totalTiles}`;
    hudPlayers.innerHTML = boardState.players
      .map((p, idx) => {
        const active = idx === boardState.currentPlayerIdx ? 'active-turn' : '';
        const bonusTag = p.diceBonus > 0 ? `<span class="hud-bonus-pill">+${p.diceBonus} 🎲</span>` : '';
        return `
          <div class="hud-p-card ${active}">
            <span class="hud-dot" style="background:${p.badgeColor}"></span>
            <strong>И${p.id} (${p.charName})</strong>
            <span>Кл. ${p.tile}/${boardState.totalTiles}</span>
            ${bonusTag}
          </div>
        `;
      })
      .join('');
  }

  function startMatch() {
    SketchAudio.click();
    practiceMode = false;
    const tiles = BoardGame.buildBoard(mapLength);
    boardState = {
      totalTiles: mapLength,
      tiles,
      players: createMatchPlayers(),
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
    btnPracticeMenu.classList.remove('hidden');
    btnRestartTop.classList.remove('hidden');
    hideAllModals();

    beginPlayerTurn();
  }

  function beginPlayerTurn() {
    if (!boardState) return;
    updateBoardHud();
    const p = boardState.players[boardState.currentPlayerIdx];
    boardState.waitingForRoll = true;

    const bonusStr = p.diceBonus > 0 ? ` (Бонус +${p.diceBonus} к кубику!)` : '';
    turnBanner.textContent = `Ходит Игрок ${p.id} — ${p.charName}${bonusStr}`;
    turnBanner.style.background = p.badgeColor;

    const scheme = MiniGames.CONTROL_SCHEMES[p.idx];
    rollKeyHint.textContent = scheme.rollHint;

    if (p.isBot) {
      boardActionPanel.classList.add('hidden');
      setTimeout(() => {
        if (mode === 'board' && boardState && boardState.waitingForRoll) {
          triggerDiceRoll();
        }
      }, 750);
    } else {
      boardActionPanel.classList.remove('hidden');
    }
  }

  function triggerDiceRoll() {
    if (!boardState || !boardState.waitingForRoll) return;
    boardState.waitingForRoll = false;
    boardActionPanel.classList.add('hidden');

    const p = boardState.players[boardState.currentPlayerIdx];
    const finalValue = 1 + Math.floor(Math.random() * 6);
    const bonus = p.diceBonus;
    p.diceBonus = 0; // consume mini-game / surprise dice bonus

    boardState.diceAnim = {
      active: true,
      elapsed: 0,
      rollDuration: 0.78,
      holdDuration: 0.72,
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

  btnRollDice.addEventListener('click', () => {
    triggerDiceRoll();
  });

  // Step-by-step pawn movement coroutine
  function movePawnSteps(player, stepsDelta, onDone) {
    if (stepsDelta === 0) {
      onDone();
      return;
    }
    const dir = stepsDelta > 0 ? 1 : -1;
    let remaining = Math.abs(stepsDelta);
    player.animating = true;

    function nextHop() {
      const targetIdx = Math.max(0, Math.min(boardState.totalTiles, player.tile + dir));
      if (remaining <= 0 || targetIdx === player.tile) {
        player.animating = false;
        player.renderPos = null;
        updateBoardHud();
        onDone();
        return;
      }

      const fromTile = boardState.tiles[player.tile];
      const toTile = boardState.tiles[targetIdx];
      player.facing = toTile.x >= fromTile.x ? 1 : -1;

      const hopDur = 195;
      const startT = performance.now();
      SketchAudio.hop(targetIdx);

      function stepFrame(now) {
        const t = Math.min(1, (now - startT) / hopDur);
        const arc = Math.sin(t * Math.PI) * -22;
        player.renderPos = {
          x: fromTile.x + (toTile.x - fromTile.x) * t,
          y: fromTile.y - 12 + (toTile.y - fromTile.y) * t + arc
        };
        if (t < 1) {
          requestAnimationFrame(stepFrame);
        } else {
          player.tile = targetIdx;
          remaining--;
          updateBoardHud();
          // Check instant finish!
          if (player.tile >= boardState.totalTiles) {
            player.animating = false;
            player.renderPos = null;
            showVictoryScreen(player);
            return;
          }
          setTimeout(nextHop, 35);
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
      showBoardToast(`🚀 Бумажный самолётик! +${tile.value} клетки вперёд!`, '#8ce99a');
      spawnBoardText(tile.x, tile.y - 38, `+${tile.value} ВПЕРЁД!`, '#2b8a3e');
      setTimeout(() => {
        movePawnSteps(player, tile.value, () => {
          player.mood = 'normal';
          advanceTurn();
        });
      }, 650);
    } else if (tile.type === 'trap') {
      SketchAudio.trap();
      player.mood = 'panic';
      showBoardToast(`💦 Чернильная клякса! ${tile.value} клетки назад!`, '#ff8787');
      spawnBoardText(tile.x, tile.y - 38, `${tile.value} НАЗАД!`, '#c92a2a');
      setTimeout(() => {
        movePawnSteps(player, tile.value, () => {
          player.mood = 'normal';
          advanceTurn();
        });
      }, 650);
    } else if (tile.type === 'shortcut' && tile.shortcutTo !== null) {
      const jump = tile.shortcutTo - player.tile;
      SketchAudio.bonus();
      player.mood = 'happy';
      showBoardToast(`📎 Скрепка-мостик! Срезаем путь на +${jump} кл.!`, '#74c0fc');
      spawnBoardText(tile.x, tile.y - 38, 'СРЕЗКА!', '#1864ab');
      setTimeout(() => {
        movePawnSteps(player, jump, () => {
          player.mood = 'normal';
          advanceTurn();
        });
      }, 650);
    } else if (tile.type === 'reroll') {
      SketchAudio.bonus();
      showBoardToast(`🎲 Клетка-пружинка! ${player.name} бросает кубик ещё раз!`, '#ffe066');
      spawnBoardText(tile.x, tile.y - 38, 'ЕЩЁ ХОД!', '#e67700');
      setTimeout(() => {
        beginPlayerTurn();
      }, 850);
    } else if (tile.type === 'surprise') {
      SketchAudio.surprise();
      const roll = Math.floor(Math.random() * 4);
      if (roll === 0) {
        showBoardToast('🎁 Сюрприз: Реактивный карандаш! +3 клетки!', '#d0bfff');
        spawnBoardText(tile.x, tile.y - 38, 'СЮРПРИЗ +3!', '#5f3dc4');
        setTimeout(() => movePawnSteps(player, 3, advanceTurn), 700);
      } else if (roll === 1) {
        player.diceBonus += 3;
        updateBoardHud();
        showBoardToast('🎁 Сюрприз: Золотой кубик (+3 к следующему ходу)!', '#ffe066');
        spawnBoardText(tile.x, tile.y - 38, '+3 К КУБИКУ!', '#e67700');
        setTimeout(advanceTurn, 950);
      } else if (roll === 2) {
        // Swap with nearest player ahead if exists, else +2 forward
        const ahead = boardState.players
          .filter((o) => o !== player && o.tile > player.tile)
          .sort((a, b) => a.tile - b.tile)[0];
        if (ahead) {
          const tmp = player.tile;
          player.tile = ahead.tile;
          ahead.tile = tmp;
          updateBoardHud();
          showBoardToast(`🎁 Рокировка! ${player.name} поменялся местами с ${ahead.name}!`, '#d0bfff');
          spawnBoardText(boardState.tiles[player.tile].x, boardState.tiles[player.tile].y - 38, 'ОБМЕН!', '#5f3dc4');
          setTimeout(advanceTurn, 1100);
        } else {
          showBoardToast('🎁 Сюрприз лидера: +2 клетки вперёд!', '#8ce99a');
          setTimeout(() => movePawnSteps(player, 2, advanceTurn), 700);
        }
      } else {
        SketchAudio.trap();
        showBoardToast('🎁 Упс! Ластик стёр 1 шаг назад!', '#ffc9c9');
        setTimeout(() => movePawnSteps(player, -1, advanceTurn), 700);
      }
    } else {
      setTimeout(advanceTurn, 380);
    }
  }

  function advanceTurn() {
    if (!boardState || mode !== 'board') return;
    boardState.currentPlayerIdx++;
    if (boardState.currentPlayerIdx >= boardState.players.length) {
      // Full round finished -> Launch Mini-Game between rounds!
      boardState.currentPlayerIdx = 0;
      boardState.round++;
      updateBoardHud();
      openNextMiniGameIntro(false);
    } else {
      beginPlayerTurn();
    }
  }

  // ================= MINI-GAME MODALS & TRANSITIONS =================
  function hideAllModals() {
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
    mgRewardText.textContent = isPractice
      ? 'Тренировочный раунд — играем ради веселья!'
      : '1 место: +2 клетки сразу и +2 к кубику! (2 место при 3–4 игр.: +1 к кубику)';

    const activePlayers = isPractice ? createMatchPlayers() : boardState.players;
    mgControlsList.innerHTML = activePlayers
      .map((p, i) => {
        const ctrl = MiniGames.CONTROL_SCHEMES[i];
        return `
          <div class="mg-ctrl-item">
            <span style="font-weight:bold; color:#22252a">
              <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p.badgeColor};border:1.5px solid #222"></span>
              И${p.id} (${p.charName})
            </span>
            <span>${p.isBot ? '🤖 Бот' : `<strong>${ctrl.label}</strong>`}</span>
          </div>
        `;
      })
      .join('');

    boardActionPanel.classList.add('hidden');
    modalMgIntro.classList.remove('hidden');
    SketchAudio.surprise();
  }

  function launchPendingMiniGame() {
    if (!pendingMgId) return;
    SketchAudio.click();
    modalMgIntro.classList.add('hidden');

    if (practiceMode) {
      screenLobby.classList.remove('active');
      screenGame.classList.add('active');
      btnRestartTop.classList.remove('hidden');
    }
    boardHud.classList.add('hidden');
    boardActionPanel.classList.add('hidden');

    const participants = practiceMode ? createMatchPlayers() : boardState.players;
    mode = 'minigame';
    mgSession = MiniGames.createSession(pendingMgId, participants, (rankings) => {
      showMiniGameResults(rankings);
    });
  }

  btnStartMinigame.addEventListener('click', launchPendingMiniGame);

  function showMiniGameResults(rankings) {
    const winner = rankings[0].player;
    lastMgWinner = winner;
    winner.mgWins = (winner.mgWins || 0) + 1;
    mgResultHeadline.textContent = `🏆 Победил ${winner.name} (${winner.charName})!`;

    mgResultList.innerHTML = rankings
      .map((r) => {
        let rewardLabel = 'Без бонуса';
        if (practiceMode) {
          rewardLabel = r.rank === 1 ? '🥇 Чемпион арены!' : `${r.rank} место`;
        } else if (r.rank === 1) {
          rewardLabel = '🥇 +2 клетки и +2 к кубику!';
        } else if (r.rank === 2 && rankings.length >= 3) {
          rewardLabel = '🥈 +1 к кубику!';
        }

        return `
          <div class="result-row ${r.rank === 1 ? 'rank-1' : ''}">
            <span><strong>#${r.rank}</strong> • ${r.player.name} (${r.player.charName})</span>
            <span><strong>${rewardLabel}</strong></span>
          </div>
        `;
      })
      .join('');

    btnMgContinue.innerHTML = practiceMode
      ? 'Выбрать другую игру / Меню <span class="key-pill">Пробел</span>'
      : 'Назад на карту! ➔ <span class="key-pill">Пробел</span>';

    modalMgResult.classList.remove('hidden');

    // Apply rewards to board players!
    if (!practiceMode && boardState) {
      rankings.forEach((r) => {
        if (r.rank === 1) {
          r.player.diceBonus += 2;
        } else if (r.rank === 2 && rankings.length >= 3) {
          r.player.diceBonus += 1;
        }
      });
    }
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

    // Move mini-game winner +2 steps forward right on the board!
    const winner = lastMgWinner;
    lastMgWinner = null;
    if (winner) {
      showBoardToast(`🏆 Бонус мини-игры: ${winner.name} шагает на +2 клетки!`, '#ffe066');
      movePawnSteps(winner, 2, () => {
        if (mode === 'board') beginPlayerTurn();
      });
    } else {
      beginPlayerTurn();
    }
  }

  btnMgContinue.addEventListener('click', closeMiniGameResults);

  // ================= PRACTICE PICKER & VICTORY =================
  function openPracticePicker() {
    SketchAudio.click();
    practiceMgGrid.innerHTML = MiniGames.CATALOG.map(
      (m) => `
        <div class="practice-mg-item" data-id="${m.id}">
          <div class="practice-mg-icon">${m.icon}</div>
          <strong>${m.title}</strong>
          <span style="font-size:0.84rem;color:#4e545f">${m.desc.slice(0, 72)}...</span>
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
          <span>Клетка ${p.tile}/${boardState.totalTiles} • Мини-игр: ${p.mgWins}</span>
        </div>
      `
      )
      .join('');

    drawVictoryPodium(sorted);
    modalVictory.classList.remove('hidden');
  }

  function drawVictoryPodium(sorted) {
    const ctx = victoryCanvas.getContext('2d');
    const vw = victoryCanvas.width;
    const vh = victoryCanvas.height;
    Sketch.drawNotebookPage(ctx, vw, vh, { doubleSpread: false });

    // Confetti stars
    for (let i = 0; i < 14; i++) {
      const cx = 30 + ((i * 89) % (vw - 60));
      const cy = 22 + ((i * 47) % 75);
      Sketch.sketchStar(ctx, cx, cy, 9, 4, i % 2 === 0 ? '#ffd43b' : '#ff8fab', i);
    }

    const slots = [
      { rankIdx: 0, x: vw / 2, h: 78, color: '#ffd43b', label: '1' },
      { rankIdx: 1, x: vw / 2 - 118, h: 54, color: '#dee2e6', label: '2' },
      { rankIdx: 2, x: vw / 2 + 118, h: 40, color: '#ffc078', label: '3' }
    ];

    slots.forEach((sl) => {
      const pl = sorted[sl.rankIdx];
      if (!pl) return;
      const py = vh - sl.h - 12;
      Sketch.sketchRoundRect(ctx, sl.x - 46, py, 92, sl.h, 8, {
        fill: sl.color,
        shadow: true,
        lineWidth: 2.6
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 26px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.fillText(sl.label, sl.x, py + sl.h / 2 + 8);

      Sketch.drawCharacter(ctx, pl.charId, sl.x, py - 26, 0.95, {
        mood: sl.rankIdx === 0 ? 'happy' : 'normal',
        crown: sl.rankIdx === 0,
        label: `И${pl.id}`,
        labelColor: pl.badgeColor
      });
    });
  }

  function returnToLobby() {
    SketchAudio.click();
    hideAllModals();
    mgSession = null;
    boardState = null;
    mode = 'lobby';
    screenGame.classList.remove('active');
    screenLobby.classList.add('active');
    btnPracticeMenu.classList.add('hidden');
    btnRestartTop.classList.add('hidden');
  }

  document.getElementById('btn-start-game').addEventListener('click', startMatch);
  document.getElementById('btn-play-again').addEventListener('click', startMatch);
  document.getElementById('btn-back-lobby').addEventListener('click', returnToLobby);
  btnRestartTop.addEventListener('click', returnToLobby);

  // Global keyboard shortcuts for board dice roll & modal confirmation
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
        const scheme = MiniGames.CONTROL_SCHEMES[p.idx];
        if (e.code === 'Space' || scheme.roll.includes(e.code)) {
          e.preventDefault();
          triggerDiceRoll();
        }
      }
    }
  });

  // ================= MAIN 60FPS ANIMATION LOOP =================
  let lastTime = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const timeSec = now / 1000;

    if (mode === 'lobby') {
      // Animate live doodle avatars in lobby cards!
      lobbyCanvases.forEach(({ cv, ctx, slotIdx }) => {
        ctx.clearRect(0, 0, cv.width, cv.height);
        const char = Sketch.CHARACTERS[lobbySlots[slotIdx].charIdx];
        Sketch.drawCharacter(ctx, char.id, cv.width / 2, cv.height / 2 + 12, 1.25, {
          time: timeSec,
          moving: false,
          mood: 'normal',
          seed: slotIdx + 1
        });
      });
    } else if (mode === 'board' && boardState) {
      // Update board particles
      for (let i = boardState.particles.length - 1; i >= 0; i--) {
        const pt = boardState.particles[i];
        pt.x += (pt.vx || 0) * dt;
        pt.y += (pt.vy || 0) * dt;
        pt.life -= dt;
        if (pt.life <= 0) boardState.particles.splice(i, 1);
      }

      // Update active dice roll animation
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
    } else if (mode === 'victory' && boardState) {
      BoardGame.renderBoard(gameCtx, boardState, timeSec);
    }

    // Animate preview canvas if Mini-Game Intro modal is open
    if (!modalMgIntro.classList.contains('hidden') && pendingMgId) {
      MiniGames.drawPreview(mgPreviewCanvas, pendingMgId);
    }

    requestAnimationFrame(frame);
  }

  renderLobbyCards();
  requestAnimationFrame(frame);
})();
