/* animations.js: scroll reveals, counters, typing, pointer effects and canvases.
   Every loop stops when it is off screen, the tab is hidden, or the visitor
   prefers reduced motion. */
(function () {
  'use strict';

  const { config, find, findAll, reducedMotion } = window.Portfolio;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Scroll reveals and counters ---------- */
  // data-count="{60}–{70}%" animates each number in braces and keeps the rest
  function runCounter(element) {
    const template = element.dataset.count;
    const DURATION = 1500;
    const render = (progress) => {
      element.textContent = template.replace(/\{(\d+)\}/g, (match, target) => Math.round(target * progress));
    };
    if (reducedMotion()) { render(1); return; }

    const startedAt = performance.now();
    (function step(now) {
      const progress = Math.min(Math.max((now - startedAt) / DURATION, 0), 1);
      render(1 - Math.pow(1 - progress, 4));
      if (progress < 1) requestAnimationFrame(step);
    })(startedAt);
  }

  function initReveals() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.classList.add('is-visible');
        findAll('[data-count]', entry.target).forEach(runCounter);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    findAll('[data-reveal]').forEach((element) => observer.observe(element));
  }

  // Wraps each word of a text in a span, so words can animate one by one.
  // Highlighted parts (<em>) stay whole to keep their gradient intact.
  function splitWords(element, className) {
    let count = 0;
    const wrap = (content) => {
      const word = document.createElement('span');
      const inner = document.createElement('span');
      word.className = className;
      word.style.setProperty('--w', count++);
      inner.append(content);
      word.append(inner);
      return word;
    };
    [...element.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE) {
        const marker = document.createComment('');
        node.replaceWith(marker);
        marker.replaceWith(wrap(node));
        return;
      }
      node.replaceWith(...node.textContent.split(/(\s+)/).filter(Boolean)
        .map((part) => (part.trim() ? wrap(part) : part)));
    });
    return findAll(`.${className}`, element);
  }

  // Toggles .in-view so CSS loops only run in visible sections
  function initSectionActivity() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('in-view', entry.isIntersecting));
    });
    findAll('[data-section]').forEach((section) => observer.observe(section));
  }

  /* ---------- Scroll-linked UI ---------- */
  function initScrollEffects() {
    const progressBar = find('#scroll-progress');
    const header = find('#site-header');
    const backToTop = find('#back-to-top');
    const timeline = find('#timeline');
    const panel = find('#arch');
    const lead = find('.about__lead');
    const still = reducedMotion();
    const leadWords = lead && !still ? splitWords(lead, 'lead-word') : [];
    const clamp = (value) => Math.min(Math.max(value, 0), 1);
    let queued = false;

    function update() {
      queued = false;
      const scrollable = document.documentElement.scrollHeight - innerHeight;
      if (progressBar) progressBar.style.transform = `scaleX(${scrollable > 0 ? Math.min(scrollY / scrollable, 1) : 0})`;
      if (header) header.classList.toggle('is-scrolled', scrollY > 24);
      if (backToTop) backToTop.classList.toggle('is-visible', scrollY > innerHeight * 0.9);
      if (timeline) {
        const box = timeline.getBoundingClientRect();
        const progress = (innerHeight * 0.65 - box.top) / box.height;
        timeline.style.setProperty('--progress', clamp(progress).toFixed(3));
      }
      // The About sentence lights up word by word as it moves up the screen
      if (leadWords.length) {
        const progress = clamp((innerHeight * 0.88 - lead.getBoundingClientRect().top) / (innerHeight * 0.4));
        leadWords.forEach((word, index) => {
          word.style.opacity = (0.3 + 0.7 * clamp(progress * (leadWords.length + 5) / 5 - index / 5)).toFixed(2);
        });
      }
      // The architecture panel leans back, then stands up as it arrives.
      // Its heading is measured because the panel's own box changes while tilted.
      if (panel && !still) {
        const top = panel.previousElementSibling.getBoundingClientRect().bottom;
        const lean = clamp((top - innerHeight * 0.3) / (innerHeight * 0.65));
        const degrees = innerWidth < 768 ? 4 : 9;
        panel.style.transform = lean ? `perspective(1400px) rotateX(${(lean * degrees).toFixed(2)}deg) scale(${(1 - lean * 0.05).toFixed(3)})` : '';
      }
    }
    const queueUpdate = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    addEventListener('scroll', queueUpdate, { passive: true });
    addEventListener('resize', queueUpdate);
    update();
  }

  /* ---------- Typing effect ---------- */
  function initTyping() {
    const target = find('#typed-role');
    const roles = config.typedRoles;
    if (!target || !roles.length || reducedMotion()) return;

    let roleIndex = 0;
    let length = 0;
    let deleting = false;

    function tick() {
      const role = roles[roleIndex];
      length += deleting ? -1 : 1;
      target.textContent = role.slice(0, length);

      let delay = deleting ? 32 : 68;
      if (!deleting && length === role.length) { deleting = true; delay = 1900; }
      else if (deleting && length === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 320; }
      setTimeout(tick, delay);
    }
    target.textContent = '';
    setTimeout(tick, 900);
  }

  /* ---------- Pointer effects ---------- */
  function initPointerEffects() {
    if (!canHover || reducedMotion()) return;

    // Card borders light up near the pointer
    document.addEventListener('pointermove', (event) => {
      const card = event.target.closest && event.target.closest('.card');
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - box.left}px`);
      card.style.setProperty('--my', `${event.clientY - box.top}px`);
    }, { passive: true });

    // Soft glow that trails the cursor; its loop sleeps once it has caught up
    const glow = find('#cursor-glow');
    if (!glow) return;
    let targetX = 0, targetY = 0, x = 0, y = 0, running = false;

    function follow() {
      x += (targetX - x) * 0.14;
      y += (targetY - y) * 0.14;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      running = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.5;
      if (running) requestAnimationFrame(follow);
    }
    addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      glow.classList.add('is-on');
      if (!running) { running = true; requestAnimationFrame(follow); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
  }

  /* ---------- Canvas helper ----------
     Handles sizing, pixel density and pausing. draw(ctx, width, height, time) */
  function createCanvasLoop(canvas, { draw, onResize }) {
    const context = canvas.getContext('2d');
    if (!context) return;
    let width = 0, height = 0, visible = false, frame = 0;

    const render = (time) => {
      context.clearRect(0, 0, width, height);
      draw(context, width, height, time);
    };
    const loop = (time) => {
      frame = 0;
      render(time);
      schedule();
    };
    function schedule() {
      if (!frame && visible && !document.hidden && !reducedMotion()) frame = requestAnimationFrame(loop);
    }
    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (onResize) onResize(width, height);
      render(performance.now());
    }

    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(canvas);
    document.addEventListener('visibilitychange', schedule);
    document.addEventListener('themechange', () => render(performance.now()));
  }

  const isLight = () => document.documentElement.dataset.theme === 'light';

  /* ---------- Background particles ---------- */
  function initParticles() {
    const canvas = find('#particles');
    if (!canvas) return;
    let particles = [];

    createCanvasLoop(canvas, {
      onResize(width, height) {
        const count = Math.min(60, Math.round((width * height) / 26000));
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * width, y: Math.random() * height,
          speedX: (Math.random() - 0.5) * 0.14, speedY: -0.05 - Math.random() * 0.16,
          radius: 0.6 + Math.random() * 1.3, alpha: 0.15 + Math.random() * 0.4
        }));
      },
      draw(context, width, height) {
        context.fillStyle = isLight() ? '#4F46E5' : '#A5B4FC';
        particles.forEach((particle) => {
          particle.x = (particle.x + particle.speedX + width) % width;
          particle.y = (particle.y + particle.speedY + height) % height;
          context.globalAlpha = particle.alpha;
          context.beginPath();
          context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
          context.fill();
        });
        context.globalAlpha = 1;
      }
    });
  }

  /* ---------- Hero light ----------
     Only the background light follows the pointer; the photo stays still. */
  function initHeroLight() {
    const hero = find('#home');
    const aurora = find('#aurora');
    if (!hero || !aurora || !canHover || reducedMotion()) return;

    const shift = (x, y) => {
      aurora.style.setProperty('--px', x.toFixed(3));
      aurora.style.setProperty('--py', y.toFixed(3));
    };
    hero.addEventListener('pointermove', (event) => {
      shift(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => shift(0, 0));
  }

  if (!reducedMotion()) findAll('.section__title').forEach((title) => splitWords(title, 'word'));
  initReveals();
  initSectionActivity();
  initScrollEffects();
  initTyping();
  initPointerEffects();
  initParticles();
  initHeroLight();
})();
