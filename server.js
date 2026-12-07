const path = require('path');
const crypto = require('crypto');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const E = require('./game');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 8;
const CHALLENGE_MS = 12000;

const BOT_POOL = ['Nova', 'Atlas', 'Pixel', 'Echo', 'Vega', 'Milo', 'Zoe'];
const ALLOWED_EMOJIS = new Set(['😎', '😂', '😱', '😈', '😭', '🎉', '🔥', '⏰', '👍', '🤨']);

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
const server = http.createServer(app);
const io = new Server(server);

const rooms = new Map(); // code -> room

function roomCode() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code;
  do { code = Array.from({ length: 4 }, () => abc[crypto.randomInt(abc.length)]).join(''); }
  while (rooms.has(code));
  return code;
}

function pid() { return crypto.randomBytes(6).toString('hex'); }

function sanitizeRules(raw = {}) {
  const turnTimeSec = [0, 15, 25, 40].includes(Number(raw.turnTimeSec)) ? Number(raw.turnTimeSec) : 25;
  return {
    stacking: !!raw.stacking,
    jumpIn: !!raw.jumpIn,
    drawToMatch: !!raw.drawToMatch,
    turnTimeSec,
  };
}

function publicPlayer(p) {
  return {
    id: p.id,
    name: p.name,
    connected: p.connected,
    score: p.score,
    host: p.host,
    isBot: !!p.isBot,
  };
}

function nextBotName(room) {
  const used = new Set(room.players.map(p => p.name));
  for (const base of BOT_POOL) {
    const candidate = `🤖 ${base}`;
    if (!used.has(candidate)) return candidate;
  }
  return `🤖 Bot-${room.players.length + 1}`;
}

function emitReaction(room, playerId, emoji) {
  for (const p of room.players) {
    if (!p.isBot && p.connected && p.sid) {
      io.to(p.sid).emit('emoji', { pid: playerId, emoji });
    }
  }
}

function gameView(room, p) {
  const g = room.game;
  const view = {
    phase: room.phase,
    code: room.code,
    you: p.id,
    rules: room.rules,
    players: room.players.map(publicPlayer),
    host: room.players.find(x => x.host)?.id,
  };
  if (!g) return view;
  const nm = id => (room.players.find(x => x.id === id) || {}).name || '?';
  view.turn = E.turnPid(g);
  view.dir = g.dir;
  view.top = E.topCard(g);
  view.pile = g.discard.slice(-6);
  view.currentColor = g.currentColor;
  view.hand = g.hands[p.id] || [];
  view.handCounts = room.players.map(x => ({
    id: x.id,
    name: x.name,
    isBot: !!x.isBot,
    count: (g.hands[x.id] || []).length,
    connected: x.connected,
    vulnerable: !!g.vulnerable[x.id],
    unoShout: (g.hands[x.id] || []).length === 1 && !g.vulnerable[x.id],
  }));
  view.awaitColor = g.awaitColor;
  view.drewCardId = g.drewCardId;
  view.deckCount = g.deck.length;
  view.pendingDraw = g.pendingDraw || 0;
  view.pendingDrawType = g.pendingDrawType || null;
  view.turnDeadline = room.turnDeadline || 0;
  view.challenge = g.challenge
    ? { attacker: g.challenge.attacker, victim: g.challenge.victim, deadline: room.challengeDeadline }
    : null;
  view.winner = g.winner;
  view.winScore = g.winScore;
  view.stats = g.stats || {};
  view.lastEvent = g.lastEvent || null;
  const recentLogs = g.log.slice(-10);
  view.log = recentLogs.map(e =>
    ((e.w ? nm(e.w) + ' ' : '') + e.m).replace('{X}', e.x ? nm(e.x) : '')
  );
  view.logEntries = recentLogs.map(e => ({
    w: e.w || null,
    wName: e.w ? nm(e.w) : '',
    xName: e.x ? nm(e.x) : '',
    m: e.m,
    en: e.en || e.m,
  }));
  view.vulnerableSelf = !!g.vulnerable[p.id];
  view.unoDeclaredSelf = !!g.unoDeclared[p.id];
  return view;
}

function broadcast(room) {
  for (const p of room.players) {
    if (!p.isBot && p.connected && p.sid) {
      io.to(p.sid).emit('state', gameView(room, p));
    }
  }
  scheduleAuto(room);
}

function armTurnTimer(room) {
  clearTimeout(room.turnTimer);
  room.turnDeadline = 0;
  const g = room.game;
  if (!g || g.winner || g.challenge || !room.rules.turnTimeSec) return;
  const busy = g.awaitColor || E.turnPid(g);
  const p = room.players.find(x => x.id === busy);
  if (!p || p.isBot || !p.connected) return;
  const ms = room.rules.turnTimeSec * 1000;
  room.turnDeadline = Date.now() + ms;
  room.turnTimer = setTimeout(() => {
    room.turnTimer = null;
    if (!room.game || room.game.winner) return;
    const nowBusy = room.game.awaitColor || E.turnPid(room.game);
    if (nowBusy === busy) {
      E.autoAct(room.game, busy);
      postAction(room);
      broadcast(room);
    }
  }, ms + 300);
}

// 行动后公共处理：质疑计时、回合计时、胜负结算
function postAction(room) {
  const g = room.game;
  clearTimeout(room.autoTimer);
  room.autoTimer = null;
  clearTimeout(room.botCatchTimer);
  room.botCatchTimer = null;

  if (g && g.challenge) {
    clearTimeout(room.turnTimer);
    room.turnDeadline = 0;
    armChallengeTimer(room);
  } else {
    clearTimeout(room.challengeTimer);
    armTurnTimer(room);
  }

  if (g && g.winner) {
    room.phase = 'over';
    const w = room.players.find(p => p.id === g.winner);
    if (w) w.score += g.winScore;
    cleanupTimers(room);
  }
}

// AI 机器人思考与断线玩家托管调度
function scheduleAuto(room) {
  const g = room.game;
  if (!g || g.winner) return;

  // 若场上有忘喊 UNO 的玩家且存在 AI，给人类 2 秒补救窗口后 AI 尝试抓 UNO
  const vulnIds = Object.keys(g.vulnerable || {});
  const bots = room.players.filter(x => x.isBot);
  if (vulnIds.length > 0 && bots.length > 0 && !room.botCatchTimer) {
    const catcher = bots.find(b => !vulnIds.includes(b.id));
    const target = vulnIds.find(id => !catcher || id !== catcher.id);
    if (catcher && target) {
      room.botCatchTimer = setTimeout(() => {
        room.botCatchTimer = null;
        if (!room.game || room.game.winner || !room.game.vulnerable[target]) return;
        if (Math.random() < 0.72) {
          const r = E.catchUno(room.game, catcher.id, target);
          if (r.ok) {
            emitReaction(room, catcher.id, '😎');
            postAction(room);
            broadcast(room);
          }
        }
      }, 2100 + Math.floor(Math.random() * 800));
    }
  }

  const busy = g.awaitColor || (g.challenge && g.challenge.victim) || E.turnPid(g);
  const p = room.players.find(x => x.id === busy);
  if (!p || room.autoTimer) return;

  if (p.isBot) {
    const delay = 720 + Math.floor(Math.random() * 420);
    room.autoTimer = setTimeout(() => {
      room.autoTimer = null;
      if (!room.game || room.game.winner || !room.players.includes(p)) return;
      const res = E.botStep(room.game, p.id);
      if (res.acted) {
        if (res.emoji) emitReaction(room, p.id, res.emoji);
        postAction(room);
        broadcast(room);
      }
    }, delay);
  } else if (!p.connected) {
    room.autoTimer = setTimeout(() => {
      room.autoTimer = null;
      if (!room.game || room.game.winner || !room.players.includes(p) || p.connected) return;
      E.autoAct(room.game, p.id);
      postAction(room);
      broadcast(room);
    }, 1500);
  }
}

function armChallengeTimer(room) {
  clearTimeout(room.challengeTimer);
  room.challengeDeadline = Date.now() + CHALLENGE_MS;
  room.challengeTimer = setTimeout(() => {
    const g = room.game;
    if (g && g.challenge) {
      E.resolveChallenge(g, g.challenge.victim, false);
      postAction(room);
      broadcast(room);
    }
  }, CHALLENGE_MS + 500);
}

function handleResult(room, res) {
  if (!res) return;
  if (!res.ok) return res.error;
  postAction(room);
  broadcast(room);
  return null;
}

function cleanupTimers(room) {
  clearTimeout(room.autoTimer);
  clearTimeout(room.botCatchTimer);
  clearTimeout(room.challengeTimer);
  clearTimeout(room.turnTimer);
  room.autoTimer = null;
  room.botCatchTimer = null;
  room.challengeTimer = null;
  room.turnTimer = null;
  room.turnDeadline = 0;
}

function hasConnectedHuman(room) {
  return room.players.some(p => !p.isBot && p.connected);
}

function hasAnyHuman(room) {
  return room.players.some(p => !p.isBot);
}

io.on('connection', (socket) => {
  let room = null;
  let me = null;
  let lastEmojiAt = 0;

  const reply = (cb, obj) => { if (typeof cb === 'function') cb(obj); };

  socket.on('createRoom', ({ name, rules, quickSolo, botCount } = {}, cb) => {
    name = String(name || '').trim().slice(0, 14);
    if (!name) return reply(cb, { ok: false, error: '请输入昵称' });
    const code = roomCode();
    const r = {
      code,
      phase: 'lobby',
      game: null,
      rules: sanitizeRules(rules),
      players: [],
      autoTimer: null,
      botCatchTimer: null,
      challengeTimer: null,
      turnTimer: null,
      challengeDeadline: 0,
      turnDeadline: 0,
    };
    const p = { id: pid(), sid: socket.id, name, connected: true, score: 0, host: true, isBot: false };
    r.players.push(p);

    if (quickSolo) {
      const nBots = Math.max(1, Math.min(5, Number(botCount) || 3));
      for (let i = 0; i < nBots; i++) {
        r.players.push({
          id: pid(),
          sid: null,
          name: nextBotName(r),
          connected: true,
          score: 0,
          host: false,
          isBot: true,
        });
      }
      r.phase = 'playing';
      r.game = E.createGame(r.players.map(x => x.id), r.rules);
      postAction(r);
    }

    rooms.set(code, r);
    room = r; me = p;
    reply(cb, { ok: true, code, you: p.id });
    broadcast(r);
  });

  socket.on('joinRoom', ({ code, name } = {}, cb) => {
    code = String(code || '').trim().toUpperCase();
    name = String(name || '').trim().slice(0, 14);
    const r = rooms.get(code);
    if (!r) return reply(cb, { ok: false, error: '房间不存在' });
    if (!name) return reply(cb, { ok: false, error: '请输入昵称' });

    // 断线重连：同名真人玩家恢复
    const old = r.players.find(p => !p.isBot && p.name === name);
    if (old && !old.connected) {
      old.sid = socket.id;
      old.connected = true;
      if (!r.players.some(x => !x.isBot && x.host && x.connected)) old.host = true;
      room = r; me = old;
      reply(cb, { ok: true, code, you: old.id, rejoined: true });
      armTurnTimer(r);
      return broadcast(r);
    }
    if (r.players.some(p => p.name === name)) return reply(cb, { ok: false, error: '昵称已被占用' });
    if (r.phase !== 'lobby') return reply(cb, { ok: false, error: '游戏已开始，无法加入' });
    if (r.players.length >= MAX_PLAYERS) return reply(cb, { ok: false, error: '房间已满（最多8人）' });

    const p = { id: pid(), sid: socket.id, name, connected: true, score: 0, host: false, isBot: false };
    r.players.push(p);
    room = r; me = p;
    reply(cb, { ok: true, code, you: p.id });
    broadcast(r);
  });

  socket.on('addBot', (cb) => {
    if (!room || !me || !me.host) return reply(cb, { ok: false, error: '只有房主可以添加 AI' });
    if (room.phase !== 'lobby') return reply(cb, { ok: false, error: '只能在准备大厅添加 AI' });
    if (room.players.length >= MAX_PLAYERS) return reply(cb, { ok: false, error: '房间已满（最多8人）' });
    room.players.push({
      id: pid(),
      sid: null,
      name: nextBotName(room),
      connected: true,
      score: 0,
      host: false,
      isBot: true,
    });
    reply(cb, { ok: true });
    broadcast(room);
  });

  socket.on('removeBot', ({ botId } = {}, cb) => {
    if (!room || !me || !me.host) return reply(cb, { ok: false, error: '只有房主可以移除 AI' });
    if (room.phase !== 'lobby') return reply(cb, { ok: false, error: '只能在准备大厅移除 AI' });
    const target = botId
      ? room.players.find(p => p.isBot && p.id === botId)
      : [...room.players].reverse().find(p => p.isBot);
    if (!target) return reply(cb, { ok: false, error: '没有可移除的 AI' });
    room.players = room.players.filter(p => p !== target);
    reply(cb, { ok: true });
    broadcast(room);
  });

  socket.on('updateRules', (rules = {}, cb) => {
    if (!room || !me || !me.host) return reply(cb, { ok: false, error: '只有房主可以修改规则' });
    if (room.phase !== 'lobby') return reply(cb, { ok: false, error: '对局中无法修改规则' });
    room.rules = sanitizeRules(Object.assign({}, room.rules, rules));
    reply(cb, { ok: true, rules: room.rules });
    broadcast(room);
  });

  socket.on('startGame', (cb) => {
    if (!room || !me || !me.host) return reply(cb, { ok: false, error: '只有房主可以开始' });
    const active = room.players.filter(p => p.connected || p.isBot);
    if (active.length < 2) return reply(cb, { ok: false, error: '至少需要2名玩家（可添加 AI 陪玩）' });
    cleanupTimers(room);
    room.players = active;
    room.phase = 'playing';
    room.game = E.createGame(active.map(p => p.id), room.rules);
    postAction(room);
    reply(cb, { ok: true });
    broadcast(room);
  });

  socket.on('restart', (cb) => {
    if (!room || !me || !me.host) return reply(cb, { ok: false, error: '只有房主可以操作' });
    if (room.phase !== 'over') return reply(cb, { ok: false, error: '本局还未结束' });
    const active = room.players.filter(p => p.connected || p.isBot);
    if (active.length < 2) return reply(cb, { ok: false, error: '玩家不足' });
    cleanupTimers(room);
    room.players = active;
    room.phase = 'playing';
    room.game = E.createGame(active.map(p => p.id), room.rules);
    postAction(room);
    reply(cb, { ok: true });
    broadcast(room);
  });

  socket.on('backToLobby', (cb) => {
    if (!room || !me || !me.host) return reply(cb, { ok: false, error: '只有房主可以操作' });
    cleanupTimers(room);
    room.players = room.players.filter(p => p.connected || p.isBot);
    room.phase = 'lobby';
    room.game = null;
    reply(cb, { ok: true });
    broadcast(room);
  });

  socket.on('sendEmoji', ({ emoji } = {}, cb) => {
    if (!room || !me) return reply(cb, { ok: false });
    const now = Date.now();
    if (now - lastEmojiAt < 650) return reply(cb, { ok: false });
    if (!ALLOWED_EMOJIS.has(emoji)) return reply(cb, { ok: false });
    lastEmojiAt = now;
    emitReaction(room, me.id, emoji);
    reply(cb, { ok: true });
  });

  const act = (cb, fn) => {
    if (!room || !me || !room.game) return reply(cb, { ok: false, error: '不在游戏中' });
    const err = handleResult(room, fn(room.game, me.id));
    reply(cb, { ok: !err, error: err || undefined });
  };

  socket.on('playCard', ({ cardId, color } = {}, cb) =>
    act(cb, (g, id) => E.playCard(g, id, cardId, color)));

  socket.on('drawCard', (cb) => act(cb, (g, id) => E.drawCard(g, id)));

  socket.on('passTurn', (cb) => act(cb, (g, id) => E.passTurn(g, id)));

  socket.on('sayUno', (cb) => act(cb, (g, id) => E.sayUno(g, id)));

  socket.on('chooseColor', ({ color } = {}, cb) =>
    act(cb, (g, id) => E.chooseColor(g, id, color)));

  socket.on('challengeResponse', ({ challenge } = {}, cb) => {
    if (!room || !me || !room.game) return reply(cb, { ok: false });
    clearTimeout(room.challengeTimer);
    act(cb, (g, id) => E.resolveChallenge(g, id, !!challenge));
  });

  socket.on('catchUno', ({ target } = {}, cb) =>
    act(cb, (g, id) => E.catchUno(g, id, target)));

  socket.on('leaveRoom', () => doLeave(true));

  socket.on('disconnect', () => doLeave(false));

  function doLeave(voluntary) {
    if (!room || !me) return;
    const r = room;
    const inGame = !voluntary && r.phase === 'playing' && r.game && !r.game.winner && r.game.order.includes(me.id);

    if (voluntary && r.phase === 'playing') {
      // 主动退出正在进行的单人 AI 局时，若房间已无其他真人，直接销毁房间，避免残留
      me.connected = false;
      me.sid = null;
      if (!hasConnectedHuman(r)) {
        cleanupTimers(r);
        rooms.delete(r.code);
        room = null; me = null;
        return;
      }
    } else if (!inGame) {
      r.players = r.players.filter(p => p !== me);
      if (!hasAnyHuman(r) || r.players.length === 0) {
        cleanupTimers(r);
        rooms.delete(r.code);
        room = null; me = null;
        return;
      }
    } else {
      me.connected = false;
      me.sid = null;
      if (!hasConnectedHuman(r)) {
        // 所有真人暂时断线：若 90 秒内无人重连则回收房间
        setTimeout(() => {
          if (rooms.has(r.code) && !hasConnectedHuman(r)) {
            cleanupTimers(r);
            rooms.delete(r.code);
          }
        }, 90000);
      }
    }

    // 确保房主始终在真人玩家身上
    if (!r.players.some(p => !p.isBot && p.host && p.connected)) {
      for (const p of r.players) p.host = false;
      const nextHost = r.players.find(p => !p.isBot && p.connected) || r.players.find(p => !p.isBot);
      if (nextHost) nextHost.host = true;
    }

    room = null; me = null;
    broadcast(r);
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`UNO server running: http://localhost:${PORT}`);
  });
}

module.exports = { app, server, io };
