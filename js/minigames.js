// Action Mini-Games Engine for Sketch Party (2-4 Local Players + Optional Bots)
const MiniGames = (() => {
  const W = 1200;
  const H = 720;

  // Physical key codes (works identically on Russian ЙЦУКЕН and English QWERTY!)
  const CONTROL_SCHEMES = [
    {
      label: 'W A S D',
      rollHint: 'Пробел / W',
      up: ['KeyW'],
      down: ['KeyS'],
      left: ['KeyA'],
      right: ['KeyD'],
      roll: ['Space', 'KeyW']
    },
    {
      label: 'Стрелки ↑←↓→',
      rollHint: 'Enter / ↑',
      up: ['ArrowUp'],
      down: ['ArrowDown'],
      left: ['ArrowLeft'],
      right: ['ArrowRight'],
      roll: ['Enter', 'ArrowUp']
    },
    {
      label: 'I J K L',
      rollHint: 'I',
      up: ['KeyI'],
      down: ['KeyK'],
      left: ['KeyJ'],
      right: ['KeyL'],
      roll: ['KeyI']
    },
    {
      label: 'T F G H / Num 8456',
      rollHint: 'T / Num8',
      up: ['KeyT', 'Numpad8'],
      down: ['KeyG', 'Numpad5'],
      left: ['KeyF', 'Numpad4'],
      right: ['KeyH', 'Numpad6'],
      roll: ['KeyT', 'Numpad8']
    }
  ];

  const CATALOG = [
    {
      id: 'hot_bomb',
      icon: '💣',
      title: 'Горячая Бомба!',
      desc: 'У одного из героев в руках тикает бомба! Догони соперника и столкнись с ним, чтобы перекинуть бомбу до взрыва. Последний выживший побеждает!'
    },
    {
      id: 'falling_tiles',
      icon: '🧽',
      title: 'Ластик-Лава!',
      desc: 'Бумажные стикеры под ногами стираются ластиком и падают в красную маркерную лаву! Не стой на месте, толкай соперников и продержись дольше всех!'
    },
    {
      id: 'bomb_rain',
      icon: '💥',
      title: 'Бомбовый Шторм!',
      desc: 'С неба сыплются круглые и крестовые бомбы-кляксы! У каждого героя 2 сердечка. Уворачивайся от теней и ударных волн!'
    }
  ];

  const keysDown = new Set();
  window.addEventListener('keydown', (e) => {
    keysDown.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      if (document.activeElement && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
      }
    }
  });
  window.addEventListener('keyup', (e) => {
    keysDown.delete(e.code);
  });

  function getMoveVector(playerIndex) {
    const scheme = CONTROL_SCHEMES[playerIndex] || CONTROL_SCHEMES[0];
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

  // Draw preview doodle on the Mini-Game Intro modal canvas
  function drawPreview(canvas, gameId) {
    const ctx = canvas.getContext('2d');
    const pw = canvas.width;
    const ph = canvas.height;
    Sketch.drawNotebookPage(ctx, pw, ph, { doubleSpread: false });

    const t = performance.now() / 1000;
    if (gameId === 'hot_bomb') {
      Sketch.drawCharacter(ctx, 'cat', 125, 112, 0.95, {
        time: t,
        moving: true,
        mood: 'panic',
        hasBomb: true,
        bombUrgent: true,
        facing: 1
      });
      Sketch.sketchLine(ctx, 165, 105, 225, 105, { dash: [5, 5], lineWidth: 2.5 });
      Sketch.drawCharacter(ctx, 'dino', 265, 112, 0.95, {
        time: t,
        moving: true,
        mood: 'panic',
        facing: 1
      });
    } else if (gameId === 'falling_tiles') {
      // Lava bottom + sticky tiles
      ctx.fillStyle = 'rgba(255, 107, 107, 0.25)';
      ctx.fillRect(0, 125, pw, 45);
      const cols = ['#fff3bf', '#d0bfff', '#8ce99a', '#ffd8a8'];
      for (let i = 0; i < 4; i++) {
        if (i === 2) continue; // gap!
        Sketch.sketchRoundRect(ctx, 48 + i * 76, 108, 66, 26, 6, {
          fill: cols[i],
          shadow: true
        });
      }
      Sketch.drawCharacter(ctx, 'frog', 160, 86, 0.85, { time: t, moving: true, mood: 'normal' });
      Sketch.drawCharacter(ctx, 'ghost', 238, 98, 0.8, { time: t, mood: 'panic' });
    } else {
      // Bomb rain preview
      Sketch.sketchCircle(ctx, 110, 130, 26, { fill: 'rgba(255, 77, 79, 0.22)', stroke: '#fa5252', lineWidth: 2 });
      Sketch.sketchCircle(ctx, 110, 62, 16, { fill: '#2b2f36', lineWidth: 2.4 });
      Sketch.sketchStar(ctx, 124, 46, 7, 3, '#ffd43b', 3);

      Sketch.sketchCircle(ctx, 275, 120, 22, { fill: '#ff922b', lineWidth: 2.4 });
      Sketch.drawCharacter(ctx, 'cactus', 195, 112, 0.9, { time: t, moving: true, mood: 'panic' });
    }
  }

  // Create active mini-game runtime instance
  function createSession(gameId, players, onComplete) {
    const arena = { left: 90, top: 96, right: W - 90, bottom: H - 54 };
    const aw = arena.right - arena.left;
    const ah = arena.bottom - arena.top;

    // Spawn positions around center
    const spawnOffsets = [
      { x: arena.left + aw * 0.24, y: arena.top + ah * 0.28 },
      { x: arena.left + aw * 0.76, y: arena.top + ah * 0.28 },
      { x: arena.left + aw * 0.24, y: arena.top + ah * 0.72 },
      { x: arena.left + aw * 0.76, y: arena.top + ah * 0.72 }
    ];

    const actors = players.map((p, idx) => ({
      player: p,
      idx,
      x: spawnOffsets[idx].x,
      y: spawnOffsets[idx].y,
      vx: 0,
      vy: 0,
      r: 22,
      alive: true,
      eliminatedAt: 0,
      hp: 2,
      invuln: 0,
      facing: idx % 2 === 0 ? 1 : -1,
      moving: false,
      aiWanderAngle: Math.random() * Math.PI * 2,
      aiTimer: 0
    }));

    const session = {
      gameId,
      arena,
      actors,
      phase: 'countdown', // 'countdown' -> 'play' -> 'outro'
      countdown: 3.1,
      lastCountInt: 4,
      elapsed: 0,
      outroTimer: 0,
      particles: [],
      // Hot bomb state
      bombHolderIdx: -1,
      bombFuse: 8.5,
      bombMaxFuse: 8.5,
      bombPassCooldown: 0,
      lastTickSound: 0,
      respawnBombDelay: 0,
      obstacles: [],
      miniHazards: [],
      hazardSpawnTimer: 2.2,
      // Falling tiles state
      tilesGrid: [],
      tileCols: 11,
      tileRows: 7,
      tileW: 0,
      tileH: 0,
      autoDecayTimer: 7.0,
      // Bomb rain state
      fallingBombs: [],
      blasts: [],
      bombSpawnTimer: 0.6,
      maxDuration: 32,
      onComplete
    };

    // Game-specific initialization
    if (gameId === 'hot_bomb') {
      session.bombHolderIdx = Math.floor(Math.random() * actors.length);
      session.obstacles = [
        { x: W / 2 - 190, y: H / 2 + 20, r: 34, color: '#ff8fab' },
        { x: W / 2 + 190, y: H / 2 + 20, r: 34, color: '#74c0fc' },
        { x: W / 2, y: H / 2 - 95, r: 30, color: '#ffe066' },
        { x: W / 2, y: H / 2 + 135, r: 30, color: '#8ce99a' }
      ];
    } else if (gameId === 'falling_tiles') {
      const padX = 24;
      const padY = 18;
      session.tileW = (aw - padX * 2) / session.tileCols;
      session.tileH = (ah - padY * 2) / session.tileRows;
      const palette = ['#fff3bf', '#d0bfff', '#b2f2bb', '#ffd8a8', '#a5d8ff', '#ffc9c9'];

      for (let r = 0; r < session.tileRows; r++) {
        for (let c = 0; c < session.tileCols; c++) {
          session.tilesGrid.push({
            r,
            c,
            x: arena.left + padX + c * session.tileW,
            y: arena.top + padY + r * session.tileH,
            w: session.tileW - 6,
            h: session.tileH - 6,
            color: palette[(r + c) % palette.length],
            state: 'solid', // 'solid' | 'cracking' | 'gone'
            timer: 0.68
          });
        }
      }

      // Place actors neatly centered on symmetric corner tiles
      const startCells = [
        [1, 1],
        [session.tileCols - 2, 1],
        [1, session.tileRows - 2],
        [session.tileCols - 2, session.tileRows - 2]
      ];
      actors.forEach((a, i) => {
        const [cc, rr] = startCells[i];
        a.x = arena.left + padX + (cc + 0.5) * session.tileW - 3;
        a.y = arena.top + padY + (rr + 0.5) * session.tileH - 3;
      });
    }

    return session;
  }

  function spawnExplosionParticles(session, x, y, color = '#ff6b6b', count = 18) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 80 + Math.random() * 210;
      session.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 4 + Math.random() * 7,
        color: i % 2 === 0 ? color : '#2b2f36',
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85
      });
    }
  }

  // Bot AI input helper so optional bot slots play smartly!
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
        if (d < bestD) {
          bestD = d;
          nearest = other;
        }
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
      // Keep away from arena edges
      const margin = 75;
      if (actor.x < session.arena.left + margin) dx += 140;
      if (actor.x > session.arena.right - margin) dx -= 140;
      if (actor.y < session.arena.top + margin) dy += 140;
      if (actor.y > session.arena.bottom - margin) dy -= 140;
    } else if (session.gameId === 'falling_tiles') {
      // Steer toward nearby solid tiles
      let bestTile = null;
      let bestScore = -Infinity;
      session.tilesGrid.forEach((t) => {
        if (t.state !== 'solid') return;
        const tx = t.x + t.w / 2;
        const ty = t.y + t.h / 2;
        const d = Math.hypot(tx - actor.x, ty - actor.y);
        if (d < 165 && d > 18) {
          const score = -d + Math.sin(tx * 0.05 + actor.aiWanderAngle) * 25;
          if (score > bestScore) {
            bestScore = score;
            bestTile = { tx, ty };
          }
        }
      });
      if (bestTile) {
        dx = bestTile.tx - actor.x;
        dy = bestTile.ty - actor.y;
      } else {
        dx = Math.cos(actor.aiWanderAngle);
        dy = Math.sin(actor.aiWanderAngle);
      }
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
          if (Math.abs(actor.x - b.tx) < 38 && Math.abs(actor.y - b.ty) < 220) {
            dx += actor.x >= b.tx ? 180 : -180;
          }
          if (Math.abs(actor.y - b.ty) < 38 && Math.abs(actor.x - b.tx) < 220) {
            dy += actor.y >= b.ty ? 180 : -180;
          }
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
    session.outroTimer = 1.65;
    SketchAudio.fanfare();

    // Rank players: alive first (sorted by HP desc), then eliminated latest -> earliest
    const ranked = [...session.actors].sort((a, b) => {
      if (a.alive !== b.alive) return a.alive ? -1 : 1;
      if (a.alive && b.alive) return b.hp - a.hp;
      return b.eliminatedAt - a.eliminatedAt;
    });
    session.rankings = ranked.map((a, idx) => ({
      player: a.player,
      rank: idx + 1
    }));
  }

  function updateSession(session, dt) {
    // Update particles always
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
        SketchAudio.countdown(true);
      }
      return;
    }

    if (session.phase === 'outro') {
      session.outroTimer -= dt;
      if (session.outroTimer <= 0 && session.onComplete) {
        const cb = session.onComplete;
        session.onComplete = null;
        cb(session.rankings);
      }
      return;
    }

    session.elapsed += dt;
    const { arena, actors } = session;

    // 1. Move living actors
    actors.forEach((a) => {
      if (!a.alive) return;
      if (a.invuln > 0) a.invuln -= dt;

      const input = a.player.isBot ? computeBotInput(session, a) : getMoveVector(a.idx);
      let baseSpeed = 242;
      if (session.gameId === 'hot_bomb' && session.bombHolderIdx === a.idx) {
        baseSpeed = 294; // Bomb holder runs faster!
      }

      a.moving = Math.abs(input.dx) > 0.05 || Math.abs(input.dy) > 0.05;
      if (input.dx < -0.05) a.facing = -1;
      if (input.dx > 0.05) a.facing = 1;

      // Blend knockback velocity + controlled movement
      a.vx *= Math.pow(0.06, dt);
      a.vy *= Math.pow(0.06, dt);

      a.x += (input.dx * baseSpeed + a.vx) * dt;
      a.y += (input.dy * baseSpeed + a.vy) * dt;

      // Clamp to arena walls
      a.x = Math.max(arena.left + a.r, Math.min(arena.right - a.r, a.x));
      a.y = Math.max(arena.top + a.r, Math.min(arena.bottom - a.r, a.y));
    });

    // 2. Player-to-player collision & bomb passing / bumping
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

          // Bouncy shove impulse (stronger in Falling Tiles!)
          const shove = session.gameId === 'falling_tiles' ? 235 : 145;
          a.vx -= nx * shove;
          a.vy -= ny * shove;
          b.vx += nx * shove;
          b.vy += ny * shove;

          // Hot Bomb transfer!
          if (session.gameId === 'hot_bomb' && session.bombPassCooldown <= 0) {
            if (session.bombHolderIdx === a.idx) {
              session.bombHolderIdx = b.idx;
              session.bombPassCooldown = 0.48;
              SketchAudio.bombPass();
              spawnExplosionParticles(session, (a.x + b.x) / 2, (a.y + b.y) / 2, '#ffd43b', 10);
            } else if (session.bombHolderIdx === b.idx) {
              session.bombHolderIdx = a.idx;
              session.bombPassCooldown = 0.48;
              SketchAudio.bombPass();
              spawnExplosionParticles(session, (a.x + b.x) / 2, (a.y + b.y) / 2, '#ffd43b', 10);
            }
          } else {
            SketchAudio.bump();
          }
        }
      }
    }

    // 3. Game-specific mechanics
    if (session.gameId === 'hot_bomb') {
      // Eraser pillar collisions
      session.obstacles.forEach((ob) => {
        actors.forEach((a) => {
          if (!a.alive) return;
          const dx = a.x - ob.x;
          const dy = a.y - ob.y;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d < a.r + ob.r) {
            const nx = dx / d;
            const ny = dy / d;
            a.x = ob.x + nx * (a.r + ob.r);
            a.y = ob.y + ny * (a.r + ob.r);
          }
        });
      });

      // Occasional falling mini-firecracker hazards to keep players moving
      session.hazardSpawnTimer -= dt;
      if (session.hazardSpawnTimer <= 0) {
        session.hazardSpawnTimer = 2.3;
        session.miniHazards.push({
          x: arena.left + 90 + Math.random() * (arena.right - arena.left - 180),
          y: arena.top + 80 + Math.random() * (arena.bottom - arena.top - 160),
          timer: 1.35,
          maxTimer: 1.35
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
            const dx = a.x - hz.x;
            const dy = a.y - hz.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 85) {
              a.vx += (dx / d) * 340;
              a.vy += (dy / d) * 340;
            }
          });
          session.miniHazards.splice(i, 1);
        }
      }

      // Bomb fuse countdown
      if (session.respawnBombDelay > 0) {
        session.respawnBombDelay -= dt;
        if (session.respawnBombDelay <= 0) {
          const aliveActors = actors.filter((a) => a.alive);
          if (aliveActors.length > 1) {
            const pick = aliveActors[Math.floor(Math.random() * aliveActors.length)];
            session.bombHolderIdx = pick.idx;
            session.bombMaxFuse = 7.2;
            session.bombFuse = 7.2;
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

          const survivors = actors.filter((a) => a.alive);
          if (survivors.length <= 1) {
            finishSession(session);
          } else {
            session.respawnBombDelay = 1.05;
          }
        }
      }
    } else if (session.gameId === 'falling_tiles') {
      // Step on tiles -> crack -> erase
      actors.forEach((a) => {
        if (!a.alive) return;
        let standingOnAny = false;
        session.tilesGrid.forEach((t) => {
          if (t.state === 'gone') return;
          // Forgiving overlap radius so bridges feel fair
          const nearX = Math.max(t.x, Math.min(a.x, t.x + t.w));
          const nearY = Math.max(t.y, Math.min(a.y, t.y + t.h));
          const d = Math.hypot(a.x - nearX, a.y - nearY);
          if (d < 13) {
            standingOnAny = true;
            if (t.state === 'solid') {
              t.state = 'cracking';
            }
          }
        });

        if (!standingOnAny) {
          a.alive = false;
          a.eliminatedAt = session.elapsed;
          SketchAudio.trap();
          spawnExplosionParticles(session, a.x, a.y, '#ff6b6b', 18);
        }
      });

      // Update cracking tiles
      session.tilesGrid.forEach((t) => {
        if (t.state === 'cracking') {
          t.timer -= dt;
          if (t.timer <= 0) {
            t.state = 'gone';
            SketchAudio.erase();
            spawnExplosionParticles(session, t.x + t.w / 2, t.y + t.h / 2, t.color, 6);
          }
        }
      });

      // Gentle auto-decay of perimeter tiles so camping never stalls
      session.autoDecayTimer -= dt;
      if (session.autoDecayTimer <= 0) {
        session.autoDecayTimer = 2.0;
        const solids = session.tilesGrid.filter((t) => t.state === 'solid');
        if (solids.length > 6) {
          const pick = solids[Math.floor(Math.random() * solids.length)];
          pick.state = 'cracking';
        }
      }

      const survivors = actors.filter((a) => a.alive);
      if (survivors.length <= 1) {
        finishSession(session);
      }
    } else if (session.gameId === 'bomb_rain') {
      // Escalating bomb drops
      session.bombSpawnTimer -= dt;
      if (session.bombSpawnTimer <= 0) {
        const pace = Math.max(0.28, 0.85 - session.elapsed * 0.018);
        session.bombSpawnTimer = pace;
        const isCross = Math.random() < 0.36;
        session.fallingBombs.push({
          tx: arena.left + 55 + Math.random() * (arena.right - arena.left - 110),
          ty: arena.top + 55 + Math.random() * (arena.bottom - arena.top - 110),
          fallTime: 1.25,
          maxFall: 1.25,
          kind: isCross ? 'cross' : 'circle'
        });
      }

      for (let i = session.fallingBombs.length - 1; i >= 0; i--) {
        const b = session.fallingBombs[i];
        b.fallTime -= dt;
        if (b.fallTime <= 0) {
          SketchAudio.explode();
          session.blasts.push({
            x: b.tx,
            y: b.ty,
            kind: b.kind,
            life: 0.32,
            maxLife: 0.32
          });
          spawnExplosionParticles(session, b.tx, b.ty, b.kind === 'cross' ? '#ff922b' : '#ff4d4f', 16);

          // Check player hits
          actors.forEach((a) => {
            if (!a.alive || a.invuln > 0) return;
            let hit = false;
            if (b.kind === 'circle') {
              if (Math.hypot(a.x - b.tx, a.y - b.ty) < 74) hit = true;
            } else {
              const inHoriz = Math.abs(a.y - b.ty) < 30 && Math.abs(a.x - b.tx) < 205;
              const inVert = Math.abs(a.x - b.tx) < 30 && Math.abs(a.y - b.ty) < 205;
              if (inHoriz || inVert) hit = true;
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

      const survivors = actors.filter((a) => a.alive);
      if (survivors.length <= 1 || session.elapsed >= session.maxDuration) {
        finishSession(session);
      }
    }
  }

  function renderSession(ctx, session, timeSec) {
    Sketch.drawNotebookPage(ctx, W, H, { doubleSpread: false });
    const { arena, actors } = session;
    const aw = arena.right - arena.left;
    const ah = arena.bottom - arena.top;

    // Top Header Banner on Paper
    const meta = CATALOG.find((m) => m.id === session.gameId);
    Sketch.sketchRoundRect(ctx, W / 2 - 200, 18, 400, 52, 14, {
      fill: '#ffe066',
      shadow: true,
      lineWidth: 2.8
    });
    ctx.fillStyle = Sketch.INK;
    ctx.font = 'bold 26px Caveat, Pangolin, cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let headerText = `${meta.icon} ${meta.title}`;
    if (session.gameId === 'bomb_rain' && session.phase === 'play') {
      const rem = Math.max(0, Math.ceil(session.maxDuration - session.elapsed));
      headerText += ` • ${rem} сек`;
    }
    ctx.fillText(headerText, W / 2, 44);

    // Arena Background & Borders
    if (session.gameId === 'falling_tiles') {
      // Swirling red marker lava pit!
      Sketch.sketchRoundRect(ctx, arena.left, arena.top, aw, ah, 18, {
        fill: '#ffe3e3',
        stroke: Sketch.INK,
        lineWidth: 3.2
      });
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 82, 82, 0.35)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 14; i++) {
        const ly = arena.top + 30 + i * 42;
        const off = Math.sin(timeSec * 3 + i) * 18;
        Sketch.sketchLine(ctx, arena.left + 25 + off, ly, arena.right - 25 + off, ly, {
          stroke: 'rgba(255, 107, 107, 0.35)',
          lineWidth: 4,
          seed: i
        });
      }
      ctx.restore();

      // Draw Sticky-Note Tiles
      session.tilesGrid.forEach((t, idx) => {
        if (t.state === 'gone') return;
        let ox = 0, oy = 0;
        if (t.state === 'cracking') {
          ox = (Math.random() - 0.5) * 4.5;
          oy = (Math.random() - 0.5) * 4.5;
        }
        Sketch.sketchRoundRect(ctx, t.x + ox, t.y + oy, t.w, t.h, 8, {
          fill: t.state === 'cracking' ? '#ffc9c9' : t.color,
          shadow: true,
          lineWidth: 2.2,
          seed: idx
        });
        if (t.state === 'cracking') {
          // Pencil scratch marks showing eraser erasing it!
          Sketch.sketchLine(ctx, t.x + 8, t.y + 8, t.x + t.w - 8, t.y + t.h - 8, {
            stroke: '#e03131',
            lineWidth: 2.2
          });
          Sketch.sketchLine(ctx, t.x + t.w - 8, t.y + 8, t.x + 8, t.y + t.h - 8, {
            stroke: '#e03131',
            lineWidth: 2.2
          });
        }
      });
    } else {
      // Standard doodle arena border
      Sketch.sketchRoundRect(ctx, arena.left, arena.top, aw, ah, 20, {
        fill: 'rgba(255, 254, 246, 0.72)',
        shadow: true,
        lineWidth: 3.4
      });
    }

    // Hot Bomb obstacles & hazards
    if (session.gameId === 'hot_bomb') {
      session.miniHazards.forEach((hz) => {
        const frac = 1 - hz.timer / hz.maxTimer;
        Sketch.sketchCircle(ctx, hz.x, hz.y, 44, {
          fill: 'rgba(255, 169, 77, 0.18)',
          stroke: '#fd7e14',
          lineWidth: 2
        });
        Sketch.sketchCircle(ctx, hz.x, hz.y - (1 - frac) * 140, 10, {
          fill: '#fd7e14',
          lineWidth: 2
        });
      });

      session.obstacles.forEach((ob, idx) => {
        Sketch.sketchCircle(ctx, ob.x, ob.y, ob.r, {
          fill: ob.color,
          shadow: true,
          lineWidth: 2.8,
          seed: idx * 9
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 13px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ЛАСТИК', ob.x, ob.y + 4);
      });

      // Fuse bar at top of arena
      if (session.bombHolderIdx >= 0) {
        const ratio = Math.max(0, session.bombFuse / session.bombMaxFuse);
        const bw = 280;
        Sketch.sketchRoundRect(ctx, W / 2 - bw / 2, arena.top + 12, bw, 16, 8, {
          fill: '#fff',
          lineWidth: 2
        });
        ctx.fillStyle = ratio < 0.32 ? '#fa5252' : '#fab005';
        ctx.fillRect(W / 2 - bw / 2 + 3, arena.top + 15, (bw - 6) * ratio, 10);
      }
    }

    // Bomb Rain falling shadows, bombs & blasts
    if (session.gameId === 'bomb_rain') {
      session.fallingBombs.forEach((b, idx) => {
        const prog = 1 - b.fallTime / b.maxFall;
        const warnR = b.kind === 'circle' ? 72 : 34;

        // Target warning on paper
        Sketch.sketchCircle(ctx, b.tx, b.ty, warnR * (0.45 + prog * 0.55), {
          fill: b.kind === 'cross' ? 'rgba(255, 146, 43, 0.2)' : 'rgba(250, 82, 82, 0.18)',
          stroke: b.kind === 'cross' ? '#f76707' : '#fa5252',
          lineWidth: 2,
          seed: idx
        });
        if (b.kind === 'cross') {
          Sketch.sketchLine(ctx, b.tx - 195, b.ty, b.tx + 195, b.ty, {
            stroke: 'rgba(247, 103, 7, 0.45)',
            dash: [6, 6],
            lineWidth: 2.5
          });
          Sketch.sketchLine(ctx, b.tx, b.ty - 195, b.tx, b.ty + 195, {
            stroke: 'rgba(247, 103, 7, 0.45)',
            dash: [6, 6],
            lineWidth: 2.5
          });
        }

        // Falling bomb sprite above target
        const dropY = b.ty - (1 - prog) * 260;
        Sketch.sketchCircle(ctx, b.tx, dropY, 17, {
          fill: b.kind === 'cross' ? '#ff922b' : '#2b2f36',
          lineWidth: 2.6
        });
        if (b.kind === 'cross') {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✚', b.tx, dropY + 1);
        }
        Sketch.sketchStar(ctx, b.tx + 12, dropY - 14, 6, 3, '#ffd43b', idx);
      });

      // Active ink blasts
      session.blasts.forEach((bl) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, bl.life / bl.maxLife);
        if (bl.kind === 'circle') {
          Sketch.sketchCircle(ctx, bl.x, bl.y, 76, {
            fill: 'rgba(255, 77, 79, 0.55)',
            stroke: '#c92a2a',
            lineWidth: 3.5
          });
        } else {
          Sketch.sketchRoundRect(ctx, bl.x - 205, bl.y - 26, 410, 52, 14, {
            fill: 'rgba(255, 146, 43, 0.6)',
            stroke: '#d9480f'
          });
          Sketch.sketchRoundRect(ctx, bl.x - 26, bl.y - 205, 52, 410, 14, {
            fill: 'rgba(255, 146, 43, 0.6)',
            stroke: '#d9480f'
          });
        }
        ctx.restore();
      });
    }

    // Draw Actors sorted by Y
    const sorted = [...actors].sort((a, b) => a.y - b.y);
    sorted.forEach((a) => {
      if (!a.alive) return;
      if (a.invuln > 0 && Math.floor(timeSec * 16) % 2 === 0) return; // blink when hit

      const isBombHolder = session.gameId === 'hot_bomb' && session.bombHolderIdx === a.idx;
      let labelText = `И${a.player.id}`;
      if (session.gameId === 'bomb_rain') {
        labelText += ' ' + '❤️'.repeat(Math.max(0, a.hp));
      }

      Sketch.drawCharacter(ctx, a.player.charId, a.x, a.y, 0.95, {
        time: timeSec,
        moving: a.moving,
        mood: isBombHolder || a.invuln > 0 ? 'panic' : 'normal',
        facing: a.facing,
        hasBomb: isBombHolder,
        bombUrgent: isBombHolder && session.bombFuse < 2.6,
        label: labelText,
        labelColor: a.player.badgeColor,
        seed: a.idx * 7 + 1
      });
    });

    // Particles
    session.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      Sketch.sketchCircle(ctx, pt.x, pt.y, pt.r, {
        fill: pt.color,
        lineWidth: 1.5
      });
      ctx.restore();
    });

    // 3-2-1-СТАРТ! Overlay
    if (session.phase === 'countdown') {
      const num = Math.ceil(session.countdown);
      ctx.save();
      Sketch.sketchCircle(ctx, W / 2, H / 2, 74, {
        fill: '#ffe066',
        shadow: true,
        lineWidth: 4
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 74px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num), W / 2, H / 2 + 2);
      ctx.restore();
    } else if (session.phase === 'play' && session.elapsed < 0.65) {
      ctx.save();
      ctx.font = 'bold 64px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 8;
      ctx.strokeText('СТАРТ!', W / 2, H / 2);
      ctx.fillStyle = '#2b8a3e';
      ctx.fillText('СТАРТ!', W / 2, H / 2);
      ctx.restore();
    }

    // ФИНИШ! Outro Banner
    if (session.phase === 'outro') {
      ctx.save();
      Sketch.sketchRoundRect(ctx, W / 2 - 170, H / 2 - 48, 340, 96, 18, {
        fill: '#8ce99a',
        shadow: true,
        lineWidth: 4
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 54px Caveat, Pangolin, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('СТОП ИГРА!', W / 2, H / 2);
      ctx.restore();
    }
  }

  return {
    CONTROL_SCHEMES,
    CATALOG,
    drawPreview,
    createSession,
    updateSession,
    renderSession
  };
})();
