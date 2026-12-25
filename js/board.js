// Winding Sketchbook Board Map, Dice Rolling & Tile Events
const BoardGame = (() => {
  const W = 1200;
  const H = 720;

  // Control waypoints across the 2-page notebook spread (left page -> spine bridge -> right page)
  const WAYPOINTS = [
    { x: 115, y: 595 },
    { x: 265, y: 610 },
    { x: 430, y: 585 },
    { x: 515, y: 485 },
    { x: 385, y: 415 },
    { x: 205, y: 420 },
    { x: 115, y: 320 },
    { x: 185, y: 200 },
    { x: 350, y: 175 },
    { x: 505, y: 235 },
    { x: 600, y: 255 }, // crosses spiral spine!
    { x: 705, y: 220 },
    { x: 865, y: 165 },
    { x: 1035, y: 195 },
    { x: 1090, y: 315 },
    { x: 970, y: 395 },
    { x: 780, y: 380 },
    { x: 690, y: 480 },
    { x: 775, y: 585 },
    { x: 945, y: 595 },
    { x: 1085, y: 530 }
  ];

  // Sample smooth polyline with arc-length parameterization so tiles are evenly spaced
  function sampleEvenPoints(totalTiles) {
    // Subdivide waypoints using Catmull-Rom splines
    const pts = [WAYPOINTS[0], ...WAYPOINTS, WAYPOINTS[WAYPOINTS.length - 1]];
    const dense = [];
    for (let i = 0; i < pts.length - 3; i++) {
      const p0 = pts[i], p1 = pts[i + 1], p2 = pts[i + 2], p3 = pts[i + 3];
      const segSteps = 24;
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

    // Compute cumulative arc length
    const cumLen = [0];
    for (let i = 1; i < dense.length; i++) {
      const dx = dense[i].x - dense[i - 1].x;
      const dy = dense[i].y - dense[i - 1].y;
      cumLen.push(cumLen[i - 1] + Math.hypot(dx, dy));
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

  function buildBoard(totalTiles = 34) {
    const coords = sampleEvenPoints(totalTiles);
    const tiles = coords.map((pt, idx) => {
      let type = 'normal';
      let value = 0;
      let shortcutTo = null;

      if (idx === 0) {
        type = 'start';
      } else if (idx === totalTiles) {
        type = 'finish';
      } else {
        // Carefully balanced fun pattern of special tiles
        if (idx === 5 || idx === 19) {
          type = 'shortcut';
          shortcutTo = Math.min(totalTiles - 2, idx + 3);
        } else if (idx % 7 === 3) {
          type = 'boost';
          value = idx > totalTiles * 0.6 ? 3 : 2;
        } else if (idx % 7 === 6 && idx < totalTiles - 1) {
          type = 'trap';
          value = -2;
        } else if (idx === Math.floor(totalTiles * 0.82)) {
          type = 'trap';
          value = -3;
        } else if (idx % 8 === 4) {
          type = 'surprise';
        } else if (idx % 9 === 2) {
          type = 'reroll';
        }
      }

      return {
        index: idx,
        x: pt.x,
        y: pt.y,
        type,
        value,
        shortcutTo
      };
    });

    return tiles;
  }

  // Tile palette & labels
  const TILE_STYLE = {
    start: { fill: '#8ce99a', label: 'СТАРТ', r: 29 },
    finish: { fill: '#ffd43b', label: 'ФИНИШ', r: 34 },
    normal: { fill: '#fff9db', label: '', r: 22 },
    boost: { fill: '#69db7c', label: '+2', r: 24 },
    trap: { fill: '#ff8787', label: '-2', r: 24 },
    surprise: { fill: '#d0bfff', label: '?', r: 24 },
    reroll: { fill: '#ffe066', label: '🎲', r: 24 },
    shortcut: { fill: '#74c0fc', label: '📎', r: 24 }
  };

  function drawMarginDoodles(ctx, timeSec) {
    ctx.save();
    // Top-left doodle sun
    const sx = 92, sy = 76;
    Sketch.sketchCircle(ctx, sx, sy, 22, { fill: '#ffe066', lineWidth: 2, wobble: 1.2, seed: 5 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.sin(timeSec * 1.5) * 0.08;
      Sketch.sketchLine(
        ctx,
        sx + Math.cos(a) * 28,
        sy + Math.sin(a) * 28,
        sx + Math.cos(a) * 38,
        sy + Math.sin(a) * 38,
        { lineWidth: 2, seed: i }
      );
    }
    // Cute sunglasses on sun
    ctx.fillStyle = Sketch.INK;
    ctx.fillRect(sx - 12, sy - 5, 10, 7);
    ctx.fillRect(sx + 2, sy - 5, 10, 7);
    Sketch.sketchLine(ctx, sx - 2, sy - 3, sx + 2, sy - 3, { lineWidth: 2 });

    // Doodle Paper Airplane near top center-left
    ctx.save();
    ctx.translate(310 + Math.sin(timeSec * 1.6) * 8, 86 + Math.cos(timeSec * 2.1) * 4);
    ctx.rotate(-0.15);
    ctx.fillStyle = '#e7f5ff';
    ctx.strokeStyle = Sketch.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, 4);
    ctx.lineTo(24, -8);
    ctx.lineTo(-8, 16);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    Sketch.sketchLine(ctx, -28, 10, -48, 15, { dash: [4, 5], lineWidth: 1.6 });
    ctx.restore();

    // Marker Volcano doodle on right page top-left
    ctx.save();
    ctx.translate(725, 95);
    ctx.fillStyle = '#d9a066';
    ctx.strokeStyle = Sketch.INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-26, 22);
    ctx.lineTo(-10, -10);
    ctx.lineTo(10, -10);
    ctx.lineTo(26, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lava puffs
    Sketch.sketchCircle(ctx, -4, -20 - (timeSec * 12) % 10, 6, { fill: '#ff6b6b', lineWidth: 1.5 });
    Sketch.sketchCircle(ctx, 7, -26 - (timeSec * 9) % 12, 4.5, { fill: '#ffa94d', lineWidth: 1.5 });
    ctx.restore();

    // Legend sticky note in top-right corner
    Sketch.sketchRoundRect(ctx, 915, 22, 252, 104, 10, {
      fill: 'rgba(255, 249, 219, 0.92)',
      shadow: true,
      lineWidth: 2,
      seed: 77
    });
    ctx.fillStyle = Sketch.INK;
    ctx.font = 'bold 14px Pangolin, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Подсказка на полях:', 928, 43);
    ctx.font = '13px Pangolin, sans-serif';
    ctx.fillText('🟢 +2/+3 Турбо   🔴 -2/-3 Клякса', 928, 64);
    ctx.fillText('🟡 🎲 Ещё бросок  🟣 ? Сюрприз', 928, 84);
    ctx.fillText('🔵 📎 Скрепка-срезка пути!', 928, 104);

    ctx.restore();
  }

  function renderBoard(ctx, state, timeSec) {
    Sketch.drawNotebookPage(ctx, W, H, { doubleSpread: true });
    drawMarginDoodles(ctx, timeSec);

    const tiles = state.tiles;

    // 1. Draw shortcut paperclip bridges first
    tiles.forEach((tile) => {
      if (tile.type === 'shortcut' && tile.shortcutTo !== null) {
        const dest = tiles[tile.shortcutTo];
        ctx.save();
        ctx.strokeStyle = '#339af0';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        const mx = (tile.x + dest.x) / 2;
        const my = (tile.y + dest.y) / 2 - 36;
        ctx.moveTo(tile.x, tile.y);
        ctx.quadraticCurveTo(mx, my, dest.x, dest.y);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 2. Draw hand-drawn dashed pencil path between consecutive tiles
    for (let i = 0; i < tiles.length - 1; i++) {
      const a = tiles[i];
      const b = tiles[i + 1];
      Sketch.sketchLine(ctx, a.x, a.y, b.x, b.y, {
        stroke: '#495057',
        lineWidth: 3.6,
        dash: [8, 7],
        wobble: 1.4,
        seed: i * 3 + 1
      });
    }

    // 3. Draw each tile
    tiles.forEach((tile, idx) => {
      const st = TILE_STYLE[tile.type] || TILE_STYLE.normal;

      if (tile.type === 'finish') {
        // Big celebratory star pedestal
        Sketch.sketchCircle(ctx, tile.x, tile.y, st.r, {
          fill: '#fff3bf',
          shadow: true,
          lineWidth: 3,
          seed: idx
        });
        Sketch.sketchStar(ctx, tile.x, tile.y - 2, 24, 11, '#ffd43b', idx);
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 13px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ФИНИШ!', tile.x, tile.y + 44);
        return;
      }

      if (tile.type === 'start') {
        Sketch.sketchRoundRect(ctx, tile.x - 32, tile.y - 24, 64, 48, 12, {
          fill: st.fill,
          shadow: true,
          lineWidth: 2.8,
          seed: 1
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 15px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('СТАРТ', tile.x, tile.y);
        return;
      }

      Sketch.sketchCircle(ctx, tile.x, tile.y, st.r, {
        fill: st.fill,
        shadow: true,
        lineWidth: 2.5,
        seed: idx * 5
      });

      ctx.fillStyle = Sketch.INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (tile.type === 'normal') {
        ctx.font = 'bold 15px Pangolin, sans-serif';
        ctx.fillText(String(idx), tile.x, tile.y + 1);
      } else if (tile.type === 'boost') {
        ctx.font = 'bold 16px Pangolin, sans-serif';
        ctx.fillText(`+${tile.value}»`, tile.x, tile.y + 1);
      } else if (tile.type === 'trap') {
        ctx.font = 'bold 16px Pangolin, sans-serif';
        ctx.fillText(`${tile.value}`, tile.x, tile.y + 1);
      } else if (tile.type === 'surprise') {
        ctx.font = 'bold 21px Caveat, Pangolin, cursive';
        ctx.fillText('?', tile.x, tile.y + 1);
      } else if (tile.type === 'reroll') {
        ctx.font = '17px sans-serif';
        ctx.fillText('🎲', tile.x, tile.y + 1);
      } else if (tile.type === 'shortcut') {
        ctx.font = '17px sans-serif';
        ctx.fillText('📎', tile.x, tile.y + 1);
      }

      // Tiny tile number underneath special tiles
      if (tile.type !== 'normal') {
        ctx.fillStyle = 'rgba(34, 37, 42, 0.65)';
        ctx.font = '11px Pangolin, sans-serif';
        ctx.fillText(String(idx), tile.x, tile.y + st.r + 10);
      }
    });

    // 4. Draw Players on their current/interpolated positions!
    // Group non-moving players on the same tile so they fan out neatly
    const tileGroups = {};
    state.players.forEach((p) => {
      if (!p.animating) {
        tileGroups[p.tile] = tileGroups[p.tile] || [];
        tileGroups[p.tile].push(p);
      }
    });

    // Find current leader tile (>0) for crown display
    const maxTile = Math.max(...state.players.map((p) => p.tile));

    // Sort by Y so lower pawns render in front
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
        const spread = count > 1 ? 16 : 0;
        const angle = (slot / count) * Math.PI * 2 - Math.PI / 4;
        px = t.x + (count > 1 ? Math.cos(angle) * spread : 0);
        py = t.y - 12 + (count > 1 ? Math.sin(angle) * (spread * 0.6) : 0);
      }
      return { p, idx, px, py };
    });

    drawList.sort((a, b) => a.py - b.py);

    drawList.forEach(({ p, idx, px, py }) => {
      const isTurn = idx === state.currentPlayerIdx;
      // Highlight ring under active player
      if (isTurn) {
        ctx.save();
        ctx.strokeStyle = '#ff922b';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.ellipse(px, py + 22, 26, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      Sketch.drawCharacter(ctx, p.charId, px, py, 0.82, {
        time: timeSec,
        moving: p.animating,
        mood: p.mood || 'normal',
        facing: p.facing || 1,
        crown: maxTile > 0 && p.tile === maxTile,
        label: `И${p.id}`,
        labelColor: p.badgeColor,
        seed: p.id * 11
      });
    });

    // 5. Floating popups & dust particles on board
    state.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.text) {
        ctx.font = 'bold 22px Pangolin, cursive';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 5;
        ctx.strokeText(pt.text, pt.x, pt.y);
        ctx.fillStyle = pt.color || Sketch.INK;
        ctx.fillText(pt.text, pt.x, pt.y);
      } else {
        Sketch.sketchCircle(ctx, pt.x, pt.y, pt.r, {
          fill: pt.color,
          lineWidth: 1.4
        });
      }
      ctx.restore();
    });

    // 6. Active Dice Roll Animation in Center
    if (state.diceAnim && state.diceAnim.active) {
      const da = state.diceAnim;
      ctx.save();
      // Subtle translucent spotlight behind dice
      ctx.fillStyle = 'rgba(252, 250, 242, 0.72)';
      ctx.beginPath();
      ctx.arc(W / 2, H / 2 - 20, 108, 0, Math.PI * 2);
      ctx.fill();

      const bounceY = Math.sin(da.progress * Math.PI) * -45;
      Sketch.drawPaperDice(
        ctx,
        W / 2 + da.shakeX,
        H / 2 - 22 + bounceY + da.shakeY,
        96,
        da.shownValue,
        da.angle,
        da.bonus
      );

      if (da.settled) {
        const total = da.finalValue + da.bonus;
        const txt = da.bonus > 0
          ? `Кубик ${da.finalValue} + Бонус ${da.bonus} = ${total} шагов!`
          : `Выпало: ${da.finalValue}!`;
        Sketch.sketchRoundRect(ctx, W / 2 - 155, H / 2 + 54, 310, 42, 12, {
          fill: '#ffe066',
          shadow: true,
          lineWidth: 2.6
        });
        ctx.fillStyle = Sketch.INK;
        ctx.font = 'bold 20px Pangolin, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, W / 2, H / 2 + 75);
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
