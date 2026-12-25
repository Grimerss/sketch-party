// Grand 45-85 Step Winding Sketchbook Board Map, Dice Rolling & Tile Events
const BoardGame = (() => {
  const W = 1360;
  const H = 800;

  // Multi-tier non-crossing winding trail across both pages (~6,000px arc length -> roomy even at 85 steps!)
  const WAYPOINTS = [
    // Left Page — starts bottom-left, snakes upward in 5 tiers
    { x: 105, y: 710 },
    { x: 350, y: 718 },
    { x: 595, y: 705 },
    { x: 615, y: 635 },
    { x: 590, y: 575 },
    { x: 350, y: 565 },
    { x: 105, y: 575 },
    { x: 88,  y: 505 },
    { x: 110, y: 440 },
    { x: 355, y: 430 },
    { x: 595, y: 440 },
    { x: 615, y: 370 },
    { x: 590, y: 305 },
    { x: 350, y: 295 },
    { x: 110, y: 305 },
    { x: 90,  y: 230 },
    { x: 120, y: 165 },
    { x: 365, y: 150 },
    { x: 595, y: 162 },
    // Center Spiral Spine Bridge!
    { x: 680, y: 165 },
    // Right Page — snakes downward from top-left to bottom-right FINISH!
    { x: 765, y: 162 },
    { x: 1005, y: 152 },
    { x: 1240, y: 165 },
    { x: 1268, y: 235 },
    { x: 1240, y: 305 },
    { x: 1000, y: 295 },
    { x: 765, y: 305 },
    { x: 742, y: 372 },
    { x: 768, y: 440 },
    { x: 1005, y: 432 },
    { x: 1245, y: 442 },
    { x: 1270, y: 510 },
    { x: 1242, y: 578 },
    { x: 1000, y: 570 },
    { x: 768, y: 580 },
    { x: 745, y: 648 },
    { x: 775, y: 712 },
    { x: 1015, y: 718 },
    { x: 1248, y: 702 }
  ];

  function sampleEvenPoints(totalTiles) {
    const pts = [WAYPOINTS[0], ...WAYPOINTS, WAYPOINTS[WAYPOINTS.length - 1]];
    const dense = [];
    for (let i = 0; i < pts.length - 3; i++) {
      const p0 = pts[i], p1 = pts[i + 1], p2 = pts[i + 2], p3 = pts[i + 3];
      const segSteps = 20;
      for (let s = 0; s < segSteps; s++) {
        const t = s / segSteps;
        const t2 = t * t;
        const t3 = t2 * t;
        const x = 0.5 * (
          (2 * p1.x) +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
        );
        const y = 0.5 * (
          (2 * p1.y) +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3
        );
        dense.push({ x, y });
      }
    }
    dense.push(WAYPOINTS[WAYPOINTS.length - 1]);

    const cumLen = [0];
    for (let i = 1; i < dense.length; i++) {
      cumLen.push(cumLen[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y));
    }
    const totalLen = cumLen[cumLen.length - 1];

    const result = [];
    for (let k = 0; k <= totalTiles; k++) {
      const target = (k / totalTiles) * totalLen;
      let idx = 0;
      while (idx < cumLen.length - 2 && cumLen[idx + 1] < target) idx++;
      const segL = cumLen[idx + 1] - cumLen[idx] || 1;
      const f = (target - cumLen[idx]) / segL;
      result.push({
        x: dense[idx].x + (dense[idx + 1].x - dense[idx].x) * f,
        y: dense[idx].y + (dense[idx + 1].y - dense[idx].y) * f
      });
    }
    return result;
  }

  function buildBoard(totalTiles = 65) {
    const coords = sampleEvenPoints(totalTiles);
    return coords.map((pt, idx) => {
      let type = 'normal';
      let value = 0;
      let shortcutTo = null;

      if (idx === 0) {
        type = 'start';
      } else if (idx === totalTiles) {
        type = 'finish';
      } else {
        // Rich variety of tiles across 45-85 step boards!
        const sc1 = Math.floor(totalTiles * 0.16);
        const sc2 = Math.floor(totalTiles * 0.48);
        const sc3 = Math.floor(totalTiles * 0.74);

        if (idx === sc1 || idx === sc2 || idx === sc3) {
          type = 'shortcut';
          shortcutTo = Math.min(totalTiles - 2, idx + 4);
        } else if (idx % 7 === 3) {
          type = 'boost';
          value = idx % 14 === 3 ? 3 : 2;
        } else if (idx % 8 === 6 && idx < totalTiles - 1) {
          type = 'trap';
          value = idx > totalTiles * 0.7 ? -3 : -2;
        } else if (idx % 9 === 4) {
          type = 'surprise';
        } else if (idx % 10 === 5) {
          type = 'reroll';
        }
      }

      return { index: idx, x: pt.x, y: pt.y, type, value, shortcutTo };
    });
  }

  function drawMarginDoodles(ctx, timeSec, roomCode, totalTiles) {
    ctx.save();
    // Top-left doodle sun
    const sx = 82, sy = 56;
    Sketch.sketchCircle(ctx, sx, sy, 20, { fill: '#ffe066', lineWidth: 2, wobble: 1.1, seed: 5 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.sin(timeSec * 1.5) * 0.08;
      Sketch.sketchLine(
        ctx,
        sx + Math.cos(a) * 25,
        sy + Math.sin(a) * 25,
        sx + Math.cos(a) * 34,
        sy + Math.sin(a) * 34,
        { lineWidth: 2, seed: i }
      );
    }

    // Room Code Sticky Note
    if (roomCode) {
      Sketch.sketchRoundRect(ctx, 132, 24, 210, 48, 10, {
        fill: '#e7f5ff', shadow: true, lineWidth: 2
      });
      ctx.fillStyle = Sketch.INK;
      ctx.font = 'bold 15px Pangolin, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`📱 Код комнаты: ${roomCode}`, 237, 49);
    }

    // Map Title Note
    Sketch.sketchRoundRect(ctx, 365, 24, 245, 48, 10, {
      fill: '#fff3bf', shadow: true, lineWidth: 2
    });
    ctx.fillStyle = Sketch.INK;
    ctx.font = 'bold 15px Pangolin, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🗺️ Большой маршрут: ${totalTiles} шагов`, 487, 49);

    // Paper Airplane crossing spine
    ctx.save();
    ctx.translate(680 + Math.sin(timeSec * 1.5) * 12, 85 + Math.cos(timeSec * 2.0) * 5);
    ctx.rotate(-0.1);
    ctx.fillStyle = '#e7f5ff';
    ctx.strokeStyle = Sketch.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.lineTo(22, -7);
    ctx.lineTo(-7, 15);
    ctx.lineTo(-9, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Legend sticky note on top-right
    Sketch.sketchRoundRect(ctx, 765, 18, 545, 64, 10, {
      fill: 'rgba(255, 249, 219, 0.94)', shadow: true, lineWidth: 2, seed: 77
    });
    ctx.fillStyle = Sketch.INK;
    ctx.font = 'bold 14px Pangolin, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🟢 +2/+3 Самолётик вперёд     🔴 -2/-3 Чернильная клякса     🔵 📎 Скрепка (+4 срезка)', 780, 42);
    ctx.fillText('🟡 🎲 Бросить кубик ещё раз     🟣 ? Сюрприз или пакость сопернику на телефоне!', 780, 65);

    ctx.restore();
  }

  function renderBoard(ctx, state, timeSec) {
    Sketch.drawNotebookPage(ctx, W, H, { doubleSpread: true });
    drawMarginDoodles(ctx, timeSec, state.roomCode, state.totalTiles);

    const tiles = state.tiles;
    // Scale tile size gently based on 45 / 65 / 85 steps so everything stays crisp!
    const baseR = state.totalTiles >= 80 ? 17.5 : (state.totalTiles >= 60 ? 19.5 : 22);

    // 1. Shortcut paperclip bridges
    tiles.forEach((tile) => {
      if (tile.type === 'shortcut' && tile.shortcutTo !== null) {
        const dest = tiles[tile.shortcutTo];
        ctx.save();
        ctx.strokeStyle = '#339af0';
        ctx.lineWidth = 3.2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        const mx = (tile.x + dest.x) / 2;
        const my = (tile.y + dest.y) / 2 - 28;
        ctx.moveTo(tile.x, tile.y);
        ctx.quadraticCurveTo(mx, my, dest.x, dest.y);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 2. Dashed pencil path + directional chevrons every 4 tiles
    for (let i = 0; i < tiles.length - 1; i++) {
      const a = tiles[i];
      const b = tiles[i + 1];
      Sketch.sketchLine(ctx, a.x, a.y, b.x, b.y, {
        stroke: '#5c6470',
        lineWidth: 3.2,
        dash: [7, 6],
        wobble: 1.0,
        seed: i * 3 + 1
      });

      if (i % 4 === 1) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(ang);
        ctx.strokeStyle = '#868e96';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-5, -5);
        ctx.lineTo(3, 0);
        ctx.lineTo(-5, 5);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Draw Tiles
    const TILE_FILLS = {
      start: '#8ce99a',
      finish: '#ffd43b',
      normal: '#fff9db',
      boost: '#69db7c',
      trap: '#ff8787',
      surprise: '#d0bfff',
      reroll: '#ffe066',
      shortcut: '#74c0fc'
    };

    tiles.forEach((tile, idx) => {
      const fill = TILE_FILLS[tile.type] || TILE_FILLS.normal;

      if (tile.type === 'finish') {
        Sketch.sketchCircle(ctx, tile.x, tile.y, 32, {
          fill: '#fff3bf', shadow: true, lineWidth: 3, seed: idx
        });
        Sketch.sketchStar(ctx, tile.x, tile.y - 2, 22, 10, '#ffd43b', idx);
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 13px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ФИНИШ!', tile.x, tile.y + 42);
        return;
      }

      if (tile.type === 'start') {
        Sketch.sketchRoundRect(ctx, tile.x - 34, tile.y - 23, 68, 46, 11, {
          fill, shadow: true, lineWidth: 2.6, seed: 1
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 14px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('СТАРТ', tile.x, tile.y);
        return;
      }

      const r = tile.type === 'normal' ? baseR : baseR + 2;
      Sketch.sketchCircle(ctx, tile.x, tile.y, r, {
        fill, shadow: true, lineWidth: 2.2, seed: idx * 5
      });

      ctx.fillStyle = Sketch.INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = state.totalTiles >= 80 ? 12.5 : 14;

      if (tile.type === 'normal') {
        ctx.font = `bold ${fontSize}px Pangolin, sans-serif`;
        ctx.fillText(String(idx), tile.x, tile.y + 1);
      } else if (tile.type === 'boost') {
        ctx.font = `bold ${fontSize + 1}px Pangolin, sans-serif`;
        ctx.fillText(`+${tile.value}`, tile.x, tile.y + 1);
      } else if (tile.type === 'trap') {
        ctx.font = `bold ${fontSize + 1}px Pangolin, sans-serif`;
        ctx.fillText(`${tile.value}`, tile.x, tile.y + 1);
      } else if (tile.type === 'surprise') {
        ctx.font = `bold ${fontSize + 5}px Caveat, Pangolin, cursive`;
        ctx.fillText('?', tile.x, tile.y + 1);
      } else if (tile.type === 'reroll') {
        ctx.font = `${fontSize + 2}px sans-serif`;
        ctx.fillText('🎲', tile.x, tile.y + 1);
      } else if (tile.type === 'shortcut') {
        ctx.font = `${fontSize + 2}px sans-serif`;
        ctx.fillText('📎', tile.x, tile.y + 1);
      }
    });

    // 4. Draw up to 8 Family Players!
    const tileGroups = {};
    state.players.forEach((p) => {
      if (!p.animating) {
        tileGroups[p.tile] = tileGroups[p.tile] || [];
        tileGroups[p.tile].push(p);
      }
    });

    const maxTile = Math.max(...state.players.map((p) => p.tile));
    const pawnScale = state.players.length > 5 ? 0.68 : 0.76;

    const drawList = state.players.map((p, idx) => {
      let px, py;
      if (p.animating && p.renderPos) {
        px = p.renderPos.x;
        py = p.renderPos.y;
      } else {
        const t = tiles[Math.min(tiles.length - 1, Math.max(0, p.tile))];
        const grp = tileGroups[p.tile] || [p];
        const slot = grp.indexOf(p);
        const count = grp.length;
        const spread = count > 1 ? Math.min(30, 10 + count * 2.7) : 0;
        const angle = (slot / count) * Math.PI * 2 - Math.PI / 3;
        px = t.x + (count > 1 ? Math.cos(angle) * spread : 0);
        py = t.y - 10 + (count > 1 ? Math.sin(angle) * (spread * 0.6) : 0);
      }
      return { p, idx, px, py };
    });

    drawList.sort((a, b) => a.py - b.py);

    drawList.forEach(({ p, idx, px, py }) => {
      const isTurn = idx === state.currentPlayerIdx;
      if (isTurn) {
        ctx.save();
        ctx.strokeStyle = '#ff922b';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.ellipse(px, py + 19, 24, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const activeEmoji = p.reactionUntil && p.reactionUntil > timeSec ? p.reactionEmoji : null;
      const waveJump = p.waveUntil && p.waveUntil > timeSec
        ? Math.abs(Math.sin((p.waveUntil - timeSec) * 16)) * 18
        : 0;

      Sketch.drawCharacter(ctx, p.charId, px, py, pawnScale, {
        time: timeSec,
        moving: p.animating,
        mood: p.mood || 'normal',
        facing: p.facing || 1,
        crown: maxTile > 0 && p.tile === maxTile,
        label: p.shortName || p.name,
        labelColor: p.badgeColor,
        reactionEmoji: activeEmoji,
        waveJump,
        seed: p.id * 11
      });

      // Live Step Counter bubble above hopping character so family can count along!
      if (p.animating && p.stepsLeft > 0) {
        ctx.save();
        Sketch.sketchCircle(ctx, px, py - 62, 16, {
          fill: '#ffd43b', shadow: true, lineWidth: 2.2
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 16px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(p.stepsLeft), px, py - 61);
        ctx.restore();
      }
    });

    // 5. Floating popups & emoji sparkles
    state.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.text) {
        ctx.font = pt.font || 'bold 23px Pangolin, cursive';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 5;
        ctx.strokeText(pt.text, pt.x, pt.y);
        ctx.fillStyle = pt.color || Sketch.INK;
        ctx.fillText(pt.text, pt.x, pt.y);
      } else {
        Sketch.sketchCircle(ctx, pt.x, pt.y, pt.r, {
          fill: pt.color, lineWidth: 1.4
        });
      }
      ctx.restore();
    });

    // 6. Active Dice Roll Animation
    if (state.diceAnim && state.diceAnim.active) {
      const da = state.diceAnim;
      ctx.save();
      ctx.fillStyle = 'rgba(252, 250, 242, 0.78)';
      ctx.beginPath();
      ctx.arc(W / 2, H / 2 - 20, 118, 0, Math.PI * 2);
      ctx.fill();

      const bounceY = Math.sin(da.progress * Math.PI) * -48;
      Sketch.drawPaperDice(
        ctx,
        W / 2 + da.shakeX,
        H / 2 - 22 + bounceY + da.shakeY,
        102,
        da.shownValue,
        da.angle,
        da.bonus
      );

      if (da.settled) {
        const total = da.finalValue + da.bonus;
        const txt = da.bonus > 0
          ? `Кубик ${da.finalValue} + Бонус ${da.bonus} = ${total} шагов!`
          : `Выпало: ${da.finalValue}!`;
        Sketch.sketchRoundRect(ctx, W / 2 - 170, H / 2 + 58, 340, 44, 12, {
          fill: '#ffe066', shadow: true, lineWidth: 2.6
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 21px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, W / 2, H / 2 + 80);
      }
      ctx.restore();
    }
  }

  return {
    W,
    H,
    buildBoard,
    renderBoard
  };
})();
