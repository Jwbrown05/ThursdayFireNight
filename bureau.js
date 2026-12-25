/* bureau.js: builds the masthead, nav and footer shared by the bureau pages */
(function () {
  var page = document.body.getAttribute('data-page') || '';
  var seal = '<svg class="seal" viewBox="0 0 100 100" role="img" aria-label="Seal of the Thursday Fire Bureau of Investigation"><defs><path id="ring" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"/></defs>' +
    '<circle cx="50" cy="50" r="48" fill="#0b1f3a" stroke="#c9a227" stroke-width="3"/><circle cx="50" cy="50" r="28" fill="#102c52" stroke="#c9a227" stroke-width="1.5"/>' +
    '<text font-size="7.6" fill="#c9a227" font-family="Georgia,serif" font-weight="700" letter-spacing="1"><textPath href="#ring">THURSDAY FIRE BUREAU • OF INVESTIGATION •</textPath></text>' +
    '<path d="M50 28c4 10 15 14 15 28 0 9-7 16-15 16s-15-7-15-16c0-6 3-10 5-14 3 4 5 6 7 6-1-7 0-14 3-20z" fill="#ff5a1f"/><path d="M50 50c3 6 8 8 8 15 0 5-4 8-8 8s-8-3-8-8c0-4 2-6 3-9 2 2 3 3 4 3-1-4 0-6 1-9z" fill="#ffd36b"/></svg>';
  var links = [
    ['list', 'directory.html', 'Directory'],
    ['bureau', 'bureau.html', 'Most wanted'],
    ['vault', 'index.html?app=chat', 'Submit a tip (FireChat)'],
    ['sandwich', 'casino.html#sandwich', 'Project Sandwich'],
    ['casino', 'casino.html', 'Casino'],
    ['board', 'board.html#board-section', 'Missing persons']
  ];
  var nav = links.map(function (l) { return '<a href="' + l[1] + '"' + (l[0] === page ? ' aria-current="page"' : '') + '>' + l[2] + '</a>'; }).join('');
  var head = '<div class="fiction">fictional bureau. this is a party game. not affiliated with any real agency.</div>' +
    '<header class="mast"><div class="wrap">' + seal + '<div class="brand"><h1>Thursday Fire Bureau of Investigation</h1><p>Fidelity. Bravery. Thursday.</p></div></div></header>' +
    '<nav class="nav" aria-label="Bureau"><div class="wrap">' + nav + '</div></nav>';

  function num(k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }
  var id = ''; try { id = localStorage.getItem('fn_agent'); if (!id) { id = String(Math.floor(Math.random() * 9000) + 100).padStart(4, '0'); localStorage.setItem('fn_agent', id); } } catch (e) { id = '0000'; }
  var letters = 0; try { letters = Object.keys(JSON.parse(localStorage.getItem('fn_found') || '{}')).length; } catch (e) {}
  var locks = 0; try { locks = Object.keys(JSON.parse(localStorage.getItem('fn_locks') || '{}')).length; } catch (e) {}
  var clr = locks >= 4 ? 'CLASSIFIED' : locks >= 2 ? 'ELEVATED' : letters ? 'SUSPICIOUS' : 'OBSERVED';
  var strip = '<div class="agent"><div class="wrap"><b>AGENT ' + id + '</b><span>clearance: ' + clr + '</span><span>letters ' + letters + '/9</span><span>locks ' + locks + '/4</span><span>sandwiches ' + num('fn_sand') + '</span><span>tokens ' + num('fn_tokens') + '</span><em>this agent has been observed.</em></div></div>';
  document.body.insertAdjacentHTML('afterbegin', head);
  document.querySelector('nav.nav').insertAdjacentHTML('afterend', strip);
  document.body.insertAdjacentHTML('beforeend', '<footer class="site">Thursday Fire Bureau of Investigation &middot; case file TFN-0000 &middot; it is always thursday somewhere</footer>');
})();
