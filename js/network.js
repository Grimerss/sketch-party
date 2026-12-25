// WebRTC (PeerJS) + BroadcastChannel Dual-Transport Room Engine & QR Helper
// Works seamlessly on GitHub Pages (4G/Wi-Fi) AND on local network / same-browser tabs!
const PartyNet = (() => {
  const PEER_PREFIX = 'sketchparty-v2-';
  const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I confusion

  let role = null; // 'host' | 'client'
  let roomCode = '';
  let peer = null;
  let bc = null; // BroadcastChannel fallback for instant local same-browser testing!

  // Host state
  const peerConns = new Map(); // token -> PeerJS DataConnection
  let onHostClientJoin = null;
  let onHostClientInput = null;
  let onHostClientLeave = null;
  let onHostStatusChange = null;

  // Client state
  let hostConn = null;
  let clientToken = '';
  let onClientStateSync = null;
  let onClientConnectStatus = null;
  let reconnectTimer = null;

  function randomCode(len = 4) {
    let s = '';
    for (let i = 0; i < len; i++) {
      s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
    return s;
  }

  function getOrCreateClientToken() {
    try {
      // Use sessionStorage so multiple tabs on one device test as separate phones,
      // while page refresh on a phone keeps the same player slot!
      let tok = sessionStorage.getItem('sketch_party_token');
      if (!tok) {
        tok = 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        sessionStorage.setItem('sketch_party_token', tok);
      }
      return tok;
    } catch (_) {
      return 'p_' + Math.random().toString(36).slice(2, 10);
    }
  }

  function setupBroadcastChannel(code) {
    if (bc) {
      try { bc.close(); } catch (_) {}
    }
    if (typeof BroadcastChannel === 'undefined') return;
    bc = new BroadcastChannel('sketch_party_bc_' + code);
    bc.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (role === 'host' && msg._dir === 'c2h') {
        handleHostIncoming(msg.token, msg.payload, null);
      } else if (role === 'client' && msg._dir === 'h2c') {
        if (!msg.targetToken || msg.targetToken === clientToken) {
          handleClientIncoming(msg.payload);
        }
      }
    };
  }

  // ================= HOST API =================
  function startHost(callbacks = {}) {
    role = 'host';
    onHostClientJoin = callbacks.onJoin || (() => {});
    onHostClientInput = callbacks.onInput || (() => {});
    onHostClientLeave = callbacks.onLeave || (() => {});
    onHostStatusChange = callbacks.onStatus || (() => {});

    roomCode = randomCode(4);
    setupBroadcastChannel(roomCode);
    initHostPeer();
    return roomCode;
  }

  function initHostPeer() {
    if (typeof Peer === 'undefined') {
      onHostStatusChange({ online: false, roomCode, note: 'Локальный режим' });
      return;
    }
    if (peer) {
      try { peer.destroy(); } catch (_) {}
    }

    const peerId = PEER_PREFIX + roomCode;
    peer = new Peer(peerId, {
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    });

    peer.on('open', () => {
      onHostStatusChange({ online: true, roomCode });
    });

    peer.on('connection', (conn) => {
      conn.on('data', (data) => {
        if (!data || typeof data !== 'object') return;
        const tok = data.token;
        if (tok) {
          peerConns.set(tok, conn);
          conn._playerToken = tok;
          handleHostIncoming(tok, data.payload, conn);
        }
      });
      conn.on('close', () => {
        if (conn._playerToken) {
          onHostClientLeave(conn._playerToken);
        }
      });
      conn.on('error', () => {
        if (conn._playerToken) {
          onHostClientLeave(conn._playerToken);
        }
      });
    });

    peer.on('error', (err) => {
      if (err && err.type === 'unavailable-id') {
        // Code collision -> generate new 4-letter code
        roomCode = randomCode(4);
        setupBroadcastChannel(roomCode);
        initHostPeer();
      } else {
        onHostStatusChange({ online: false, roomCode, error: err ? err.type : 'network' });
      }
    });
  }

  function handleHostIncoming(token, payload, conn) {
    if (!payload) return;
    if (payload.type === 'join') {
      onHostClientJoin(token, payload, conn);
    } else {
      onHostClientInput(token, payload);
    }
  }

  function hostBroadcast(payload, targetToken = null) {
    if (role !== 'host') return;
    // Send over PeerJS WebRTC connections
    if (targetToken) {
      const c = peerConns.get(targetToken);
      if (c && c.open) {
        try { c.send(payload); } catch (_) {}
      }
    } else {
      peerConns.forEach((c) => {
        if (c && c.open) {
          try { c.send(payload); } catch (_) {}
        }
      });
    }
    // Also send over BroadcastChannel for local same-browser testing
    if (bc) {
      try {
        bc.postMessage({ _dir: 'h2c', targetToken, payload });
      } catch (_) {}
    }
  }

  // ================= CLIENT (PHONE) API =================
  function startClient(code, callbacks = {}) {
    role = 'client';
    roomCode = (code || '').trim().toUpperCase();
    clientToken = getOrCreateClientToken();
    onClientStateSync = callbacks.onState || (() => {});
    onClientConnectStatus = callbacks.onStatus || (() => {});

    setupBroadcastChannel(roomCode);
    onClientConnectStatus({ status: 'connecting', roomCode });

    // Announce immediately on BroadcastChannel in case same-browser testing
    if (bc) {
      bc.postMessage({
        _dir: 'c2h',
        token: clientToken,
        payload: { type: 'ping_check' }
      });
    }

    connectClientPeer();
    return clientToken;
  }

  function connectClientPeer() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (typeof Peer === 'undefined') {
      // BroadcastChannel-only fallback if offline
      onClientConnectStatus({ status: 'connected_local', roomCode });
      return;
    }
    if (peer) {
      try { peer.destroy(); } catch (_) {}
    }

    peer = new Peer({
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    });

    peer.on('open', () => {
      const conn = peer.connect(PEER_PREFIX + roomCode, { reliable: true });
      hostConn = conn;

      conn.on('open', () => {
        onClientConnectStatus({ status: 'connected', roomCode });
      });

      conn.on('data', (data) => {
        handleClientIncoming(data);
      });

      conn.on('close', () => {
        onClientConnectStatus({ status: 'reconnecting', roomCode });
        scheduleReconnect();
      });

      conn.on('error', () => {
        onClientConnectStatus({ status: 'reconnecting', roomCode });
        scheduleReconnect();
      });
    });

    peer.on('error', (err) => {
      onClientConnectStatus({
        status: 'error',
        roomCode,
        message: err && err.type === 'peer-unavailable'
          ? 'Комната не найдена — проверь 4 буквы кода на экране!'
          : 'Переподключение...'
      });
      scheduleReconnect();
    });
  }

  function scheduleReconnect() {
    if (reconnectTimer || role !== 'client') return;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connectClientPeer();
    }, 2600);
  }

  function handleClientIncoming(payload) {
    if (!payload) return;
    onClientStateSync(payload);
  }

  function clientSend(payload) {
    if (role !== 'client') return;
    let sentWebRTC = false;
    if (hostConn && hostConn.open) {
      try {
        hostConn.send({ token: clientToken, payload });
        sentWebRTC = true;
      } catch (_) {}
    }
    // Only send on BroadcastChannel if WebRTC isn't open (avoids duplicate events on same machine)
    if (!sentWebRTC && bc) {
      try {
        bc.postMessage({ _dir: 'c2h', token: clientToken, payload });
      } catch (_) {}
    }
  }

  // ================= QR CODE RENDERER =================
  function renderQRToCanvas(canvas, urlText) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    if (typeof qrcode === 'function') {
      try {
        const qr = qrcode(0, 'M');
        qr.addData(urlText);
        qr.make();
        const count = qr.getModuleCount();
        const margin = 12;
        const cell = (size - margin * 2) / count;

        ctx.fillStyle = '#22252a';
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              ctx.fillRect(
                Math.floor(margin + c * cell),
                Math.floor(margin + r * cell),
                Math.ceil(cell),
                Math.ceil(cell)
              );
            }
          }
        }
        return;
      } catch (e) {
        console.warn('QR generation fallback:', e);
      }
    }

    // Fallback text if CDN script hasn't loaded yet
    ctx.fillStyle = '#22252a';
    ctx.font = 'bold 16px Pangolin, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Загрузка QR...', size / 2, size / 2);
  }

  async function resolveJoinBaseUrl() {
    const loc = window.location;
    if (loc.hostname !== 'localhost' && loc.hostname !== '127.0.0.1') {
      return loc.origin + loc.pathname;
    }
    // Try local server helper endpoint for LAN Wi-Fi IP first
    try {
      const resp = await fetch('/api/lan-ip', { cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ip) {
          return `http://${data.ip}:${loc.port || 8145}${loc.pathname}`;
        }
      }
    } catch (_) {}
    // Fallback to live GitHub Pages URL (works via PeerJS WebRTC even across localhost <-> GitHub Pages!)
    return 'https://grimerss.github.io/sketch-party/';
  }

  return {
    startHost,
    hostBroadcast,
    startClient,
    clientSend,
    renderQRToCanvas,
    resolveJoinBaseUrl,
    getRoomCode: () => roomCode,
    getClientToken: () => clientToken
  };
})();
