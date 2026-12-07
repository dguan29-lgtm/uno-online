// UNO 规则与 AI 引擎（UMD 通用模块：同时支持 Node.js 服务端与浏览器纯前端单机模式）
// 108 张标准牌组：4 色 x (1张0 + 2张1-9 + 2张跳过 + 2张反转 + 2张+2) + 4张变色 + 4张+4

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.UnoEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const COLORS = ['red', 'yellow', 'green', 'blue'];
  const COLOR_NAMES = { red: '红色', yellow: '黄色', green: '绿色', blue: '蓝色' };
  const COLOR_NAMES_EN = { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue' };

  let nextId = 1;
  function mkCard(color, type, value) {
    return { id: nextId++, color, type, value: value === undefined ? null : value };
  }

  function buildDeck() {
    const d = [];
    for (const c of COLORS) {
      d.push(mkCard(c, 'num', 0));
      for (let v = 1; v <= 9; v++) { d.push(mkCard(c, 'num', v)); d.push(mkCard(c, 'num', v)); }
      for (const t of ['skip', 'reverse', 'draw2']) { d.push(mkCard(c, t)); d.push(mkCard(c, t)); }
    }
    for (let i = 0; i < 4; i++) { d.push(mkCard('wild', 'wild')); d.push(mkCard('wild', 'wild4')); }
    return d;
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function mod(n, m) { return ((n % m) + m) % m; }

  function topCard(g) { return g.discard[g.discard.length - 1]; }
  function turnPid(g) { return g.order[g.turnIdx]; }
  function nextPid(g) { return g.order[mod(g.turnIdx + g.dir, g.order.length)]; }

  function drawFromDeck(g, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (!g.deck.length) {
        // 摸牌堆用尽：保留顶牌，其余弃牌重新洗回牌库
        if (g.discard.length <= 1) break;
        const top = g.discard.pop();
        g.deck = shuffle(g.discard);
        g.discard = top ? [top] : [];
        if (!g.deck.length) break;
      }
      out.push(g.deck.pop());
    }
    return out;
  }

  function give(g, pid, n) {
    const cards = drawFromDeck(g, n);
    g.hands[pid].push(...cards);
    if (g.stats && g.stats[pid]) g.stats[pid].drawn += cards.length;
    return cards;
  }

  function cardPoints(c) {
    if (c.type === 'num') return c.value;
    if (c.type === 'wild' || c.type === 'wild4') return 50;
    return 20;
  }

  function cardName(c, lang = 'zh') {
    const cn = lang === 'en' ? COLOR_NAMES_EN : COLOR_NAMES;
    if (lang === 'en') {
      if (c.type === 'num') return `${cn[c.color]} ${c.value}`;
      if (c.type === 'skip') return `${cn[c.color]} Skip`;
      if (c.type === 'reverse') return `${cn[c.color]} Reverse`;
      if (c.type === 'draw2') return `${cn[c.color]} +2`;
      if (c.type === 'wild4') return 'Wild +4';
      return 'Wild';
    }
    if (c.type === 'num') return `${cn[c.color]}${c.value}`;
    if (c.type === 'skip') return `${cn[c.color]}跳过`;
    if (c.type === 'reverse') return `${cn[c.color]}反转`;
    if (c.type === 'draw2') return `${cn[c.color]}+2`;
    if (c.type === 'wild4') return '+4变色';
    return '变色';
  }

  function canPlay(g, c) {
    if (!c) return false;
    // 叠加态：只能叠对应的 +2 或 +4
    if (g.pendingDraw > 0) {
      if (g.pendingDrawType === 'draw2') return c.type === 'draw2' || c.type === 'wild4';
      if (g.pendingDrawType === 'wild4') return c.type === 'wild4';
      return false;
    }
    const top = topCard(g);
    if (!top) return true;
    if (c.color === 'wild') return true;
    if (g.currentColor && c.color === g.currentColor) return true;
    if (c.type === 'num' && top.type === 'num' && c.value === top.value) return true;
    if (c.type !== 'num' && top.type !== 'num' && c.type === top.type) return true;
    return false;
  }

  // 同牌抢出判定（Jump-In 房规）
  function canJumpIn(g, pid, c) {
    if (!g.rules || !g.rules.jumpIn || !c) return false;
    if (g.winner || g.awaitColor || g.challenge || g.pendingDraw > 0 || g.drewCardId !== null) return false;
    if (turnPid(g) === pid) return false;
    const top = topCard(g);
    if (!top || c.color === 'wild' || top.color === 'wild') return false;
    if (c.color !== top.color || c.type !== top.type) return false;
    if (c.type === 'num' && c.value !== top.value) return false;
    return true;
  }

  function pushLog(g, entry) {
    g.log.push(entry);
    if (g.log.length > 40) g.log.shift();
  }

  function emitEvent(g, type, data = {}) {
    g.eventSeq = (g.eventSeq || 0) + 1;
    g.lastEvent = Object.assign({ seq: g.eventSeq, type }, data);
  }

  /**
   * 创建新对局
   * @param {string[]} order 玩家 ID 顺序
   * @param {object} rules 房规选项 { stacking: boolean, jumpIn: boolean, drawToMatch: boolean }
   */
  function createGame(order, rules = {}) {
    const normalizedRules = {
      stacking: !!rules.stacking,
      jumpIn: !!rules.jumpIn,
      drawToMatch: !!rules.drawToMatch,
    };
    const stats = {};
    for (const p of order) {
      stats[p] = { cardsPlayed: 0, drawn: 0, attacks: 0, unoCount: 0 };
    }
    const g = {
      deck: shuffle(buildDeck()),
      discard: [],
      hands: {},
      order: [...order],
      rules: normalizedRules,
      stats,
      dir: 1,
      turnIdx: 0,
      currentColor: null,
      awaitColor: null,      // pid 需要选颜色（出变色牌 / 开局翻出变色牌）
      pendingWild4: false,   // awaitColor 是为 +4 选色
      wild4Guilty: false,    // 出 +4 时手里是否有同色牌（用于质疑判定）
      startWild: false,      // 开局顶牌是变色，由首玩家选色
      challenge: null,       // { attacker, victim, guilty }
      pendingDraw: 0,        // 叠加规则下累积的待罚摸张数
      pendingDrawType: null, // 'draw2' | 'wild4' | null
      drewCardId: null,      // 本回合摸到的牌（只能出它或跳过）
      unoDeclared: {},       // pid -> true，出牌时消耗
      vulnerable: {},        // pid -> true，剩1张且没喊UNO，可被抓
      winner: null,
      winScore: 0,
      eventSeq: 0,
      lastEvent: null,
      log: [],
    };
    for (const p of order) g.hands[p] = drawFromDeck(g, 7);

    // 翻开局牌：+4 放回重洗
    let top;
    while (true) {
      top = g.deck.pop();
      if (top.type === 'wild4') { g.deck.push(top); g.deck = shuffle(g.deck); continue; }
      break;
    }
    g.discard.push(top);
    pushLog(g, {
      w: null,
      m: `开局翻出 ${cardName(top, 'zh')}`,
      en: `Opening card: ${cardName(top, 'en')}`,
    });
    emitEvent(g, 'start', { top });

    const first = order[0];
    if (top.type === 'wild') {
      g.startWild = true;
      g.awaitColor = first;
    } else {
      g.currentColor = top.color;
      if (top.type === 'skip') {
        advance(g, 1);
      } else if (top.type === 'reverse') {
        if (order.length === 2) advance(g, 1);
        else g.dir *= -1;
      } else if (top.type === 'draw2') {
        if (g.rules.stacking) {
          g.pendingDraw = 2;
          g.pendingDrawType = 'draw2';
        } else {
          give(g, first, 2);
          advance(g, 1);
        }
      }
    }
    return g;
  }

  function advance(g, steps) {
    g.turnIdx = mod(g.turnIdx + g.dir * steps, g.order.length);
  }

  function err(msg) { return { ok: false, error: msg }; }
  function ok(extra) { return Object.assign({ ok: true }, extra); }

  function closeCatchWindow(g) { g.vulnerable = {}; }

  function finishWin(g, pid, lastCard) {
    // 最后一张牌的惩罚仍需结算以计入总得分
    if (g.rules.stacking && g.pendingDraw > 0) {
      const total = g.pendingDraw + (lastCard.type === 'draw2' ? 2 : lastCard.type === 'wild4' ? 4 : 0);
      g.pendingDraw = 0;
      g.pendingDrawType = null;
      give(g, nextPid(g), total);
    } else {
      if (lastCard.type === 'draw2') give(g, nextPid(g), 2);
      else if (lastCard.type === 'wild4') give(g, nextPid(g), 4);
    }
    g.winner = pid;
    g.winScore = g.order.reduce(
      (s, p) => s + (p === pid ? 0 : g.hands[p].reduce((a, x) => a + cardPoints(x), 0)),
      0
    );
    emitEvent(g, 'win', { pid, winScore: g.winScore, card: lastCard });
    return ok({ event: 'win' });
  }

  function playCard(g, pid, cardId, color) {
    if (g.winner) return err('本局已结束');
    if (g.awaitColor) return err('等待选择颜色');
    if (g.challenge) return err('等待质疑结果');

    const hand = g.hands[pid];
    if (!hand) return err('玩家不在局内');
    const idx = hand.findIndex(c => c.id === cardId);
    if (idx < 0) return err('没有这张牌');
    const c = hand[idx];

    let isJumpIn = false;
    if (turnPid(g) !== pid) {
      if (canJumpIn(g, pid, c)) {
        isJumpIn = true;
        g.turnIdx = g.order.indexOf(pid);
      } else {
        return err('还没轮到你');
      }
    }

    if (!isJumpIn && g.drewCardId !== null && c.id !== g.drewCardId) {
      return err('摸牌后只能出刚摸的牌，或选择跳过');
    }
    if (!isJumpIn && !canPlay(g, c)) return err('这张牌不能出');
    if ((c.type === 'wild' || c.type === 'wild4') && color !== undefined && !COLORS.includes(color)) {
      return err('请选择颜色');
    }
    // 为保持向后兼容：直接调用 playCard 打出变色牌若未传 color，允许进入 awaitColor 状态；但前端通常直接传 color
    if ((c.type === 'wild' || c.type === 'wild4') && !COLORS.includes(color)) {
      return err('请选择颜色');
    }

    const prevColor = g.currentColor;
    closeCatchWindow(g);
    hand.splice(idx, 1);
    g.discard.push(c);
    g.drewCardId = null;
    if (c.color !== 'wild') g.currentColor = c.color;

    if (g.stats[pid]) {
      g.stats[pid].cardsPlayed += 1;
      if (c.type !== 'num') g.stats[pid].attacks += 1;
    }

    const declared = !!g.unoDeclared[pid];
    g.unoDeclared[pid] = false;

    if (isJumpIn) {
      pushLog(g, {
        w: pid,
        m: `⚡ 抢出了 ${cardName(c, 'zh')}！`,
        en: `⚡ Jumped in with ${cardName(c, 'en')}!`,
      });
    } else {
      pushLog(g, {
        w: pid,
        m: `出了 ${cardName(c, 'zh')}`,
        en: `played ${cardName(c, 'en')}`,
      });
    }

    if (hand.length === 0) {
      if (color && COLORS.includes(color)) g.currentColor = color;
      return finishWin(g, pid, c);
    }
    if (hand.length === 1 && !declared) g.vulnerable[pid] = true;

    switch (c.type) {
      case 'num':
        emitEvent(g, 'play', { pid, card: c, jumpIn: isJumpIn });
        advance(g, 1);
        break;
      case 'skip': {
        const skipped = nextPid(g);
        emitEvent(g, 'skip', { pid, target: skipped, card: c, jumpIn: isJumpIn });
        advance(g, 2);
        break;
      }
      case 'reverse':
        if (g.order.length === 2) {
          const skipped = nextPid(g);
          emitEvent(g, 'skip', { pid, target: skipped, card: c, jumpIn: isJumpIn, isReverse2P: true });
          advance(g, 2);
        } else {
          g.dir *= -1;
          emitEvent(g, 'reverse', { pid, dir: g.dir, card: c, jumpIn: isJumpIn });
          advance(g, 1);
        }
        break;
      case 'draw2': {
        if (g.rules.stacking) {
          g.pendingDraw += 2;
          g.pendingDrawType = 'draw2';
          emitEvent(g, 'stack', { pid, card: c, count: g.pendingDraw, jumpIn: isJumpIn });
          advance(g, 1);
        } else {
          const v = nextPid(g);
          give(g, v, 2);
          emitEvent(g, 'draw2', { pid, target: v, count: 2, card: c, jumpIn: isJumpIn });
          advance(g, 2);
        }
        break;
      }
      case 'wild':
        g.currentColor = color;
        pushLog(g, {
          w: pid,
          m: `选择了${COLOR_NAMES[color]}`,
          en: `chose ${COLOR_NAMES_EN[color]}`,
        });
        emitEvent(g, 'wild', { pid, color, card: c });
        advance(g, 1);
        break;
      case 'wild4':
        g.wild4Guilty = prevColor ? hand.some(x => x.color === prevColor) : false;
        g.currentColor = color;
        pushLog(g, {
          w: pid,
          m: `选择了${COLOR_NAMES[color]}`,
          en: `chose ${COLOR_NAMES_EN[color]}`,
        });
        if (g.rules.stacking) {
          g.pendingDraw += 4;
          g.pendingDrawType = 'wild4';
          emitEvent(g, 'stack', { pid, card: c, color, count: g.pendingDraw });
          advance(g, 1);
        } else {
          g.challenge = { attacker: pid, victim: nextPid(g), guilty: g.wild4Guilty };
          emitEvent(g, 'wild4', { pid, target: nextPid(g), color, card: c });
        }
        break;
    }
    return ok({});
  }

  function chooseColor(g, pid, color) {
    if (g.awaitColor !== pid) return err('现在不需要你选颜色');
    if (!COLORS.includes(color)) return err('颜色无效');
    g.currentColor = color;
    g.awaitColor = null;
    pushLog(g, {
      w: pid,
      m: `选择了${COLOR_NAMES[color]}`,
      en: `chose ${COLOR_NAMES_EN[color]}`,
    });
    emitEvent(g, 'color', { pid, color });
    if (g.startWild) { g.startWild = false; return ok({}); }
    if (g.pendingWild4) {
      g.pendingWild4 = false;
      if (g.rules.stacking) {
        g.pendingDraw += 4;
        g.pendingDrawType = 'wild4';
        advance(g, 1);
        return ok({});
      }
      g.challenge = { attacker: pid, victim: nextPid(g), guilty: g.wild4Guilty };
      return ok({ event: 'challenge' });
    }
    advance(g, 1);
    return ok({});
  }

  function resolveChallenge(g, pid, challenged) {
    const ch = g.challenge;
    if (!ch || ch.victim !== pid) return err('无需处理');
    closeCatchWindow(g);
    g.challenge = null;
    if (!challenged) {
      give(g, ch.victim, 4);
      pushLog(g, {
        w: ch.victim,
        m: '接受 +4，摸4张并跳过',
        en: 'accepted +4, drew 4 cards & skipped',
      });
      emitEvent(g, 'penalty', { pid: ch.victim, count: 4, reason: 'accept4' });
      advance(g, 2);
    } else if (ch.guilty) {
      give(g, ch.attacker, 4);
      pushLog(g, {
        w: ch.victim,
        m: '质疑成功！{X} 被罚摸4张',
        en: 'Challenge won! {X} drew 4 penalty cards',
        x: ch.attacker,
      });
      emitEvent(g, 'challenge_win', { pid: ch.victim, target: ch.attacker, count: 4 });
      advance(g, 1);
    } else {
      give(g, ch.victim, 6);
      pushLog(g, {
        w: ch.victim,
        m: '质疑失败，摸6张并跳过',
        en: 'Challenge failed! Drew 6 cards & skipped',
      });
      emitEvent(g, 'challenge_lose', { pid: ch.victim, count: 6 });
      advance(g, 2);
    }
    return ok({});
  }

  function drawCard(g, pid) {
    if (g.winner) return err('本局已结束');
    if (g.awaitColor) return err('等待选择颜色');
    if (g.challenge) return err('等待质疑结果');
    if (turnPid(g) !== pid) return err('还没轮到你');
    if (g.drewCardId !== null) return err('本回合已摸过牌');

    closeCatchWindow(g);

    // 叠加态认罚：一次性摸完累积的罚牌并结束回合
    if (g.pendingDraw > 0) {
      const count = g.pendingDraw;
      g.pendingDraw = 0;
      g.pendingDrawType = null;
      const cards = give(g, pid, count);
      pushLog(g, {
        w: pid,
        m: `承受叠加惩罚，摸了 ${cards.length} 张牌！`,
        en: `took stack penalty and drew ${cards.length} cards!`,
      });
      emitEvent(g, 'penalty', { pid, count: cards.length, reason: 'stack' });
      advance(g, 1);
      return ok({ playable: false, penaltyCount: cards.length });
    }

    // 摸到能出为止（Draw to Match 房规）
    if (g.rules && g.rules.drawToMatch) {
      const drawn = [];
      let last = null;
      // 安全上限 12 张，避免牌库极少或全无法匹配时造成过大断层
      for (let i = 0; i < 12; i++) {
        const c = give(g, pid, 1);
        if (!c.length) break;
        drawn.push(c[0]);
        last = c[0];
        if (canPlay(g, last)) break;
      }
      if (!drawn.length) {
        advance(g, 1);
        return ok({ playable: false });
      }
      const playable = canPlay(g, last);
      if (playable) {
        g.drewCardId = last.id;
      } else {
        advance(g, 1);
      }
      pushLog(g, {
        w: pid,
        m: `连续摸了 ${drawn.length} 张牌`,
        en: `drew ${drawn.length} card${drawn.length > 1 ? 's' : ''}`,
      });
      emitEvent(g, 'draw', { pid, count: drawn.length });
      return ok({ playable, count: drawn.length });
    }

    const cards = give(g, pid, 1);
    if (!cards.length) { advance(g, 1); return ok({ playable: false }); }
    g.drewCardId = cards[0].id;
    pushLog(g, {
      w: pid,
      m: '摸了1张牌',
      en: 'drew 1 card',
    });
    emitEvent(g, 'draw', { pid, count: 1 });
    return ok({ playable: canPlay(g, cards[0]) });
  }

  function passTurn(g, pid) {
    if (g.winner) return err('本局已结束');
    if (g.awaitColor || g.challenge) return err('等待处理');
    if (turnPid(g) !== pid) return err('还没轮到你');
    if (g.drewCardId === null) return err('现在不能跳过');
    g.drewCardId = null;
    pushLog(g, {
      w: pid,
      m: '保留摸的牌，跳过',
      en: 'kept drawn card & passed',
    });
    emitEvent(g, 'pass', { pid });
    advance(g, 1);
    return ok({});
  }

  function sayUno(g, pid) {
    const n = g.hands[pid] ? g.hands[pid].length : 0;
    if (n === 2) {
      g.unoDeclared[pid] = true;
      if (g.stats[pid]) g.stats[pid].unoCount += 1;
      pushLog(g, { w: pid, m: '喊了 UNO!', en: 'shouted UNO!' });
      emitEvent(g, 'uno', { pid });
      return ok({});
    }
    if (n === 1 && g.vulnerable[pid]) {
      delete g.vulnerable[pid];
      if (g.stats[pid]) g.stats[pid].unoCount += 1;
      pushLog(g, { w: pid, m: '补喊了 UNO!', en: 'shouted UNO in time!' });
      emitEvent(g, 'uno', { pid, late: true });
      return ok({});
    }
    return err('现在不需要喊 UNO');
  }

  function catchUno(g, actor, target) {
    if (actor === target) return err('不能抓自己');
    if (!g.vulnerable[target]) return err('TA 已经喊过 UNO 了');
    delete g.vulnerable[target];
    give(g, target, 4);
    pushLog(g, {
      w: actor,
      m: '抓到 {X} 没喊UNO，罚摸4张！',
      en: 'caught {X} not saying UNO (+4 cards)!',
      x: target,
    });
    emitEvent(g, 'catch', { pid: actor, target, count: 4 });
    return ok({});
  }

  // 断线托管：轮到的人自动保守行动一次
  function autoAct(g, pid) {
    if (g.winner) return;
    if (g.awaitColor === pid) { chooseColor(g, pid, pickBestColor(g.hands[pid] || [])); return; }
    if (g.challenge && g.challenge.victim === pid) { resolveChallenge(g, pid, false); return; }
    if (turnPid(g) !== pid) return;
    if (g.drewCardId === null) drawCard(g, pid); else passTurn(g, pid);
  }

  /* ---------- 智能 AI 机器人决策引擎 ---------- */
  function pickBestColor(hand) {
    const counts = { red: 0, yellow: 0, green: 0, blue: 0 };
    for (const c of hand) {
      if (counts[c.color] !== undefined) counts[c.color] += 1;
    }
    let best = COLORS[Math.floor(Math.random() * 4)];
    let max = -1;
    for (const c of COLORS) {
      if (counts[c] > max) { max = counts[c]; best = c; }
    }
    return best;
  }

  /**
   * 为指定 AI 玩家计算并执行一步最佳行动
   * 返回 { acted: boolean, action?: string, emoji?: string }
   */
  function botStep(g, pid) {
    if (!g || g.winner) return { acted: false };
    const hand = g.hands[pid] || [];

    // 1. 选色（如开局变色牌）
    if (g.awaitColor === pid) {
      const col = pickBestColor(hand);
      chooseColor(g, pid, col);
      return { acted: true, action: 'chooseColor' };
    }

    // 2. 面对 +4 质疑决策
    if (g.challenge && g.challenge.victim === pid) {
      // 手牌少或随机直觉时发起质疑
      const shouldChallenge = hand.length <= 3 ? Math.random() < 0.5 : Math.random() < 0.28;
      resolveChallenge(g, pid, shouldChallenge);
      return { acted: true, action: 'challenge', emoji: shouldChallenge ? '🤨' : '😱' };
    }

    // 3. 检查场上是否有忘喊 UNO 的破绽可抓（包括非自己回合时顺手抓，若被外部调用）
    const vulnTarget = Object.keys(g.vulnerable).find(x => x !== pid);
    if (vulnTarget && Math.random() < 0.7) {
      catchUno(g, pid, vulnTarget);
      return { acted: true, action: 'catchUno', emoji: '😎' };
    }

    // 4. 自己剩 1 张忘喊时及时补救
    if (hand.length === 1 && g.vulnerable[pid] && Math.random() < 0.75) {
      sayUno(g, pid);
      return { acted: true, action: 'sayUno' };
    }

    if (turnPid(g) !== pid) return { acted: false };

    // 5. 已经摸过牌的第二阶段
    if (g.drewCardId !== null) {
      const drew = hand.find(c => c.id === g.drewCardId);
      if (drew && canPlay(g, drew)) {
        if (hand.length === 2 && Math.random() < 0.88) sayUno(g, pid);
        const col = drew.color === 'wild' ? pickBestColor(hand.filter(x => x.id !== drew.id)) : undefined;
        playCard(g, pid, drew.id, col);
        return { acted: true, action: 'playDrawn' };
      }
      passTurn(g, pid);
      return { acted: true, action: 'passTurn' };
    }

    // 6. 常规或叠加回合：评估所有可出的牌
    const playable = hand.filter(c => canPlay(g, c));
    if (!playable.length) {
      const wasStack = g.pendingDraw >= 4;
      drawCard(g, pid);
      return { acted: true, action: 'drawCard', emoji: wasStack ? '😭' : undefined };
    }

    // 下家手牌数：若下家快赢了（<=2 张），AI 进入狙击模式优先打攻击牌
    const nextId = nextPid(g);
    const nextCount = (g.hands[nextId] || []).length;
    const urgentDefense = nextCount <= 2;

    const scored = playable.map(c => {
      let score = 0;
      if (urgentDefense) {
        if (c.type === 'wild4') score += 90;
        else if (c.type === 'draw2') score += 85;
        else if (c.type === 'skip') score += 75;
        else if (c.type === 'reverse') score += 70;
        else if (c.type === 'wild') score += 50;
        else score += c.value;
      } else {
        // 平时优先打同色功能牌与高面值数字牌，保留万能牌救急
        if (c.type === 'num') score += 30 + c.value;
        else if (c.type === 'skip' || c.type === 'reverse') score += 42;
        else if (c.type === 'draw2') score += g.rules.stacking ? 28 : 45; // 叠加局留一下 +2 防身
        else if (c.type === 'wild') score += 12;
        else if (c.type === 'wild4') score += 6;
        // 鼓励打出自己手牌中较多的颜色
        const sameColorCount = hand.filter(x => x.color === c.color).length;
        score += sameColorCount * 3;
      }
      // 微小随机扰动让 AI 更自然
      score += Math.random() * 4;
      return { card: c, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const chosen = scored[0].card;

    // 剩 2 张出牌前大概率喊 UNO（留 12% 破绽给人类玩家抓）
    if (hand.length === 2 && Math.random() < 0.88) {
      sayUno(g, pid);
    }

    const col = chosen.color === 'wild'
      ? pickBestColor(hand.filter(x => x.id !== chosen.id))
      : undefined;
    const res = playCard(g, pid, chosen.id, col);
    let emoji;
    if (res.ok && g.winner === pid) emoji = '🎉';
    else if (chosen.type === 'wild4') emoji = '😈';
    return { acted: res.ok, action: 'playCard', emoji };
  }

  return {
    COLORS, COLOR_NAMES, COLOR_NAMES_EN,
    createGame, playCard, chooseColor, resolveChallenge,
    drawCard, passTurn, sayUno, catchUno, canPlay, canJumpIn,
    autoAct, botStep, pickBestColor,
    turnPid, nextPid, topCard, cardPoints, cardName,
  };
});
