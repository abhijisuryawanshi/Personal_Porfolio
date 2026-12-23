/* animations.js: scroll reveals, typing, pointer effects and canvases.
   Every loop stops when it is off screen, the tab is hidden, or the visitor
   prefers reduced motion. */
(function () {
  'use strict';

  const { config, find, findAll, reducedMotion } = window.Portfolio;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Scroll reveals ---------- */
  function initReveals() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.classList.add('is-visible');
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
    const entries = timeline ? findAll('.timeline__item', timeline) : [];
    const packet = document.createElement('li');
    let packetY = 0;
    if (timeline) {
      packet.className = 'timeline__packet';
      packet.setAttribute('aria-hidden', 'true');
      timeline.append(packet);
      timeline.classList.add('has-packet');
      new ResizeObserver(() => queueUpdate()).observe(timeline); // opening an entry moves the ones below
    }
    const panel = find('#arch');
    const lead = find('.experience__tagline');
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
        const y = clamp(progress) * (box.height - 28); // the line starts and ends 14px inside the list
        // An entry's dot sits 34px below its top; the packet starts 14px down
        const reached = entries.filter((entry) => progress > 0 && entry.offsetTop + 20 <= y);
        timeline.style.setProperty('--progress', clamp(progress).toFixed(3));
        if (y !== packetY) packet.classList.toggle('is-up', y < packetY);
        packetY = y;
        packet.style.transform = `translateY(${y.toFixed(1)}px)`;
        packet.style.opacity = progress > 0 ? 1 : 0;
        entries.forEach((entry, index) => {
          entry.classList.toggle('is-reached', index < reached.length);
          entry.classList.toggle('is-current', index === reached.length - 1);
        });
      }
      // The Experience tagline lights up word by word as it moves up the screen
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

  /* ---------- Numbers that count up ----------
     Every number in a result, like "60–70%", runs up from zero once it is on screen. */
  function initCounters() {
    if (reducedMotion()) return;
    const DURATION = 1300;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        const text = target.textContent;
        const startedAt = performance.now();
        target.style.minWidth = `${Math.ceil(target.getBoundingClientRect().width)}px`; // neighbours stay in place
        (function step(now) {
          const part = Math.min(1, Math.max(0, (now - startedAt) / DURATION));
          const eased = 1 - (1 - part) ** 3;
          target.textContent = part < 1 ? text.replace(/\d+/g, (number) => Math.round(number * eased)) : text;
          if (part < 1) requestAnimationFrame(step);
        })(startedAt);
      });
    }, { threshold: 0.6 });
    findAll('#projects-grid .impact dd, .entry__metric b').forEach((number) => observer.observe(number));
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

    // Card borders light up near the pointer, and the card tilts toward it
    const MAX_TILT = 7;
    document.addEventListener('pointermove', (event) => {
      const card = event.target.closest && event.target.closest('.card');
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - box.left}px`);
      card.style.setProperty('--my', `${event.clientY - box.top}px`);
      const tilt = MAX_TILT * Math.min(1, 380 / box.width); // wide cards turn less
      card.style.setProperty('--tilt-x', `${((0.5 - (event.clientY - box.top) / box.height) * tilt).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(((event.clientX - box.left) / box.width - 0.5) * tilt).toFixed(2)}deg`);
    }, { passive: true });

    // Magnetic buttons lean toward the pointer and spring back
    findAll('.hero__actions .btn, .social .icon-btn, .nav__resume, .form [type="submit"]').forEach((button) => {
      let box = null;
      button.addEventListener('pointerenter', () => { box = button.getBoundingClientRect(); }); // measured at rest
      button.addEventListener('pointermove', (event) => {
        if (!box) return;
        const pullX = ((event.clientX - box.left) / box.width - 0.5) * 16; // at most 8px, so neighbours never touch
        const pullY = ((event.clientY - box.top) / box.height - 0.5) * 12;
        button.style.translate = `${pullX.toFixed(1)}px ${pullY.toFixed(1)}px`;
      });
      button.addEventListener('pointerleave', () => { box = null; button.style.translate = ''; });
    });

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

  /* ---------- Click sparks ----------
     Every click or tap throws out a small burst of colored sparks. */
  function initSparks() {
    if (reducedMotion()) return;
    const COLORS = ['#22D3EE', '#818CF8', '#C084FC', '#F9C22E'];
    const COUNT = 12;

    document.addEventListener('click', (event) => {
      // Keyboard clicks have no position; typing and dialogs stay calm
      if (!event.detail || event.target.closest('input, textarea, label, dialog')) return;
      for (let index = 0; index < COUNT; index++) {
        const spark = document.createElement('span');
        const angle = (index / COUNT) * Math.PI * 2 + Math.random() * 0.4;
        const distance = 34 + Math.random() * 42;
        spark.className = 'spark';
        spark.style.cssText = `left:${event.clientX}px;top:${event.clientY}px;background:${COLORS[index % COLORS.length]}`;
        document.body.append(spark);
        spark.animate(
          [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`, opacity: 0.6 }],
          { duration: 520 + Math.random() * 220, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }
        ).onfinish = () => spark.remove();
      }
    });
  }

  /* ---------- Achievement confetti ----------
     Bursts from a card's emblem when it first arrives, and again on hover or tap. */
  function initAwards() {
    if (reducedMotion()) return;
    const COUNT = 22;
    const COOLDOWN = 1300;

    function celebrate(card) {
      const now = performance.now();
      const emblem = find('.award__emblem', card);
      if (!emblem || now - (card.lastBurst || -Infinity) < COOLDOWN) return;
      card.lastBurst = now;
      // The emblem's box is measured against the card, which may be tilted slightly
      const cardBox = card.getBoundingClientRect();
      const box = emblem.getBoundingClientRect();
      const x = box.left - cardBox.left + box.width / 2;
      const y = box.top - cardBox.top + box.height / 2;
      const colors = ['var(--rank-a)', 'var(--rank-b)', '#fff'];

      for (let index = 0; index < COUNT; index++) {
        const piece = document.createElement('span');
        const size = 6 + Math.random() * 9;
        const angle = Math.random() * Math.PI * 2;
        const reach = 45 + Math.random() * 85;
        const outX = Math.cos(angle) * reach;
        const outY = Math.sin(angle) * reach - 20;
        const turn = (Math.random() - 0.5) * 540;
        piece.className = `confetti${index % 3 ? ' confetti--star' : ''}`;
        piece.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${index % 3 ? size : size * 0.45}px;background:${colors[index % 3]}`;
        card.append(piece);
        piece.animate([
          { transform: 'scale(.2)', opacity: 1, easing: 'cubic-bezier(.1,.8,.3,1)' },
          { transform: `translate(${outX}px, ${outY}px) rotate(${turn / 2}deg)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
          { transform: `translate(${outX * 1.15}px, ${outY + 70}px) rotate(${turn}deg)`, opacity: 0 }
        ], { duration: 1100 + Math.random() * 600, fill: 'forwards' }).onfinish = () => piece.remove();
      }
    }

    const cards = findAll('.award');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        setTimeout(() => celebrate(target), 1300 + cards.indexOf(target) * 200); // once the emblem is drawn
      });
    }, { threshold: 0.6 });
    cards.forEach((card) => {
      observer.observe(card);
      card.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') celebrate(card); });
      card.addEventListener('click', () => celebrate(card));
    });
  }

  /* ---------- Contact paper plane ----------
     Moves one stop along its route for every completed field, then takes off when
     the message is handed over. main.js sends both events. */
  function initPlane() {
    const form = find('#contact-form');
    const flight = find('#flight');
    if (!form || !flight) return;
    const route = find('.flight__route', flight);
    const trail = find('.flight__trail', flight);
    const plane = find('.flight__plane', flight);
    const length = route.getTotalLength();
    const stops = [];
    let position = 0, target = 0, frame = 0, isFlying = false;

    function place() {
      const point = route.getPointAtLength(length * position);
      const before = route.getPointAtLength(Math.max(0, length * position - 2));
      const after = route.getPointAtLength(Math.min(length, length * position + 2));
      const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
      plane.setAttribute('transform', `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
      trail.style.strokeDashoffset = 1 - position;
    }
    function move() {
      const gap = target - position;
      position = Math.abs(gap) < 0.002 || reducedMotion() ? target : position + gap * 0.07;
      place();
      frame = position === target ? 0 : requestAnimationFrame(move);
    }
    const start = () => { if (!frame && !isFlying) frame = requestAnimationFrame(move); };

    form.addEventListener('formprogress', ({ detail: { done, total } }) => {
      while (stops.length < total) {
        const point = route.getPointAtLength(length * (stops.length + 1) / total);
        const stop = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        stop.setAttribute('class', 'flight__stop');
        stop.setAttribute('cx', point.x);
        stop.setAttribute('cy', point.y);
        stop.setAttribute('r', 4);
        plane.before(stop);
        stops.push(stop);
      }
      stops.forEach((stop, index) => stop.classList.toggle('is-done', index < done));
      flight.classList.toggle('is-ready', done === total);
      target = done / total;
      start();
    });

    form.addEventListener('messagesent', () => {
      if (isFlying || reducedMotion()) return;
      isFlying = true;
      cancelAnimationFrame(frame);
      frame = 0;
      position = 1;
      place();
      const { e: x, f: y } = plane.transform.baseVal.consolidate().matrix;
      const at = (offsetX, offsetY, turn, scale) => `translate(${x + offsetX}px, ${y + offsetY}px) rotate(${turn}deg) scale(${scale})`;
      trail.style.opacity = 0;
      // Dips, loops once and climbs away over the page
      plane.animate([
        { transform: at(0, 0, 10, 1), opacity: 1 },
        { transform: at(-26, 12, 24, 1.1), opacity: 1, offset: 0.16 },
        { transform: at(20, -24, -80, 1.3), opacity: 1, offset: 0.34 },
        { transform: at(-22, -62, -190, 1.4), opacity: 1, offset: 0.48 },
        { transform: at(-40, -26, -300, 1.4), opacity: 1, offset: 0.6 },
        { transform: at(20, -60, -390, 1.6), opacity: 1, offset: 0.74 },
        { transform: at(150, -260, -410, 0.6), opacity: 0 }
      ], { duration: 2300, easing: 'linear' }).onfinish = () => {
        isFlying = false;
        position = 0; // a new plane waits at the start, or returns to the completed stop
        place();
        trail.style.opacity = '';
        plane.animate([{ opacity: 0 }, { opacity: 1 }], 500);
        start();
      };
    });
    place();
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

    // A click pushes nearby particles away, like a small shockwave
    addEventListener('click', (event) => {
      if (!event.detail || reducedMotion()) return;
      const REACH = 260;
      particles.forEach((particle) => {
        const deltaX = particle.x - event.clientX;
        const deltaY = particle.y - event.clientY;
        const distance = Math.hypot(deltaX, deltaY) || 1;
        const force = Math.max(0, 1 - distance / REACH) * 9;
        particle.pushX += (deltaX / distance) * force;
        particle.pushY += (deltaY / distance) * force;
      });
    });

    createCanvasLoop(canvas, {
      onResize(width, height) {
        const count = Math.min(60, Math.round((width * height) / 26000));
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * width, y: Math.random() * height,
          speedX: (Math.random() - 0.5) * 0.14, speedY: -0.05 - Math.random() * 0.16,
          pushX: 0, pushY: 0,
          radius: 0.6 + Math.random() * 1.3, alpha: 0.15 + Math.random() * 0.4
        }));
      },
      draw(context, width, height) {
        context.fillStyle = isLight() ? '#4F46E5' : '#A5B4FC';
        particles.forEach((particle) => {
          particle.x = (particle.x + particle.speedX + particle.pushX + width) % width;
          particle.y = (particle.y + particle.speedY + particle.pushY + height) % height;
          particle.pushX *= 0.94;
          particle.pushY *= 0.94;
          context.globalAlpha = particle.alpha;
          context.beginPath();
          context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
          context.fill();
        });
        context.globalAlpha = 1;
      }
    });
  }

  /* ---------- Agent sphere ----------
     A turning 3D sphere of points around the photo, like a small world of knowledge.
     Glowing agents explore it on their own, light up what they are near and hand work
     to each other along arcs of light. The sphere leans toward the pointer, and a
     click or tap sends a wave across it. */
  function initSphere() {
    const canvas = find('#sphere');
    if (!canvas) return;
    const SCALE = 1.64;        // canvas size compared with the photo (style.css)
    const RADIUS = 1.45;       // sphere size, in photo radii
    const REACH = 0.42;        // how far an agent lights the points around it
    const HANDOFF_EVERY = 1500;
    const HANDOFF_TIME = 2400;
    const WAVE_TIME = 1900;
    const WAVE_EVERY = 7000;   // a soft wave now and then
    const TAU = Math.PI * 2;
    const POINTS = matchMedia('(min-width: 768px)').matches ? 340 : 230;

    // Points spread evenly over the sphere, each linked to its closest neighbors
    const points = Array.from({ length: POINTS }, (unused, index) => {
      const y = 1 - (2 * (index + 0.5)) / POINTS;
      const ring = Math.sqrt(1 - y * y);
      const angle = index * 2.39996;
      return { at: [Math.cos(angle) * ring, y, Math.sin(angle) * ring] };
    });
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const links = [];
    points.forEach((point, index) => {
      points.map((other, position) => [dot(point.at, other.at), position])
        .sort((a, b) => b[0] - a[0]).slice(1, 5)
        .forEach(([, position]) => { if (index < position) links.push([index, position]); });
    });

    // Each agent wanders along its own path. color: position in the color list
    const agents = [0, 1, 2, 3, 1, 2].map((color, index) => ({
      color, at: [0, 0, 1], start: index * 1.05, pace: (index % 2 ? -1 : 1) * (0.2 + index * 0.025), sway: 0.31 + index * 0.06, flare: 0
    }));
    let handoffs = [];         // { from, to, startedAt }
    let waves = [];            // { from: direction, size, startedAt }
    let nextHandoff = 0;
    let nextWave = performance.now() + 3000;
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };

    const sendWave = (angle, size) => {
      waves = [...waves.slice(-4), { from: [Math.cos(angle), Math.sin(angle), 0], size, startedAt: performance.now() }];
    };

    if (!reducedMotion()) {
      const locate = (event) => {
        const box = canvas.getBoundingClientRect();
        const radius = box.width / SCALE / 2;
        return [(event.clientX - box.left - box.width / 2) / radius, (event.clientY - box.top - box.height / 2) / radius];
      };
      addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const [x, y] = locate(event);
        lean.toX = Math.max(-1, Math.min(1, x / 4));
        lean.toY = Math.max(-1, Math.min(1, y / 4));
      }, { passive: true });
      addEventListener('click', (event) => {
        const [x, y] = locate(event);
        if (event.detail && Math.hypot(x, y) < 1.9) sendWave(Math.atan2(y, x), 1);
      });
    }

    // Turns a direction on the sphere to face the viewer. z: 1 is closest, -1 is farthest
    function turner(seconds) {
      const yaw = seconds * 0.16 + lean.x * 0.9;
      const pitch = 0.35 - lean.y * 0.7;
      const [cosY, sinY, cosP, sinP] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      return ([x, y, z]) => {
        const turnedX = x * cosY + z * sinY;
        const turnedZ = z * cosY - x * sinY;
        return [turnedX, y * cosP - turnedZ * sinP, y * sinP + turnedZ * cosP];
      };
    }

    // A point part of the way along the arc between two directions, lifted off the surface
    function along(a, b, part) {
      const angle = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) || 0.001;
      const [first, second] = [Math.sin((1 - part) * angle) / Math.sin(angle), Math.sin(part * angle) / Math.sin(angle)];
      const lift = 1 + Math.sin(part * Math.PI) * 0.02;
      return a.map((value, axis) => (value * first + b[axis] * second) * lift);
    }

    function advance(now, seconds) {
      lean.x += (lean.toX - lean.x) * 0.05;
      lean.y += (lean.toY - lean.y) * 0.05;
      waves = waves.filter((wave) => now - wave.startedAt < WAVE_TIME);
      handoffs = handoffs.filter((handoff) => now - handoff.startedAt < HANDOFF_TIME);
      agents.forEach((agent) => { agent.flare *= 0.96; });
      if (now > nextWave) {
        nextWave = now + WAVE_EVERY;
        sendWave(Math.random() * TAU, 0.6);
      }
      if (now > nextHandoff) {
        nextHandoff = now + HANDOFF_EVERY;
        // Pick a pair that is neither side by side nor on opposite sides
        const from = agents[Math.floor(Math.random() * agents.length)];
        const to = agents.filter((agent) => { const near = dot(from.at, agent.at); return agent !== from && near < 0.8 && near > -0.7; })[0];
        if (to) {
          handoffs.push({ from, to, startedAt: now });
          from.flare = 1;
        }
      }
      agents.forEach((agent) => place(agent, seconds));
    }
    function place(agent, seconds) {
      const around = agent.start * 1.9 + seconds * agent.pace;
      const up = Math.sin(agent.start * 2.3 + seconds * agent.sway) * 1.05;
      agent.at = [Math.cos(around) * Math.cos(up), Math.sin(up), Math.sin(around) * Math.cos(up)];
    }
    agents.forEach((agent) => place(agent, 0));

    createCanvasLoop(canvas, {
      draw(context, width, height, now) {
        const seconds = now / 1000;
        if (!reducedMotion()) advance(now, seconds);
        const light = isLight();
        const line = light ? '#4F46E5' : '#818CF8';
        const colors = light ? ['#0891B2', '#7C3AED', '#DB2777', '#4F46E5'] : ['#22D3EE', '#C084FC', '#F472B6', '#93C5FD'];
        const unit = (width / SCALE / 2) * RADIUS;
        const turn = turner(seconds);
        const depth = (z) => 0.35 + 0.65 * (z + 1) / 2; // the far side is fainter

        // Work out where every point is, and which agent or wave lights it
        points.forEach((point) => {
          const view = turn(point.at);
          let glow = 0;
          let color = 0;
          agents.forEach((agent) => {
            const away = Math.acos(Math.min(1, Math.max(-1, dot(point.at, agent.at)))) / REACH;
            const value = Math.exp(-away * away * 1.4) * (0.8 + agent.flare * 0.4);
            if (value > glow) { glow = value; color = agent.color; }
          });
          let push = 1;
          waves.forEach((wave) => {
            const age = (now - wave.startedAt) / WAVE_TIME;
            const offset = (Math.acos(Math.min(1, Math.max(-1, dot(view, wave.from)))) - age * Math.PI) / 0.28;
            const crest = Math.exp(-offset * offset) * (1 - age) * wave.size;
            push += crest * 0.1;
            glow = Math.max(glow, crest);
          });
          point.x = view[0] * unit * push;
          point.y = view[1] * unit * push;
          point.z = view[2];
          point.glow = Math.min(1, glow);
          point.color = color;
        });

        context.save();
        context.translate(width / 2, height / 2);
        context.lineCap = 'round';

        // The faint web first, in one go, then the lit connections
        context.strokeStyle = line;
        context.lineWidth = 0.8;
        context.globalAlpha = light ? 0.2 : 0.17;
        context.beginPath();
        links.forEach(([a, b]) => {
          context.moveTo(points[a].x, points[a].y);
          context.lineTo(points[b].x, points[b].y);
        });
        context.stroke();
        context.lineWidth = 1.3;
        links.forEach(([a, b]) => {
          const [from, to] = [points[a], points[b]];
          const glow = Math.min(from.glow, to.glow);
          if (glow < 0.08) return;
          context.globalAlpha = glow * 0.85 * depth(from.z);
          context.strokeStyle = colors[from.color];
          context.beginPath();
          context.moveTo(from.x, from.y);
          context.lineTo(to.x, to.y);
          context.stroke();
        });

        points.forEach(({ x, y, z, glow, color }) => {
          context.globalAlpha = (0.45 + glow * 0.55) * depth(z);
          context.fillStyle = glow > 0.12 ? colors[color] : line;
          context.beginPath();
          context.arc(x, y, (1.1 + glow * 1.7) * (0.75 + depth(z) * 0.45), 0, TAU);
          context.fill();
        });

        // Hand-offs: an arc of light opens between two agents, then fades
        handoffs.forEach(({ from, to, startedAt }) => {
          const age = (now - startedAt) / HANDOFF_TIME;
          const shown = 1 - (1 - Math.min(1, age / 0.4)) ** 3;
          if (age > 0.3) to.flare = Math.max(to.flare, 1 - age);
          const fade = Math.min(1, (1 - age) / 0.45);
          const spots = Array.from({ length: 25 }, (unused, index) => turn(along(from.at, to.at, (index / 24) * shown)));
          [[7, 0.16], [2, 0.95]].forEach(([thickness, alpha]) => {
            context.lineWidth = thickness;
            context.strokeStyle = colors[from.color];
            context.globalAlpha = alpha * fade * depth(spots[12][2]);
            context.beginPath();
            spots.forEach(([x, y]) => context.lineTo(x * unit, y * unit));
            context.stroke();
          });
        });

        // The agents: a bright core in a soft glow
        agents.forEach((agent) => {
          const [x, y, z] = turn(agent.at);
          const size = (0.7 + depth(z) * 0.5) * (1 + agent.flare * 0.35);
          context.fillStyle = colors[agent.color];
          [[15, 0.12], [9, 0.25], [4.6, 1]].forEach(([radius, alpha]) => {
            context.globalAlpha = alpha * depth(z);
            context.beginPath();
            context.arc(x * unit, y * unit, radius * size, 0, TAU);
            context.fill();
          });
          context.fillStyle = '#fff';
          context.globalAlpha = 0.9 * depth(z);
          context.beginPath();
          context.arc(x * unit, y * unit, 1.8 * size, 0, TAU);
          context.fill();
        });
        context.restore();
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
  initCounters();
  initPointerEffects();
  initSparks();
  initAwards();
  initPlane();
  initParticles();
  initSphere();
  initHeroLight();
})();
