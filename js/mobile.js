// Mobile Phone Controller Logic v3 (?room=XXXX) — 18 Heroes, 16 Emotions, 5 Family Mini-Games
const MobileController = (() => {
  let active = false;
  let joined = false;
  let charIdx = Math.floor(Math.random() * Sketch.CHARACTERS.length);
  let playerName = '';
  let padMode = 'joystick';
  let joyVec = { dx: 0, dy: 0 };
  let moveSendInterval = null;
  let lastQuizQIdx = -1;
  let answeredQuizIdx = -1;
  let lastReactGoKey = '';
  let hadBombLastSync = false;

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  function isMobileClientUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.has('room');
  }

  function init() {
    if (!isMobileClientUrl()) return false;
    active = true;

    const params = new URLSearchParams(window.location.search);
    const roomCode = (params.get('room') || '').trim().toUpperCase();

    document.getElementById('screen-lobby').classList.remove('active');
    document.getElementById('screen-lobby').classList.add('hidden');
    document.getElementById('screen-game').classList.add('hidden');
    document.getElementById('host-top-controls').classList.add('hidden');
    document.getElementById('screen-mobile').classList.remove('hidden');

    try {
      const savedName = localStorage.getItem('sketch_party_name');
      const savedChar = localStorage.getItem('sketch_party_char');
      if (savedName) playerName = savedName;
      if (savedChar !== null) charIdx = Number(savedChar) % Sketch.CHARACTERS.length;
    } catch (_) {}

    const nameInput = document.getElementById('mob-name-input');
    nameInput.value = playerName;

    const connBadge = document.getElementById('mob-conn-badge');
    const avatarCanvas = document.getElementById('mob-avatar-canvas');
    const avatarCtx = avatarCanvas.getContext('2d');

    function updateCharPreviewText() {
      const ch = Sketch.CHARACTERS[charIdx];
      document.getElementById('mob-char-name').textContent = ch.name;
      document.getElementById('mob-char-quirk').textContent = ch.quirk;
      const counter = document.getElementById('mob-char-counter');
      if (counter) counter.textContent = `(${charIdx + 1}/${Sketch.CHARACTERS.length})`;
    }
    updateCharPreviewText();

    document.getElementById('mob-char-prev').addEventListener('click', () => {
      SketchAudio.click();
      charIdx = (charIdx - 1 + Sketch.CHARACTERS.length) % Sketch.CHARACTERS.length;
      updateCharPreviewText();
    });

    document.getElementById('mob-char-next').addEventListener('click', () => {
      SketchAudio.click();
      charIdx = (charIdx + 1) % Sketch.CHARACTERS.length;
      updateCharPreviewText();
    });

    function sendJoinPacket() {
      const cleanName = (nameInput.value || '').trim() || Sketch.CHARACTERS[charIdx].name.split(' ')[0];
      playerName = cleanName.slice(0, 12);
      try {
        localStorage.setItem('sketch_party_name', playerName);
        localStorage.setItem('sketch_party_char', String(charIdx));
      } catch (_) {}

      PartyNet.clientSend({
        type: 'join',
        name: playerName,
        charId: Sketch.CHARACTERS[charIdx].id
      });
    }

    document.getElementById('mob-btn-join').addEventListener('click', () => {
      SketchAudio.click();
      vibrate(40);
      joined = true;
      sendJoinPacket();
      showMobView('board');
    });

    document.getElementById('mob-btn-edit').addEventListener('click', () => {
      SketchAudio.click();
      showMobView('join');
    });

    document.getElementById('mob-btn-wave').addEventListener('click', () => {
      SketchAudio.hop(2);
      vibrate(35);
      PartyNet.clientSend({ type: 'wave' });
    });

    document.getElementById('mob-btn-host-start').addEventListener('click', () => {
      SketchAudio.bonus();
      vibrate(60);
      PartyNet.clientSend({ type: 'start_match' });
    });

    const btnRoll = document.getElementById('mob-btn-roll');
    btnRoll.addEventListener('click', () => {
      SketchAudio.diceLand();
      vibrate([50, 40, 80]);
      PartyNet.clientSend({ type: 'roll_dice' });
    });

    window.addEventListener('devicemotion', (ev) => {
      if (document.getElementById('mob-roll-box').classList.contains('hidden')) return;
      const acc = ev.accelerationIncludingGravity;
      if (!acc) return;
      if (Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0) > 23) {
        vibrate(70);
        PartyNet.clientSend({ type: 'roll_dice' });
      }
    });

    document.getElementById('mob-btn-confirm-modal').addEventListener('click', () => {
      SketchAudio.click();
      vibrate(40);
      PartyNet.clientSend({ type: 'modal_confirm' });
    });

    // 16 Expressive Emoji Reactions!
    document.querySelectorAll('.mob-emoji-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SketchAudio.click();
        vibrate(25);
        PartyNet.clientSend({ type: 'emoji', emoji: btn.dataset.emoji });
      });
    });

    setupJoystickControls();
    setupTapperAndReactionControls();

    PartyNet.startClient(roomCode, {
      onStatus(st) {
        if (st.status === 'connected' || st.status === 'connected_local') {
          connBadge.textContent = `🟢 Комната ${roomCode}`;
          connBadge.style.background = '#8ce99a';
          if (joined) sendJoinPacket();
        } else if (st.status === 'connecting' || st.status === 'reconnecting') {
          connBadge.textContent = `🟡 Связь (${roomCode})...`;
          connBadge.style.background = '#ffe066';
        } else {
          connBadge.textContent = `🔴 ${roomCode}`;
          connBadge.style.background = '#ff8787';
        }
      },
      onState(state) {
        applyHostState(state);
      }
    });

    function animLoop(now) {
      if (!document.getElementById('mob-view-join').classList.contains('hidden')) {
        avatarCtx.clearRect(0, 0, avatarCanvas.width, avatarCanvas.height);
        const ch = Sketch.CHARACTERS[charIdx];
        Sketch.drawCharacter(avatarCtx, ch.id, avatarCanvas.width / 2, avatarCanvas.height / 2 + 14, 1.4, {
          time: now / 1000,
          mood: 'normal'
        });
      }
      requestAnimationFrame(animLoop);
    }
    requestAnimationFrame(animLoop);

    return true;
  }

  function showMobView(viewName) {
    ['join', 'board', 'joystick', 'quiz', 'tapper', 'reaction'].forEach((v) => {
      document.getElementById('mob-view-' + v).classList.toggle('hidden', v !== viewName);
    });
  }

  function setupJoystickControls() {
    const toggleBtn = document.getElementById('mob-toggle-pad-mode');
    const joyWrap = document.getElementById('mob-joystick-wrap');
    const dpadWrap = document.getElementById('mob-dpad-wrap');
    const base = document.getElementById('mob-joystick-base');
    const knob = document.getElementById('mob-joystick-knob');

    toggleBtn.addEventListener('click', () => {
      padMode = padMode === 'joystick' ? 'dpad' : 'joystick';
      toggleBtn.textContent = padMode === 'joystick' ? 'Режим: Джойстик 🔄' : 'Режим: Кнопки 🔄';
      joyWrap.classList.toggle('hidden', padMode !== 'joystick');
      dpadWrap.classList.toggle('hidden', padMode !== 'dpad');
      setJoyVector(0, 0);
    });

    let activePointer = null;
    const maxR = 72;

    function updateKnobFromEvent(e) {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const normX = Math.abs(dx) < 8 ? 0 : dx / maxR;
      const normY = Math.abs(dy) < 8 ? 0 : dy / maxR;
      setJoyVector(normX, normY);
    }

    base.addEventListener('pointerdown', (e) => {
      activePointer = e.pointerId;
      base.setPointerCapture(e.pointerId);
      updateKnobFromEvent(e);
    });
    base.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointer) return;
      updateKnobFromEvent(e);
    });

    function releaseKnob(e) {
      if (e.pointerId !== activePointer) return;
      activePointer = null;
      knob.style.transform = 'translate(0px, 0px)';
      setJoyVector(0, 0);
    }
    base.addEventListener('pointerup', releaseKnob);
    base.addEventListener('pointercancel', releaseKnob);

    const activeDirs = new Set();
    function recomputeDpad() {
      let x = 0, y = 0;
      activeDirs.forEach((btn) => {
        x += Number(btn.dataset.dx);
        y += Number(btn.dataset.dy);
      });
      const len = Math.hypot(x, y);
      if (len > 0) setJoyVector(x / len, y / len);
      else setJoyVector(0, 0);
    }

    dpadWrap.querySelectorAll('.dpad-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        btn.setPointerCapture(e.pointerId);
        btn.classList.add('pressed');
        activeDirs.add(btn);
        recomputeDpad();
      });
      const up = () => {
        btn.classList.remove('pressed');
        activeDirs.delete(btn);
        recomputeDpad();
      };
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
    });
  }

  function setJoyVector(dx, dy) {
    joyVec = {
      dx: Math.round(dx * 100) / 100,
      dy: Math.round(dy * 100) / 100
    };
    PartyNet.clientSend({ type: 'move', dx: joyVec.dx, dy: joyVec.dy });

    if ((joyVec.dx !== 0 || joyVec.dy !== 0) && !moveSendInterval) {
      moveSendInterval = setInterval(() => {
        PartyNet.clientSend({ type: 'move', dx: joyVec.dx, dy: joyVec.dy });
      }, 55);
    } else if (joyVec.dx === 0 && joyVec.dy === 0 && moveSendInterval) {
      clearInterval(moveSendInterval);
      moveSendInterval = null;
    }
  }

  function setupTapperAndReactionControls() {
    // Pure Balloon Race button
    const tapBtn = document.getElementById('mob-btn-rapid-tap');
    tapBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      vibrate(15);
      PartyNet.clientSend({ type: 'rapid_tap' });
    });

    // First Press Reflex button (uses pointerdown for instant 0ms latency!)
    const reactBtn = document.getElementById('mob-btn-reaction');
    reactBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      vibrate(35);
      PartyNet.clientSend({ type: 'reaction_press' });
    });
  }

  let lastTurnNotifyId = '';

  function applyHostState(st) {
    if (!joined) return;
    const me = st.me;
    if (me) {
      const header = document.getElementById('mob-player-header');
      header.style.background = me.badgeColor || '#74c0fc';
      document.getElementById('mob-me-name').textContent = `${me.name} (${me.charName})`;
      document.getElementById('mob-me-stats').textContent = st.mode === 'lobby'
        ? 'В лобби'
        : `Шаг ${me.tile}/${st.totalTiles || 65}`;
    }

    if (st.mode === 'lobby') {
      showMobView('board');
      toggleBoardBoxes('mob-lobby-box');
      document.getElementById('mob-btn-host-start').classList.toggle('hidden', (st.playerCount || 0) < 2);
      return;
    }

    if (st.modal) {
      showMobView('board');
      toggleBoardBoxes('mob-modal-confirm-box');
      document.getElementById('mob-confirm-title').textContent = st.modal.title || 'Внимание на экран!';
      document.getElementById('mob-confirm-desc').textContent = st.modal.desc || '';
      document.getElementById('mob-btn-confirm-modal').textContent = st.modal.btnText || '🚀 Продолжить';
      return;
    }

    // Active Mini-Game!
    if (st.mode === 'minigame' && st.mg) {
      const mg = st.mg;
      if (mg.controlType === 'joystick') {
        showMobView('joystick');
        document.getElementById('mob-joy-title').textContent = mg.title;
        const alertEl = document.getElementById('mob-joy-status');
        if (me && me.mgAlive === false) {
          alertEl.textContent = '☠️ Ты выбыл в этом раунде — болеем за остальных!';
          alertEl.style.background = '#dee2e6';
        } else if (mg.gameId === 'hot_bomb') {
          if (me && me.hasBomb) {
            if (!hadBombLastSync) vibrate([90, 40, 120]);
            hadBombLastSync = true;
            alertEl.textContent = `💣 БОМБА У ТЕБЯ (${mg.bombSeconds || ''}с)! ДОГОНИ ЛЮБОГО!`;
            alertEl.style.background = '#ff8787';
          } else {
            hadBombLastSync = false;
            alertEl.textContent = mg.bombHolderName
              ? `🏃 Убегай! Бомба сейчас у: ${mg.bombHolderName}`
              : '✨ Разбегайтесь!';
            alertEl.style.background = '#d3f9d8';
          }
        } else {
          alertEl.textContent = '🎲 Уходи с мигающих кубиков за 3 секунды!';
          alertEl.style.background = '#fff3bf';
        }
      } else if (mg.controlType === 'tapper') {
        showMobView('tapper');
        const pct = me && me.balloonPct !== undefined ? me.balloonPct : 0;
        document.getElementById('mob-tap-banner').textContent = `🎈 Твой шар: ${pct}% — Первым накачай до 100%!`;
      } else if (mg.controlType === 'reaction') {
        showMobView('reaction');
        document.getElementById('mob-react-round').textContent = `⚡ Кто Первый Нажмёт! • Раунд ${mg.reactRound}/3`;
        const btn = document.getElementById('mob-btn-reaction');
        const ico = document.getElementById('mob-react-icon');
        const lbl = document.getElementById('mob-react-label');
        const sub = document.getElementById('mob-react-sub');

        btn.className = 'mob-giant-tap-btn';
        const mySt = me ? me.reactState : 'waiting';

        if (mySt === 'falsestart') {
          btn.classList.add('state-false');
          ico.textContent = '🚨😵';
          lbl.textContent = 'ФАЛЬСТАРТ!';
          sub.textContent = 'Нажал раньше сигнала! Ждём следующий раунд...';
        } else if (mySt === 'pressed') {
          btn.classList.add('state-done');
          ico.textContent = '⚡🏆';
          lbl.textContent = `${((me.reactMs || 0) / 1000).toFixed(2)} сек!`;
          sub.textContent = 'Отличная реакция! Смотри место на ТВ!';
        } else if (mg.reactSubPhase === 'go') {
          btn.classList.add('state-go');
          ico.textContent = '🟢⚡';
          lbl.textContent = 'ЖМИ СЕЙЧАС!!';
          sub.textContent = 'БЫСТРЕЕ ВСЕХ!';
          const goKey = `go_${mg.reactRound}`;
          if (lastReactGoKey !== goKey) {
            lastReactGoKey = goKey;
            vibrate(80);
          }
        } else {
          btn.classList.add('state-stop');
          ico.textContent = '🔴✋';
          lbl.textContent = 'ЖДИ ЗЕЛЁНЫЙ...';
          sub.textContent = 'Палец наготове, НЕ ЖМИ раньше!';
        }
      } else if (mg.controlType === 'quiz') {
        showMobView('quiz');
        renderQuizOnPhone(mg);
      }
      return;
    }

    // Board Turn Phase
    showMobView('board');
    if (st.surpriseChoice && me && st.surpriseChoice.chooserToken === PartyNet.getClientToken()) {
      toggleBoardBoxes('mob-target-box');
      document.getElementById('mob-target-prompt').textContent = st.surpriseChoice.prompt;
      const grid = document.getElementById('mob-target-buttons');
      grid.innerHTML = '';
      st.surpriseChoice.targets.forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sketch-btn';
        b.style.background = t.badgeColor;
        b.textContent = `${t.name} (Шаг ${t.tile})`;
        b.addEventListener('click', () => {
          vibrate(45);
          PartyNet.clientSend({ type: 'surprise_target', targetId: t.id });
        });
        grid.appendChild(b);
      });
    } else if (st.isMyTurn && st.waitingForRoll) {
      toggleBoardBoxes('mob-roll-box');
      const bonusNote = me && me.diceBonus > 0
        ? `Бонус +${me.diceBonus} к броску! Нажми или потряси!`
        : 'Нажми или потряси телефон!';
      document.getElementById('mob-roll-bonus-note').textContent = bonusNote;

      const turnKey = `${st.round}_${me ? me.id : 0}`;
      if (lastTurnNotifyId !== turnKey) {
        lastTurnNotifyId = turnKey;
        vibrate([80, 50, 110]);
      }
    } else {
      toggleBoardBoxes('mob-watch-box');
      document.getElementById('mob-watch-turn').textContent = st.turnText || 'Смотри на большой экран!';
    }
  }

  function toggleBoardBoxes(activeId) {
    ['mob-lobby-box', 'mob-roll-box', 'mob-target-box', 'mob-modal-confirm-box', 'mob-watch-box'].forEach((id) => {
      document.getElementById(id).classList.toggle('hidden', id !== activeId);
    });
  }

  function renderQuizOnPhone(mg) {
    document.getElementById('mob-quiz-question').textContent = mg.question || 'Приготовься...';
    const grid = document.getElementById('mob-quiz-options');
    const fb = document.getElementById('mob-quiz-feedback');

    if (mg.qIndex !== lastQuizQIdx) {
      lastQuizQIdx = mg.qIndex;
      answeredQuizIdx = -1;
      vibrate(40);
    }

    if (!mg.options || mg.phase !== 'ask') {
      grid.innerHTML = '';
      fb.classList.remove('hidden');
      fb.textContent = mg.phase === 'reveal'
        ? `Правильный ответ: ${mg.correctText || ''}`
        : 'Готовим следующий вопрос...';
      return;
    }

    if (answeredQuizIdx >= 0) {
      grid.innerHTML = '';
      fb.classList.remove('hidden');
      fb.textContent = '✅ Ответ отправлен! Смотри результаты на экране!';
      return;
    }

    fb.classList.add('hidden');
    const colors = ['#ffe066', '#74c0fc', '#8ce99a', '#ff8fab'];
    const letters = ['А', 'Б', 'В', 'Г'];

    grid.innerHTML = '';
    mg.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mob-quiz-btn';
      btn.style.background = colors[idx % colors.length];
      btn.innerHTML = `<span>[${letters[idx]}]</span> <span>${optText}</span>`;
      btn.addEventListener('click', () => {
        answeredQuizIdx = idx;
        vibrate(45);
        SketchAudio.click();
        PartyNet.clientSend({ type: 'quiz_answer', qIndex: mg.qIndex, answerIdx: idx });
        renderQuizOnPhone(mg);
      });
      grid.appendChild(btn);
    });
  }

  return {
    init,
    isActive: () => active
  };
})();
