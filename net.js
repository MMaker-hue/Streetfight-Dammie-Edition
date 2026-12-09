// Verbinding zonder eigen server: TV en telefoons praten via een openbare MQTT-berichtenserver.
// Werkt op elk netwerk (ook 4G). Beide kanten krijgen een klein object met dezelfde vorm als socket.io: on(type, fn) en emit(type, data).
(function () {
  const params = new URLSearchParams(location.search);
  // Openbare brokers (gratis, zonder account). De TV kiest de eerste die werkt en zet die in de QR-link.
  // De eerste gebruikt de gewone webpoort (443) en komt dus ook door strenge netwerken heen.
  const BROKERS = params.get('broker')
    ? [{ url: params.get('broker') }]
    : [
        { url: 'wss://public.cloud.shiftr.io', username: 'public', password: 'public' },
        { url: 'wss://broker.emqx.io:8084/mqtt' },
        { url: 'wss://broker.hivemq.com:8884/mqtt' },
      ];
  const ROOT = 'straatgevecht-dammie-v1/';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = n => Array.from({ length: n }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const enc = o => JSON.stringify(o);
  const dec = b => { try { return JSON.parse(typeof b === 'string' ? b : new TextDecoder().decode(b)); } catch (_) { return null; } };

  const LOG = [];
  const log = m => { LOG.push(new Date().toISOString().slice(11, 19) + ' ' + m); if (params.get('debug')) { let el = document.getElementById('dbg'); if (!el) { el = document.createElement('pre'); el.id = 'dbg'; el.style.cssText = 'position:fixed;left:0;bottom:0;max-height:40vh;overflow:auto;margin:0;padding:6px;background:#000c;color:#0f0;font:11px monospace;z-index:99999;white-space:pre-wrap;max-width:100vw'; document.body.appendChild(el); } el.textContent = LOG.slice(-30).join('\n'); } };
  addEventListener('error', e => log('JS-fout: ' + e.message));
  function connectBroker(list, opts, done) {
    let i = 0;
    const tryNext = () => {
      if (i >= list.length) return done(null, -1);
      const br = list[i], url = br.url, idx = i++;
      let settled = false;
      log('verbinden met ' + url);
      let c;
      try { c = mqtt.connect(url, Object.assign({ connectTimeout: 6000, reconnectPeriod: 2000, keepalive: 20, clean: true, username: br.username, password: br.password, clientId: 'sg_' + rand(12) }, opts)); }
      catch (err) { log('fout: ' + err.message); return tryNext(); }
      const fail = (err) => { if (settled) return; settled = true; log('mislukt: ' + url + (err && err.message ? ' (' + err.message + ')' : ' (time-out)')); try { c.end(true); } catch (_) {} tryNext(); };
      const t = setTimeout(fail, 7000);
      c.once('connect', () => { if (settled) return; settled = true; clearTimeout(t); log('verbonden: ' + url); try { done(c, idx); } catch (err) { log('fout na verbinden: ' + err.message); } });
      c.once('error', fail);
    };
    tryNext();
  }

  // ---------------- TV / groot scherm ----------------
  function createHub(onReady, onState) {
    const handlers = {};
    const state = { phase: 'lobby', players: {} };
    const seen = {};
    const validIds = new Set(CHARACTERS.map(c => c.id));
    const code = rand(5), base = ROOT + code + '/';
    let client = null;

    const fire = (t, d) => (handlers[t] || []).forEach(fn => fn(d));
    const pub = (topic, obj, retain) => { if (client && client.connected) client.publish(base + topic, enc(obj), { qos: 0, retain: !!retain }); };
    const sendTo = (id, t, d) => pub('down/' + id, { t, d });
    const lobbyPayload = () => ({ phase: state.phase, players: Object.values(state.players) });
    const broadcast = () => { const l = lobbyPayload(); pub('all', { t: 'lobby', d: l }); fire('lobby', l); };
    const leave = id => { delete seen[id]; if (state.players[id]) { delete state.players[id]; broadcast(); } };

    function handle(id, msg) {
      if (!msg || typeof msg !== 'object' || !/^[A-Z0-9]{10}$/.test(id)) return;
      seen[id] = Date.now();
      const d = msg.d || {};
      if (msg.t === 'join') {
        if (!state.players[id]) state.players[id] = { id, name: 'Speler', charId: null };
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
      } else if (msg.t === 'bye') leave(id);
    }

    connectBroker(BROKERS, { will: { topic: base + 'tv', payload: '', retain: true, qos: 1 } }, (c, idx) => {
      if (!c) { onState('error', 'geen berichtenserver bereikbaar'); return; }
      client = c;
      const online = () => {
        client.subscribe(base + 'up/+', { qos: 0 });
        client.publish(base + 'tv', enc({ on: Date.now() }), { qos: 1, retain: true });
        onState('ok');
      };
      online();
      client.on('connect', online);
      client.on('reconnect', () => onState('reconnect'));
      client.on('message', (topic, payload) => {
        const id = topic.slice((base + 'up/').length);
        handle(id, dec(payload));
      });
      const url = new URL('speel.html', location.href);
      url.search = '?k=' + code + (idx > 0 ? '&b=' + idx : '') + (params.get('broker') ? '&broker=' + encodeURIComponent(params.get('broker')) : '');
      onReady({ code, url: url.toString() });
      // spelers die niets meer laten horen opruimen
      setInterval(() => { const now = Date.now(); Object.keys(seen).forEach(id => { if (now - seen[id] > 20000) leave(id); }); }, 4000);
      // na het sluiten van de pagina de "TV online"-melding wissen
      addEventListener('pagehide', () => { try { client.publish(base + 'tv', '', { retain: true }); } catch (_) {} });
    });

    return {
      on(t, fn) { (handlers[t] = handlers[t] || []).push(fn); },
      emit(t, d) {
        if (t === 'addCpu') {
          const taken = new Set(Object.values(state.players).map(p => p.charId));
          const free = CHARACTERS.map(c => c.id).filter(id => !taken.has(id));
          if (!free.length) return;
          const cid = 'CPU' + rand(7);
          state.players[cid] = { id: cid, name: 'CPU', charId: free[Math.floor(Math.random() * free.length)], cpu: true };
          broadcast();
        }
        else if (t === 'removeCpu') {
          const cpus = Object.values(state.players).filter(p => p.cpu);
          if (cpus.length) { delete state.players[cpus[cpus.length - 1].id]; broadcast(); }
        }
        else if (t === 'start') { state.phase = 'game'; broadcast(); }
        else if (t === 'toLobby') { state.phase = 'lobby'; broadcast(); }
        else if (t === 'toPlayer' && d && !String(d.id).startsWith('CPU') && ['status', 'hit', 'result'].includes(d.type)) sendTo(d.id, d.type, d.data);
      },
    };
  }

  // ---------------- telefoon ----------------
  function createLink(code, onState) {
    const handlers = {};
    const fire = (t, d) => (handlers[t] || []).forEach(fn => fn(d));
    let id = sessionStorage.getItem('sg_pid');
    if (!id || !/^[A-Z0-9]{10}$/.test(id)) { id = rand(10); sessionStorage.setItem('sg_pid', id); }
    const base = ROOT + code + '/';
    let client = null, tvOnline = false, everOnline = false, ping = null;
    const first = Number(params.get('b') || 0);
    const order = BROKERS.map((_, i) => (first + i) % BROKERS.length).map(i => BROKERS[i]);

    function attempt(list) {
      onState('connecting');
      connectBroker(list, { will: { topic: base + 'up/' + id, payload: enc({ t: 'bye' }), qos: 0, retain: false } }, (c) => {
        if (!c) { onState('lost'); return; }
        client = c;
        const notFoundTimer = setTimeout(() => {
          if (tvOnline) return;
          c.end(true);
          const rest = list.slice(1);
          if (rest.length && !params.get('b')) attempt(rest); else onState('notfound');
        }, 5000);
        const sub = () => client.subscribe([base + 'tv', base + 'all', base + 'down/' + id], { qos: 0 });
        sub();
        client.on('connect', () => { sub(); if (tvOnline) fire('connect'); });
        client.on('offline', () => onState('lost'));
        client.on('message', (topic, payload) => {
          if (topic === base + 'tv') {
            const on = payload && payload.length > 0;
            if (on && !tvOnline) { tvOnline = true; clearTimeout(notFoundTimer); everOnline = true; onState('ok'); fire('connect'); }
            if (!on && tvOnline) { tvOnline = false; onState('lost'); }
            return;
          }
          const m = dec(payload);
          if (m && m.t) fire(m.t, m.d);
        });
        clearInterval(ping);
        ping = setInterval(() => { if (tvOnline) send({ t: 'ping' }); }, 5000);
      });
    }
    function send(obj) { if (client && client.connected) client.publish(base + 'up/' + id, enc(obj), { qos: 0 }); }
    addEventListener('pagehide', () => send({ t: 'bye' }));
    attempt(order);

    return {
      on(t, fn) { (handlers[t] = handlers[t] || []).push(fn); },
      emit(t, d) { send({ t, d }); },
      get id() { return id; },
    };
  }

  window.NET = { createHub, createLink, params, log };
})();
