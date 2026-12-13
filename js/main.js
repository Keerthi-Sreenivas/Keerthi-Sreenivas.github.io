// Minimal JS - no heavy frameworks needed
(function () {
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Posts carousel: shows one post, holds it, then slides to the next.
  var SLIDE_MS = 5000;
  document.querySelectorAll('.carousel').forEach(function (root) {
    var track = root.querySelector('.carousel-track');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.carousel-slide'));
    var dotsBox = root.querySelector('.carousel-dots');
    var bar = root.querySelector('.carousel-progress span');
    var toggle = root.querySelector('[data-action="toggle"]');
    if (!track || slides.length < 2) return;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var index = 0;
    var timer = null;
    var userPaused = reduceMotion; // reduced-motion users start paused
    var hoverPaused = false;
    root.style.setProperty('--slide-ms', SLIDE_MS + 'ms');

    var dots = slides.map(function (slide, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Show post ' + (i + 1));
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
      return b;
    });

    function restartBar() {
      bar.classList.remove('run');
      void bar.offsetWidth; // restart the CSS transition
      if (!userPaused && !hoverPaused) bar.classList.add('run');
    }

    function schedule() {
      clearTimeout(timer);
      restartBar();
      if (userPaused || hoverPaused || document.hidden) return;
      timer = setTimeout(function () { go(index + 1); }, SLIDE_MS);
    }

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * index) + '%)';
      slides.forEach(function (s, n) {
        var active = n === index;
        s.toggleAttribute('inert', !active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
        dots[n].setAttribute('aria-selected', active ? 'true' : 'false');
      });
      schedule();
    }

    function setPaused(p) {
      userPaused = p;
      toggle.textContent = p ? 'play' : 'pause';
      toggle.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
      schedule();
    }

    root.querySelector('[data-action="prev"]').addEventListener('click', function () { go(index - 1); });
    root.querySelector('[data-action="next"]').addEventListener('click', function () { go(index + 1); });
    toggle.addEventListener('click', function () { setPaused(!userPaused); });

    // Hold the frame while someone is reading or using it
    root.addEventListener('mouseenter', function () { hoverPaused = true; schedule(); });
    root.addEventListener('mouseleave', function () { hoverPaused = false; schedule(); });
    root.addEventListener('focusin', function () { hoverPaused = true; schedule(); });
    root.addEventListener('focusout', function (e) {
      if (!root.contains(e.relatedTarget)) { hoverPaused = false; schedule(); }
    });
    document.addEventListener('visibilitychange', schedule);

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });

    // Swipe on touch screens
    var startX = null;
    root.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    setPaused(userPaused);
    go(0);
  });
})();
