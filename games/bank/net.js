// Board Game Bank: the network and the ledger rules. No libraries, no account.
// Phones talk through free public MQTT relays over secure WebSockets. The same messages go to two relays at once,
// so one relay being down does not stop the game.
// The banker's phone holds the ledger and publishes it as a retained message (a late joiner gets it at once);
// players send requests and repeat them until the ledger shows them as done.
(function (root) {
'use strict';
const RELAYS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
const PREFIX = 'oma-bank-1/';
const enc = new TextEncoder(), dec = new TextDecoder();

// ---------- a minimal MQTT 3.1.1 client (QoS 0 only) ----------
function str(s) { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
function packet(type, body) {
  const len = []; let n = body.length;
  do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; len.push(d); } while (n);
  return new Uint8Array([type, ...len, ...body]);
}
function Relay(url, onMsg, onState) {
  let ws = null, buf = new Uint8Array(0), ping = null, retry = 1000, subs = [], up = false, stopped = false, timer = null;
  const id = 'oma' + Math.random().toString(36).slice(2, 12);
  function open() {
    if (stopped) return;
    try { ws = new WebSocket(url, 'mqtt'); } catch (e) { return later(); }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => ws.send(packet(0x10, [...str('MQTT'), 4, 0x02, 0, 40, ...str(id)]));
    ws.onmessage = e => { const d = new Uint8Array(e.data), b = new Uint8Array(buf.length + d.length); b.set(buf); b.set(d, buf.length); buf = b; parse(); };
    ws.onclose = () => { ws = null; buf = new Uint8Array(0); clearInterval(ping); if (up) { up = false; onState(); } later(); };
    ws.onerror = () => { try { ws && ws.close(); } catch (e) {} };
  }
  function later() { if (stopped) return; clearTimeout(timer); timer = setTimeout(open, retry); retry = Math.min(15000, retry * 2); }
  function parse() {
    for (;;) {
      if (buf.length < 2) return;
      let mul = 1, len = 0, i = 1, d;
      do { if (i >= buf.length) return; d = buf[i++]; len += (d & 127) * mul; mul *= 128; } while (d & 128);
      if (buf.length < i + len) return;
      const type = buf[0], body = buf.subarray(i, i + len);
      buf = buf.slice(i + len);
      if (type >> 4 === 2) {                                      // CONNACK
        if (body[1] !== 0) { ws.close(); return; }
        up = true; retry = 1000; onState();
        subs.forEach(sendSub);
        clearInterval(ping); ping = setInterval(() => send(new Uint8Array([0xC0, 0])), 20000);
      } else if (type >> 4 === 3) {                               // PUBLISH
        const tl = (body[0] << 8) | body[1], topic = dec.decode(body.subarray(2, 2 + tl));
        const qos = (type >> 1) & 3, start = 2 + tl + (qos ? 2 : 0);
        if (qos === 1) send(packet(0x40, [body[2 + tl], body[3 + tl]]));   // PUBACK, in case a relay upgrades
        onMsg(topic, dec.decode(body.subarray(start)));
      }
    }
  }
  function send(p) { if (ws && ws.readyState === 1) ws.send(p); }
  function sendSub(t) { send(packet(0x82, [0, 1, ...str(t), 0])); }
  open();
  return {
    get up() { return up; },
    sub(t) { subs.push(t); if (up) sendSub(t); },
    pub(t, msg, retain) { if (up) { send(packet(0x30 | (retain ? 1 : 0), [...str(t), ...enc.encode(msg)])); return true; } return false; },
    wake() { if (!ws && !stopped) { clearTimeout(timer); retry = 1000; open(); } },
    stop() { stopped = true; clearTimeout(timer); clearInterval(ping); try { ws && ws.close(); } catch (e) {} },
  };
}
// both relays as one: publish to every relay that is up, deliver each message once
function Net(onMsg, onState) {
  const seen = new Map();
  const deliver = (t, m) => {
    const k = t + '|' + m;
    if (seen.has(k) && Date.now() - seen.get(k) < 3000) return;   // the same message from the other relay
    seen.set(k, Date.now());
    if (seen.size > 200) for (const [key, at] of seen) if (Date.now() - at > 3000) seen.delete(key);
    onMsg(t, m);
  };
  const relays = RELAYS.map(u => Relay(u, deliver, () => onState(relays.filter(r => r.up).length)));
  return {
    get up() { return relays.filter(r => r.up).length; },
    sub(t) { relays.forEach(r => r.sub(t)); },
    pub(t, m, retain) { return relays.map(r => r.pub(t, m, retain)).some(Boolean); },
    wake() { relays.forEach(r => r.wake()); },
    stop() { relays.forEach(r => r.stop()); },
  };
}

// ---------- the ledger (runs on the banker's phone) ----------
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 5 }, () => CODE_ABC[Math.floor(Math.random() * CODE_ABC.length)]).join('');
const newId = () => Math.random().toString(36).slice(2, 10);
function newLedger(code, hostId, hostName) {
  return { v: 1, code, seq: 1, host: hostId, started: false, ended: false, start: 100000,
           players: [{ id: hostId, name: hostName, bal: 0 }], ticker: [], asks: [], done: [] };
}
const who = (L, id) => L.players.find(p => p.id === id);
function tick(L, from, to, amt) { L.ticker.unshift({ from, to, amt }); L.ticker.length = Math.min(L.ticker.length, 3); }
function finish(L, rid, res) { L.done.unshift([rid, res]); L.done.length = Math.min(L.done.length, 80); }
// apply one request; returns true if the ledger changed. Results: ok, short (not enough money), no (bank said no), bad, ended
function apply(L, q) {
  if (!q || !q.rid || L.done.some(d => d[0] === q.rid) || L.asks.some(a => a.rid === q.rid)) return false;
  const me = who(L, q.pid), amt = Math.floor(Number(q.amt) || 0);
  if (q.type === 'join') {
    if (!me) {
      if (L.ended) { finish(L, q.rid, 'ended'); return true; }
      // one seat per name: a player who left and comes back (or joins from another phone) gets the old seat back
      const nm = String(q.name || 'PLAYER').slice(0, 12), same = L.players.find(p => p.name.toUpperCase() === nm.toUpperCase());
      if (same && same.id === L.host) { finish(L, q.rid, 'taken'); return true; }       // the banker's own name: pick another
      if (same) { for (const a of L.asks) if (a.pid === same.id) a.pid = q.pid; same.id = q.pid; }
      else L.players.push({ id: q.pid, name: nm, bal: L.started ? L.start : 0 });
    } else if (q.name) me.name = String(q.name).slice(0, 12);
    finish(L, q.rid, 'ok'); return true;
  }
  if (!me || L.ended || !L.started) { finish(L, q.rid, L.ended ? 'ended' : 'bad'); return true; }
  if (q.type === 'pay') {
    const to = q.to === 'BANK' ? null : who(L, q.to);
    if (amt <= 0 || (q.to !== 'BANK' && (!to || to === me))) { finish(L, q.rid, 'bad'); return true; }
    if (me.bal < amt) { finish(L, q.rid, 'short'); return true; }
    me.bal -= amt; if (to) to.bal += amt;
    tick(L, me.name, to ? to.name : 'BANK', amt); finish(L, q.rid, 'ok'); return true;
  }
  if (q.type === 'ask') {
    if (amt <= 0) { finish(L, q.rid, 'bad'); return true; }
    if (q.pid === L.host) { me.bal += amt; tick(L, 'BANK', me.name, amt); finish(L, q.rid, 'ok'); return true; }
    L.asks.push({ rid: q.rid, pid: q.pid, amt }); return true;
  }
  finish(L, q.rid, 'bad'); return true;
}
function decide(L, rid, yes) {
  const i = L.asks.findIndex(a => a.rid === rid);
  if (i < 0) return false;
  const a = L.asks.splice(i, 1)[0], p = who(L, a.pid);
  if (yes && p && !L.ended) { p.bal += a.amt; tick(L, 'BANK', p.name, a.amt); finish(L, rid, 'ok'); }
  else finish(L, rid, 'no');
  return true;
}
function startGame(L, amount) {
  if (L.started) return false;
  L.start = Math.max(1, Math.floor(amount) || 100000); L.started = true;
  L.players.forEach(p => { p.bal = L.start; });
  return true;
}

const api = { PREFIX, Net, newCode, newId, newLedger, apply, decide, startGame, CODE_ABC };
if (typeof module === 'object' && module.exports) module.exports = api; else root.BANK = api;
})(typeof window !== 'undefined' ? window : globalThis);
