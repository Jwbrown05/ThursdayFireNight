/* skull.js: a mean little mini-game shared by every page.
   skullGame({hits, time, label}) -> Promise<boolean>
   true  = caught it (or skipped after 3 failed tries)
   false = player left */
(function () {
  var css = '' +
  '.sk-ov{position:fixed;inset:0;z-index:2000;background:rgba(4,3,2,.96);color:#e8e1d3;font-family:"Silkscreen","Courier New",monospace;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair;overflow:hidden}' +
  '.sk-hud{position:absolute;left:0;right:0;top:0;padding:14px 16px;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between;font-size:12px;letter-spacing:.12em;text-transform:uppercase;z-index:2;pointer-events:none}' +
  '.sk-hud b{color:#d7e33b;font-weight:700}' +
  '.sk-bar{position:absolute;left:0;top:0;height:4px;background:#ff5a1f;width:100%;transform-origin:0 50%;z-index:3}' +
  '.sk-x{pointer-events:auto;background:#000;color:#e8e1d3;border:1px solid #6d5846;font:inherit;font-size:11px;letter-spacing:.1em;padding:7px 10px;cursor:pointer;text-transform:uppercase}' +
  '.sk-x:hover{background:#ff5a1f;color:#000}' +
  '.sk-skull{position:absolute;left:0;top:0;padding:0;margin:0;border:0;background:none;cursor:crosshair;filter:drop-shadow(0 0 14px rgba(255,90,31,.75));will-change:transform}' +
  '.sk-skull svg{display:block;width:100%;height:100%;pointer-events:none}' +
  '.sk-msg{position:absolute;inset:0;display:none;flex-direction:column;gap:16px;align-items:center;justify-content:center;text-align:center;padding:24px;z-index:4;background:rgba(4,3,2,.9)}' +
  '.sk-msg.on{display:flex}' +
  '.sk-msg p{margin:0;font-size:22px;letter-spacing:.06em;max-width:28ch;line-height:1.3;text-transform:none}' +
  '.sk-msg .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}' +
  '.sk-msg button{background:#ff5a1f;color:#000;border:0;font:inherit;font-size:13px;letter-spacing:.1em;text-transform:uppercase;padding:12px 18px;cursor:pointer}' +
  '.sk-msg button.alt{background:transparent;color:#e8e1d3;border:1px solid #6d5846}' +
  '.sk-msg button:hover{background:#d7e33b;color:#000}' +
  '@keyframes sk-flash{0%{background:rgba(255,90,31,.45)}100%{background:rgba(4,3,2,.96)}}' +
  '.sk-ov.miss{animation:sk-flash .25s}';
  var skullSvg = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3C17 3 7 13 7 27c0 8 4 14 9 17v10h7v-5h4v5h10v-5h4v5h7V44c5-3 9-9 9-17C57 13 47 3 32 3z" fill="#efe6cf" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="21.5" cy="28" rx="7" ry="8.5" fill="#0c0a09"/><ellipse cx="42.5" cy="28" rx="7" ry="8.5" fill="#0c0a09"/><path d="M32 36l-4.5 9h9z" fill="#0c0a09"/></svg>';
  var injected = false, fails = 0;

  function inject() {
    if (injected) return; injected = true;
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  }

  window.skullGame = function (opts) {
    inject();
    opts = opts || {};
    var need = opts.hits || 6, limit = (opts.time || 15) * 1000;
    var label = opts.label || 'catch the skull';
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    return new Promise(function (resolve) {
      var ov = document.createElement('div'); ov.className = 'sk-ov';
      ov.innerHTML = '<div class="sk-bar"></div><div class="sk-hud"><span>' + label + '</span><span>caught <b class="sk-n">0</b> / ' + need + '</span><button type="button" class="sk-x">leave</button></div>' +
        '<button type="button" class="sk-skull" aria-label="the skull. click it."></button>' +
        '<div class="sk-msg"><p class="sk-t"></p><div class="row"></div></div>';
      document.body.appendChild(ov);
      var skull = ov.querySelector('.sk-skull'), bar = ov.querySelector('.sk-bar'), nEl = ov.querySelector('.sk-n');
      var msg = ov.querySelector('.sk-msg'), msgT = ov.querySelector('.sk-t'), row = ov.querySelector('.row');
      skull.innerHTML = skullSvg;
      var W, H, size, x, y, ang, speed, hits, t0, last, raf, turnAt, blinkAt, running;
      function layout() { W = ov.clientWidth; H = ov.clientHeight; }
      function start() {
        layout(); hits = 0; nEl.textContent = '0'; msg.classList.remove('on'); running = true;
        size = calm ? 96 : 76; x = W / 2 - size / 2; y = H / 2 - size / 2;
        ang = Math.random() * 6.28; speed = calm ? 140 : 280;
        t0 = last = performance.now(); turnAt = t0 + 500; blinkAt = t0 + 2600;
        place(); raf = requestAnimationFrame(tick);
      }
      function place() { skull.style.width = size + 'px'; skull.style.height = size + 'px'; skull.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (Math.sin(performance.now() / 180) * 12) + 'deg)'; }
      function tick(now) {
        if (!running) return;
        var dt = Math.min(0.05, (now - last) / 1000); last = now;
        var left = limit - (now - t0);
        bar.style.transform = 'scaleX(' + Math.max(0, left / limit) + ')';
        if (left <= 0) return lose();
        if (now > turnAt) { ang += (Math.random() - .5) * 3.2; turnAt = now + 350 + Math.random() * 600; }
        if (!calm && hits >= 2 && now > blinkAt) { x = Math.random() * (W - size); y = 50 + Math.random() * (H - size - 50); blinkAt = now + 1500 + Math.random() * 1500; }
        x += Math.cos(ang) * speed * dt; y += Math.sin(ang) * speed * dt;
        if (x < 0) { x = 0; ang = Math.PI - ang; } if (x > W - size) { x = W - size; ang = Math.PI - ang; }
        if (y < 40) { y = 40; ang = -ang; } if (y > H - size) { y = H - size; ang = -ang; }
        place(); raf = requestAnimationFrame(tick);
      }
      function hit(e) {
        e.stopPropagation(); e.preventDefault();
        if (!running) return;
        hits++; nEl.textContent = hits;
        if (hits >= need) return win();
        size = Math.max(calm ? 60 : 38, size - (calm ? 4 : 5)); speed += calm ? 30 : 70; ang += Math.PI * (.6 + Math.random() * .8);
        t0 += 450;
      }
      function miss() { if (!running) return; t0 -= 900; ov.classList.remove('miss'); void ov.offsetWidth; ov.classList.add('miss'); }
      function end(text, buttons) {
        running = false; cancelAnimationFrame(raf);
        msgT.textContent = text; row.innerHTML = '';
        buttons.forEach(function (b) { var el = document.createElement('button'); el.type = 'button'; el.textContent = b.t; if (b.alt) el.className = 'alt'; el.onclick = b.f; row.appendChild(el); });
        msg.classList.add('on');
      }
      function close(v) { running = false; cancelAnimationFrame(raf); ov.remove(); document.removeEventListener('keydown', key); resolve(v); }
      function win() { fails = 0; end('got it.', [{ t: 'keep going', f: function () { close(true); } }]); }
      function lose() {
        fails++;
        var b = [{ t: 'try again', f: start }, { t: 'leave', alt: true, f: function () { close(false); } }];
        if (fails >= 3) b.push({ t: 'skip (cowards only)', alt: true, f: function () { fails = 0; close(true); } });
        end('it got away.', b);
      }
      function key(e) { if (e.key === 'Escape') close(false); }
      skull.addEventListener('pointerdown', hit);
      ov.addEventListener('pointerdown', function (e) { if (e.target === ov || e.target === ov.querySelector('.sk-hud')) miss(); });
      ov.querySelector('.sk-x').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      ov.querySelector('.sk-x').addEventListener('click', function () { close(false); });
      document.addEventListener('keydown', key);
      end('catch it ' + need + ' times. it gets faster. do not miss.', [{ t: 'start', f: start }, { t: 'leave', alt: true, f: function () { close(false); } }]);
    });
  };
})();
