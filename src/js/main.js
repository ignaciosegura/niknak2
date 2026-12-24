// Video only for users without reduced motion; it never downloads otherwise.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var v = document.querySelector('.hero__video');
  v.src = 'video/nik-nak-hero-720.mp4';
  v.hidden = false;
  var p = v.play();
  if (p && p.catch) p.catch(function () {});
})();

// Animated speakers: player and JSON load only near the viewport, never with reduced motion.
// The static image stays until the animation has rendered (and if anything fails).
// data-frame is the frame that matches the static image.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  var player;

  function loadPlayer(done) {
    if (!player) {
      player = document.createElement('script');
      player.src = 'js/lottie_light.min.js';
      document.head.appendChild(player);
    }
    if (window.lottie) done(); else player.addEventListener('load', done);
  }

  document.querySelectorAll('.speaker').forEach(function (box) {
    var visible = false, requested = false, ready = false, anim;

    function start() {
      anim = lottie.loadAnimation({
        container: box.querySelector('.speaker__anim'),
        renderer: 'svg',
        loop: true,
        autoplay: false,
        path: box.dataset.anim
      });
      anim.addEventListener('DOMLoaded', function () {
        ready = true;
        box.classList.add('speaker--ready');
        anim.goToAndStop(Number(box.dataset.frame), true);
        if (visible) anim.play();
      });
    }

    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible && !requested) { requested = true; loadPlayer(start); }
      if (ready) { if (visible) anim.play(); else anim.pause(); }
    }, { rootMargin: '100px' }).observe(box);
  });
})();

// Service videos: popup on desktop, native fullscreen on mobile. Nothing downloads before a click.
(function () {
  var dialog = document.getElementById('video-dialog');
  var video = dialog.querySelector('video');
  var mobile = matchMedia('(pointer: coarse) and (max-width: 1023px)');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var opener;

  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement; }

  function open(link) {
    opener = link;
    video.src = link.href;
    if (link.dataset.poster) video.poster = link.dataset.poster; else video.removeAttribute('poster');
    dialog.setAttribute('aria-label', link.dataset.video);
    dialog.showModal();
    if (!reduced.matches) {
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    if (mobile.matches) goFullscreen();
  }

  function goFullscreen() {
    if (video.requestFullscreen) {
      video.requestFullscreen().then(function () {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
      }).catch(function () {});
    } else if (video.webkitEnterFullscreen) {
      // iPhone Safari: needs metadata; cannot force landscape.
      var enter = function () { try { video.webkitEnterFullscreen(); } catch (e) {} };
      if (video.readyState >= 1) enter(); else video.addEventListener('loadedmetadata', enter, { once: true });
    }
  }

  document.querySelectorAll('a[data-video]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(a); });
  });

  dialog.querySelector('.video-dialog__close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', function () {
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (fsElement() && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    if (opener) opener.focus();
  });

  // Leaving fullscreen on mobile closes the popup.
  function leftFullscreen() { if (mobile.matches && dialog.open && !fsElement()) dialog.close(); }
  document.addEventListener('fullscreenchange', leftFullscreen);
  video.addEventListener('webkitendfullscreen', function () { if (mobile.matches && dialog.open) dialog.close(); });

  // One thing plays at a time (audio reels and service videos).
  document.addEventListener('play', function (e) {
    document.querySelectorAll('audio, video.video-dialog__video').forEach(function (m) {
      if (m !== e.target && !m.paused) m.pause();
    });
  }, true);
})();
