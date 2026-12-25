/* games.js: two quieter mini-games so the skull is not the answer to everything.
   fireGame.scratch({label}) -> Promise<boolean>   wipe the smudge away
   fireGame.memory({label, len}) -> Promise<boolean>   repeat the tones
   true = solved, false = player left */
(function () {
  var css = '.gm-ov{position:fixed;inset:30px 0 38px 0;overflow:auto;z-index:2000;background:#050403;color:#e8e1d3;font-family:"Silkscreen","Courier New",monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;touch-action:none;user-select:none;-webkit-user-select:none}' +
  '.gm-hud{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;gap:12px;align-items:center;padding:14px 16px;font-size:12px;letter-spacing:.12em;text-transform:uppercase}' +
  '.gm-hud b{color:#d7e33b}' +
  '.gm-x{background:#000;color:#e8e1d3;border:1px solid #6d5846;font:inherit;font-size:11px;letter-spacing:.1em;padding:7px 10px;cursor:pointer;text-transform:uppercase}.gm-x:hover{background:#ff5a1f;color:#000}' +
  '.gm-board{position:relative;width:min(520px,92vw);aspect-ratio:4/3;border:2px solid #6d5846;background:#120d09;overflow:hidden}' +
  '.gm-board canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab}' +
  '.gm-under{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-family:"Special Elite","Courier New",monospace;color:#ffb48a;font-size:clamp(20px,5vw,30px);padding:16px;line-height:1.3}' +
  '.gm-pads{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(340px,86vw)}' +
  '.gm-pad{aspect-ratio:1;border:3px solid #000;background:var(--c);opacity:.35;cursor:pointer;transition:opacity .08s,transform .08s;font:inherit}' +
  '.gm-pad.lit{opacity:1;transform:scale(1.04);box-shadow:0 0 28px var(--c)}' +
  '.gm-pads.lock .gm-pad{cursor:default}' +
  '.gm-t{margin:0;font-size:15px;letter-spacing:.08em;text-align:center;min-height:1.4em;max-width:34ch}';
  var done = false;
  function inject() { if (done) return; done = true; var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  function shell(label, stat) {
    inject();
    var ov = document.createElement('div'); ov.className = 'gm-ov';
    ov.innerHTML = '<div class="gm-hud"><span>' + label + '</span><span>' + stat + '</span><button class="gm-x" type="button">leave</button></div>';
    document.body.appendChild(ov); return ov;
  }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function scratch(o) {
    o = o || {};
    return new Promise(function (resolve) {
      var ov = shell(o.label || 'wipe the smudge', 'clean <b class="p">0</b>%');
      var board = document.createElement('div'); board.className = 'gm-board';
      board.innerHTML = '<div class="gm-under">there you are.<br><small style="font-size:.55em;opacity:.7">(the smudge was a lie)</small></div><canvas></canvas>';
      var t = document.createElement('p'); t.className = 'gm-t'; t.textContent = 'rub it off with your finger or mouse.';
      ov.appendChild(board); ov.appendChild(t);
      var cv = board.querySelector('canvas'), ctx = cv.getContext('2d'), pEl = ov.querySelector('.p');
      var W = cv.width = 520, H = cv.height = 390;
      var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3b342c'); g.addColorStop(1, '#5a5043');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 160; i++) { ctx.fillStyle = 'rgba(' + (i % 2 ? '20,16,12' : '120,104,84') + ',' + (Math.random() * .25) + ')'; ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, 6 + Math.random() * 26, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(232,225,211,.55)'; ctx.font = '16px "Special Elite",monospace'; ctx.textAlign = 'center'; ctx.fillText('wipe me', W / 2, H / 2);
      var COLS = 26, ROWS = 20, seen = {}, count = 0, drawing = false, finished = false;
      function wipe(e) {
        var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
        ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
        for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
          var cx = Math.floor(x / W * COLS) + dx, cy = Math.floor(y / H * ROWS) + dy;
          if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) continue;
          var k = cx + ',' + cy; if (!seen[k]) { seen[k] = 1; count++; }
        }
        var pct = Math.min(100, Math.round(count / (COLS * ROWS) * 100 / .75)); pEl.textContent = pct;
        if (pct >= 100 && !finished) { finished = true; t.textContent = 'there you are.'; setTimeout(function () { end(true); }, calm ? 200 : 1100); }
      }
      cv.addEventListener('pointerdown', function (e) { drawing = true; cv.setPointerCapture(e.pointerId); wipe(e); });
      cv.addEventListener('pointermove', function (e) { if (drawing) wipe(e); });
      cv.addEventListener('pointerup', function () { drawing = false; });
      function end(v) { ov.remove(); removeEventListener('keydown', esc); resolve(v); }
      function esc(e) { if (e.key === 'Escape') end(false); }
      addEventListener('keydown', esc); ov.querySelector('.gm-x').onclick = function () { end(false); };
    });
  }

  var COLORS = ['#e5383b', '#f4d03f', '#3f8bff', '#4bb36b'], FREQ = [220, 277, 330, 415], AC;
  function beep(i) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = FREQ[i]; o.type = 'triangle'; g.gain.value = .12; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .3); o.stop(AC.currentTime + .32); } catch (e) {} }

  function memory(o) {
    o = o || {};
    var LEN = o.len || 6;
    return new Promise(function (resolve) {
      var ov = shell(o.label || 'the lock listens', 'round <b class="r">1</b> / ' + LEN);
      var t = document.createElement('p'); t.className = 'gm-t';
      var pads = document.createElement('div'); pads.className = 'gm-pads lock';
      COLORS.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'gm-pad'; b.style.setProperty('--c', c); b.setAttribute('aria-label', 'pad ' + (i + 1)); b.dataset.i = i; pads.appendChild(b); });
      ov.appendChild(pads); ov.appendChild(t);
      var rEl = ov.querySelector('.r'), seq = [], pos = 0, accepting = false, dead = false, timers = [];
      function later(f, ms) { timers.push(setTimeout(f, ms)); }
      function flash(i, ms) { var p = pads.children[i]; p.classList.add('lit'); beep(i); later(function () { p.classList.remove('lit'); }, ms); }
      function play() {
        accepting = false; pads.classList.add('lock'); t.textContent = 'listen.';
        var gap = calm ? 900 : 650;
        seq.forEach(function (n, k) { later(function () { flash(n, 380); }, 600 + k * gap); });
        later(function () { accepting = true; pos = 0; pads.classList.remove('lock'); t.textContent = 'your turn.'; }, 600 + seq.length * gap);
      }
      function next() { seq.push(Math.floor(Math.random() * 4)); rEl.textContent = seq.length; play(); }
      function restart() { seq = []; t.textContent = 'wrong. the lock starts over.'; later(next, 1200); }
      pads.addEventListener('click', function (e) {
        var b = e.target.closest('.gm-pad'); if (!b || !accepting) return;
        var i = +b.dataset.i; flash(i, 160);
        if (i !== seq[pos]) { accepting = false; pads.classList.add('lock'); restart(); return; }
        pos++;
        if (pos === seq.length) {
          accepting = false; pads.classList.add('lock');
          if (seq.length >= LEN) { t.textContent = 'click. the locker opens.'; later(function () { end(true); }, calm ? 200 : 1000); }
          else { t.textContent = 'good.'; later(next, 800); }
        }
      });
      function end(v) { dead = true; timers.forEach(clearTimeout); ov.remove(); removeEventListener('keydown', esc); resolve(v); }
      function esc(e) { if (e.key === 'Escape') end(false); }
      addEventListener('keydown', esc); ov.querySelector('.gm-x').onclick = function () { end(false); };
      t.textContent = 'repeat what the lock plays. ' + LEN + ' rounds.'; later(next, 1300);
    });
  }
  window.fireGame = { scratch: scratch, memory: memory };
})();
