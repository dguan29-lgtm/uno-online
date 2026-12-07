/* ==========================================================================
 * UNO Arena · Indie Edition Client (Multiplayer Socket.IO + Standalone AI Mode)
 * ========================================================================== */

(function () {
  'use strict';

  const E = window.UnoEngine;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  /* ==================== 1. 中英双语国际化 (i18n) ==================== */
  const DICT = {
    en: {
      subtitle: 'INDIE EDITION · ONLINE & AI ARENA',
      yourName: 'Your Nickname',
      namePlaceholder: 'Enter nickname...',
      codePlaceholder: 'CODE',
      instantPlay: 'INSTANT PLAY',
      botsLabel: 'AI Bots:',
      ruleStackShort: '🔥 Stack +2/+4',
      ruleJumpShort: '⚡ Jump-In',
      playSoloBtn: '⚡ Quick Play vs AI',
      orMultiplayer: 'OR MULTIPLAYER',
      createRoomBtn: 'Create Multiplayer Room',
      createLocalLobbyBtn: 'Custom AI Match Lobby',
      joinRoomBtn: 'Join',
      homeHint: '2–8 players · AI bots, custom house rules & instant reconnect',
      homeHintOffline: 'Standalone Web Build · Full AI Arena & custom house rules ready!',
      roomCodeLabel: 'ROOM CODE',
      copyInviteBtn: '🔗 Copy Invite',
      playersTitle: 'Players',
      addBotBtn: '+ AI Bot',
      houseRulesTitle: 'House Rules',
      ruleStackTitle: '🔥 Stack +2 / +4',
      ruleStackDesc: 'Chain +2 or +4 cards to pass massive penalties',
      ruleJumpTitle: '⚡ Jump-In',
      ruleJumpDesc: 'Play an exact matching card anytime out of turn',
      ruleDrawMatchTitle: '🎯 Draw to Match',
      ruleDrawMatchDesc: 'Keep drawing until you find a playable card',
      ruleTimerTitle: '⏱️ Turn Timer',
      ruleTimerDesc: 'Auto-act when turn timer expires',
      startGameBtn: 'Start Match',
      leaveRoomBtn: 'Leave Room',
      drawBtn: 'Draw',
      takePenaltyBtn: 'Take +{n}',
      passBtn: 'Pass',
      unoBtn: 'UNO!',
      unoLateBtn: 'Save UNO!',
      chooseColorTitle: 'Choose Wild Color',
      challengeDesc: 'Accept +4 cards, or challenge if you think they held a matching color card!<br>Win challenge: they draw 4 · Lose: you draw 6',
      accept4Btn: 'Accept (+4)',
      challengeBtn: 'Challenge!',
      leaderboardTitle: 'Match Standings',
      playAgainBtn: 'Play Again',
      backLobbyBtn: 'Room Settings',
      backHomeBtn: 'Main Menu',
      waitHostNext: 'Waiting for host to start next round…',
      helpTitle: 'How to Play · UNO Arena',
      youTag: ' (You)',
      hostBadge: '👑 Host',
      offlineBadge: 'Offline',
      botBadge: 'AI',
      readyToStart: 'Ready to start the match!',
      needMorePlayers: 'Need at least 2 players (add an AI Bot or invite friends)',
      waitHostStart: 'Waiting for host to start…',
      deckLeft: '{n} left',
      cardsCount: '{n} cards',
      scoreLabel: 'Score: {n}',
      chooseColorTip: 'Choose a color for Wild card',
      waitColorTip: 'Waiting for {name} to choose color…',
      challengeYouTip: 'Wild +4 incoming! Accept or Challenge?',
      challengeWaitTip: 'Waiting for {name} to respond to +4…',
      yourTurnPlayOrPass: 'Play your drawn card or Pass',
      yourTurnStackTip: 'Stack a +{type} card or Take +{n} penalty!',
      yourTurnTip: 'Your Turn — Play a highlighted card',
      yourTurnNoCardTip: 'No matching card — Click deck to Draw',
      waitTurnTip: "{name}'s turn…",
      catchBtnText: 'Catch UNO!',
      autoAcceptIn: 'Auto-accept in {n}s',
      youWonTitle: '🎉 Victory!',
      otherWonTitle: '🏆 {name} Wins!',
      roundScoreGain: 'Round Bonus +{n} pts',
      awardAttacker: '💥 Top Striker',
      awardDealer: '🃏 Card Master',
      awardCollector: '📦 Card Collector',
      enterNameToast: 'Please enter a nickname',
      enterCodeToast: 'Enter a 4-character room code',
      copiedToast: 'Invite link & code copied!',
      reconnectedToast: 'Reconnected to match',
      joinedToast: '{name} joined the room',
      disguiseToast: 'Boss Mode active: Press ~ or double-click to return',
      modeOnline: '🌐 LIVE ROOM · {code}',
      modeSolo: '⚡ SOLO ARENA',
      modeOffline: '🎮 LOCAL ARENA',
      playerDefault: 'Player',
      voiceYourTurn: 'Your turn',
      voiceYouWin: 'Victory!',
      voiceWins: '{name} wins',
      voiceColor: '{color}',
      helpHTML: `
        <h4>🎯 Core Objective</h4>
        <ul>
          <li>Be the first player to empty your hand! Match the top discard card by <strong>Color</strong>, <strong>Number</strong>, or <strong>Action Symbol</strong>.</li>
          <li>Score points from opponents' remaining cards (Number = face value, Action = 20 pts, Wild = 50 pts).</li>
        </ul>
        <h4>🃏 Action & Wild Cards</h4>
        <ul>
          <li><strong>⊘ Skip</strong>: Next player loses their turn.</li>
          <li><strong>⇄ Reverse</strong>: Reverses turn direction (acts like Skip in 2-player games).</li>
          <li><strong>+2 / Wild +4</strong>: Forces next player to draw cards and lose their turn. On classic Wild +4, the victim may <strong>Challenge</strong> illegal usage!</li>
        </ul>
        <h4>🔥 House Rules & UNO Shout</h4>
        <ul>
          <li><strong>UNO!</strong>: When you have <strong>2 cards</strong> left, click <strong>UNO!</strong> before playing, or shout right after—if an opponent catches you first, you draw 4 penalty cards!</li>
          <li><strong>🔥 Stack +2/+4</strong>: Deflect an incoming +2 with another +2 (or +4), and deflect +4 with +4! The cumulative bomb hits whoever can't stack.</li>
          <li><strong>⚡ Jump-In</strong>: Hold an exact twin card (same color & number/symbol)? Play it anytime—even out of turn—to seize the turn!</li>
        </ul>
      `,
    },
    zh: {
      subtitle: '独立臻享版 · 好友联机 & 智能 AI 对战',
      yourName: '你的昵称',
      namePlaceholder: '输入昵称（不填自动生成）',
      codePlaceholder: '4位房间码',
      instantPlay: '秒开体验',
      botsLabel: 'AI 对手:',
      ruleStackShort: '🔥 +2/+4 叠加',
      ruleJumpShort: '⚡ 同牌抢出',
      playSoloBtn: '⚡ 单人快速开局 (对战 AI)',
      orMultiplayer: '或 多人好友联机',
      createRoomBtn: '创建多人联机房间',
      createLocalLobbyBtn: '创建自定义 AI 房间',
      joinRoomBtn: '加入房间',
      homeHint: '支持 2–8 人同玩 · 智能 AI 机器人陪玩 · 自定义房规 · 断线自动重连',
      homeHintOffline: '纯前端静态试玩模式 · 内置完整规则与智能 AI 对战引擎',
      roomCodeLabel: '房间邀请码',
      copyInviteBtn: '🔗 复制邀请链接',
      playersTitle: '房间席位',
      addBotBtn: '+ 添加 AI',
      houseRulesTitle: '自定义房规',
      ruleStackTitle: '🔥 +2 / +4 叠加惩罚',
      ruleStackDesc: '可连续叠出 +2 或 +4 将爆炸罚牌传给下家',
      ruleJumpTitle: '⚡ 同牌抢出 (Jump-In)',
      ruleJumpDesc: '持有完全相同的牌可无视回合直接抢先打出',
      ruleDrawMatchTitle: '🎯 摸到能出为止',
      ruleDrawMatchDesc: '无牌可出时连续摸牌直到摸出可打的牌',
      ruleTimerTitle: '⏱️ 回合倒计时',
      ruleTimerDesc: '超时自动托管摸牌防挂机',
      startGameBtn: '开始对局',
      leaveRoomBtn: '离开房间',
      drawBtn: '摸牌',
      takePenaltyBtn: '认罚 +{n}',
      passBtn: '跳过',
      unoBtn: 'UNO!',
      unoLateBtn: '补喊UNO!',
      chooseColorTitle: '选择变色目标颜色',
      challengeDesc: '你可以接受摸4张，或质疑对方手里其实有同色牌！<br>质疑成功对方罚摸4张；质疑失败你摸6张',
      accept4Btn: '接受 (+4)',
      challengeBtn: '发起质疑！',
      leaderboardTitle: '积分排行榜',
      playAgainBtn: '再来一局',
      backLobbyBtn: '返回大厅改规则',
      backHomeBtn: '返回主菜单',
      waitHostNext: '等待房主开启下一局…',
      helpTitle: '玩法与规则图鉴 · UNO Arena',
      youTag: '（你）',
      hostBadge: '👑 房主',
      offlineBadge: '离线',
      botBadge: 'AI',
      readyToStart: '阵容就绪，随时发车！',
      needMorePlayers: '至少需要 2 名玩家（可点击「+ 添加 AI」或邀请好友）',
      waitHostStart: '等待房主开始游戏…',
      deckLeft: '剩 {n}',
      cardsCount: '{n} 张',
      scoreLabel: '积分: {n}',
      chooseColorTip: '请选择变色后的颜色',
      waitColorTip: '等待 {name} 选择颜色…',
      challengeYouTip: '对方打出 +4！选择接受或质疑',
      challengeWaitTip: '等待 {name} 决定是否质疑 +4…',
      yourTurnPlayOrPass: '打出刚摸的牌，或点击跳过',
      yourTurnStackTip: '打出叠加牌反击，或点击认罚摸 {n} 张！',
      yourTurnTip: '轮到你出牌 — 点击高亮手牌打出',
      yourTurnNoCardTip: '没有可出的牌 — 点击左侧牌堆摸牌',
      waitTurnTip: '等待 {name} 出牌…',
      catchBtnText: '抓！没喊UNO',
      autoAcceptIn: '{n} 秒后自动接受',
      youWonTitle: '🎉 你赢了！大获全胜',
      otherWonTitle: '🏆 {name} 获胜！',
      roundScoreGain: '本局赢取积分 +{n}',
      awardAttacker: '💥 火力狂魔',
      awardDealer: '🃏 出牌大师',
      awardCollector: '📦 摸牌慈善家',
      enterNameToast: '请输入昵称',
      enterCodeToast: '请输入 4 位房间码',
      copiedToast: '邀请链接与房间码已复制！',
      reconnectedToast: '已自动重连回牌局',
      joinedToast: '{name} 加入了房间',
      disguiseToast: '已切换老板键表格伪装：按 ~ 或双击页面恢复',
      modeOnline: '🌐 联机房 · {code}',
      modeSolo: '⚡ 单人极速局',
      modeOffline: '🎮 本地 AI 局',
      playerDefault: '旅行者',
      voiceYourTurn: '轮到你了',
      voiceYouWin: '你赢了！',
      voiceWins: '{name} 获胜',
      voiceColor: '变{color}',
      helpHTML: `
        <h4>🎯 核心胜负</h4>
        <ul>
          <li>按<strong>同颜色</strong>、<strong>同数字</strong>或<strong>同功能符号</strong>跟牌，最先打光手牌者获胜！</li>
          <li>胜者获得其余玩家剩余手牌的总分（数字牌按面值、功能牌 20 分、黑牌 50 分）。</li>
        </ul>
        <h4>🃏 功能牌与 +4 质疑</h4>
        <ul>
          <li><strong>⊘ 跳过</strong>：下家暂停一回合。</li>
          <li><strong>⇄ 反转</strong>：逆转出牌方向（双人局等同于跳过对方）。</li>
          <li><strong>+2 / +4 变色</strong>：罚下家摸牌并跳过；经典模式下被打出 +4 时可<strong>质疑</strong>对方手里藏有同色牌！</li>
        </ul>
        <h4>🔥 进阶爽快房规 & 喊 UNO</h4>
        <ul>
          <li><strong>喊 UNO!</strong>：剩 2 张牌出牌前（或刚剩 1 张没被抓前）记得点 <strong>UNO!</strong>，被对手抢先点“抓！”会罚摸 4 张！</li>
          <li><strong>🔥 +2/+4 叠加</strong>：面对 +2 可叠出 +2 或 +4，面对 +4 可叠出 +4，罚牌数一路翻倍累积传给下家！</li>
          <li><strong>⚡ 同牌抢出</strong>：手里有与牌顶<strong>颜色+数字/符号完全一致</strong>的牌（闪烁紫光）时，无需等回合可直接抢先打出！</li>
        </ul>
      `,
    },
  };

  // 将服务端返回的常见中文错误自动翻译为英文
  const ERR_EN_MAP = {
    '请输入昵称': 'Please enter a nickname',
    '房间不存在': 'Room not found',
    '昵称已被占用': 'Nickname already taken in this room',
    '游戏已开始，无法加入': 'Match already in progress',
    '房间已满（最多8人）': 'Room is full (max 8 players)',
    '只有房主可以开始': 'Only the host can start',
    '只有房主可以操作': 'Only the host can perform this action',
    '至少需要2名玩家（可添加 AI 陪玩）': 'Need at least 2 players (add an AI Bot!)',
    '还没轮到你': 'Not your turn yet',
    '这张牌不能出': 'This card cannot be played right now',
    '摸牌后只能出刚摸的牌，或选择跳过': 'Only the drawn card can be played, or Pass',
    '本回合已摸过牌': 'Already drew a card this turn',
    '现在不需要喊 UNO': 'Cannot shout UNO right now',
    'TA 已经喊过 UNO 了': 'They already shouted UNO!',
  };

  let lang = localStorage.getItem('uno_lang')
    || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en');

  function t(key, vars = {}) {
    const str = (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
    return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
  }

  function translateError(msg) {
    if (!msg) return '';
    if (lang === 'en' && ERR_EN_MAP[msg]) return ERR_EN_MAP[msg];
    return msg;
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    $('btn-lang').textContent = lang === 'zh' ? 'EN' : '中文';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key === 'challengeDesc') el.innerHTML = t(key);
      else el.textContent = t(key);
    });
    $('inp-name').placeholder = t('namePlaceholder');
    $('inp-code').placeholder = t('codePlaceholder');
    $('help-body').innerHTML = t('helpHTML');
    if (isServerless) {
      $('btn-create').textContent = t('createLocalLobbyBtn');
      $('conn-hint').textContent = t('homeHintOffline');
    } else {
      $('btn-create').textContent = t('createRoomBtn');
      $('conn-hint').textContent = t('homeHint');
    }
    if (view) {
      if (view.phase === 'lobby') renderLobby(view);
      else renderGame(view);
    }
  }

  /* ==================== 2. Canvas 粒子与街机特效引擎 (FX) ==================== */
  const FX = {
    canvas: $('fx-canvas'),
    ctx: $('fx-canvas').getContext('2d'),
    particles: [],
    raf: null,
    confettiTimer: null,
    bannerTimer: null,

    resize() {
      const dpr = window.devicePixelRatio || 1;
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    colorHex(c) {
      return {
        red: '#ff4757',
        yellow: '#ffd32a',
        green: '#2ed573',
        blue: '#3793ff',
        wild: '#c084fc',
      }[c] || '#fde047';
    },

    burst(x, y, color, count = 26) {
      const palette = color === 'wild'
        ? ['#ff4757', '#ffd32a', '#2ed573', '#3793ff', '#e879f9']
        : [this.colorHex(color), '#ffffff', '#fde047'];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 7.5;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.5,
          size: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.25,
          color: palette[i % palette.length],
          alpha: 1,
          decay: 0.018 + Math.random() * 0.018,
          gravity: 0.18,
        });
      }
      this.startLoop();
    },

    startConfetti() {
      this.stopConfetti();
      const colors = ['#ff4757', '#ffd32a', '#2ed573', '#3793ff', '#e879f9', '#ffffff'];
      const spawn = () => {
        const w = window.innerWidth;
        for (let i = 0; i < 14; i++) {
          this.particles.push({
            x: Math.random() * w,
            y: -12,
            vx: (Math.random() - 0.5) * 4,
            vy: 2.2 + Math.random() * 3.5,
            size: 6 + Math.random() * 5,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.2,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1,
            decay: 0.0045,
            gravity: 0.04,
          });
        }
        this.startLoop();
      };
      spawn();
      this.confettiTimer = setInterval(spawn, 360);
      setTimeout(() => this.stopConfetti(), 4500);
    },

    stopConfetti() {
      if (this.confettiTimer) { clearInterval(this.confettiTimer); this.confettiTimer = null; }
    },

    startLoop() {
      if (this.raf) return;
      const step = () => {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.vx *= 0.985;
          p.rot += p.vrot;
          p.alpha -= p.decay;
          if (p.alpha <= 0 || p.y > window.innerHeight + 30) {
            this.particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
        if (this.particles.length > 0) {
          this.raf = requestAnimationFrame(step);
        } else {
          this.raf = null;
        }
      };
      this.raf = requestAnimationFrame(step);
    },

    banner(text) {
      const el = $('action-banner');
      el.classList.add('hidden');
      void el.offsetWidth; // 重新触发 CSS 动画
      el.textContent = text;
      el.classList.remove('hidden');
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => el.classList.add('hidden'), 980);
    },

    shake() {
      document.body.classList.remove('shake');
      void document.body.offsetWidth;
      document.body.classList.add('shake');
      setTimeout(() => document.body.classList.remove('shake'), 450);
    },
  };
  window.addEventListener('resize', () => FX.resize());
  FX.resize();

  /* ==================== 3. WebAudio 合成音效 & 程序化 BGM & 双语语音 ==================== */
  let muted = localStorage.getItem('uno_mute') === '1';
  let bgmOn = localStorage.getItem('uno_bgm') === '1';
  let disguised = false;

  const AudioKit = {
    ctx: null,
    bgmTimer: null,
    bgmStep: 0,

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },

    tone(freq, dur, type = 'sine', vol = 0.14, when = 0, slideTo = null) {
      if (muted || disguised) return;
      try {
        this.ensure();
        if (!this.ctx) return;
        const now = this.ctx.currentTime + when;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, now);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + dur);
      } catch (_) {}
    },

    // 清脆甩牌滤波白噪瞬态
    card() {
      if (muted || disguised) return;
      this.tone(580, 0.06, 'triangle', 0.18, 0, 280);
      try {
        this.ensure();
        if (!this.ctx) return;
        const len = Math.floor(this.ctx.sampleRate * 0.045);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = 1800;
        const g = this.ctx.createGain();
        g.gain.value = 0.16;
        src.connect(flt); flt.connect(g); g.connect(this.ctx.destination);
        src.start();
      } catch (_) {}
    },

    draw() { this.tone(240, 0.11, 'triangle', 0.13, 0, 360); },
    turn() { this.tone(659.25, 0.11, 'sine', 0.16); this.tone(987.77, 0.18, 'sine', 0.18, 0.09); },
    uno() {
      this.tone(523.25, 0.09, 'square', 0.11);
      this.tone(659.25, 0.09, 'square', 0.11, 0.07);
      this.tone(1046.5, 0.22, 'sawtooth', 0.13, 0.14);
    },
    heavy() {
      this.tone(150, 0.28, 'sawtooth', 0.2, 0, 58);
      this.tone(310, 0.18, 'square', 0.12, 0.04, 120);
    },
    catch() { this.tone(440, 0.08, 'square', 0.14); this.tone(330, 0.16, 'square', 0.14, 0.09); },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        this.tone(f, 0.26, 'triangle', 0.18, i * 0.1)
      );
    },

    // 柔和轻爵士/电子和弦律动 BGM（零外部音频依赖）
    syncBgm() {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
      if (!bgmOn || disguised) return;
      const chords = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 349.23], // Fmaj7
        [196.00, 246.94, 293.66, 392.00], // G6
      ];
      const tick = () => {
        if (!bgmOn || disguised || muted) return;
        try {
          this.ensure();
          if (!this.ctx) return;
          const chord = chords[Math.floor(this.bgmStep / 4) % chords.length];
          const sub = this.bgmStep % 4;
          const now = this.ctx.currentTime;
          if (sub === 0) {
            chord.forEach(freq => {
              const o = this.ctx.createOscillator();
              const g = this.ctx.createGain();
              o.type = 'sine';
              o.frequency.setValueAtTime(freq, now);
              g.gain.setValueAtTime(0.001, now);
              g.gain.linearRampToValueAtTime(0.022, now + 0.18);
              g.gain.exponentialRampToValueAtTime(0.001, now + 1.75);
              o.connect(g); g.connect(this.ctx.destination);
              o.start(now); o.stop(now + 1.8);
            });
          }
          // 轻巧琶音点缀
          const arpNote = chord[(sub * 2) % chord.length] * 2;
          const o2 = this.ctx.createOscillator();
          const g2 = this.ctx.createGain();
          o2.type = 'triangle';
          o2.frequency.setValueAtTime(arpNote, now);
          g2.gain.setValueAtTime(0.014, now);
          g2.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);
          o2.connect(g2); g2.connect(this.ctx.destination);
          o2.start(now); o2.stop(now + 0.34);
          this.bgmStep++;
        } catch (_) {}
      };
      tick();
      this.bgmTimer = setInterval(tick, 480);
    },
  };

  document.addEventListener('pointerdown', () => {
    if (!muted) AudioKit.ensure();
    if (bgmOn && !AudioKit.bgmTimer) AudioKit.syncBgm();
  }, { once: true });

  function speak(text) {
    if (muted || disguised || !text || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const targetLang = lang === 'zh' ? 'zh-CN' : 'en-US';
      u.lang = targetLang;
      u.rate = lang === 'zh' ? 1.18 : 1.08;
      const prefix = lang === 'zh' ? 'zh' : 'en';
      const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(prefix));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (_) {}
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  const CN_FULL = { red: '红色', yellow: '黄色', green: '绿色', blue: '蓝色' };
  const EN_FULL = { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue' };

  function speakCard(c) {
    if (lang === 'en') {
      const col = EN_FULL[c.color] || '';
      if (c.type === 'num') return `${col} ${c.value}`;
      if (c.type === 'skip') return `${col} Skip`;
      if (c.type === 'reverse') return `${col} Reverse`;
      if (c.type === 'draw2') return `${col} Plus 2`;
      if (c.type === 'wild4') return 'Wild Plus 4!';
      return 'Wild!';
    }
    if (c.type === 'num') return CN_FULL[c.color] + c.value;
    if (c.type === 'skip') return CN_FULL[c.color] + '跳过';
    if (c.type === 'reverse') return CN_FULL[c.color] + '反转';
    if (c.type === 'draw2') return CN_FULL[c.color] + '加二';
    if (c.type === 'wild4') return '王牌加四！';
    return '变色！';
  }

  /* ==================== 4. 纯前端无后端单机沙盒 (LocalSandbox for itch.io / GitHub Pages) ==================== */
  const BOT_NAMES = ['🤖 Nova', '🤖 Atlas', '🤖 Pixel', '🤖 Echo', '🤖 Vega', '🤖 Milo', '🤖 Zoe'];

  class LocalSandbox {
    constructor(onState, onEmoji) {
      this.onState = onState;
      this.onEmoji = onEmoji;
      this.room = null;
      this.myId = 'human_1';
      this.botTimer = null;
      this.catchTimer = null;
      this.challengeTimer = null;
      this.turnTimer = null;
    }

    clearTimers() {
      clearTimeout(this.botTimer);
      clearTimeout(this.catchTimer);
      clearTimeout(this.challengeTimer);
      clearTimeout(this.turnTimer);
      this.botTimer = this.catchTimer = this.challengeTimer = this.turnTimer = null;
    }

    nextBotName() {
      const used = new Set((this.room?.players || []).map(p => p.name));
      return BOT_NAMES.find(n => !used.has(n)) || `🤖 Bot-${(this.room?.players.length || 0) + 1}`;
    }

    buildView() {
      const r = this.room;
      const g = r.game;
      const v = {
        phase: r.phase,
        code: r.code,
        you: this.myId,
        localMode: true,
        rules: r.rules,
        players: r.players.map(p => ({ ...p })),
        host: this.myId,
      };
      if (!g) return v;
      const nm = id => (r.players.find(x => x.id === id) || {}).name || '?';
      v.turn = E.turnPid(g);
      v.dir = g.dir;
      v.top = E.topCard(g);
      v.pile = g.discard.slice(-6);
      v.currentColor = g.currentColor;
      v.hand = (g.hands[this.myId] || []).slice();
      v.handCounts = r.players.map(x => ({
        id: x.id,
        name: x.name,
        isBot: !!x.isBot,
        count: (g.hands[x.id] || []).length,
        connected: true,
        vulnerable: !!g.vulnerable[x.id],
        unoShout: (g.hands[x.id] || []).length === 1 && !g.vulnerable[x.id],
      }));
      v.awaitColor = g.awaitColor;
      v.drewCardId = g.drewCardId;
      v.deckCount = g.deck.length;
      v.pendingDraw = g.pendingDraw || 0;
      v.pendingDrawType = g.pendingDrawType || null;
      v.turnDeadline = r.turnDeadline || 0;
      v.challenge = g.challenge
        ? { attacker: g.challenge.attacker, victim: g.challenge.victim, deadline: r.challengeDeadline }
        : null;
      v.winner = g.winner;
      v.winScore = g.winScore;
      v.stats = g.stats || {};
      v.lastEvent = g.lastEvent ? { ...g.lastEvent } : null;
      const recent = g.log.slice(-10);
      v.logEntries = recent.map(e => ({
        w: e.w || null,
        wName: e.w ? nm(e.w) : '',
        xName: e.x ? nm(e.x) : '',
        m: e.m,
        en: e.en || e.m,
      }));
      v.vulnerableSelf = !!g.vulnerable[this.myId];
      v.unoDeclaredSelf = !!g.unoDeclared[this.myId];
      return v;
    }

    sync() {
      if (!this.room) return;
      const r = this.room;
      const g = r.game;
      clearTimeout(this.botTimer); this.botTimer = null;
      clearTimeout(this.catchTimer); this.catchTimer = null;

      if (g && g.winner && r.phase !== 'over') {
        r.phase = 'over';
        const w = r.players.find(p => p.id === g.winner);
        if (w) w.score += g.winScore;
        this.clearTimers();
      } else if (g && !g.winner) {
        if (g.challenge) {
          clearTimeout(this.turnTimer);
          r.turnDeadline = 0;
          if (!this.challengeTimer) {
            r.challengeDeadline = Date.now() + 12000;
            this.challengeTimer = setTimeout(() => {
              this.challengeTimer = null;
              if (r.game && r.game.challenge) {
                E.resolveChallenge(r.game, r.game.challenge.victim, false);
                this.sync();
              }
            }, 12300);
          }
        } else {
          clearTimeout(this.challengeTimer);
          this.challengeTimer = null;
          this.armHumanTimer();
        }
        this.scheduleBots();
      }
      this.onState(this.buildView());
    }

    armHumanTimer() {
      clearTimeout(this.turnTimer);
      const r = this.room;
      r.turnDeadline = 0;
      const g = r.game;
      if (!g || g.winner || g.challenge || !r.rules.turnTimeSec) return;
      const busy = g.awaitColor || E.turnPid(g);
      if (busy !== this.myId) return;
      const ms = r.rules.turnTimeSec * 1000;
      r.turnDeadline = Date.now() + ms;
      this.turnTimer = setTimeout(() => {
        if (r.game && !r.game.winner && (r.game.awaitColor || E.turnPid(r.game)) === this.myId) {
          E.autoAct(r.game, this.myId);
          this.sync();
        }
      }, ms + 250);
    }

    scheduleBots() {
      const r = this.room;
      const g = r.game;
      if (!g || g.winner) return;

      const vulnIds = Object.keys(g.vulnerable || {});
      const bots = r.players.filter(p => p.isBot);
      if (vulnIds.length > 0 && bots.length > 0) {
        const catcher = bots.find(b => !vulnIds.includes(b.id));
        const target = vulnIds.find(id => !catcher || id !== catcher.id);
        if (catcher && target) {
          this.catchTimer = setTimeout(() => {
            if (!r.game || r.game.winner || !r.game.vulnerable[target]) return;
            if (Math.random() < 0.72 && E.catchUno(r.game, catcher.id, target).ok) {
              this.onEmoji({ pid: catcher.id, emoji: '😎' });
              this.sync();
            }
          }, 2200);
        }
      }

      const busy = g.awaitColor || (g.challenge && g.challenge.victim) || E.turnPid(g);
      const p = r.players.find(x => x.id === busy);
      if (p && p.isBot) {
        this.botTimer = setTimeout(() => {
          if (!r.game || r.game.winner) return;
          if (r.game.challenge) { clearTimeout(this.challengeTimer); this.challengeTimer = null; }
          const res = E.botStep(r.game, p.id);
          if (res.acted) {
            if (res.emoji) this.onEmoji({ pid: p.id, emoji: res.emoji });
            this.sync();
          }
        }, 700 + Math.floor(Math.random() * 420));
      }
    }

    handle(event, data, cb) {
      const reply = (o) => { if (typeof cb === 'function') cb(o); };
      if (event === 'createRoom') {
        this.clearTimers();
        const rules = {
          stacking: !!(data.rules && data.rules.stacking),
          jumpIn: !!(data.rules && data.rules.jumpIn),
          drawToMatch: !!(data.rules && data.rules.drawToMatch),
          turnTimeSec: data.rules && data.rules.turnTimeSec !== undefined ? Number(data.rules.turnTimeSec) : 25,
        };
        this.room = {
          code: 'SOLO',
          phase: 'lobby',
          rules,
          game: null,
          challengeDeadline: 0,
          turnDeadline: 0,
          players: [{ id: this.myId, name: data.name, connected: true, score: 0, host: true, isBot: false }],
        };
        const botCount = data.quickSolo ? (Number(data.botCount) || 3) : 1;
        for (let i = 0; i < botCount; i++) {
          this.room.players.push({
            id: `bot_${i + 1}`,
            name: this.nextBotName(),
            connected: true,
            score: 0,
            host: false,
            isBot: true,
          });
        }
        if (data.quickSolo) {
          this.room.phase = 'playing';
          this.room.game = E.createGame(this.room.players.map(p => p.id), this.room.rules);
        }
        reply({ ok: true, code: 'SOLO', you: this.myId });
        this.sync();
        return;
      }
      if (!this.room) return reply({ ok: false, error: 'Not in room' });
      const r = this.room;

      if (event === 'addBot') {
        if (r.players.length >= 8) return reply({ ok: false, error: '房间已满（最多8人）' });
        r.players.push({
          id: 'bot_' + Math.random().toString(36).slice(2, 7),
          name: this.nextBotName(),
          connected: true,
          score: 0,
          host: false,
          isBot: true,
        });
        reply({ ok: true });
        return this.sync();
      }
      if (event === 'removeBot') {
        const idx = r.players.findIndex(p => p.isBot && (!data?.botId || p.id === data.botId));
        if (idx >= 0) r.players.splice(idx, 1);
        reply({ ok: true });
        return this.sync();
      }
      if (event === 'updateRules') {
        r.rules = Object.assign({}, r.rules, data, { turnTimeSec: Number(data.turnTimeSec ?? r.rules.turnTimeSec) });
        reply({ ok: true });
        return this.sync();
      }
      if (event === 'startGame' || event === 'restart') {
        if (r.players.length < 2) return reply({ ok: false, error: '至少需要2名玩家（可添加 AI 陪玩）' });
        this.clearTimers();
        r.phase = 'playing';
        r.game = E.createGame(r.players.map(p => p.id), r.rules);
        reply({ ok: true });
        return this.sync();
      }
      if (event === 'backToLobby') {
        this.clearTimers();
        r.phase = 'lobby';
        r.game = null;
        reply({ ok: true });
        return this.sync();
      }
      if (event === 'leaveRoom') {
        this.clearTimers();
        this.room = null;
        return reply({ ok: true });
      }
      if (event === 'sendEmoji') {
        this.onEmoji({ pid: this.myId, emoji: data.emoji });
        return reply({ ok: true });
      }

      if (!r.game) return reply({ ok: false });
      let res;
      if (event === 'playCard') res = E.playCard(r.game, this.myId, data.cardId, data.color);
      else if (event === 'drawCard') res = E.drawCard(r.game, this.myId);
      else if (event === 'passTurn') res = E.passTurn(r.game, this.myId);
      else if (event === 'sayUno') res = E.sayUno(r.game, this.myId);
      else if (event === 'chooseColor') res = E.chooseColor(r.game, this.myId, data.color);
      else if (event === 'challengeResponse') {
        clearTimeout(this.challengeTimer); this.challengeTimer = null;
        res = E.resolveChallenge(r.game, this.myId, !!data.challenge);
      }
      else if (event === 'catchUno') res = E.catchUno(r.game, this.myId, data.target);

      if (res && !res.ok) return reply(res);
      reply({ ok: true });
      this.sync();
    }
  }

  /* ==================== 5. 连接管理与状态同步 ==================== */
  let socket = null;
  let isServerless = !!window.__NO_SOCKET_SERVER__ || typeof window.io !== 'function';
  let useLocalSandbox = isServerless;
  let view = null;
  let myId = null;
  let soloModeFlag = false;
  let soloBotCount = 3;
  let pendingWildCard = null;
  let toastTimer = null;
  let cdTimer = null;
  let turnBarTimer = null;
  let prev = null;
  let lastProcessedEventSeq = 0;

  const sandbox = new LocalSandbox(handleIncomingState, showEmojiBubble);

  if (!isServerless) {
    try {
      socket = window.io({ reconnectionAttempts: 4, timeout: 3500 });
      socket.on('connect', () => {
        isServerless = false;
        const c = loadCreds();
        if (c && c.code && c.name && !useLocalSandbox) {
          socket.emit('joinRoom', { code: c.code, name: c.name }, (res) => {
            if (!res || !res.ok) { clearCreds(); }
            else { myId = res.you; toast(t('reconnectedToast')); }
          });
        }
      });
      socket.on('connect_error', () => {
        if (!socket.connected) {
          isServerless = true;
          applyStaticI18n();
        }
      });
      socket.on('state', (v) => { if (!useLocalSandbox) handleIncomingState(v); });
      socket.on('emoji', (e) => { if (!useLocalSandbox) showEmojiBubble(e); });
    } catch (_) {
      isServerless = true;
      useLocalSandbox = true;
    }
  }

  function toast(msg) {
    if (!msg) return;
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function send(event, data, cb) {
    const wrappedCb = (res) => {
      if (res && res.error) toast(translateError(res.error));
      if (cb) cb(res);
    };
    if (useLocalSandbox || isServerless || !socket || !socket.connected) {
      useLocalSandbox = true;
      sandbox.handle(event, data, wrappedCb);
    } else {
      if (data === undefined) socket.emit(event, wrappedCb);
      else socket.emit(event, data, wrappedCb);
    }
  }

  function saveCreds(code, name) {
    try { localStorage.setItem('uno_creds', JSON.stringify({ code, name })); } catch (_) {}
  }
  function loadCreds() {
    try { return JSON.parse(localStorage.getItem('uno_creds')); } catch (_) { return null; }
  }
  function clearCreds() {
    try { localStorage.removeItem('uno_creds'); } catch (_) {}
  }

  // 初始化昵称记忆 & URL ?room=XXXX 自动填入
  const savedName = localStorage.getItem('uno_nickname');
  if (savedName) $('inp-name').value = savedName;
  const urlRoom = new URLSearchParams(location.search).get('room');
  if (urlRoom) $('inp-code').value = urlRoom.trim().toUpperCase().slice(0, 4);

  function getOrGenerateName() {
    let name = $('inp-name').value.trim();
    if (!name) {
      name = `${t('playerDefault')}${Math.floor(100 + Math.random() * 899)}`;
      $('inp-name').value = name;
    }
    try { localStorage.setItem('uno_nickname', name); } catch (_) {}
    return name;
  }

  /* ==================== 6. UI 事件绑定 ==================== */
  // 单人 AI 数量筹码切换
  document.querySelectorAll('.chip-btn[data-bots]').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.chip-btn[data-bots]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      soloBotCount = Number(btn.dataset.bots) || 3;
    };
  });

  // ⚡ 单人快速开局 (Play vs AI)
  $('btn-solo').onclick = () => {
    const name = getOrGenerateName();
    soloModeFlag = true;
    lastProcessedEventSeq = 0;
    const rules = {
      stacking: $('chk-solo-stack').checked,
      jumpIn: $('chk-solo-jump').checked,
      drawToMatch: false,
      turnTimeSec: 25,
    };
    useLocalSandbox = isServerless || !socket || !socket.connected;
    send('createRoom', { name, rules, quickSolo: true, botCount: soloBotCount }, (res) => {
      if (res && res.ok) {
        myId = res.you;
        clearCreds(); // 单人极速局无需持久化房间码
      }
    });
  };

  // 创建多人房间（静态无后端环境下自动创建本地自定义 AI 房间大厅）
  $('btn-create').onclick = () => {
    const name = getOrGenerateName();
    soloModeFlag = false;
    lastProcessedEventSeq = 0;
    useLocalSandbox = isServerless || !socket || !socket.connected;
    const rules = {
      stacking: $('chk-solo-stack').checked,
      jumpIn: $('chk-solo-jump').checked,
      drawToMatch: false,
      turnTimeSec: 25,
    };
    send('createRoom', { name, rules, quickSolo: false }, (res) => {
      if (!res || !res.ok) return;
      myId = res.you;
      if (!useLocalSandbox) saveCreds(res.code, name);
    });
  };

  // 加入好友房间
  $('btn-join').onclick = () => {
    if (isServerless || !socket || !socket.connected) {
      return toast(t('homeHintOffline'));
    }
    const name = getOrGenerateName();
    const code = $('inp-code').value.trim().toUpperCase();
    if (code.length !== 4) return toast(t('enterCodeToast'));
    soloModeFlag = false;
    useLocalSandbox = false;
    lastProcessedEventSeq = 0;
    send('joinRoom', { code, name }, (res) => {
      if (!res || !res.ok) return;
      myId = res.you;
      saveCreds(res.code, name);
    });
  };

  $('inp-code').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase(); });

  // 大厅控制
  $('btn-copy').onclick = () => {
    const code = $('lobby-code').textContent;
    const inviteUrl = `${location.origin}${location.pathname}?room=${code}`;
    const text = useLocalSandbox ? code : `${inviteUrl} (Code: ${code})`;
    navigator.clipboard.writeText(text).then(
      () => toast(t('copiedToast')),
      () => toast(code)
    );
  };

  $('btn-add-bot').onclick = () => send('addBot');
  $('btn-start').onclick = () => { lastProcessedEventSeq = 0; send('startGame'); };

  function doExitToHome() {
    FX.stopConfetti();
    send('leaveRoom');
    clearCreds();
    view = null;
    prev = null;
    document.body.dataset.ambient = 'wild';
    $('btn-home-nav').classList.add('hidden');
    $('mode-pill').classList.add('hidden');
    $('modal-over').classList.add('hidden');
    $('modal-challenge').classList.add('hidden');
    $('modal-color').classList.add('hidden');
    showScreen('screen-home');
  }

  $('btn-leave').onclick = doExitToHome;
  $('btn-home-nav').onclick = doExitToHome;
  $('btn-over-home').onclick = doExitToHome;

  $('btn-again').onclick = () => { FX.stopConfetti(); lastProcessedEventSeq = 0; send('restart'); };
  $('btn-back-lobby').onclick = () => { FX.stopConfetti(); send('backToLobby'); };

  // 大厅房规双向绑定
  function pushRuleChanges() {
    send('updateRules', {
      stacking: $('rule-stacking').checked,
      jumpIn: $('rule-jumpin').checked,
      drawToMatch: $('rule-drawmatch').checked,
      turnTimeSec: Number($('rule-timer').value),
    });
  }
  ['rule-stacking', 'rule-jumpin', 'rule-drawmatch', 'rule-timer'].forEach(id => {
    $(id).addEventListener('change', pushRuleChanges);
  });

  // 牌桌核心行动
  $('btn-draw').onclick = () => { AudioKit.draw(); send('drawCard'); };
  $('btn-pass').onclick = () => send('passTurn');
  $('btn-uno').onclick = () => send('sayUno');
  $('draw-pile').onclick = () => {
    if (!$('draw-pile').classList.contains('disabled')) {
      AudioKit.draw();
      send('drawCard');
    }
  };

  $('btn-accept4').onclick = () => {
    $('modal-challenge').classList.add('hidden');
    send('challengeResponse', { challenge: false });
  };
  $('btn-challenge').onclick = () => {
    $('modal-challenge').classList.add('hidden');
    send('challengeResponse', { challenge: true });
  };

  document.querySelectorAll('.cbtn').forEach(b => {
    b.onclick = () => {
      $('modal-color').classList.add('hidden');
      const color = b.dataset.color;
      if (pendingWildCard !== null) {
        send('playCard', { cardId: pendingWildCard, color });
        pendingWildCard = null;
      } else {
        send('chooseColor', { color });
      }
    };
  });

  // 快捷表情发送
  document.querySelectorAll('.ebtn').forEach(b => {
    b.onclick = () => send('sendEmoji', { emoji: b.dataset.emoji });
  });

  // 顶部全局按钮：语言、规则、音乐、音效、老板键
  $('btn-lang').onclick = () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('uno_lang', lang);
    applyStaticI18n();
  };

  $('btn-help').onclick = () => $('modal-help').classList.remove('hidden');
  $('btn-close-help').onclick = () => $('modal-help').classList.add('hidden');
  $('modal-help').addEventListener('click', (e) => {
    if (e.target === $('modal-help')) $('modal-help').classList.add('hidden');
  });

  function syncAudioButtons() {
    $('btn-sound').textContent = muted ? '🔇' : '🔊';
    $('btn-sound').classList.toggle('off', muted);
    $('btn-bgm').classList.toggle('off', !bgmOn);
  }
  $('btn-sound').onclick = () => {
    muted = !muted;
    localStorage.setItem('uno_mute', muted ? '1' : '0');
    if (muted && 'speechSynthesis' in window) speechSynthesis.cancel();
    else AudioKit.ensure();
    syncAudioButtons();
  };
  $('btn-bgm').onclick = () => {
    bgmOn = !bgmOn;
    localStorage.setItem('uno_bgm', bgmOn ? '1' : '0');
    if (bgmOn) AudioKit.ensure();
    AudioKit.syncBgm();
    syncAudioButtons();
  };
  syncAudioButtons();

  // 老板键伪装 Excel
  function buildFakeSheet() {
    const cols = ['Region', 'Oct ($K)', 'Nov ($K)', 'Dec ($K)', 'Q4 Total', 'YoY %', 'Owner', 'Status'];
    const areas = ['APAC-East', 'NA-West', 'EMEA-Core', 'LATAM', 'Enterprise', 'SMB-Direct', 'Channel', 'Cloud-SaaS'];
    let h = '<tr>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr>';
    for (let i = 0; i < 24; i++) {
      const a = 140 + Math.floor(Math.random() * 340);
      const b = 140 + Math.floor(Math.random() * 340);
      const c = 150 + Math.floor(Math.random() * 360);
      h += `<tr><td class="l">${areas[i % areas.length]}-G${(i % 6) + 1}</td>`
        + `<td>${a.toLocaleString()}</td><td>${b.toLocaleString()}</td><td>${c.toLocaleString()}</td>`
        + `<td class="sum">${(a + b + c).toLocaleString()}</td>`
        + `<td>+${(4 + Math.random() * 18).toFixed(1)}%</td>`
        + `<td>Team-${String.fromCharCode(65 + (i % 8))}</td><td>On Track</td></tr>`;
    }
    return h;
  }

  function toggleDisguise(force) {
    disguised = force === undefined ? !disguised : force;
    $('disguise').classList.toggle('hidden', !disguised);
    document.title = disguised
      ? 'Q4_Revenue_Forecast_Model_v3.xlsx - Spreadsheet'
      : 'UNO Arena · Indie Online & AI Card Game';
    if (disguised) {
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      $('fake-sheet').innerHTML = buildFakeSheet();
    }
    AudioKit.syncBgm();
  }
  $('btn-moyu').onclick = () => { toggleDisguise(); if (disguised) toast(t('disguiseToast')); };
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === '`' || e.key === '~') toggleDisguise();
    if (e.key === 'Escape' && !$('modal-help').classList.contains('hidden')) {
      $('modal-help').classList.add('hidden');
    }
  });
  $('disguise').addEventListener('dblclick', () => toggleDisguise(false));

  /* ==================== 7. 状态差分特效与渲染管线 ==================== */
  let topJustChanged = false;

  function showEmojiBubble({ pid, emoji }) {
    if (!view) return;
    const anchor = pid === view.you
      ? $('my-emoji-anchor')
      : document.querySelector(`.seat[data-pid="${pid}"] .avatar-wrap`);
    if (!anchor) return;
    const b = document.createElement('div');
    b.className = 'emoji-bubble';
    b.textContent = emoji;
    anchor.appendChild(b);
    setTimeout(() => b.remove(), 2150);
  }

  function triggerEventFX(v) {
    const ev = v.lastEvent;
    if (!ev || ev.seq === lastProcessedEventSeq) return;
    lastProcessedEventSeq = ev.seq;

    const discardEl = $('discard');
    const rect = discardEl ? discardEl.getBoundingClientRect() : null;
    const cx = rect && rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect && rect.height ? rect.top + rect.height / 2 : window.innerHeight * 0.43;

    if (ev.jumpIn) {
      FX.banner('⚡ JUMP-IN!');
      FX.burst(cx, cy, ev.card?.color || 'wild', 32);
    }
    switch (ev.type) {
      case 'play':
        FX.burst(cx, cy, ev.card?.color || v.currentColor, 18);
        break;
      case 'skip':
        FX.banner('⊘ SKIP!');
        FX.burst(cx, cy, ev.card?.color || v.currentColor, 26);
        break;
      case 'reverse':
        FX.banner('⇄ REVERSE!');
        FX.burst(cx, cy, ev.card?.color || v.currentColor, 26);
        break;
      case 'draw2':
        FX.banner('+2');
        FX.burst(cx, cy, ev.card?.color || 'red', 30);
        AudioKit.heavy();
        break;
      case 'wild':
        FX.burst(cx, cy, 'wild', 30);
        break;
      case 'wild4':
        FX.banner('🔥 WILD +4!');
        FX.burst(cx, cy, 'wild', 42);
        FX.shake();
        AudioKit.heavy();
        break;
      case 'stack':
        FX.banner(`💣 STACK +${ev.count}!`);
        FX.burst(cx, cy, ev.card?.color || 'wild', 38);
        FX.shake();
        AudioKit.heavy();
        break;
      case 'penalty':
        if (ev.count >= 4) {
          FX.banner(`💥 +${ev.count} CARDS!`);
          FX.shake();
          AudioKit.heavy();
        }
        break;
      case 'uno':
        FX.banner('🔥 UNO!');
        break;
      case 'catch':
        FX.banner('🚨 CAUGHT +4!');
        FX.shake();
        AudioKit.catch();
        break;
      case 'challenge_win':
        FX.banner('⚖️ CHALLENGE WON!');
        FX.burst(cx, cy, 'green', 34);
        break;
      case 'challenge_lose':
        FX.banner('💥 CHALLENGE FAILED (+6)!');
        FX.shake();
        AudioKit.heavy();
        break;
      case 'win':
        FX.startConfetti();
        break;
    }
  }

  function handleIncomingState(v) {
    const o = prev || {};
    if (v.phase === 'playing' || v.phase === 'over') {
      topJustChanged = !!(v.top && v.top.id !== o.topId);
      if (topJustChanged) {
        AudioKit.card();
        speak(speakCard(v.top));
      }
      if (v.top && v.top.color === 'wild' && v.currentColor && v.currentColor !== o.currentColor) {
        const cname = lang === 'zh' ? CN_FULL[v.currentColor] : EN_FULL[v.currentColor];
        speak(t('voiceColor', { color: cname }));
      }
      if (!v.winner && v.turn === v.you && o.turn !== v.you) {
        AudioKit.turn();
        speak(t('voiceYourTurn'));
      }
      const nowUno = new Set((v.handCounts || []).filter(h => h.unoShout).map(h => h.id));
      const oldUno = o.unoSet || new Set();
      for (const id of nowUno) {
        if (!oldUno.has(id)) { AudioKit.uno(); speak('UNO!'); }
      }
      if (v.winner && !o.winner) {
        AudioKit.win();
        const w = (v.players.find(p => p.id === v.winner) || {}).name || '';
        speak(v.winner === v.you ? t('voiceYouWin') : t('voiceWins', { name: w }));
      }
      prev = {
        topId: v.top && v.top.id,
        currentColor: v.currentColor,
        turn: v.turn,
        winner: v.winner,
        unoSet: nowUno,
        joined: new Set(v.players.map(p => p.id)),
      };
    } else {
      const ids = new Set(v.players.map(p => p.id));
      if (o.joined) {
        for (const id of ids) {
          if (!o.joined.has(id)) {
            const p = v.players.find(x => x.id === id);
            if (p) toast(t('joinedToast', { name: p.name }));
          }
        }
      }
      prev = { joined: ids };
    }

    view = v;
    $('btn-home-nav').classList.remove('hidden');
    const pill = $('mode-pill');
    pill.classList.remove('hidden');
    if (v.localMode) pill.textContent = soloModeFlag ? t('modeSolo') : t('modeOffline');
    else pill.textContent = soloModeFlag ? t('modeSolo') : t('modeOnline', { code: v.code });

    if (v.phase === 'lobby') renderLobby(v);
    else {
      renderGame(v);
      triggerEventFX(v);
    }
  }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $(id).classList.remove('hidden');
  }

  /* ==================== 8. 大厅与牌桌 DOM 渲染 ==================== */
  const AV_COLORS = ['#ef3b4f', '#f59e0b', '#16b364', '#2584ff', '#8b5cf6', '#0d9488', '#db2777', '#6366f1'];
  function avatarColor(id) {
    let s = 0;
    for (const ch of String(id)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    return AV_COLORS[s % AV_COLORS.length];
  }

  function renderLobby(v) {
    showScreen('screen-lobby');
    document.body.dataset.ambient = 'wild';
    $('modal-over').classList.add('hidden');
    $('modal-challenge').classList.add('hidden');
    $('modal-color').classList.add('hidden');
    $('lobby-code').textContent = v.code;

    const amHost = v.host === v.you;
    $('bot-controls').classList.toggle('hidden', !amHost);

    const ul = $('lobby-players');
    ul.innerHTML = v.players.map(p => {
      const initial = p.isBot ? '🤖' : esc((p.name || '?')[0].toUpperCase());
      return `<li class="${p.id === v.you ? 'me' : ''} ${p.connected ? '' : 'off'}">
        <span class="p-left">
          <span class="p-dot" style="background:${avatarColor(p.id)}">${initial}</span>
          <span>${esc(p.name)}${p.id === v.you ? t('youTag') : ''}</span>
        </span>
        <span class="badge">
          ${p.host ? t('hostBadge') : ''}
          ${!p.connected ? t('offlineBadge') : ''}
          ${amHost && p.isBot ? `<button class="rm-bot-btn" data-rmbot="${p.id}" title="Remove AI">✕</button>` : ''}
        </span>
      </li>`;
    }).join('');

    ul.querySelectorAll('[data-rmbot]').forEach(btn => {
      btn.onclick = () => send('removeBot', { botId: btn.dataset.rmbot });
    });

    // 同步房规开关状态
    const rules = v.rules || {};
    $('rule-stacking').checked = !!rules.stacking;
    $('rule-jumpin').checked = !!rules.jumpIn;
    $('rule-drawmatch').checked = !!rules.drawToMatch;
    $('rule-timer').value = String(rules.turnTimeSec ?? 25);
    ['rule-stacking', 'rule-jumpin', 'rule-drawmatch', 'rule-timer'].forEach(id => {
      $(id).disabled = !amHost;
    });

    $('btn-start').classList.toggle('hidden', !amHost);
    $('btn-start').disabled = v.players.length < 2;
    $('lobby-wait').textContent = amHost
      ? (v.players.length >= 2 ? t('readyToStart') : t('needMorePlayers'))
      : t('waitHostStart');
  }

  // 定制矢量 SVG 牌面符号
  const CARD_ICONS = {
    skip: `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="4"><circle cx="18" cy="18" r="12"/><line x1="9.5" y1="26.5" x2="26.5" y2="9.5"/></svg>`,
    reverse: `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14h16l-4.5-4.5"/><path d="M27 22H11l4.5 4.5"/></svg>`,
    wild: `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="11" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`,
  };

  function cardCornerText(c) {
    if (c.type === 'num') return String(c.value);
    if (c.type === 'skip') return '⊘';
    if (c.type === 'reverse') return '⇄';
    if (c.type === 'draw2') return '+2';
    if (c.type === 'wild4') return '+4';
    return 'W';
  }

  function cardFaceHTML(c) {
    if (c.type === 'num') return String(c.value);
    if (c.type === 'draw2') return '+2';
    if (c.type === 'wild4') return '+4';
    return CARD_ICONS[c.type] || 'W';
  }

  function cardHTML(c, extra = '') {
    const corner = cardCornerText(c);
    return `<div class="card ${c.color} ${extra}">
      <span class="corner">${corner}</span>
      <span class="face">${cardFaceHTML(c)}</span>
      <span class="corner b">${corner}</span>
    </div>`;
  }

  function seatPos(i, n) {
    if (n === 1) return { x: 50, y: 15 };
    if (n === 2) return i === 0 ? { x: 20, y: 24 } : { x: 80, y: 24 };
    const deg = 158 + i * (224 / (n - 1));
    const rad = deg * Math.PI / 180;
    return { x: 50 + 41 * Math.cos(rad), y: 45 + 30 * Math.sin(rad) };
  }

  function canPlayView(v, c) {
    if (v.pendingDraw > 0) {
      if (v.pendingDrawType === 'draw2') return c.type === 'draw2' || c.type === 'wild4';
      if (v.pendingDrawType === 'wild4') return c.type === 'wild4';
      return false;
    }
    if (c.color === 'wild') return true;
    if (v.currentColor && c.color === v.currentColor) return true;
    const top = v.top;
    if (!top) return true;
    if (c.type === 'num' && top.type === 'num' && c.value === top.value) return true;
    if (c.type !== 'num' && top.type !== 'num' && c.type === top.type) return true;
    return false;
  }

  function canJumpInView(v, c) {
    if (!v.rules || !v.rules.jumpIn) return false;
    if (v.winner || v.awaitColor || v.challenge || v.pendingDraw > 0 || v.drewCardId !== null) return false;
    if (v.turn === v.you) return false;
    const top = v.top;
    if (!top || c.color === 'wild' || top.color === 'wild') return false;
    if (c.color !== top.color || c.type !== top.type) return false;
    if (c.type === 'num' && c.value !== top.value) return false;
    return true;
  }

  function formatLogEntry(e) {
    const raw = lang === 'en' ? (e.en || e.m) : e.m;
    const msg = raw.replace('{X}', e.xName || '');
    return e.wName ? `${e.wName} ${msg}` : msg;
  }

  function renderGame(v) {
    showScreen('screen-game');
    document.body.dataset.ambient = v.currentColor || 'wild';

    const myTurn = v.turn === v.you && !v.winner;
    const blocked = !!(v.awaitColor || v.challenge);
    $('table').classList.toggle('myturn', myTurn && !blocked);

    // 1. 对手圆桌座位与迷你扇形手牌背
    const opps = (v.handCounts || []).filter(h => h.id !== v.you);
    $('seats').innerHTML = opps.map((h, i) => {
      const pos = seatPos(i, opps.length);
      const miniCnt = Math.min(7, Math.max(0, h.count));
      const minis = Array.from({ length: miniCnt }, () => '<span class="mini-card"></span>').join('');
      const initial = h.isBot ? '🤖' : esc((h.name || '?')[0].toUpperCase());
      return `<div class="seat ${h.id === v.turn && !v.winner ? 'current' : ''} ${h.connected ? '' : 'off'}"
        data-pid="${h.id}" style="left:${pos.x}%;top:${pos.y}%">
        <div class="avatar-wrap">
          <div class="avatar" style="background:${avatarColor(h.id)}">
            ${initial}
            <span class="hcount ${h.count <= 2 ? 'low' : ''}">${h.count}</span>
          </div>
        </div>
        <div class="mini-fan">${minis}</div>
        <div class="sname">${esc(h.name)}${h.connected ? '' : ' ✂'}</div>
        ${h.unoShout ? '<div class="uno-tag">🔥 UNO!</div>' : ''}
        ${h.vulnerable ? `<button class="catch-btn" data-catch="${h.id}">${t('catchBtnText')}</button>` : ''}
      </div>`;
    }).join('');

    $('seats').querySelectorAll('[data-catch]').forEach(btn => {
      btn.onclick = () => send('catchUno', { target: btn.dataset.catch });
    });

    // 2. 叠加炸弹徽章
    const sb = $('stack-badge');
    if (v.pendingDraw > 0 && !v.winner) {
      sb.textContent = `💣 +${v.pendingDraw}`;
      sb.classList.remove('hidden');
    } else {
      sb.classList.add('hidden');
    }

    // 3. 弃牌堆 & 摸牌堆
    const pileCards = v.pile || (v.top ? [v.top] : []);
    const OFFS = [[0, 0, -3], [-7, -4, 9], [6, -6, -10], [-5, 5, 5], [8, 2, -7], [3, -3, 11]];
    $('discard').innerHTML = pileCards.map((c, i) => {
      const isTop = i === pileCards.length - 1;
      const [dx, dy, rot] = OFFS[i % OFFS.length];
      const extra = isTop && topJustChanged ? 'pop' : '';
      return `<div style="position:absolute;left:calc(50% + ${dx}px);top:calc(50% + ${dy}px);transform:translate(-50%,-50%) rotate(${isTop ? -3 : rot}deg)">${cardHTML(c, extra)}</div>`;
    }).join('');

    const canDraw = myTurn && !blocked && v.drewCardId === null;
    const hasPlayable = v.hand.some(c => canPlayView(v, c));
    const pile = $('draw-pile');
    pile.classList.toggle('disabled', !canDraw);
    pile.classList.toggle('highlight-draw', canDraw && !hasPlayable);
    $('deck-count').textContent = v.deckCount ? t('deckLeft', { n: v.deckCount }) : '';

    // 4. 方向光环与当前颜色指示器
    $('dir-arrow').classList.toggle('rev', v.dir === -1);
    $('orbit-ring').classList.toggle('rev', v.dir === -1);
    const chip = $('color-chip');
    if (v.currentColor) {
      chip.className = v.currentColor;
    } else {
      chip.className = 'hidden';
    }

    // 5. 状态文字提示 & 回合倒计时进度条
    const turnName = (v.handCounts.find(h => h.id === v.turn) || {}).name || '';
    const vicName = (v.challenge && (v.handCounts.find(h => h.id === v.challenge.victim) || {}).name) || '';
    const awaitName = (v.awaitColor && (v.handCounts.find(h => h.id === v.awaitColor) || {}).name) || '';

    let tipText = '';
    if (!v.winner) {
      if (v.awaitColor === v.you) tipText = t('chooseColorTip');
      else if (v.awaitColor) tipText = t('waitColorTip', { name: awaitName });
      else if (v.challenge) {
        tipText = v.challenge.victim === v.you
          ? t('challengeYouTip')
          : t('challengeWaitTip', { name: vicName });
      } else if (myTurn) {
        if (v.drewCardId !== null) tipText = t('yourTurnPlayOrPass');
        else if (v.pendingDraw > 0) tipText = t('yourTurnStackTip', { type: v.pendingDrawType === 'wild4' ? '4' : '2/+4', n: v.pendingDraw });
        else if (!hasPlayable) tipText = t('yourTurnNoCardTip');
        else tipText = t('yourTurnTip');
      } else {
        tipText = t('waitTurnTip', { name: turnName });
      }
    }
    $('turn-tip').textContent = tipText;

    clearInterval(turnBarTimer);
    const totalSec = (v.rules && v.rules.turnTimeSec) || 0;
    if (!v.winner && v.turnDeadline > Date.now() && totalSec > 0) {
      $('timer-bar-wrap').classList.remove('hidden');
      const updateBar = () => {
        const rem = Math.max(0, v.turnDeadline - Date.now());
        const pct = Math.min(100, (rem / (totalSec * 1000)) * 100);
        $('timer-bar').style.width = `${pct}%`;
      };
      updateBar();
      turnBarTimer = setInterval(updateBar, 200);
    } else {
      $('timer-bar-wrap').classList.add('hidden');
    }

    // 6. 扇形手牌（Fan Arc Layout）
    const drew = v.drewCardId;
    const cord = { red: 0, yellow: 1, green: 2, blue: 3, wild: 4 };
    const tord = { num: 0, draw2: 1, skip: 2, reverse: 3, wild: 4, wild4: 5 };
    const sortedHand = v.hand.slice().sort((a, b) =>
      cord[a.color] - cord[b.color] || tord[a.type] - tord[b.type] || (a.value || 0) - (b.value || 0)
    );

    const nCards = sortedHand.length;
    const availW = Math.min(window.innerWidth - 40, 960);
    const cardW = window.innerWidth <= 700 ? 56 : 72;
    const idealOverlap = nCards > 1
      ? Math.min(-14, Math.max(-(cardW - 16), Math.floor((availW - cardW) / (nCards - 1) - cardW)))
      : 0;
    const maxAngle = Math.min(14, nCards * 1.35);

    $('hand').innerHTML = sortedHand.map((c, idx) => {
      const norm = nCards > 1 ? (idx / (nCards - 1)) * 2 - 1 : 0; // -1 .. +1
      const rot = (norm * maxAngle).toFixed(2);
      const arcY = (norm * norm * Math.min(16, nCards * 1.1)).toFixed(1);

      let cls = '';
      if (myTurn && !blocked) {
        const allowed = drew !== null ? c.id === drew : canPlayView(v, c);
        cls = allowed ? 'playable' : 'dim';
        if (drew === c.id) cls += ' drew';
      } else if (!blocked && canJumpInView(v, c)) {
        cls = 'jumpable';
      } else {
        cls = 'dim';
      }

      return `<div class="hand-card" data-cid="${c.id}" style="--overlap:${idealOverlap}px;--arc-rot:${rot}deg;--arc-y:${arcY}px">
        ${cardHTML(c, cls)}
      </div>`;
    }).join('');

    document.querySelectorAll('#hand .hand-card').forEach(el => {
      el.onclick = () => {
        const cid = +el.dataset.cid;
        const card = view.hand.find(x => x.id === cid);
        const cardDom = el.querySelector('.card');
        if (!card || (!cardDom.classList.contains('playable') && !cardDom.classList.contains('jumpable'))) return;
        if (card.color === 'wild') {
          pendingWildCard = cid;
          $('modal-color').classList.remove('hidden');
        } else {
          send('playCard', { cardId: cid });
        }
      };
    });

    // 7. 操作按钮与自身 HUD
    $('btn-draw').disabled = !canDraw;
    $('btn-draw').textContent = (canDraw && v.pendingDraw > 0)
      ? t('takePenaltyBtn', { n: v.pendingDraw })
      : t('drawBtn');
    $('btn-pass').disabled = !(myTurn && !blocked && drew !== null);
    $('btn-uno').disabled = !(v.hand.length === 2 || v.vulnerableSelf);
    $('btn-uno').textContent = v.vulnerableSelf ? t('unoLateBtn') : t('unoBtn');
    $('btn-uno').classList.toggle('pulse-uno', (v.hand.length === 2 && myTurn && !v.unoDeclaredSelf) || v.vulnerableSelf);

    const me = v.players.find(p => p.id === v.you) || {};
    $('me-name').innerHTML = `<span class="me-avatar" style="background:${avatarColor(v.you)}">${esc((me.name || '?')[0].toUpperCase())}</span>`
      + `${esc(me.name || '')} · ${t('scoreLabel', { n: me.score || 0 })}`;
    $('me-count').textContent = t('cardsCount', { n: v.hand.length });

    // 8. 左下角生效房规标签 & 右下角双语战报
    const rtags = [];
    if (v.rules?.stacking) rtags.push(`<span class="rtag">${t('ruleStackShort')}</span>`);
    if (v.rules?.jumpIn) rtags.push(`<span class="rtag">${t('ruleJumpShort')}</span>`);
    if (v.rules?.drawToMatch) rtags.push(`<span class="rtag">🎯 Draw-Match</span>`);
    $('active-rules-tags').innerHTML = rtags.join('');

    const logs = v.logEntries
      ? v.logEntries.map(formatLogEntry)
      : (v.log || []);
    $('log').innerHTML = logs.slice(-7).map(l => esc(l)).join('<br>');

    // 9. +4 质疑弹窗
    const ch = v.challenge;
    clearInterval(cdTimer);
    if (ch && ch.victim === v.you) {
      const atk = v.players.find(p => p.id === ch.attacker) || {};
      $('challenge-text').textContent = lang === 'zh'
        ? `${atk.name || '对方'} 打出了 +4！`
        : `${atk.name || 'Opponent'} played Wild +4!`;
      $('modal-challenge').classList.remove('hidden');
      const tick = () => {
        const left = Math.max(0, Math.ceil((ch.deadline - Date.now()) / 1000));
        $('challenge-count').textContent = t('autoAcceptIn', { n: left });
        if (left <= 0) { $('modal-challenge').classList.add('hidden'); clearInterval(cdTimer); }
      };
      tick();
      cdTimer = setInterval(tick, 300);
    } else {
      $('modal-challenge').classList.add('hidden');
    }

    // 10. 开局变色牌选色弹窗
    if (v.awaitColor === v.you && pendingWildCard === null) {
      $('modal-color').classList.remove('hidden');
    } else if (v.awaitColor !== v.you && pendingWildCard === null) {
      $('modal-color').classList.add('hidden');
    }

    // 11. 赛后结算与趣味战绩颁奖面板
    if (v.winner) {
      const w = v.players.find(p => p.id === v.winner) || {};
      $('over-title').textContent = v.winner === v.you
        ? t('youWonTitle')
        : t('otherWonTitle', { name: w.name || '' });
      $('over-score').textContent = t('roundScoreGain', { n: v.winScore });

      // 计算 MVP 勋章
      const st = v.stats || {};
      const pList = v.players || [];
      const topBy = (field) => {
        let bestP = pList[0], bestVal = -1;
        for (const p of pList) {
          const val = (st[p.id] && st[p.id][field]) || 0;
          if (val > bestVal) { bestVal = val; bestP = p; }
        }
        return { name: bestP ? bestP.name : '-', val: Math.max(0, bestVal) };
      };
      const aAtk = topBy('attacks');
      const aPlay = topBy('cardsPlayed');
      const aDraw = topBy('drawn');
      $('mvp-awards').innerHTML = `
        <div class="award-card"><span class="a-title">${t('awardAttacker')}</span><span class="a-name">${esc(aAtk.name)}</span><span class="a-val">${aAtk.val}</span></div>
        <div class="award-card"><span class="a-title">${t('awardDealer')}</span><span class="a-name">${esc(aPlay.name)}</span><span class="a-val">${aPlay.val}</span></div>
        <div class="award-card"><span class="a-title">${t('awardCollector')}</span><span class="a-name">${esc(aDraw.name)}</span><span class="a-val">${aDraw.val}</span></div>
      `;

      $('score-list').innerHTML = pList
        .slice().sort((a, b) => b.score - a.score)
        .map((p, idx) => `<li class="${p.id === v.you ? 'me' : ''}">
          <span>${idx === 0 ? '🥇 ' : ''}${esc(p.name)}</span>
          <strong>${p.score} pts</strong>
        </li>`).join('');

      $('modal-over').classList.remove('hidden');
      const amHost = v.host === v.you;
      $('btn-again').classList.toggle('hidden', !amHost);
      $('btn-back-lobby').classList.toggle('hidden', !amHost);
      $('over-wait').classList.toggle('hidden', amHost);
    } else {
      $('modal-over').classList.add('hidden');
    }
  }

  applyStaticI18n();
})();
