/* stack.js: interactive honeycomb of the tech stack.
   Tiles swell and light up near the pointer, ripple on click, and show which
   projects use the chosen technology. Loads after projects.js. */
(function () {
  'use strict';

  const { find, escapeHtml, icon, reducedMotion, projects = [] } = window.Portfolio;

  const GROUPS = {
    frontend: { tone: 'cyan' },
    backend: { tone: 'indigo' },
    ai: { tone: 'purple' },
    data: { tone: 'cyan' },
    cloud: { tone: 'indigo' }
  };

  /* EDIT ME: one entry per tile, placed left to right, top to bottom.
     note: one sentence about how you use it. projects: ids from projects.js, optional. */
  const RAG = 'rag-support-assistant';
  const AGENTS = 'plexos-multi-agent';
  const CLONING = 'artifact-cloning';
  const QUERYING = 'solution-querying';
  const CHAT = 'conversational-agent';
  const PLATFORM = 'plexos-intelligence';
  const LANGUAGE = 'plexos-language-assistant';
  const REALTIME = 'real-time-interfaces';
  const LIBRARY = 'component-library';
  const GRID = 'grid-optimization';
  const TECHNOLOGIES = [
    { name: 'Java', icon: 'java', group: 'backend', note: 'A core backend language for me, used for services that need to be dependable and easy to maintain.' },
    { name: 'React', icon: 'react', group: 'frontend', projects: [REALTIME, GRID], note: 'Used for live analytics dashboards and data grids that stay fast at scale.' },
    { name: 'Spring Boot', icon: 'spring', group: 'backend', note: 'How I structure Java services: clean REST endpoints, clear layers and production-ready defaults.' },
    { name: 'Vue.js', icon: 'vue', group: 'frontend', projects: [LIBRARY, GRID, REALTIME, PLATFORM], note: 'Used at Energy Exemplar for a shared component library, large data grids and AI interfaces.' },
    { name: 'LangChain', icon: 'chain', group: 'ai', projects: [PLATFORM], note: 'Building blocks for LLM applications: prompts, retrievers and tool integrations.' },
    { name: 'TypeScript', icon: 'ts', group: 'frontend', note: 'Typed contracts between interface and API, so mistakes surface before release.' },
    { name: 'Docker', icon: 'docker', group: 'cloud', note: 'Consistent, repeatable environments from my laptop to the cloud.' },
    { name: 'Node.js', icon: 'node', group: 'backend', note: 'Lightweight JavaScript services and APIs, together with Express.js.' },
    { name: 'Kafka', icon: 'kafka', group: 'cloud', note: 'Event streaming for systems where services react to changes instead of polling for them.' },

    { name: 'WebSockets', icon: 'socket', group: 'frontend', projects: [REALTIME], note: 'Keeps analytics dashboards and notifications up to date the moment something changes.' },
    { name: 'Python', icon: 'python', group: 'backend', projects: [PLATFORM, LANGUAGE, AGENTS, RAG], note: 'The main language behind my production AI assistants and retrieval pipelines.' },
    { name: 'FastAPI', icon: 'bolt', group: 'backend', projects: [PLATFORM, LANGUAGE, AGENTS, RAG, CHAT], note: 'Serves my AI agents, from validating requests to streaming answers back as they are written.' },
    { name: 'LangGraph', icon: 'graph', group: 'ai', projects: [PLATFORM, LANGUAGE, AGENTS, RAG, CHAT], note: 'Orchestrates my agents as graphs with shared state, checkpoints and human approvals.' },
    { name: 'Claude Agent SDK', icon: 'burst', group: 'ai', projects: [PLATFORM, AGENTS], note: 'Powers specialized agents that plan, call tools and complete multi-step tasks.' },
    { name: 'Azure', icon: 'azure', group: 'cloud', projects: [AGENTS, RAG, CLONING], note: 'The cloud behind my enterprise work, from storage and messaging to running AI agents.' },
    { name: '.NET', icon: 'dotnet', group: 'backend', projects: [PLATFORM, CLONING, QUERYING], note: 'Behind distributed cloning workflows and solution queries with 90% faster time to first byte.' },
    { name: 'Redis', icon: 'redis', group: 'data', note: 'Fast in-memory caching that keeps response times low and takes load off the database.' },

    { name: 'MCP', icon: 'plug', group: 'ai', projects: [PLATFORM], note: 'Gives AI agents 150+ capabilities through one standard, reusable interface.' },
    { name: 'ChromaDB', icon: 'chroma', group: 'data', projects: [CHAT], note: 'Vector storage that lets a conversational agent find context by meaning.' },
    { name: 'SQLite', icon: 'feather', group: 'data', projects: [RAG, AGENTS], note: 'FTS5 keyword search and sqlite-vec embeddings side by side, for compact hybrid retrieval.' },
    { name: 'DeepAgents', icon: 'layers', group: 'ai', projects: [PLATFORM, AGENTS, RAG], note: 'Multi-agent orchestration for assistants that split complex work between specialists.' },
    { name: 'PostgreSQL', icon: 'db', group: 'data', projects: [PLATFORM, AGENTS], note: 'Stores agent conversations and checkpoints, so long-running work can be resumed.' },
    { name: 'AKS', icon: 'helm', group: 'cloud', projects: [PLATFORM, AGENTS], note: 'Azure Kubernetes Service, used to give AI agents their own isolated pods.' },
    { name: 'Service Bus', icon: 'bus', group: 'cloud', projects: [CLONING], note: 'Reliable messaging that drives saga-based, fault-tolerant cloning workflows.' },
    { name: 'REST APIs', icon: 'api', group: 'backend', projects: [QUERYING, GRID], note: 'Scalable APIs that connect microservices and deliver large results with 40% smaller payloads.' },
    { name: 'SQL', icon: 'sql', group: 'data', projects: [LANGUAGE, QUERYING], note: 'Querying large simulation datasets efficiently, and checking AI-written queries before they run.' }
  ].map((technology) => ({ projects: [], note: '', ...technology }));

  const field = find('#stack-field');
  const details = find('#stack-details');
  if (!field || !details) return;

  /* ---------- Tiles ---------- */
  // Pointy-top hexagon with softened corners, drawn on a 100 x 115.5 canvas
  const HEXAGON = (function () {
    const points = [[50, 1.5], [98.5, 29.5], [98.5, 86], [50, 114], [1.5, 86], [1.5, 29.5]];
    const SOFTEN = 0.16;
    const between = (a, b, t) => `${(a[0] + (b[0] - a[0]) * t).toFixed(1)} ${(a[1] + (b[1] - a[1]) * t).toFixed(1)}`;
    return `${points.map((point, index) => {
      const previous = points[(index + 5) % 6];
      const next = points[(index + 1) % 6];
      return `${index ? 'L' : 'M'}${between(point, previous, SOFTEN)}Q${point.join(' ')} ${between(point, next, SOFTEN)}`;
    }).join('')}Z`;
  })();

  field.innerHTML = TECHNOLOGIES.map((technology, index) => `
    <button class="hex tone-${GROUPS[technology.group].tone}" type="button" data-index="${index}" tabindex="${index ? -1 : 0}" aria-pressed="false">
      <svg class="hex__shape" viewBox="0 0 100 115.5" aria-hidden="true"><path class="hex__base" d="${HEXAGON}"/><path class="hex__light" d="${HEXAGON}"/></svg>
      <span class="hex__face">${icon(technology.icon)}<span>${escapeHtml(technology.name)}</span></span>
    </button>`).join('');

  const tiles = [...field.children].map((element, index) => ({ element, index, x: 0, y: 0, moveX: 0, moveY: 0, scale: 1, light: 0 }));

  // Rows alternate between N and N-1 tiles; N depends on the space available
  function layout() {
    const width = field.clientWidth;
    if (!width) return;
    const columns = Math.min(9, Math.max(4, Math.floor(width / 116)));
    const tileWidth = Math.min(width / columns, 132);
    const tileHeight = tileWidth * 1.155;
    let index = 0;
    let row = 0;
    while (index < tiles.length) {
      const inRow = Math.min(row % 2 ? columns - 1 : columns, tiles.length - index);
      const startX = (width - inRow * tileWidth) / 2;
      for (let column = 0; column < inRow; column++, index++) {
        const tile = tiles[index];
        tile.x = startX + (column + 0.5) * tileWidth;
        tile.y = tileHeight * (0.5 + row * 0.75);
        tile.element.style.left = `${tile.x - tileWidth / 2}px`;
        tile.element.style.top = `${tile.y - tileHeight / 2}px`;
      }
      row++;
    }
    field.style.setProperty('--hex-width', `${tileWidth}px`);
    field.style.height = `${tileHeight * (1 + (row - 1) * 0.75)}px`;
  }
  new ResizeObserver(layout).observe(field);
  layout();

  /* ---------- Selection ---------- */
  let shown = -1;      // tile whose details are showing
  let pinned = -1;     // tile fixed by a click
  let linked = new Set();

  function findPartners(index) {
    const chosen = TECHNOLOGIES[index];
    return TECHNOLOGIES.map((other, otherIndex) => otherIndex).filter((otherIndex) => {
      if (otherIndex === index) return false;
      const other = TECHNOLOGIES[otherIndex];
      return chosen.projects.length
        ? other.projects.some((id) => chosen.projects.includes(id))
        : other.group === chosen.group;
    });
  }

  // The sentence always shows; project buttons are added only when there are some
  function describe(technology) {
    const buttons = technology.projects
      .map((id) => projects.find((project) => project.id === id))
      .filter(Boolean)
      .map((project) => `<button class="btn btn--ghost btn--small" type="button" data-open-project="${project.id}">${escapeHtml(project.title)}</button>`);
    return `<p>${escapeHtml(technology.note)}</p>${buttons.length ? `<div class="stack__projects">${buttons.join('')}</div>` : ''}`;
  }

  function show(index, announce) {
    if (index === shown) return;
    shown = index;
    linked = new Set(findPartners(index));
    tiles.forEach(({ element }) => {
      const position = Number(element.dataset.index);
      element.classList.toggle('is-on', position === index);
      element.classList.toggle('is-linked', linked.has(position));
    });
    // Automatic changes stay silent for screen readers
    details.setAttribute('aria-live', announce ? 'polite' : 'off');
    details.innerHTML = `<h3>${escapeHtml(TECHNOLOGIES[index].name)}</h3>${describe(TECHNOLOGIES[index])}`;
    wake();
  }

  function pin(index) {
    pinned = pinned === index ? -1 : index;
    tiles.forEach((tile) => tile.element.setAttribute('aria-pressed', String(tile.index === pinned)));
    show(index, true);
    // On phones the details can sit below the screen
    if (pinned !== -1 && details.getBoundingClientRect().bottom > innerHeight) {
      details.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }

  /* ---------- Motion ---------- */
  const pointer = { x: 0, y: 0, active: false };
  let ripple = null;
  let inView = false;
  let frame = 0;

  function wake() {
    if (!frame && inView && !document.hidden && !reducedMotion()) frame = requestAnimationFrame(animate);
  }

  function animate(now) {
    frame = 0;
    const reach = field.clientWidth < 600 ? 150 : 250;
    if (ripple && now - ripple.startedAt > 1300) ripple = null;

    tiles.forEach((tile) => {
      let scale = 1;
      let light = tile.index === shown ? 0.95 : linked.has(tile.index) ? 0.34 : 0;
      let moveX = 0;
      let moveY = Math.sin(now * 0.0013 + tile.x * 0.009 + tile.y * 0.006) * 3.5; // slow idle wave

      if (tile.index === shown) scale += 0.07;
      if (pointer.active) {
        const deltaX = tile.x - pointer.x;
        const deltaY = tile.y - pointer.y;
        const distance = Math.hypot(deltaX, deltaY) || 1;
        const near = Math.max(0, 1 - distance / reach);
        const strength = near * near * (3 - 2 * near);
        scale += strength * 0.2;
        light = Math.max(light, strength * 0.5);
        // Neighbours step aside to make room for the swollen tile
        const push = strength * (1 - strength) * 62;
        moveX += (deltaX / distance) * push;
        moveY += (deltaY / distance) * push;
      }
      if (ripple) {
        const age = now - ripple.startedAt;
        const offset = (Math.hypot(tile.x - ripple.x, tile.y - ripple.y) - age * 0.85) / 70;
        const wave = Math.exp(-offset * offset) * (1 - age / 1300);
        scale += wave * 0.2;
        light = Math.max(light, wave);
      }

      // Ease toward the target so every change feels soft
      tile.scale += (scale - tile.scale) * 0.16;
      tile.light += (light - tile.light) * 0.14;
      tile.moveX += (moveX - tile.moveX) * 0.16;
      tile.moveY += (moveY - tile.moveY) * 0.16;
      tile.element.style.transform = `translate(${tile.moveX.toFixed(2)}px, ${tile.moveY.toFixed(2)}px) scale(${tile.scale.toFixed(3)})`;
      tile.element.style.setProperty('--light', tile.light.toFixed(3));
    });
    wake();
  }

  function startRipple(index) {
    if (reducedMotion()) return;
    ripple = { x: tiles[index].x, y: tiles[index].y, startedAt: performance.now() };
    wake();
  }

  /* ---------- Automatic tour ----------
     Moves through project technologies until the visitor takes over. */
  const TOUR = ['LangGraph', '.NET', 'FastAPI', 'Azure', 'Vue.js', 'Claude Agent SDK', 'Java', 'PostgreSQL'].map((name) => TECHNOLOGIES.findIndex((technology) => technology.name === name));
  const TOUR_DELAY = 3600;
  let tourStep = 0;
  let lastInteraction = -Infinity;

  setInterval(() => {
    const isBusy = pinned !== -1 || pointer.active || field.contains(document.activeElement) || details.matches(':hover, :focus-within');
    if (!inView || document.hidden || isBusy || reducedMotion() || performance.now() - lastInteraction < 5000) return;
    tourStep = (tourStep + 1) % TOUR.length;
    show(TOUR[tourStep], false);
    startRipple(TOUR[tourStep]);
  }, TOUR_DELAY);

  /* ---------- Input ---------- */
  const tileFrom = (event) => {
    const element = event.target.closest('.hex');
    return element ? Number(element.dataset.index) : -1;
  };

  field.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = field.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    pointer.active = true;
    lastInteraction = performance.now();
    const index = tileFrom(event);
    if (index !== -1 && pinned === -1) show(index, false);
    wake();
  }, { passive: true });
  field.addEventListener('pointerleave', () => { pointer.active = false; });

  field.addEventListener('click', (event) => {
    const index = tileFrom(event);
    if (index === -1) return;
    lastInteraction = performance.now();
    pin(index);
    startRipple(index);
  });

  // One tab stop for the whole field; arrow keys move between tiles
  function moveFocus(from, key) {
    if (key === 'Home') return 0;
    if (key === 'End') return tiles.length - 1;
    if (key === 'ArrowRight') return Math.min(from + 1, tiles.length - 1);
    if (key === 'ArrowLeft') return Math.max(from - 1, 0);
    const direction = key === 'ArrowDown' ? 1 : -1;
    const candidates = tiles.filter((tile) => (tile.y - tiles[from].y) * direction > 1);
    if (!candidates.length) return from;
    const distance = (tile) => Math.hypot(tile.x - tiles[from].x, tile.y - tiles[from].y);
    return candidates.reduce((best, tile) => (distance(tile) < distance(best) ? tile : best)).index;
  }
  field.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const from = tileFrom(event);
    if (from === -1) return;
    event.preventDefault();
    const target = moveFocus(from, event.key);
    tiles.forEach((tile) => { tile.element.tabIndex = tile.index === target ? 0 : -1; });
    tiles[target].element.focus();
    if (pinned === -1) show(target, true);
  });

  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; wake(); }).observe(field);
  document.addEventListener('visibilitychange', wake);
  show(TOUR[0], false);
})();
