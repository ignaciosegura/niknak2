// Screens side by side: links to another screen slide the strip sideways.
// Without this script the screens stack vertically and the links are plain anchors.
(function () {
  var view = document.querySelector('.screens');
  var strip = view.querySelector('.screens__strip');
  var screens = Array.from(strip.children);

  function indexFromAddress() {
    var id = location.hash.slice(1);
    return Math.max(0, screens.findIndex(function (s) { return s.id === id; }));
  }

  function show(index) {
    strip.style.transform = 'translateX(' + index * -100 + '%)';
    screens.forEach(function (s, i) { s.inert = i !== index; });
    view.scrollLeft = 0;            // browsers without overflow: clip may scroll to the #name
  }

  function slideTo(index) {
    if (!screens[index].inert) return;
    screens[index].scrollTop = 0;
    show(index);
    screens[index].querySelector('.title').focus({ preventScroll: true });
  }

  document.documentElement.classList.add('js');
  show(indexFromAddress());
  strip.getBoundingClientRect();    // apply the first position before transitions are on
  strip.classList.add('screens__strip--live');

  strip.addEventListener('click', function (e) {
    var link = e.target.closest('a.go');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var index = screens.findIndex(function (s) { return '#' + s.id === link.hash; });
    if (index < 0) return;
    e.preventDefault();
    if (strip.getAnimations().length) return;   // still sliding
    history.pushState(null, '', link.hash);
    slideTo(index);
  });

  // Back, Forward and a #name typed in the address bar
  addEventListener('popstate', function () { slideTo(indexFromAddress()); });
})();

// Speaker animation: loads only when its screen shows, never with reduced motion, and pauses
// when the screen slides away. The static image stays until the animation has rendered (and if
// anything fails). data-frame is the frame that matches the static image.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  var box = document.querySelector('.intro__speaker');
  var visible = false, requested = false, ready = false, anim;

  function start() {
    anim = lottie.loadAnimation({
      container: box.querySelector('.intro__anim'),
      renderer: 'svg',
      loop: true,
      autoplay: false,
      path: box.dataset.anim
    });
    anim.addEventListener('DOMLoaded', function () {
      ready = true;
      box.classList.add('intro__speaker--ready');
      anim.goToAndStop(Number(box.dataset.frame), true);
      if (visible) anim.play();
    });
  }

  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible && !requested) {
      requested = true;
      var player = document.createElement('script');
      player.src = '../js/lottie_light.min.js';
      player.addEventListener('load', start);
      document.head.appendChild(player);
    }
    if (ready) { if (visible) anim.play(); else anim.pause(); }
  }).observe(box);
})();
