// Video only for users without reduced motion; it never downloads otherwise.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var v = document.querySelector('.hero__video');
  v.src = 'video/nik-nak-hero-720.mp4';
  v.hidden = false;
  var p = v.play();
  if (p && p.catch) p.catch(function () {});
})();

// Lottie animations: player and JSON load only near the viewport, never with reduced motion.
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

  document.querySelectorAll('.lottie').forEach(function (box) {
    var visible = false, requested = false, ready = false, anim;

    function start() {
      anim = lottie.loadAnimation({
        container: box.querySelector('.lottie__anim'),
        renderer: 'svg',
        loop: true,
        autoplay: false,
        path: box.dataset.anim
      });
      anim.addEventListener('DOMLoaded', function () {
        ready = true;
        box.classList.add('lottie--ready');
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

// Previous works carousel (docs/plans/previous-works.md). Desktop only (from 1024 px);
// below that, and without JS, the games stay a plain list.
// Auto-advances; the current marker is the pause/play toggle; touch swipe snaps to whole slides.
(function () {
  var CAROUSEL_INTERVAL_MS = 10000;   // time on each slide
  var CAROUSEL_SLIDE_MS = 300;        // slide to a neighbour, marker click, swipe snap
  var CAROUSEL_REWIND_MS = 300;       // last slide back to the first (covers two slides)

  var section = document.querySelector('.works');
  if (!section) return;
  var viewport = section.querySelector('.works__viewport');
  var track = section.querySelector('.works__track');
  var slides = track.querySelectorAll('.work');
  var markerBox = section.querySelector('.works__markers');
  var markers = markerBox.querySelectorAll('button');
  var desktop = matchMedia('(min-width: 64em)');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var last = slides.length - 1;
  var active = false;                 // carousel set up (desktop width)
  var index = 0;
  var playing = false;                // the toggle
  var onScreen = !window.IntersectionObserver;
  var keyboardFocus = false;          // keyboard focus inside the current slide
  var timer;

  function setUp() {
    active = true;
    section.classList.add('works--js');
    markerBox.hidden = false;
    playing = !reduced.matches;       // reduced motion starts paused
    track.setAttribute('aria-live', 'off');
    moveTo(0, 0);
    schedule();
  }

  function takeDown() {
    active = false;
    clearTimeout(timer);
    section.classList.remove('works--js');
    markerBox.hidden = true;
    track.style.removeProperty('transform');
    track.style.removeProperty('--slide-time');
    track.removeAttribute('aria-live');
    slides.forEach(function (s) { s.inert = false; });
  }

  function moveTo(i, ms) {
    track.style.setProperty('--slide-time', (reduced.matches ? 0 : ms) + 'ms');
    track.style.transform = 'translateX(' + (-100 * i) + '%)';
    index = i;
    slides.forEach(function (s, n) { s.inert = n !== i; });
    update();
  }

  function update() {
    markers.forEach(function (m, n) {
      var title = slides[n].querySelector('.work__title').textContent;
      if (n === index) {
        m.setAttribute('aria-current', 'true');
        m.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' carousel (showing ' + title + ')');
      } else {
        m.removeAttribute('aria-current');
        m.setAttribute('aria-label', 'Show ' + title);
      }
    });
  }

  // Restarts the full interval whenever nothing holds it back.
  function schedule() {
    clearTimeout(timer);
    if (active && playing && onScreen && !keyboardFocus && !document.hidden) timer = setTimeout(next, CAROUSEL_INTERVAL_MS);
  }

  function next() {
    track.setAttribute('aria-live', 'off');   // no announcement on every auto-advance
    if (index === last) moveTo(0, CAROUSEL_REWIND_MS); else moveTo(index + 1, CAROUSEL_SLIDE_MS);
    schedule();
  }

  markers.forEach(function (m, n) {
    m.addEventListener('click', function () {
      if (!active) return;
      if (n === index) {
        playing = !playing;
        update();
      } else {
        playing = true;
        track.setAttribute('aria-live', 'polite');
        moveTo(n, CAROUSEL_SLIDE_MS);
      }
      schedule();
    });
  });

  // Pause while the keyboard is on the slide's button, or the slide would move away under it.
  track.addEventListener('focusin', function (e) {
    keyboardFocus = e.target.matches(':focus-visible');
    schedule();
  });
  track.addEventListener('focusout', function (e) {
    if (!track.contains(e.relatedTarget)) { keyboardFocus = false; schedule(); }
  });

  document.addEventListener('visibilitychange', schedule);

  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      // Off-screen slides would otherwise only load as they slide in.
      if (onScreen && active) slides.forEach(function (s) { s.querySelector('img').loading = 'eager'; });
      schedule();
    }).observe(section);
  }

  // Touch swipe: the track follows the finger, then snaps to the closest slide (one at most).
  // decided: undefined = no touch, null = not known yet, true = horizontal swipe, false = vertical scroll
  var startX, startY, dx, dragging, decided, dragged;
  viewport.addEventListener('pointerdown', function (e) {
    if (!active || e.pointerType !== 'touch' || !e.isPrimary) return;
    startX = e.clientX; startY = e.clientY; dx = 0;
    dragging = dragged = false;
    decided = null;
  });
  viewport.addEventListener('pointermove', function (e) {
    if (!active || e.pointerType !== 'touch' || decided === undefined || decided === false) return;
    var x = e.clientX - startX, y = e.clientY - startY;
    if (decided === null) {
      if (Math.abs(x) < 8 && Math.abs(y) < 8) return;   // still a tap
      decided = Math.abs(x) > Math.abs(y);
      if (!decided) return;                              // vertical: the page scrolls
      dragging = dragged = true;
      viewport.setPointerCapture(e.pointerId);
      clearTimeout(timer);
      track.style.setProperty('--slide-time', '0ms');
    }
    var w = viewport.clientWidth;
    dx = Math.max(-w, Math.min(w, x));
    if ((index === 0 && dx > 0) || (index === last && dx < 0)) dx /= 3;   // no wrap: held back at the ends
    track.style.transform = 'translateX(calc(' + (-100 * index) + '% + ' + dx + 'px))';
  });
  function release() {
    if (!dragging) { decided = undefined; return; }
    dragging = false; decided = undefined;
    if (!active) return;
    var target = Math.round(index - dx / viewport.clientWidth);
    target = Math.max(0, Math.min(last, Math.max(index - 1, Math.min(index + 1, target))));
    track.setAttribute('aria-live', playing ? 'off' : 'polite');
    moveTo(target, CAROUSEL_SLIDE_MS);
    schedule();
  }
  viewport.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', release);
  // A swipe that ends on the button must not open the link.
  viewport.addEventListener('click', function (e) {
    if (dragged) { e.preventDefault(); dragged = false; }
  }, true);

  // Set up or take down live when the window crosses the breakpoint (resize, tablet rotation).
  function onBreakpoint() { if (desktop.matches && !active) setUp(); else if (!desktop.matches && active) takeDown(); }
  desktop.addEventListener('change', onBreakpoint);
  onBreakpoint();
})();

// Service videos: popup on desktop, native fullscreen on mobile. Nothing downloads before a click.
(function () {
  var dialog = document.getElementById('video-dialog');
  var video = dialog.querySelector('video');
  var mobile = matchMedia('(pointer: coarse) and (max-width: 1023px)');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var DURATION = 500;
  var EASING = 'cubic-bezier(0.5, 1, 0.89, 1)';   // quadratic out
  var SCALE = 0.9;                // size when opening starts and closing ends
  var opener, opening, closing;   // the running animations, if any

  function animated() { return !reduced.matches && !mobile.matches && !!dialog.animate; }

  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement; }

  function open(link) {
    opener = link;
    video.preload = 'auto';        // buffers during the opening animation
    video.src = link.href;
    if (link.dataset.poster) video.poster = link.dataset.poster; else video.removeAttribute('poster');
    dialog.setAttribute('aria-label', link.dataset.video);
    dialog.showModal();
    if (animated()) {
      opening = dialog.animate(
        [{ transform: 'scale(' + SCALE + ')', opacity: 0.5 }, { transform: 'none', opacity: 1 }],
        { duration: DURATION, easing: EASING }
      );
      opening.onfinish = function () { opening = null; play(); };
    } else if (!reduced.matches) {
      play();
    }
    if (mobile.matches) goFullscreen();
  }

  // If the browser refuses (sound long after the click), the visitor presses play.
  function play() {
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  // Animated close. While still opening, it goes back from the current point in the time spent so far.
  function requestClose() {
    if (closing) return;
    video.pause();
    if (!animated()) { dialog.close(); return; }
    var now = getComputedStyle(dialog);
    var from = { transform: now.transform, opacity: now.opacity };
    var duration = opening ? opening.currentTime || 0 : DURATION;
    if (opening) { opening.cancel(); opening = null; }
    closing = dialog.animate(
      [from, { transform: 'scale(' + SCALE + ')', opacity: 0 }],
      { duration: duration, easing: EASING, fill: 'forwards' }
    );
    closing.onfinish = function () { dialog.close(); };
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

  dialog.querySelector('.video-dialog__close').addEventListener('click', requestClose);
  // Ignored while opening, so a double click on the service button does not close it.
  dialog.addEventListener('click', function (e) { if (e.target === dialog && !opening) requestClose(); });
  dialog.addEventListener('cancel', function (e) { e.preventDefault(); requestClose(); });   // Esc
  dialog.addEventListener('close', function () {
    if (opening) opening.cancel();
    if (closing) closing.cancel();
    opening = closing = null;
    video.pause();
    video.preload = 'none';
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
