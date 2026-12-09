// Verbinding zonder eigen server: de TV is de "server", telefoons verbinden er rechtstreeks mee (WebRTC via PeerJS).
// Beide kanten krijgen een klein object met dezelfde vorm als socket.io: on(type, fn) en emit(type, data).
(function () {
  const params = new URLSearchParams(location.search);
  // Alleen voor testen met een eigen PeerJS-server: ?peerhost=localhost&peerport=9000
  const PEER_OPTS = params.get('peerhost')
    ? { host: params.get('peerhost'), port: Number(params.get('peerport') || 9000), path: '/', secure: false }
    : {};
  const PREFIX = 'straatgevecht-vrienden-';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const makeCode = () => Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const testParams = () => params.get('peerhost') ? `&peerhost=${encodeURIComponent(params.get('peerhost'))}&peerport=${encodeURIComponent(params.get('peerport') || 9000)}` : '';

  // ---------------- TV / groot scherm ----------------
  function createHub(onReady, onState) {
    const handlers = {};
    const conns = {};
    const state = { phase: 'lobby', players: {} };
    const validIds = new Set(CHARACTERS.map(c => c.id));
    let code = makeCode(), peer;

    const fire = (t, d) => (handlers[t] || []).forEach(fn => fn(d));
    const sendTo = (id, t, d) => { const c = conns[id]; if (c && c.open) { try { c.send({ t, d }); } catch (_) {} } };
    const lobbyPayload = () => ({ phase: state.phase, players: Object.values(state.players) });
    const broadcast = () => { const l = lobbyPayload(); Object.keys(conns).forEach(id => sendTo(id, 'lobby', l)); fire('lobby', l); };
    const leave = id => { delete conns[id]; if (state.players[id]) { delete state.players[id]; broadcast(); } };

    function handle(conn, msg) {
      if (!msg || typeof msg !== 'object') return;
      const id = conn.peer, d = msg.d || {};
      if (msg.t === 'join') {
        const name = String(d.name || '').trim().slice(0, 16) || 'Speler';
        state.players[id] = { id, name, charId: null };
        sendTo(id, 'joined', { id });
        broadcast();
      } else if (msg.t === 'pick') {
        const p = state.players[id]; if (!p) return;
        const charId = d.charId === null ? null : String(d.charId);
        if (charId !== null && !validIds.has(charId)) return;
        if (state.phase === 'game' && p.charId) { sendTo(id, 'pickError', 'Tijdens een potje kun je niet wisselen.'); return; }
        if (charId && Object.values(state.players).some(o => o.id !== id && o.charId === charId)) { sendTo(id, 'pickError', 'Dat personage is al gekozen!'); return; }
        p.charId = charId; broadcast();
      } else if (msg.t === 'input') {
        if (!state.players[id]) return;
        fire('input', { id, left: !!d.left, right: !!d.right, jump: !!d.jump, attack: !!d.attack, special: !!d.special });
      }
    }

    function start() {
      peer = new Peer(PREFIX + code, PEER_OPTS);
      peer.on('open', () => {
        const url = new URL('speel.html', location.href);
        url.search = '?k=' + code + testParams();
        onReady({ code, url: url.toString() });
        onState('ok');
      });
      peer.on('connection', conn => {
        conn.on('open', () => { conns[conn.peer] = conn; });
        conn.on('data', m => handle(conn, m));
        conn.on('close', () => leave(conn.peer));
        conn.on('error', () => leave(conn.peer));
      });
      peer.on('disconnected', () => { onState('reconnect'); try { peer.reconnect(); } catch (_) {} });
      peer.on('error', e => {
        if (e && e.type === 'unavailable-id') { peer.destroy(); code = makeCode(); start(); return; }
        if (e && e.type === 'peer-unavailable') return;
        onState('error', e && e.type);
      });
    }
    start();

    return {
      on(t, fn) { (handlers[t] = handlers[t] || []).push(fn); },
      emit(t, d) {
        if (t === 'start') { state.phase = 'game'; broadcast(); }
        else if (t === 'toLobby') { state.phase = 'lobby'; broadcast(); }
        else if (t === 'toPlayer' && d && ['status', 'hit', 'result'].includes(d.type)) sendTo(d.id, d.type, d.data);
      },
    };
  }

  // ---------------- telefoon ----------------
  function createLink(code, onState) {
    const handlers = {};
    let peer, conn, ready = false;
    const fire = (t, d) => (handlers[t] || []).forEach(fn => fn(d));
    function connect() {
      onState('connecting');
      peer = new Peer(PEER_OPTS);
      peer.on('open', () => {
        conn = peer.connect(PREFIX + code, { reliable: true });
        const timer = setTimeout(() => { if (!ready) onState('blocked'); }, 15000);
        conn.on('open', () => { clearTimeout(timer); ready = true; onState('ok'); fire('connect'); });
        conn.on('data', m => { if (m && m.t) fire(m.t, m.d); });
        conn.on('close', () => { ready = false; onState('lost'); });
        conn.on('error', () => { ready = false; onState('lost'); });
      });
      peer.on('error', e => { ready = false; onState(e && e.type === 'peer-unavailable' ? 'notfound' : 'lost', e && e.type); });
    }
    connect();
    return {
      on(t, fn) { (handlers[t] = handlers[t] || []).push(fn); },
      emit(t, d) { if (ready && conn && conn.open) { try { conn.send({ t, d }); } catch (_) {} } },
      get id() { return peer && peer.id; },
    };
  }

  window.NET = { createHub, createLink, params };
})();
