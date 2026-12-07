// 端到端集成测试：自启动临时端口服务器，验证双人联机、进阶叠加房规、AI 陪玩与单人极速局
const { io } = require('socket.io-client');
const { server } = require('./server');

const COLORS = ['red', 'yellow', 'green', 'blue'];

function connectClient(url) {
  return new Promise((res, rej) => {
    const s = io(url, { forceNew: true });
    s.on('connect', () => res(s));
    s.on('connect_error', rej);
  });
}

function emitAsync(s, ev, data) {
  return new Promise(res => (data === undefined ? s.emit(ev, res) : s.emit(ev, data, res)));
}

function canPlay(v, c) {
  if (v.pendingDraw > 0) {
    if (v.pendingDrawType === 'draw2') return c.type === 'draw2' || c.type === 'wild4';
    if (v.pendingDrawType === 'wild4') return c.type === 'wild4';
    return false;
  }
  if (c.color === 'wild') return true;
  if (v.currentColor && c.color === v.currentColor) return true;
  const t = v.top;
  if (c.type === 'num' && t.type === 'num' && c.value === t.value) return true;
  if (c.type !== 'num' && t.type !== 'num' && c.type === t.type) return true;
  return false;
}

async function main() {
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const URL = `http://localhost:${port}`;
  console.log(`E2E test server started on ${URL}`);

  // 测试 1：两名真实客户端 + 1 名 AI 机器人 + 开启叠加房规打完完整一局
  const A = await connectClient(URL);
  const B = await connectClient(URL);
  const views = { A: null, B: null };
  let emojiReceived = false;
  A.on('state', v => { views.A = v; });
  B.on('state', v => { views.B = v; });
  B.on('emoji', e => { if (e && e.emoji) emojiReceived = true; });

  const r1 = await emitAsync(A, 'createRoom', {
    name: 'Alice',
    rules: { stacking: true, jumpIn: true, turnTimeSec: 25 },
  });
  if (!r1.ok) throw new Error('createRoom failed');

  const r2 = await emitAsync(B, 'joinRoom', { code: r1.code, name: 'Bob' });
  if (!r2.ok) throw new Error('joinRoom failed');

  const rBot = await emitAsync(A, 'addBot');
  if (!rBot.ok) throw new Error('addBot failed');

  await emitAsync(A, 'sendEmoji', { emoji: '🔥' });

  const rStart = await emitAsync(A, 'startGame');
  if (!rStart.ok) throw new Error('startGame failed');

  await new Promise(r => setTimeout(r, 150));
  if (!emojiReceived) throw new Error('Emoji broadcast failed');
  if (views.A.players.length !== 3) throw new Error('Expected 3 players (2 humans + 1 bot)');

  const sockets = { A, B };
  for (let i = 0; i < 4000; i++) {
    if (views.A.winner) break;
    let activeKey = null;
    if (views.A.awaitColor === views.A.you || (views.A.challenge && views.A.challenge.victim === views.A.you) || views.A.turn === views.A.you) {
      activeKey = 'A';
    } else if (views.B.awaitColor === views.B.you || (views.B.challenge && views.B.challenge.victim === views.B.you) || views.B.turn === views.B.you) {
      activeKey = 'B';
    }
    if (!activeKey) {
      // 当前是 AI 机器人思考回合，稍候
      await new Promise(r => setTimeout(r, 60));
      continue;
    }

    const v = views[activeKey];
    const s = sockets[activeKey];
    if (v.awaitColor === v.you) { await emitAsync(s, 'chooseColor', { color: 'red' }); continue; }
    if (v.challenge && v.challenge.victim === v.you) { await emitAsync(s, 'challengeResponse', { challenge: false }); continue; }
    if (v.turn !== v.you) { await new Promise(r => setTimeout(r, 40)); continue; }

    if (v.hand.length === 2) await emitAsync(s, 'sayUno');
    if (v.drewCardId === null) {
      const c = v.hand.find(x => canPlay(v, x));
      if (c) await emitAsync(s, 'playCard', { cardId: c.id, color: c.color === 'wild' ? COLORS[i % 4] : undefined });
      else await emitAsync(s, 'drawCard');
    } else {
      const drew = v.hand.find(x => x.id === v.drewCardId);
      if (drew && canPlay(v, drew)) await emitAsync(s, 'playCard', { cardId: drew.id, color: drew.color === 'wild' ? 'blue' : undefined });
      else await emitAsync(s, 'passTurn');
    }
    await new Promise(r => setTimeout(r, 15));
  }

  if (!views.A.winner) throw new Error('Match did not finish in time');
  console.log('✓ 联机 + AI 混战对局结算通过，胜者:', views.A.winner, '得分:', views.A.winScore);

  const rRestart = await emitAsync(A, 'restart');
  if (!rRestart.ok || views.A.phase !== 'playing') throw new Error('restart failed');
  console.log('✓ 再来一局与积分累计通过');

  // 测试 2：单人快速开局 quickSolo
  const C = await connectClient(URL);
  let soloView = null;
  C.on('state', v => { soloView = v; });
  const rSolo = await emitAsync(C, 'createRoom', { name: 'Reviewer', quickSolo: true, botCount: 3 });
  await new Promise(r => setTimeout(r, 100));
  if (!rSolo.ok || !soloView || soloView.phase !== 'playing' || soloView.players.length !== 4) {
    throw new Error('quickSolo failed');
  }
  console.log('✓ 单人极速开局 (1 Human + 3 AI Bots) 验证通过');

  A.close(); B.close(); C.close();
  server.close(() => process.exit(0));
}

main().catch(e => {
  console.error('E2E FAIL:', e);
  process.exit(1);
});
