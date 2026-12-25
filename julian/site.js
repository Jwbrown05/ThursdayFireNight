// Shared bits: header, sidebar, footer, and the countdown math.
(function () {
  var LOTS = window.LOTS, CATS = window.CATS, IG = window.IG;

  function money(n) { return 'US $' + Number(n).toFixed(2); }

  // Every item "closes" on a Thursday at 8:00 PM your time. Always the next one, so nothing ever expires.
  function endOf(lot) {
    var d = new Date();
    d.setHours(20, lot.id, 0, 0);
    var add = (4 - d.getDay() + 7) % 7;
    d.setDate(d.getDate() + add);
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 7);
    return d;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function left(ms, secs) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    return d + 'd ' + pad(h) + 'h ' + pad(m) + 'm' + (secs ? ' ' + pad(s) + 's' : '');
  }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function endText(d) {
    var h = d.getHours() % 12 || 12;
    return DAYS[d.getDay()] + ', ' + MONS[d.getMonth()] + ' ' + d.getDate() + ' ' + h + ':' + pad(d.getMinutes()) + ' PM';
  }
  function count(cat) {
    return LOTS.filter(function (l) { return !cat || l.cat === cat; }).length;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function header() {
    var el = document.getElementById('hdr');
    if (!el) return;
    el.innerHTML =
      '<div class="top wrap">' +
        '<a class="logo" href="index.html" aria-label="Art by Julian, home">' +
          '<span style="color:#cc0000">A</span><span style="color:#0033cc">r</span><span style="color:#e5a400">t</span> ' +
          '<small>by</small> ' +
          '<span style="color:#009933">J</span><span style="color:#cc0000">u</span><span style="color:#0033cc">l</span><span style="color:#e5a400">i</span><span style="color:#009933">a</span><span style="color:#cc0000">n</span>' +
        '</a>' +
        '<div class="slogan">The Web\u2019s Friendliest Pottery Auction<br><span class="blink">NEW!</span> Now with ' + LOTS.length + ' items</div>' +
      '</div>' +
      '<div class="navbar"><div class="wrap">' +
        '<a href="index.html">Home</a> | <a href="index.html#all">Browse</a> | <a href="index.html#cat-pottery">Pottery</a> | ' +
        '<a href="index.html#cat-photo">Photos</a> | <a href="seller.html">Seller Info</a> | ' +
        '<a href="../shop/index.html">Pekatos Apparel</a> | ' +
        '<a href="' + IG + '" target="_blank" rel="noopener">Contact (Instagram)</a>' +
      '</div></div>';
  }

  function sidebar(active) {
    var el = document.getElementById('side');
    if (!el) return;
    var h = '<div class="box"><h3>Categories</h3><ul class="cats">';
    h += '<li><a href="index.html#all"' + (active === 'all' ? ' class="on"' : '') + '>All Items</a> <span>(' + count() + ')</span></li>';
    Object.keys(CATS).forEach(function (k) {
      h += '<li><a href="index.html#cat-' + k + '"' + (active === k ? ' class="on"' : '') + '>' + esc(CATS[k]) + '</a> <span>(' + count(k) + ')</span></li>';
    });
    h += '</ul></div>';
    h += '<div class="box"><h3>Meet the Seller</h3><div class="pad center">' +
      '<a href="seller.html"><img class="avatar" src="img/seller_t.jpg" alt="Julian standing in front of the Thursday Fire Night wall"></a>' +
      '<div><b>julian</b></div>' +
      '<div class="small">Items for sale: ' + LOTS.length + '</div>' +
      '<div class="small"><a href="seller.html">About the seller</a><br><a href="' + IG + '" target="_blank" rel="noopener">Seller\u2019s Instagram</a></div>' +
      '</div></div>';
    h += '<div class="box"><h3>Paid Advertisement</h3><div class="pad center small">' +
      '<a href="../shop/index.html"><b>Pekatos Apparel Co.</b></a><br>The seller has been asked not to comment on the shirts.</div></div>';
    h += '<div class="box"><h3>How Bidding Works</h3><ol class="how">' +
      '<li>Pick something.</li><li>Click <b>Place Bid</b>.</li><li>Send the seller your bid on Instagram.</li><li>Highest bid at closing wins.</li></ol></div>';
    el.innerHTML = h;
  }

  function footer() {
    var el = document.getElementById('ftr');
    if (!el) return;
    var visits = 1;
    try {
      visits = (parseInt(localStorage.getItem('abj_visits'), 10) || 0) + 1;
      localStorage.setItem('abj_visits', String(visits));
    } catch (e) {}
    var digits = String(visits);
    while (digits.length < 5) digits = '0' + digits;
    var boxes = digits.split('').map(function (c) { return '<b>' + c + '</b>'; }).join('');
    el.innerHTML =
      '<div class="wrap foot">' +
        '<div class="construction">THIS SITE IS PERPETUALLY UNDER CONSTRUCTION</div>' +
        '<p><a href="index.html">Home</a> | <a href="seller.html">Seller Info</a> | <a href="' + IG + '" target="_blank" rel="noopener">Instagram</a></p>' +
        '<p>Your visits: <span class="ctr">' + boxes + '</span></p>' +
        '<p class="small">Best viewed in any browser, at any size, by anyone.<br>' +
        'Copyright \u00a9 2026 Art by Julian. All rights reserved. All art is the property of the seller until a bid says otherwise.<br>' +
        'Advertisements courtesy of The Weekly Weirdo. We do not endorse Future Tobacco.</p>' +
      '</div>';
  }

  window.Site = { money: money, endOf: endOf, left: left, endText: endText, esc: esc, header: header, sidebar: sidebar, footer: footer, count: count };
})();
