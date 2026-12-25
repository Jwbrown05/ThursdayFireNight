/* desk.js - makes every page feel like a program running on the old computer.
   Adds a taskbar with a window button; minimize / close (or "Show desktop") returns to the desktop (index.html).
   Also gives the whole site the old mouse cursor and old scrollbars. */
(function () {
  var cs = document.currentScript;
  var ROOT = cs && cs.src ? cs.src.split('?')[0].split('#')[0].replace(/[^\/]*$/, '') : '';
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var inJulian = /\/julian\//.test(location.pathname);
  var NAMES = { 'directory.html': 'The Directory', 'board.html': 'Missing Persons Board', 'bureau.html': 'Most Wanted', 'leads.html': 'Leads', 'casino.html': 'Lucky Ember Casino', 'crossword.html': 'The Riddle Room', 'cipher.html': 'The Cipher Desk', 'sandwich.html': 'Project Sandwich', 'slots.html': 'Skull Furnace', 'seats.html': 'Fire Ticket Office', 'mail.html': 'Fire Express', 'lost.html': 'Page Not Found' };
  var title = /\/shop\//.test(location.pathname) ? 'Pekatos Apparel' : inJulian ? 'Art by Julian' : (NAMES[file] || (document.title || 'Program').slice(0, 28));
  var css = '' +
    'html,body{cursor:url(img/cur-arrow.png) 0 0,default}' +
    'a,button,summary,select,label,[role=button],input[type=submit],input[type=button],input[type=checkbox],input[type=radio]{cursor:url(img/cur-hand.png) 6 0,pointer}' +
    'body.fd-wait,body.fd-wait *{cursor:url(img/cur-wait.png) 12 12,wait!important}' +
    '*{scrollbar-color:#c0c0c0 #e4e4e4}' +
    '::-webkit-scrollbar{width:16px;height:16px;background:repeating-conic-gradient(#e8e8e8 0 25%,#fff 0 50%) 0 0/4px 4px}' +
    '::-webkit-scrollbar-thumb{background:#c0c0c0;border:2px solid;border-color:#fff #404040 #404040 #fff}' +
    '::-webkit-scrollbar-button{background:#c0c0c0;border:2px solid;border-color:#fff #404040 #404040 #fff;width:16px;height:16px}' +
    '::-webkit-scrollbar-corner{background:#c0c0c0}' +
    'body{padding-bottom:38px!important;padding-top:30px!important}' +
    '.xbtn{top:44px!important}#reveal{padding-top:48px!important}' +
    '#fd-top{position:fixed;left:0;right:0;top:0;height:28px;z-index:2147483002;display:flex;align-items:center;gap:8px;padding:3px 4px 3px 8px;background:linear-gradient(90deg,#000080,#1084d0);color:#fff;font:700 12px Tahoma,Verdana,sans-serif;box-sizing:border-box;border-bottom:2px solid #fff;text-align:left;line-height:1.2;letter-spacing:0;text-transform:none}' +
    '#fd-top .fd-ic{width:14px;height:14px;border-radius:50%;background:#ffd23f;border:1px solid #000;flex:none}' +
    '#fd-top .fd-t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#fd-top button{width:22px;height:20px;padding:0;margin:0;display:inline-flex;align-items:center;justify-content:center;background:#c0c0c0;color:#000;font:700 13px/1 Arial,sans-serif;border:2px solid;border-color:#fff #404040 #404040 #fff;border-radius:0;cursor:url(img/cur-hand.png) 6 0,pointer;box-shadow:none;min-height:0}' +
    '#fd-top button:active{border-color:#404040 #fff #fff #404040}' +
    '#fd-top button:hover{background:#d8d8d8}' +
    '#fd-bar{position:fixed;left:0;right:0;bottom:0;height:34px;z-index:2147483000;display:flex;align-items:center;gap:6px;padding:2px 4px;background:#c0c0c0;border-top:2px solid #fff;font:12px Tahoma,Verdana,sans-serif;color:#000;box-sizing:border-box;text-align:left;line-height:1.2}' +
    '#fd-bar *{box-sizing:border-box;font-family:inherit}' +
    '#fd-bar button,#fd-bar .fd-b{font:12px Tahoma,Verdana,sans-serif;color:#000;background:#c0c0c0;border:2px solid;border-color:#fff #404040 #404040 #fff;padding:3px 10px;margin:0;border-radius:0;cursor:url(img/cur-hand.png) 6 0,pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;min-height:0;letter-spacing:0;text-transform:none;box-shadow:none;width:auto}' +
    '#fd-bar button:active{border-color:#404040 #fff #fff #404040}' +
    '#fd-start{font-weight:700}#fd-start i{width:14px;height:14px;display:block;background:conic-gradient(#e0561b 0 25%,#ffd23f 0 50%,#2fbf4a 0 75%,#1084d0 0);border:1px solid #000}' +
    '#fd-task{flex:1;max-width:340px;min-width:0;display:flex;align-items:center;gap:4px;padding:3px 4px 3px 10px;border:2px solid;border-color:#404040 #fff #fff #404040;background:repeating-conic-gradient(#e8e8e8 0 25%,#fff 0 50%) 0 0/4px 4px;font-weight:700}' +
    '#fd-task span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#fd-task button{padding:0 6px!important;font-size:11px!important;min-width:20px;justify-content:center}' +
    '#fd-tray{margin-left:auto;display:flex;gap:8px;align-items:center;padding:3px 10px;border:2px solid;border-color:#404040 #fff #fff #404040;white-space:nowrap}' +
    '#fd-menu{position:fixed;left:4px;bottom:36px;width:210px;z-index:2147483001;display:none;background:#c0c0c0;border:2px solid;border-color:#fff #404040 #404040 #fff;box-shadow:2px 2px 0 #000;font:13px Tahoma,Verdana,sans-serif}' +
    '#fd-menu.on{display:block}#fd-menu a{display:block;padding:7px 14px;color:#000;text-decoration:none;background:none}#fd-menu a:hover{background:#000080;color:#fff}#fd-menu hr{border:0;border-top:1px solid #808080;border-bottom:1px solid #fff;margin:2px 0}';
  css = css.replace(/url\(img\//g, 'url(' + ROOT + 'img/');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function toDesktop(e) {
    if (e) e.preventDefault();
    document.body.classList.add('fd-wait');
    setTimeout(function () { location.href = ROOT + 'index.html'; }, 320);
  }
  var bar = document.createElement('div'); bar.id = 'fd-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'taskbar');
  bar.innerHTML = '<button id="fd-start" type="button"><i></i>Start</button>' +
    '<button id="fd-desk" type="button" title="Show desktop">Desktop</button>' +
    '<div id="fd-task"><span></span><button id="fd-min" type="button" title="Minimize to desktop" aria-label="minimize to desktop">_</button><button id="fd-x" type="button" title="Close and go to desktop" aria-label="close and go to desktop">x</button></div>' +
    '<div id="fd-tray"><span id="fd-clk"></span></div>';
  bar.querySelector('#fd-task span').textContent = title;
  var top = document.createElement('div'); top.id = 'fd-top'; top.setAttribute('role', 'toolbar'); top.setAttribute('aria-label', 'window controls');
  top.innerHTML = '<span class="fd-ic"></span><span class="fd-t"></span><button type="button" id="fd-tmin" title="Minimize to desktop" aria-label="minimize to desktop">_</button><button type="button" id="fd-tx" title="Close and go to desktop" aria-label="close and go to desktop">X</button>';
  top.querySelector('.fd-t').textContent = title + ' - Thursday Fire Night';
  var menu = document.createElement('div'); menu.id = 'fd-menu';
  menu.innerHTML = '<a href="index.html">Desktop</a><hr><a href="directory.html">The Directory</a><a href="casino.html">Lucky Ember Casino</a><a href="board.html">Missing Persons</a><a href="casino.html#sandwich">Project Sandwich</a><a href="index.html?app=chat">FireChat</a><a href="mail.html">Fire Express (Email)</a><a href="julian/index.html">Art by Julian</a><a href="shop/index.html">Pekatos Apparel</a>';
  menu.innerHTML = menu.innerHTML.replace(/href="(?!https?:)/g, 'href="' + ROOT);
  function mount() {
    document.body.appendChild(top); document.body.appendChild(bar); document.body.appendChild(menu);
    top.querySelector('#fd-tmin').addEventListener('click', toDesktop);
    top.querySelector('#fd-tx').addEventListener('click', toDesktop);
    bar.querySelector('#fd-desk').addEventListener('click', toDesktop);
    bar.querySelector('#fd-min').addEventListener('click', toDesktop);
    bar.querySelector('#fd-x').addEventListener('click', toDesktop);
    bar.querySelector('#fd-start').addEventListener('click', function (e) { e.stopPropagation(); menu.classList.toggle('on'); });
    document.addEventListener('click', function () { menu.classList.remove('on'); });
    function clk() { bar.querySelector('#fd-clk').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
    clk(); setInterval(clk, 20000);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
