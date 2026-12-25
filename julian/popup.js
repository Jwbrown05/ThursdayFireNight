// Click-anywhere ad popup + sounds. Ported from the Weekly Weirdo website (PopUp.js).
// Click anywhere  -> a random ad opens.
// x               -> closes the ad and stops the sound.
// "Dismiss Offer" -> does NOT dismiss anything, it plays a random sound. (Same as Weekly Weirdo.)
(function () {
  var ADS = ['ads/ABC.jpg', 'ads/Ad1.png', 'ads/Ad2.png', 'ads/Ad3.png', 'ads/Ad4.png', 'ads/Ad5.png', 'ads/Ad6.png'];
  // Original odds: ABC.jpg 14%, each of the six Ads 15%
  var AD_ODDS = [0.14, 0.15, 0.15, 0.15, 0.15, 0.15, 0.11];
  var SOUNDS = ['audio/ABC.mp3', 'audio/Audio.mp3'];
  for (var i = 2; i <= 19; i++) SOUNDS.push('audio/Audio' + i + '.mp3');

  var soundOn = true;
  try { if (localStorage.getItem('abj_sound') === 'off') soundOn = false; } catch (e) {}

  var box = document.createElement('div');
  box.id = 'popUp';
  box.className = 'popUp';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Advertisement');
  box.innerHTML =
    '<button type="button" id="closeButton" aria-label="Close advertisement">&times;</button>' +
    '<div class="adtag">ADVERTISEMENT</div>' +
    '<img src="ads/ABC.jpg" alt="Advertisement">' +
    '<audio id="popUpAudio" preload="none"></audio>' +
    '<button type="button" id="dismissButton">Dismiss Offer</button>';
  document.body.appendChild(box);

  var img = box.querySelector('img');
  var audio = box.querySelector('audio');

  function pickAd() {
    var r = Math.random(), sum = 0;
    for (var i = 0; i < ADS.length; i++) {
      sum += AD_ODDS[i];
      if (r < sum) return ADS[i];
    }
    return ADS[ADS.length - 1];
  }

  function openPopUp() {
    img.src = pickAd();
    box.style.display = 'block';
  }

  function closePopUp() {
    box.style.display = 'none';
    try { audio.pause(); } catch (e) {}
  }

  function playAudio() {
    if (!soundOn) return;
    audio.src = SOUNDS[Math.floor(Math.random() * SOUNDS.length)];
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }

  document.addEventListener('click', function () { openPopUp(); });
  box.addEventListener('click', function (e) { e.stopPropagation(); });
  box.querySelector('#closeButton').addEventListener('click', closePopUp);
  box.querySelector('#dismissButton').addEventListener('click', playAudio);

  // Small mute switch so people can survive the 4-minute songs. It never opens an ad.
  var sw = document.createElement('button');
  sw.type = 'button';
  sw.id = 'soundSwitch';
  sw.className = 'nopop';
  function paint() { sw.textContent = 'Ad sound: ' + (soundOn ? 'ON' : 'OFF'); }
  paint();
  sw.addEventListener('click', function (e) {
    e.stopPropagation();
    soundOn = !soundOn;
    try { localStorage.setItem('abj_sound', soundOn ? 'on' : 'off'); } catch (err) {}
    if (!soundOn) { try { audio.pause(); } catch (err2) {} }
    paint();
  });
  document.body.appendChild(sw);

  window.AdPopup = { open: openPopUp, close: closePopUp, play: playAudio };
})();
