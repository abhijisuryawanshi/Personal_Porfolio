/* previews.js: plays a short scene on each project card's diagram.
   Cards play on hover or keyboard focus, or when scrolled to the middle of a touch screen.
   The details dialog plays its scene while it is open. */
(function () {
  'use strict';

  const { find, findAll, projects, reducedMotion } = window.Portfolio;
  if (!projects || reducedMotion()) return;

  /* Scenes, by project id. Steps run one after another:
       say   the line shown under the diagram
       send  tokens to move: [edge, shape, delay, time] (edge = position in the project's edges list)
       work  nodes that stay busy: [node, time]
       done  nodes that get a tick when the step ends
       hold  pause after the step
     Times are in milliseconds. Shapes are listed in SHAPES below. */
  const SCENES = {
    'plexos-intelligence': [
      { say: 'An analyst sets a goal', send: [[0, 'bubble']], work: [[1, 350]] },
      { say: 'The agent calls on specialists, tools and skills', send: [[1, 'task'], [2, 'task', 150], [3, 'task', 300]], work: [[2, 800], [3, 800], [4, 800]] },
      { say: 'The results come together', send: [[4, 'doc'], [5, 'doc', 130], [6, 'doc', 260]] },
      { say: 'A person approves sensitive steps', work: [[5, 500]], done: [5], hold: 1300 }
    ],
    'plexos-language-assistant': [
      { say: 'An analyst asks in plain language', send: [[0, 'question'], [1, 'question']], work: [[1, 500], [2, 700]] },
      { say: 'A set workflow or an agent writes the SQL', send: [[2, 'doc'], [3, 'doc', 200]] },
      { say: 'The SQL is checked before it runs', work: [[3, 900]], done: [3] },
      { say: 'The answer streams back', send: [[4, 'dot'], [4, 'dot', 150], [4, 'dot', 300], [4, 'dot', 450]], done: [4], hold: 1300 }
    ],
    'real-time-interfaces': [
      { say: 'Live data reaches the dashboard', send: [[0, 'dot'], [0, 'dot', 200], [2, 'dot', 750], [2, 'dot', 950]], done: [3] },
      { say: 'An AI answer arrives in small updates', send: [[1, 'bubble'], [1, 'bubble', 250], [1, 'bubble', 500]] },
      { say: 'Updates are checked and put in order', send: [[3, 'bubble'], [3, 'bubble', 200], [3, 'bubble', 400]], work: [[4, 500]] },
      { say: 'The chat shows it as it is written', send: [[4, 'bubble']], done: [5], hold: 1300 }
    ],
    'component-library': [
      { say: 'A design becomes a component', send: [[0, 'doc']], work: [[1, 600]] },
      { say: 'It is tested and documented', send: [[1, 'cube'], [2, 'cube', 150]], work: [[2, 700], [3, 700]], done: [2, 3] },
      { say: 'Every team uses the same one', send: [[3, 'cube'], [4, 'cube', 150], [3, 'cube', 350], [4, 'cube', 500]], done: [4], hold: 1300 }
    ],
    'grid-optimization': [
      { say: 'Scrolling asks for more rows', send: [[0, 'question'], [1, 'question', 750]] },
      { say: 'Only the next block is loaded', send: [[2, 'question']], done: [5] },
      { say: 'Edits are tracked row by row', send: [[3, 'cube'], [3, 'cube', 200], [3, 'cube', 400]], work: [[3, 500]] },
      { say: 'They are saved together, in one go', send: [[4, 'doc'], [5, 'doc', 750]], done: [5], hold: 1300 }
    ],
    'rag-support-assistant': [
      { say: 'A support question comes in', send: [[0, 'question']] },
      { say: 'Search by keyword and by meaning', send: [[1, 'question'], [2, 'question']], work: [[2, 500], [3, 500]] },
      { say: 'Combine the best matches', send: [[3, 'doc'], [4, 'doc'], [3, 'doc', 260], [4, 'doc', 260]], work: [[4, 350]] },
      { say: 'Answer with its sources cited', send: [[5, 'answer']], done: [5], hold: 1300 }
    ],
    'plexos-multi-agent': [
      { say: 'One request arrives', send: [[0, 'bubble']], work: [[1, 350]] },
      { say: 'The orchestrator shares out the work', send: [[1, 'task'], [2, 'task', 130], [3, 'task', 260], [4, 'task', 390]] },
      { say: 'Four agents work with their own tools', work: [[2, 900], [3, 650], [4, 1200], [5, 800]], done: [2, 3, 4, 5] },
      { say: 'A person approves the result', send: [[5, 'task'], [6, 'task', 90], [7, 'task', 180], [8, 'task', 270]], done: [6], hold: 1300 }
    ],
    'artifact-cloning': [
      { say: 'A large dataset needs a copy', send: [[0, 'cube']], work: [[1, 300]] },
      { say: 'It is split so workers copy side by side', send: [[1, 'cube'], [2, 'cube'], [3, 'cube'], [1, 'cube', 280], [2, 'cube', 280], [3, 'cube', 280]], work: [[2, 500], [3, 500], [4, 500]] },
      { say: 'Every piece reports back', send: [[4, 'copy'], [5, 'copy', 120], [6, 'copy', 240], [4, 'copy', 300], [5, 'copy', 420], [6, 'copy', 540]] },
      { say: 'The copy is complete', done: [5], hold: 1300 }
    ],
    'solution-querying': [
      { say: 'First request: not in the cache yet', send: [[0, 'question']] },
      { say: 'Read it from SQL and keep a copy', send: [[1, 'question', 0, 900]], work: [[2, 900]], done: [1] },
      { say: 'Send it back in small pieces', send: [[3, 'dot'], [3, 'dot', 150], [3, 'dot', 300], [3, 'dot', 450]] },
      { say: 'Next request: straight from the cache', send: [[0, 'question', 0, 380], [2, 'dot', 380, 420], [2, 'dot', 450, 420], [2, 'dot', 520, 420], [2, 'dot', 590, 420], [2, 'dot', 660, 420]], done: [3], hold: 1300 }
    ],
    'conversational-agent': [
      { say: 'You send a message', send: [[0, 'bubble']] },
      { say: 'Find related context, save the conversation', send: [[1, 'question'], [2, 'cube']], work: [[2, 600], [3, 600]], done: [3] },
      { say: 'Reply with that context in mind', send: [[3, 'doc'], [4, 'bubble', 250]], done: [4], hold: 1300 }
    ]
  };

  // Token drawings, centred on 0,0
  const SHAPES = {
    question: '<circle class="token__body token__body--cyan" r="8"/><text class="token__text">?</text>',
    answer: '<rect class="token__body token__body--green" x="-10" y="-8" width="20" height="16" rx="4"/><path class="token__ink" d="M-4.500 0-1.500 3 4.500-3"/>',
    doc: '<rect class="token__body token__body--violet" x="-6.500" y="-8.500" width="13" height="17" rx="2"/><path class="token__ink" d="M-3.500-4H3.500M-3.500 0H3.500M-3.500 4H1"/>',
    bubble: '<path class="token__body token__body--cyan" d="M-10-8H10V5H-2L-7 10V5H-10Z"/><path class="token__ink" d="M-5.500-1.500H5.500"/>',
    task: '<rect class="token__body token__body--violet" x="-7" y="-7" width="14" height="14" rx="4"/><path class="token__ink" d="M-3 0H3M0-3V3"/>',
    cube: '<path class="token__body token__body--amber" d="M0-9 8-4.500V4.500L0 9-8 4.500V-4.500Z"/><path class="token__ink" d="M-8-4.500 0 0 8-4.500M0 0V9"/>',
    copy: '<path class="token__body token__body--green" d="M0-9 8-4.500V4.500L0 9-8 4.500V-4.500Z"/><path class="token__ink" d="M-8-4.500 0 0 8-4.500M0 0V9"/>',
    dot: '<circle class="token__body token__body--cyan" r="4.500"/>'
  };
  const TICK = '<circle class="token__body token__body--green" r="7"/><path class="token__ink" d="M-3 0-1 2.200 3.200-2"/>';
  const SEND_TIME = 800;
  const HOLD = 220;
  const IDLE_TEXT = matchMedia('(hover: hover)').matches ? 'Hover to see it work' : 'How it works';

  /* Turns the steps into one timeline, so any moment of the scene can be drawn directly */
  function schedule(steps, edges) {
    const plan = { tokens: [], busy: [], ticks: [], lines: [], length: 0 };
    steps.forEach(({ say, send = [], work = [], done = [], hold = HOLD }) => {
      const start = plan.length;
      let end = start;
      plan.lines.push({ start, say });
      send.forEach(([edge, shape, delay = 0, time = SEND_TIME]) => {
        const token = { edge, shape, start: start + delay, end: start + delay + time };
        plan.tokens.push(token);
        plan.busy.push({ node: edges[edge][1], start: token.end - 60, end: token.end + 380 });
        end = Math.max(end, token.end);
      });
      const workStart = end;
      work.forEach(([node, time]) => {
        plan.busy.push({ node, start: workStart, end: workStart + time });
        end = Math.max(end, workStart + time);
      });
      done.forEach((node) => plan.ticks.push({ node, start: end }));
      plan.length = end + hold;
    });
    return plan;
  }

  function createPlayer(card, project) {
    const svg = find('.preview', card);
    const steps = SCENES[project.id];
    if (!svg || !steps) return null;
    const { tokens, busy, ticks, lines, length } = schedule(steps, project.diagram.edges);
    const paths = findAll('.preview__flow', svg);
    const nodes = findAll('.preview__node', svg);
    const caption = document.createElement('p');
    caption.className = 'preview__caption';
    caption.setAttribute('aria-hidden', 'true');
    caption.textContent = IDLE_TEXT;
    svg.after(caption);

    let layer = null;
    let frame = 0, time = 0, last = 0;

    const addGroup = (className, content) => {
      const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      group.setAttribute('class', className);
      group.innerHTML = content;
      group.style.opacity = 0;
      layer.append(group);
      return group;
    };

    function build() {
      layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      svg.append(layer);
      tokens.forEach((token) => {
        token.element = addGroup('token', SHAPES[token.shape]);
        token.path = paths[token.edge];
        token.distance = token.path.getTotalLength();
      });
      ticks.forEach((tick) => {
        const box = nodes[tick.node];
        tick.x = Number(box.getAttribute('x')) + Number(box.getAttribute('width')) - 3;
        tick.y = Number(box.getAttribute('y')) + 2;
        tick.element = addGroup('token', TICK);
      });
    }

    function draw() {
      const ending = Math.min(1, (length - time) / 300); // everything fades before the scene repeats
      tokens.forEach(({ element, path, distance, start, end }) => {
        const part = (time - start) / (end - start);
        const visible = part > 0 && part < 1;
        element.style.opacity = visible ? Math.min(1, part * 7, (1 - part) * 7) : 0;
        if (!visible) return;
        const eased = part * part * (3 - 2 * part);
        const { x, y } = path.getPointAtLength(distance * eased);
        element.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      });
      ticks.forEach(({ element, x, y, start }) => {
        const part = Math.min(1, Math.max(0, (time - start) / 260));
        const size = part * (1 + Math.sin(part * Math.PI) * 0.35);
        element.style.opacity = part ? ending : 0;
        element.setAttribute('transform', `translate(${x} ${y}) scale(${size.toFixed(2)})`);
      });
      nodes.forEach((node, index) => {
        node.classList.toggle('is-busy', busy.some((item) => item.node === index && time >= item.start && time < item.end));
      });
      const line = lines.findLast ? lines.findLast((item) => time >= item.start) : [...lines].reverse().find((item) => time >= item.start);
      if (caption.textContent !== line.say) caption.textContent = line.say;
    }

    function tick(now) {
      time = (time + Math.min(50, Math.max(0, now - last))) % length; // a hidden tab pauses the scene
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    }

    return {
      play() {
        if (frame) return;
        if (!layer) build();
        card.classList.add('is-playing');
        time = 0;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      },
      stop() {
        if (!frame) return;
        cancelAnimationFrame(frame);
        frame = 0;
        card.classList.remove('is-playing');
        [...tokens, ...ticks].forEach(({ element }) => { element.style.opacity = 0; });
        nodes.forEach((node) => node.classList.remove('is-busy'));
        caption.textContent = IDLE_TEXT;
      }
    };
  }

  // The dialog's content is rebuilt each time, so it needs a new player each time
  const modal = find('#project-modal');
  let modalPlayer = null;
  function playInDialog() {
    if (modalPlayer) modalPlayer.stop();
    const project = projects.find((item) => item.id === modal.dataset.project);
    modalPlayer = project ? createPlayer(find('.project__preview', modal), project) : null;
    if (modalPlayer) modalPlayer.play();
  }
  if (modal) {
    modal.addEventListener('projectopen', playInDialog);
    modal.addEventListener('close', () => { if (modalPlayer) modalPlayer.stop(); });
    if (modal.open) playInDialog(); // opened from a shared link before this file ran
  }

  // Touch screens: a scene plays while its diagram crosses the middle of the screen
  const players = new Map();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      const player = players.get(target);
      if (isIntersecting) player.play();
      else player.stop();
    });
  }, { rootMargin: '-38% 0px -38% 0px' });

  findAll('#projects-grid .project').forEach((card, index) => {
    const player = createPlayer(card, projects[index]);
    if (!player) return;
    if (matchMedia('(hover: hover)').matches) {
      card.addEventListener('pointerenter', player.play);
      card.addEventListener('pointerleave', player.stop);
      card.addEventListener('focusin', (event) => { if (event.target.matches(':focus-visible')) player.play(); });
      card.addEventListener('focusout', () => { if (!card.matches(':hover')) player.stop(); });
    } else {
      const preview = find('.project__preview', card);
      players.set(preview, player);
      observer.observe(preview);
    }
  });
})();
