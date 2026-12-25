/* sandwichgame.js - PROJECT SANDWICH: HIGH ROLLER
   An arcade game that lives inside Lucky Ember Casino. You steer a snake made of sandwich slices, bounce chip balls up
   into a wall of slot-machine bricks, and shoot lasers at the mayo. Pays casino tokens (fn_tokens).
   Open it with SandwichGame.open(). */
(function () {
  'use strict';
  var LW = 240, LH = 360, GAP = 22;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- style ---------- */
  var CSS = '' +
    '#sg{position:fixed;left:0;right:0;top:30px;bottom:36px;z-index:5000;display:none;align-items:center;justify-content:center;overflow:auto;' +
    'background:radial-gradient(circle at 50% 25%,#4a0080,#0b0016 72%);font-family:Verdana,Geneva,sans-serif;color:#ffe680;font-size:13px}' +
    '#sg.on{display:flex}' +
    '.sg-cab{border:6px ridge #ffd700;background:#240040;box-shadow:0 0 40px #ff00aa88,0 0 0 3px #000;padding:6px 10px 10px;margin:auto;max-width:100%;text-align:center}' +
    '.sg-mq{position:relative;padding:8px 6px 6px;margin-bottom:6px;background:linear-gradient(#cc0033,#5a0010);border:3px double #ffd700}' +
    '.sg-mq:before,.sg-mq:after{content:"";position:absolute;left:4px;right:4px;height:5px;background:repeating-linear-gradient(90deg,#fff 0 5px,transparent 5px 13px);animation:sgb .7s steps(1) infinite}' +
    '.sg-mq:before{top:-1px}.sg-mq:after{bottom:-1px;animation-delay:.35s}' +
    '@keyframes sgb{50%{background:repeating-linear-gradient(90deg,transparent 0 8px,#ffe066 8px 13px)}}' +
    '.sg-mq b{display:block;font:bold 24px Impact,"Arial Black",sans-serif;letter-spacing:2px;color:#ffd700;text-shadow:2px 2px #000,0 0 14px #ff0}' +
    '.sg-mq small{color:#fff;letter-spacing:.25em;font-size:10px}' +
    '.sg-hud{display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between;align-items:center;background:#000;border:2px inset #888;padding:5px 9px;font:bold 13px "Courier New",monospace;color:#0f0}' +
    '.sg-hud b{color:#fff}' +
    '.sg-chip{display:inline-block;width:11px;height:11px;border-radius:50%;background:#ffd23f;border:2px dashed #b00;margin-left:3px;vertical-align:-2px}' +
    '.sg-chip.off{opacity:.18}' +
    '.sg-scr{position:relative;margin:6px auto;width:fit-content;border:4px inset #888;background:#000;line-height:0;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.sg-scr canvas{display:block;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none}' +
    '.sg-menu,.sg-ban{position:absolute;left:0;right:0;line-height:1.35;text-align:center}' +
    '.sg-menu{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.55em;padding:.8em;background:rgba(12,0,26,.93);color:#fff}' +
    '.sg-menu[hidden],.sg-ban[hidden]{display:none}' +
    '.sg-menu h3{margin:0;font:bold 2.1em Impact,"Arial Black",sans-serif;letter-spacing:2px;color:#ffd700;text-shadow:2px 2px #000,0 0 14px #ff0}' +
    '.sg-menu p{margin:0;font-size:1em;max-width:30em}' +
    '.sg-menu p b{color:#ff66cc}.sg-menu p i{color:#0ff;font-style:normal}' +
    '.sg-ban{top:34%;pointer-events:none;font:bold 2.4em Impact,"Arial Black",sans-serif;color:#ffd700;text-shadow:3px 3px #000,0 0 18px #f0f;letter-spacing:3px;animation:sgban .5s ease-out}' +
    '.sg-ban small{display:block;font:bold .38em Verdana,sans-serif;color:#fff;letter-spacing:.1em;text-shadow:1px 1px #000;margin-top:.3em}' +
    '@keyframes sgban{from{transform:scale(2.4);opacity:0}to{transform:scale(1);opacity:1}}' +
    '.sg-heat{display:flex;align-items:center;gap:8px;background:#000;border:2px inset #888;padding:3px 6px;font:bold 11px "Courier New",monospace;color:#0ff}' +
    '.sg-heat div{flex:1;height:9px;background:#200;border:1px solid #555}.sg-heat i{display:block;height:100%;width:0;background:linear-gradient(90deg,#0f0,#ff0,#f00)}' +
    '.sg-heat.hot{color:#f33;animation:sgb .25s steps(1) infinite}' +
    '.sg-ctl{display:flex;gap:6px;justify-content:center;margin-top:7px;flex-wrap:wrap}' +
    '.sg-b{font:bold 14px Verdana,sans-serif;background:linear-gradient(#ffe680,#ff9900);border:3px outset #ffd700;padding:7px 16px;cursor:pointer;color:#400}' +
    '.sg-b:active{border-style:inset}.sg-b.go{background:linear-gradient(#7dff8a,#10b32a);color:#012;animation:sgp .6s steps(1) infinite}' +
    '@keyframes sgp{50%{filter:brightness(1.4)}}' +
    '#sgFire{min-width:120px;background:linear-gradient(#ff6a6a,#b00000);color:#fff;border-color:#ff9a9a;touch-action:none}' +
    '.sg-tip{font-size:10px;color:#bbb;margin-top:5px;line-height:1.3}';

  /* ---------- sprites ---------- */
  var SP = {
    ball: ['..aaa..', '.abbba.', 'abbwbba', 'abwwwba', 'abbwbba', '.abbba.', '..aaa..'],
    mayo: ['....w....', '...www...', '..wwwww..', '..wkwkw..', '.wwwwwww.', '.wwwkwww.', '.wwwwwww.', '..wwwww..', '...www...'],
    cherry: ['......gg.', '.....g.g.', '....g..g.', '.rr.g.rr.', 'rrrr.rrrr', 'rwrr.rwrr', 'rrrr.rrrr', '.rr...rr.'],
    gem: ['....c....', '...cwc...', '..cwwwc..', '.cwwwwwc.', 'cwwwwwwwc', '.cwwwwwc.', '..cwwwc..', '...cwc...', '....c....'],
    skull: ['.sssssss.', 'sssssssss', 'skksssksk', 'skksssksk', 'sssssssss', '.sssksss.', '..sssss..', '..s.s.s..']
  };
  var PAL = { a: '#8a5a00', b: '#ffd23f', w: '#fff', k: '#1a1a1a', r: '#e0203a', g: '#3cb043', c: '#18b4e8', s: '#f2f2f2' };
  var PAL_MAYO = { w: '#f5f2e6', k: '#333' };
  var PAL_GEM = { c: '#0a8cc0', w: '#9bf0ff' };
  var GLY = { B: ['110', '101', '110', '101', '110'], A: ['010', '101', '111', '101', '101'], R: ['110', '101', '110', '101', '101'], '7': ['111', '001', '010', '010', '010'], L: ['100', '100', '100', '100', '111'], M: ['101', '111', '111', '101', '101'], W: ['101', '101', '111', '111', '101'], C: ['011', '100', '100', '100', '011'], '+': ['000', '010', '111', '010', '000'] };
  var FILL = ['#e0b36a', '#5fbf4a', '#e5383b', '#f4c542', '#f0a1a8'];

  /* ---------- audio ---------- */
  var AC = null, muted = false;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, v, t0, f2) {
    var a = ac(); if (!a || muted) return; var t = a.currentTime + (t0 || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v == null ? .05 : v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
  }
  var SND = {
    bounce: function () { tone(260, .07, 'square', .05, 0, 360); },
    brick: function (n) { tone(500 + (n || 0) * 70, .09, 'square', .05); },
    laser: function () { tone(1100, .08, 'sawtooth', .02, 0, 260); },
    pick: function () { [660, 880, 1320].forEach(function (f, i) { tone(f, .09, 'triangle', .06, i * .06); }); },
    hit: function () { tone(140, .25, 'sawtooth', .07, 0, 50); },
    pop: function () { tone(700, .05, 'square', .04, 0, 1200); },
    clear: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, .16, 'square', .05, i * .09); }); },
    over: function () { [400, 340, 280, 190].forEach(function (f, i) { tone(f, .22, 'sawtooth', .06, i * .17); }); },
    jackpot: function () { for (var i = 0; i < 26; i++) tone(900 + (i % 5) * 220, .11, 'triangle', .05, i * .07); [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .5, 'square', .05, 1.9 + i * .05); }); }
  };

  /* ---------- state ---------- */
  var built = false, root, cv, ctx, scr, menuEl, banEl, G = null, raf = 0, last = 0, open = false, paused = false;
  var keys = {}, spaceDown = false, ptrFire = false, btnFire = false;
  var H = { x: LW / 2, y: 300, tx: LW / 2, ty: 300, vx: 0, vy: 0 };
  var hudCache = {};

  function tokens() { try { return +localStorage.getItem('fn_tokens') || 0; } catch (e) { return 0; } }
  function award(n) {
    if (n <= 0) return; try { localStorage.setItem('fn_tokens', String(tokens() + n)); } catch (e) {}
    G.earned += n; try { window.dispatchEvent(new Event('fn-tokens')); } catch (e) {}
  }
  function segW() { return G && G.wide > 0 ? 50 : 34; }
  function ballSpeed() { return Math.min(205, 108 + G.wave * 14 + Math.min(38, G.broken * .7)); }

  function newGame() {
    G = { score: 0, wave: 1, lives: 3, combo: 1, broken: 0, bricks: [], balls: [], mayo: [], picks: [], bolts: [], parts: [], trail: [], segs: 3, wide: 0, heat: 0, hot: false, fireT: 0, inv: 0, shake: 0, flash: 0, state: 'serve', serveT: 1.6, clearT: 0, drop: 0, mayoT: 4, earned: 0, t: 0, segPos: [] };
    H.x = H.tx = LW / 2; H.y = H.ty = 300; H.vx = H.vy = 0;
    for (var i = 120; i >= 0; i--) G.trail.push({ x: H.x - i * 1.2, y: H.y });
    initWave(); serve();
  }
  function initWave() {
    var w = G.wave, rows = 3 + w, bw = 36, bh = 14, gx = 4, gy = 3, x0 = 2, y0 = 14, r, c;
    G.bricks = [];
    for (r = 0; r < rows; r++) for (c = 0; c < 6; c++) {
      var hp = w === 1 ? (r === 0 ? 2 : 1) : w === 2 ? (r < 2 ? 2 : 1) : (r < 2 ? 3 : r < 4 ? 2 : 1), kind = 'n', q = Math.random();
      if (q < .09) kind = 'b'; else if (q < .2) kind = 'p';
      G.bricks.push({ x: x0 + c * (bw + gx), y: y0 + r * (bh + gy), w: bw, h: bh, hp: hp, max: hp, kind: kind, fl: 0 });
    }
    G.drop = 0; G.mayo = []; G.picks = []; G.mayoT = 4; G.heat = 0; G.hot = false;
  }
  function serve() { G.balls = [{ x: H.x, y: H.y - 8, vx: 0, vy: 0, r: 3.5, stuck: true }]; G.state = 'serve'; G.serveT = 1.6; G.combo = 1; G.segs = Math.max(G.segs, 3); }
  function launch() { var b = G.balls[0]; if (!b || !b.stuck) return; var s = ballSpeed(), a = rnd(-.5, .5); b.stuck = false; b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; G.state = 'play'; SND.bounce(); }

  /* ---------- snake ---------- */
  function segPos() {
    var out = [{ x: H.x, y: H.y }], px = H.x, py = H.y, rem = GAP, k, p, d, f;
    for (k = G.trail.length - 1; k >= 0 && out.length < G.segs; k--) {
      p = G.trail[k]; d = Math.hypot(p.x - px, p.y - py);
      while (d >= rem && out.length < G.segs && d > 0) { f = rem / d; px += (p.x - px) * f; py += (p.y - py) * f; out.push({ x: px, y: py }); rem = GAP; d = Math.hypot(p.x - px, p.y - py); }
      rem -= d; px = p.x; py = p.y;
    }
    while (out.length < G.segs) { var l = out[out.length - 1]; out.push({ x: l.x - GAP, y: l.y }); }
    return out;
  }

  /* ---------- brick helpers ---------- */
  function by(b) { return b.y + G.drop; }
  function spawnParts(x, y, col, n, spd) { for (var i = 0; i < n; i++) G.parts.push({ x: x, y: y, vx: rnd(-spd, spd), vy: rnd(-spd, spd * .6), life: rnd(.3, .7), c: col, g: 1 }); }
  function breakBrick(b, viaBall) {
    var i = G.bricks.indexOf(b); if (i < 0) return; G.bricks.splice(i, 1); G.broken++;
    G.score += 50 * b.max * (viaBall ? G.combo : 1); if (viaBall) G.combo = Math.min(8, G.combo + 1);
    spawnParts(b.x + b.w / 2, by(b) + b.h / 2, b.max === 3 ? '#e0203a' : b.max === 2 ? '#d8d8e8' : '#ffd23f', 12, 70); SND.brick(G.combo);
    if (b.kind === 'b') G.mayo.push({ x: b.x + b.w / 2, y: by(b) + b.h, vy: 46 + G.wave * 8 });
    else if (b.kind === 'p' || Math.random() < .09) { var t = ['seg', 'multi', 'wide', 'cool'][Math.floor(Math.random() * 4)]; G.picks.push({ x: b.x + b.w / 2, y: by(b) + b.h / 2, t: t }); }
  }
  function hurtBrick(b, dmg, viaBall) { b.hp -= dmg; b.fl = .12; if (b.hp <= 0.01) breakBrick(b, viaBall); else { SND.brick(0); G.score += viaBall ? 10 : 2; } }

  /* ---------- damage ---------- */
  function bite() {
    if (G.inv > 0) return; G.inv = 1.3; G.shake = .35; G.flash = .25; SND.hit();
    if (G.segs > 1) G.segs--; else loseLife('MAYO GOT YOUR HEAD');
  }
  function loseLife(why) {
    if (G.state === 'dead') return; G.lives--; G.combo = 1; G.balls = []; G.mayo = []; G.bolts = []; G.picks = []; G.shake = .4; SND.hit();
    if (G.lives <= 0) return gameOver(why); serve(); ban('LIFE LOST', why || '');
  }
  function gameOver(why) {
    G.state = 'dead'; SND.over(); var best = 0; try { best = +localStorage.getItem('fn_sgbest') || 0; if (G.score > best) { best = G.score; localStorage.setItem('fn_sgbest', String(best)); } } catch (e) {}
    var cons = 0; if (G.score >= 300 && G.earned === 0) { cons = 1; award(1); }
    setTimeout(function () {
      menu('<h3>GAME OVER</h3><p>' + (why || 'THE HOUSE WINS') + '</p><p>SCORE <b>' + G.score + '</b> &middot; BEST <b>' + best + '</b></p><p>TOKENS WON THIS RUN: <i>' + G.earned + '</i>' + (cons ? ' (the house felt bad)' : '') + '</p><p>Total tokens: <i>' + tokens() + '</i></p>',
        [['PLAY AGAIN', start, 'go'], ['BACK TO CASINO', close]]);
    }, calm ? 100 : 900);
  }
  function waveClear() {
    G.state = 'clear'; G.clearT = 2.4; SND.clear(); award(2);
    try { localStorage.setItem('fn_sand', String((+localStorage.getItem('fn_sand') || 0) + 1)); localStorage.setItem('fn_sdone', '1'); } catch (e) {}
    if (G.wave >= 3) { ban('JACKPOT!', '+2 TOKENS'); } else ban('WAVE ' + G.wave + ' CLEARED', '+2 TOKENS');
    spawnParts(H.x, H.y, '#ffd23f', 30, 110);
  }
  function jackpot() {
    G.state = 'win'; award(4); SND.jackpot();
    for (var i = 0; i < 140; i++) G.parts.push({ x: rnd(0, LW), y: rnd(-260, -4), vx: rnd(-20, 20), vy: rnd(10, 60), life: rnd(2.5, 5), c: ['#ffd23f', '#e8e8f0', '#e08a3a', '#3ddc6b', '#ff4f81'][i % 5], g: 0, big: 1 });
    setTimeout(function () {
      menu('<h3>JACKPOT!</h3><p>You built the whole sandwich and beat the house.</p><p>SCORE <b>' + G.score + '</b></p><p>TOKENS WON THIS RUN: <i>' + G.earned + '</i></p><p>Total tokens: <i>' + tokens() + '</i></p>',
        [['PLAY AGAIN', start, 'go'], ['BACK TO CASINO', close]]);
    }, calm ? 100 : 3200);
  }

  /* ---------- update ---------- */
  function update(dt) {
    var i, j, b, p, m, bl, segs;
    if (G.state === 'dead' || G.state === 'win') { stepParts(dt); G.shake = Math.max(0, G.shake - dt); return; }
    G.t += dt;
    var sp = 230;
    if (keys.l) H.tx -= sp * dt; if (keys.r) H.tx += sp * dt; if (keys.u) H.ty -= sp * dt; if (keys.d) H.ty += sp * dt;
    H.tx = clamp(H.tx, 20, LW - 20); H.ty = clamp(H.ty, 232, 346);
    var dx = H.tx - H.x, dy = H.ty - H.y, d = Math.hypot(dx, dy), ms = 340 * dt; if (d > ms) { dx *= ms / d; dy *= ms / d; }
    H.x += dx; H.y += dy; H.vx = dx / dt; H.vy = dy / dt;
    var lt = G.trail[G.trail.length - 1]; if (!lt || Math.hypot(H.x - lt.x, H.y - lt.y) > 1.5) { G.trail.push({ x: H.x, y: H.y }); if (G.trail.length > 600) G.trail.shift(); }
    segs = G.segPos = segPos(); var sw = segW();
    G.inv = Math.max(0, G.inv - dt); G.shake = Math.max(0, G.shake - dt); G.flash = Math.max(0, G.flash - dt); G.wide = Math.max(0, G.wide - dt);

    var want = spaceDown || ptrFire || btnFire;
    if (G.hot) { G.heat -= 38 * dt; if (G.heat < 35) G.hot = false; } else G.heat = Math.max(0, G.heat - (want ? 12 : 30) * dt);
    G.fireT -= dt;
    if (want && !G.hot && G.fireT <= 0 && G.state !== 'clear') {
      G.fireT = .17; G.heat += 6.5; if (G.heat >= 100) { G.heat = 100; G.hot = true; }
      segs.forEach(function (s) { G.bolts.push({ x: s.x, y: s.y - 5 }); }); SND.laser();
    }
    if (G.state === 'serve') {
      G.serveT -= dt; var sb = G.balls[0]; if (sb) { sb.x = H.x; sb.y = H.y - 8; }
      if (want && G.serveT < 1.2) launch(); else if (G.serveT <= 0) launch();
    }

    /* lasers */
    for (i = G.bolts.length - 1; i >= 0; i--) {
      bl = G.bolts[i]; bl.y -= 330 * dt; var gone = bl.y < -8;
      for (j = G.mayo.length - 1; j >= 0 && !gone; j--) { m = G.mayo[j]; if (Math.abs(bl.x - m.x) < 6 && Math.abs(bl.y - m.y) < 7) { G.mayo.splice(j, 1); G.score += 25; spawnParts(m.x, m.y, '#f5f2e6', 8, 50); SND.pop(); gone = true; } }
      for (j = 0; j < G.bricks.length && !gone; j++) { b = G.bricks[j]; if (bl.x > b.x && bl.x < b.x + b.w && bl.y > by(b) && bl.y < by(b) + b.h) { hurtBrick(b, .5, false); gone = true; } }
      if (gone) G.bolts.splice(i, 1);
    }

    /* balls (2 substeps) */
    for (var step = 0; step < 2; step++) {
      var h = dt / 2;
      for (i = G.balls.length - 1; i >= 0; i--) {
        var ball = G.balls[i]; if (ball.stuck) continue;
        ball.x += ball.vx * h; ball.y += ball.vy * h;
        if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); SND.bounce(); }
        if (ball.x > LW - ball.r) { ball.x = LW - ball.r; ball.vx = -Math.abs(ball.vx); SND.bounce(); }
        if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); SND.bounce(); }
        if (ball.y > LH + 10) { G.balls.splice(i, 1); continue; }
        for (j = 0; j < G.bricks.length; j++) {
          b = G.bricks[j]; var cx = clamp(ball.x, b.x, b.x + b.w), cy = clamp(ball.y, by(b), by(b) + b.h), ox = ball.x - cx, oy = ball.y - cy;
          if (ox * ox + oy * oy < ball.r * ball.r) {
            if (Math.abs(ox) > Math.abs(oy)) { ball.vx = ox > 0 ? Math.abs(ball.vx) : -Math.abs(ball.vx); ball.x += ox > 0 ? 1 : -1; } else { ball.vy = oy > 0 || (oy === 0 && ball.vy > 0) ? Math.abs(ball.vy) : -Math.abs(ball.vy); if (oy === 0) ball.vy = Math.abs(ball.vy); ball.y += ball.vy > 0 ? 1 : -1; }
            hurtBrick(b, 1, true); break;
          }
        }
        if (ball.vy > 0) {
          for (j = 0; j < segs.length; j++) {
            p = segs[j];
            if (ball.x > p.x - sw / 2 - ball.r && ball.x < p.x + sw / 2 + ball.r && ball.y + ball.r >= p.y - 4 && ball.y - ball.r <= p.y + 3) {
              var nx = clamp((ball.x - p.x) / (sw / 2), -1, 1), a = nx * 1.05, s = ballSpeed();
              ball.vx = Math.sin(a) * s + H.vx * .1; ball.vy = -Math.max(s * .5, Math.abs(Math.cos(a) * s)); ball.y = p.y - 4 - ball.r; G.combo = 1; SND.bounce(); break;
            }
          }
        }
        var sp2 = Math.hypot(ball.vx, ball.vy), want2 = ballSpeed(); if (Math.abs(sp2 - want2) > 4) { ball.vx *= want2 / sp2; ball.vy *= want2 / sp2; }
      }
    }
    if (G.state === 'play' && G.balls.length === 0) loseLife('DROPPED THE BALL');

    /* mayo */
    G.mayoT -= dt;
    if (G.mayoT <= 0 && G.state === 'play') { G.mayoT = [0, 4.6, 3.5, 2.6][G.wave] * rnd(.7, 1.3); G.mayo.push({ x: rnd(12, LW - 12), y: -6, vy: 42 + G.wave * 9 }); }
    for (i = G.mayo.length - 1; i >= 0; i--) {
      m = G.mayo[i]; m.y += m.vy * dt; var hit = false;
      for (j = 0; j < segs.length; j++) { p = segs[j]; if (Math.abs(m.x - p.x) < sw / 2 + 3 && Math.abs(m.y - p.y) < 8) { hit = true; break; } }
      if (hit) { G.mayo.splice(i, 1); bite(); } else if (m.y > LH + 10) G.mayo.splice(i, 1);
    }
    /* pickups */
    for (i = G.picks.length - 1; i >= 0; i--) {
      var pk = G.picks[i]; pk.y += 52 * dt; var got = false;
      for (j = 0; j < segs.length; j++) { p = segs[j]; if (Math.abs(pk.x - p.x) < sw / 2 + 6 && Math.abs(pk.y - p.y) < 9) { got = true; break; } }
      if (got) { G.picks.splice(i, 1); SND.pick(); G.score += 100; if (pk.t === 'seg') G.segs = Math.min(5, G.segs + 1); else if (pk.t === 'wide') G.wide = 9; else if (pk.t === 'cool') { G.heat = 0; G.hot = false; } else if (pk.t === 'multi') { var src = G.balls.filter(function (q) { return !q.stuck; })[0]; if (src) { for (var k = 0; k < 2; k++) { var an = Math.atan2(src.vy, src.vx) + (k ? .5 : -.5), s = ballSpeed(); G.balls.push({ x: src.x, y: src.y, vx: Math.cos(an) * s, vy: Math.sin(an) * s, r: 3.5, stuck: false }); } } } spawnParts(pk.x, pk.y, '#fff', 10, 60); }
      else if (pk.y > LH + 10) G.picks.splice(i, 1);
    }
    /* the house closes in */
    G.drop += dt * (G.wave === 1 ? 0 : G.wave === 2 ? 1.2 : 1.9);
    for (i = 0; i < G.bricks.length; i++) if (by(G.bricks[i]) + G.bricks[i].h > 226) { gameOver('THE HOUSE CLOSED IN'); break; }
    for (i = 0; i < G.bricks.length; i++) G.bricks[i].fl = Math.max(0, G.bricks[i].fl - dt);
    stepParts(dt);
    if (G.state === 'play' && G.bricks.length === 0) waveClear();
    if (G.state === 'clear') { G.clearT -= dt; if (G.clearT <= 0) { if (G.wave >= 3) jackpot(); else { G.wave++; initWave(); serve(); ban('WAVE ' + G.wave, G.wave === 3 ? 'THE HOUSE GETS ANGRY' : 'THE MAYO GETS FASTER'); } } }
  }
  function stepParts(dt) { for (var i = G.parts.length - 1; i >= 0; i--) { var q = G.parts[i]; q.x += q.vx * dt; q.y += q.vy * dt; if (q.g) q.vy += 170 * dt; q.life -= dt; if (q.life <= 0 || q.y > LH + 8) G.parts.splice(i, 1); } }

  /* ---------- drawing ---------- */
  function spr(rows, pal, x, y, s) {
    s = s || 1; for (var j = 0; j < rows.length; j++) { var r = rows[j]; for (var i = 0; i < r.length; i++) { var c = pal[r[i]]; if (c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x + i * s), Math.round(y + j * s), s, s); } } }
  }
  function glyph(ch, x, y, col, s) { var g = GLY[ch]; if (!g) return; ctx.fillStyle = col; for (var j = 0; j < 5; j++) for (var i = 0; i < 3; i++) if (g[j][i] === '1') ctx.fillRect(Math.round(x + i * s), Math.round(y + j * s), s, s); }
  function text(str, cx, y, col, s) { var w = str.length * 3 * s + (str.length - 1) * s; for (var i = 0; i < str.length; i++) glyph(str[i], Math.round(cx - w / 2 + i * 4 * s), y, col, s); }
  function draw() {
    var i, b, p;
    ctx.save();
    if (G.shake > 0) ctx.translate(Math.round(rnd(-3, 3)), Math.round(rnd(-3, 3)));
    ctx.fillStyle = '#12002a'; ctx.fillRect(-4, -4, LW + 8, LH + 8);
    ctx.fillStyle = '#1b0040'; for (i = 0; i < 20; i++) for (var j = 0; j < 14; j++) if ((i + j) % 2 === 0) ctx.fillRect(j * 18 - ((i % 2) ? 9 : 0), i * 18, 9, 9);
    ctx.fillStyle = '#ffd700'; ctx.fillRect(0, 0, 1, LH); ctx.fillRect(LW - 1, 0, 1, LH);
    ctx.fillStyle = '#3a0a1a'; ctx.fillRect(0, 226, LW, 1); for (i = 0; i < LW; i += 6) { ctx.fillStyle = (Math.floor(G.t * 4) + i / 6) % 2 ? '#a0102a' : '#400818'; ctx.fillRect(i, 227, 3, 1); }
    /* bricks */
    for (i = 0; i < G.bricks.length; i++) {
      b = G.bricks[i]; var y = Math.round(by(b)), col = b.max === 3 ? '#a8102a' : b.max === 2 ? '#8a8aa8' : '#c28a1a', hi = b.max === 3 ? '#ff3a56' : b.max === 2 ? '#e6e6f6' : '#ffd23f';
      if (b.fl > 0) { col = '#fff'; hi = '#fff'; }
      ctx.fillStyle = '#000'; ctx.fillRect(b.x - 1, y - 1, b.w + 2, b.h + 2); ctx.fillStyle = col; ctx.fillRect(b.x, y, b.w, b.h); ctx.fillStyle = hi; ctx.fillRect(b.x, y, b.w, 2); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(b.x, y + b.h - 2, b.w, 2);
      ctx.fillStyle = '#fff'; ctx.fillRect(b.x + 2, y + 3, b.w - 4, b.h - 6); ctx.fillStyle = '#e8e2d0'; ctx.fillRect(b.x + 2, y + b.h - 4, b.w - 4, 1);
      var cx = b.x + b.w / 2;
      if (b.kind === 'b') spr(SP.skull, PAL, cx - 4.5, y + 3, 1);
      else if (b.kind === 'p') spr(SP.gem, PAL_GEM, cx - 4.5, y + 2, 1);
      else if (b.hp > 2.01 || b.max === 3) text('7', cx, y + 4, '#d0102a', 1);
      else if (b.max === 2) text('BAR', cx, y + 4, '#111', 1);
      else spr(SP.cherry, PAL, cx - 4.5, y + 3, 1);
      if (b.hp < b.max - .01 && b.hp > 0) { ctx.fillStyle = '#000'; ctx.fillRect(b.x + 6, y + 1, 1, 4); ctx.fillRect(b.x + 7, y + 4, 4, 1); }
    }
    /* pickups */
    var PK = { seg: ['#5fbf4a', '+'], multi: ['#ffd23f', 'M'], wide: ['#4488ff', 'W'], cool: ['#ff6666', 'C'] };
    for (i = 0; i < G.picks.length; i++) { var pk = G.picks[i], pc = PK[pk.t]; ctx.fillStyle = '#000'; ctx.fillRect(Math.round(pk.x) - 7, Math.round(pk.y) - 7, 14, 14); ctx.fillStyle = pc[0]; ctx.fillRect(Math.round(pk.x) - 6, Math.round(pk.y) - 6, 12, 12); glyph(pc[1], Math.round(pk.x) - 3, Math.round(pk.y) - 5, '#000', 2); }
    /* mayo */
    for (i = 0; i < G.mayo.length; i++) spr(SP.mayo, PAL_MAYO, G.mayo[i].x - 4.5, G.mayo[i].y - 4.5, 1);
    /* lasers */
    for (i = 0; i < G.bolts.length; i++) { var bl = G.bolts[i]; ctx.fillStyle = '#7ff'; ctx.fillRect(Math.round(bl.x) - 1, Math.round(bl.y) - 4, 2, 8); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(bl.x), Math.round(bl.y) - 4, 1, 8); }
    /* snake */
    var segs = G.segPos, sw = segW(), blink = G.inv > 0 && Math.floor(G.t * 16) % 2;
    if (!blink) for (i = segs.length - 1; i >= 0; i--) {
      p = segs[i]; var cf = (i === 0 || i === segs.length - 1) ? FILL[0] : FILL[1 + ((i - 1) % 4)], x = Math.round(p.x - sw / 2), yy = Math.round(p.y - 3);
      ctx.fillStyle = '#2b1500'; ctx.fillRect(x - 1, yy - 1, sw + 2, 9); ctx.fillStyle = cf; ctx.fillRect(x, yy, sw, 7);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x + 1, yy, sw - 2, 1); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x + 1, yy + 6, sw - 2, 1);
      if (i === 0) { ctx.fillStyle = '#111'; ctx.fillRect(x + 6, yy + 2, 2, 2); ctx.fillRect(x + sw - 8, yy + 2, 2, 2); }
      if (i === 0 && (spaceDown || ptrFire || btnFire) && !G.hot) { ctx.fillStyle = '#7ff'; ctx.fillRect(Math.round(p.x) - 1, yy - 4, 2, 3); }
    }
    /* balls */
    for (i = 0; i < G.balls.length; i++) { var ba = G.balls[i]; spr(SP.ball, PAL, ba.x - 3.5, ba.y - 3.5, 1); }
    if (G.state === 'serve' && G.balls[0] && !calm) { ctx.fillStyle = 'rgba(255,255,255,.6)'; text('+', H.x, H.y - 24 - Math.round(Math.sin(G.t * 8) * 2), '#fff', 2); }
    /* particles */
    for (i = 0; i < G.parts.length; i++) { var q = G.parts[i]; ctx.fillStyle = q.c; var z = q.big ? 3 : 2; ctx.fillRect(Math.round(q.x), Math.round(q.y), z, z); }
    if (G.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (G.flash * 1.4) + ')'; ctx.fillRect(0, 0, LW, LH); }
    ctx.restore();
  }

  /* ---------- hud + ui ---------- */
  function hud() {
    function set(id, v, html) { if (hudCache[id] !== v) { hudCache[id] = v; var e = $('#' + id, root); if (e) e[html ? 'innerHTML' : 'textContent'] = v; } }
    set('sgS', String(G.score)); set('sgW', G.wave + '/3'); set('sgC', 'x' + G.combo);
    var l = ''; for (var i = 0; i < 3; i++) l += '<span class="sg-chip' + (i < G.lives ? '' : ' off') + '"></span>'; set('sgL', l, true);
    var hb = $('#sgH', root); hb.style.width = G.heat + '%'; $('.sg-heat', root).classList.toggle('hot', G.hot);
    set('sgHl', G.hot ? 'OVERHEAT' : 'LASER');
  }
  function menu(html, btns) {
    menuEl.innerHTML = html; var wrap = document.createElement('div'); wrap.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:.5em';
    btns.forEach(function (b) { var e = document.createElement('button'); e.type = 'button'; e.className = 'sg-b' + (b[2] ? ' ' + b[2] : ''); e.textContent = b[0]; e.addEventListener('click', function () { ac(); b[1](); }); wrap.appendChild(e); });
    menuEl.appendChild(wrap); menuEl.hidden = false; var f = $('.sg-b', menuEl); if (f) f.focus();
  }
  function ban(t, sub) { banEl.innerHTML = t + (sub ? '<small>' + sub + '</small>' : ''); banEl.hidden = false; banEl.style.animation = 'none'; void banEl.offsetWidth; banEl.style.animation = ''; clearTimeout(ban.t); ban.t = setTimeout(function () { banEl.hidden = true; }, 1700); }

  function fit() {
    if (!root) return; var vw = root.clientWidth, vh = root.clientHeight;
    var s = Math.max(1, Math.min((vw - 44) / LW, (vh - 275) / LH, 2.6)); var w = Math.floor(LW * s), h = Math.floor(LH * s);
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; scr.style.fontSize = Math.max(9, w / 22) + 'px';
    root.querySelector('.sg-cab').style.width = (w + 36) + 'px';
  }

  /* ---------- loop ---------- */
  function frame(t) {
    if (!open) return; raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(.033, (t - last) / 1000) : 0; last = t;
    if (!G || paused) { if (G) draw(); return; }
    update(dt); if (G) { draw(); hud(); }
  }
  function start() { ac(); newGame(); menuEl.hidden = true; paused = false; hudCache = {}; ban('WAVE 1', 'BOUNCE THE CHIPS. SHOOT THE MAYO.'); }

  /* ---------- build + open ---------- */
  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'sg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Project Sandwich arcade game');
    root.innerHTML = '<div class="sg-cab">' +
      '<div class="sg-mq"><b>PROJECT SANDWICH</b><small>HIGH ROLLER EDITION</small></div>' +
      '<div class="sg-hud"><span>SCORE <b id="sgS">0</b></span><span>WAVE <b id="sgW">1/3</b></span><span>COMBO <b id="sgC">x1</b></span><span id="sgL"></span></div>' +
      '<div class="sg-scr" id="sgScr"><canvas id="sgc" width="' + LW + '" height="' + LH + '" aria-label="game screen"></canvas><div class="sg-menu" id="sgM"></div><div class="sg-ban" id="sgB" hidden></div></div>' +
      '<div class="sg-heat"><span id="sgHl">LASER</span><div><i id="sgH"></i></div></div>' +
      '<div class="sg-ctl"><button class="sg-b" id="sgFire" type="button">FIRE</button><button class="sg-b" id="sgMute" type="button">SOUND: ON</button><button class="sg-b" id="sgX" type="button">EXIT</button></div>' +
      '<div class="sg-tip">move: mouse / finger / arrows / WASD &middot; fire: hold click, SPACE or FIRE &middot; P pauses &middot; Esc exits</div></div>';
    document.body.appendChild(root);
    cv = $('#sgc', root); ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; scr = $('#sgScr', root); menuEl = $('#sgM', root); banEl = $('#sgB', root);
    function mapPtr(e) { var r = cv.getBoundingClientRect(); H.tx = (e.clientX - r.left) / r.width * LW; H.ty = (e.clientY - r.top) / r.height * LH - (e.pointerType === 'touch' ? 22 : 0); }
    cv.addEventListener('pointermove', mapPtr);
    cv.addEventListener('pointerdown', function (e) { mapPtr(e); if (e.pointerType === 'mouse') ptrFire = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointerup', function () { ptrFire = false; });
    cv.addEventListener('pointercancel', function () { ptrFire = false; });
    var fb = $('#sgFire', root);
    fb.addEventListener('pointerdown', function (e) { e.preventDefault(); btnFire = true; ac(); try { fb.setPointerCapture(e.pointerId); } catch (_) {} });
    fb.addEventListener('pointerup', function () { btnFire = false; }); fb.addEventListener('pointercancel', function () { btnFire = false; });
    $('#sgMute', root).addEventListener('click', function () { muted = !muted; this.textContent = 'SOUND: ' + (muted ? 'OFF' : 'ON'); });
    $('#sgX', root).addEventListener('click', close);
    addEventListener('resize', fit);
    addEventListener('blur', function () { ptrFire = btnFire = spaceDown = false; keys = {}; });
    addEventListener('keydown', function (e) {
      if (!open) return; var k = e.key, used = true;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.l = 1; else if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.r = 1;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') keys.u = 1; else if (k === 'ArrowDown' || k === 's' || k === 'S') keys.d = 1;
      else if (k === ' ') { spaceDown = true; if (document.activeElement && document.activeElement.tagName === 'BUTTON' && !menuEl.hidden) used = false; }
      else if (k === 'p' || k === 'P') { if (G && menuEl.hidden) { paused = !paused; if (paused) ban('PAUSED', 'PRESS P'); } }
      else if (k === 'Escape') close(); else used = false;
      if (used) e.preventDefault();
    });
    addEventListener('keyup', function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.l = 0; else if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.r = 0; else if (k === 'ArrowUp' || k === 'w' || k === 'W') keys.u = 0; else if (k === 'ArrowDown' || k === 's' || k === 'S') keys.d = 0; else if (k === ' ') spaceDown = false; });
    document.addEventListener('visibilitychange', function () { if (document.hidden && G && menuEl.hidden) paused = true; });
    built = true;
  }
  function openGame() {
    if (!built) build(); open = true; root.classList.add('on'); document.body.style.overflow = 'hidden'; fit(); G = null; hudCache = {};
    var best = 0; try { best = +localStorage.getItem('fn_sgbest') || 0; } catch (e) {}
    newGame(); G.state = 'idle'; draw(); hud();
    menu('<h3>WELCOME, HIGH ROLLER</h3>' +
      '<p>You are a <b>3-slice sandwich snake</b>. Move and your slices follow, snake style.</p>' +
      '<p>Bounce the <b>chip balls</b> up into the slot wall. Drop the ball and you lose a life.</p>' +
      '<p>Hold <i>click / SPACE / FIRE</i> for <b>LASERS</b> from every slice. They fry mayo and chip at bricks. Do not overheat.</p>' +
      '<p>Mayo bites off your tail. Clear a wave for <i>2 tokens</i>. Beat all 3 for <i>JACKPOT +4</i>.</p>' + (best ? '<p>BEST: <b>' + best + '</b></p>' : ''),
      [['PUSH START', start, 'go'], ['NOT TODAY', close]]);
    G.state = 'idle'; cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(frame);
  }
  function close() {
    open = false; cancelAnimationFrame(raf); if (root) root.classList.remove('on'); document.body.style.overflow = ''; ptrFire = btnFire = spaceDown = false; keys = {}; G = null;
    try { window.dispatchEvent(new Event('fn-tokens')); } catch (e) {}
  }
  window.SandwichGame = { open: openGame, close: close };
})();
