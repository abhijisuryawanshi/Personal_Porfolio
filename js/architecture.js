/* architecture.js: interactive Agentic RAG diagram and the "Run Demo" simulation.
   Nodes are real buttons placed by CSS grid; the connecting lines are measured
   and drawn here, so the diagram adapts to any layout. */
(function () {
  'use strict';

  const { find, findAll, escapeHtml, icon, reducedMotion, wait } = window.Portfolio;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const QUERY_NODES = [
    { id: 'query', stage: 'ask', icon: 'user', label: 'User Query', text: 'A question typed in plain language, sent along with the conversation so far.' },
    { id: 'gateway', stage: 'ask', icon: 'bolt', label: 'FastAPI Gateway', text: 'Receives and validates the request, then opens the stream that will carry the answer back.' },
    { id: 'orchestrator', stage: 'plan', icon: 'graph', label: 'LangGraph Orchestrator', text: 'Runs the assistant as a graph of steps with shared state, deciding which step comes next.' },
    { id: 'intent', stage: 'plan', icon: 'split', label: 'Intent Classification', text: 'Works out what kind of question this is, so the right path handles it.' },
    { id: 'hybrid', stage: 'search', icon: 'merge', label: 'Hybrid Retrieval', text: 'Sends the question to keyword search and vector search at the same time.' },
    { id: 'bm25', stage: 'search', icon: 'doc', label: 'BM25 Search', text: 'Keyword ranking through SQLite FTS5. Strong on exact terms, names and error codes.' },
    { id: 'vector', stage: 'search', icon: 'vector', label: 'Vector Search', text: 'Similarity search through sqlite-vec. Finds passages that mean the same thing in different words.' },
    { id: 'rrf', stage: 'search', icon: 'bars', label: 'Reciprocal Rank Fusion', text: 'Merges both result lists by rank position, so scores on different scales never need to be compared.' },
    { id: 'context', stage: 'write', icon: 'layers', label: 'Context Preparation', text: 'Selects the best passages and arranges them, with their sources, to fit the model\'s context.' },
    { id: 'llm', stage: 'write', icon: 'burst', label: 'LLM Response Generation', text: 'Writes an answer from the prepared context and marks which source supports each claim.' },
    { id: 'citation', stage: 'check', icon: 'eval', label: 'Citation Validation', text: 'Checks that every citation points to a passage that was actually retrieved.' },
    { id: 'stream', stage: 'check', icon: 'sse', label: 'Streaming Response', text: 'Delivers the answer over Server-Sent Events, so reading can start right away.' }
  ];
  const QUERY_EDGES = [
    ['query', 'gateway'], ['gateway', 'orchestrator'], ['orchestrator', 'intent'], ['intent', 'hybrid'],
    ['hybrid', 'bm25'], ['hybrid', 'vector'], ['bm25', 'rrf'], ['vector', 'rrf'],
    ['rrf', 'context'], ['context', 'llm'], ['llm', 'citation'], ['citation', 'stream']
  ];

  const INGEST_NODES = [
    { id: 'source', stage: 'ask', icon: 'cube', label: 'GitBook API / Azure Blob Storage', text: 'The documentation sources the assistant is allowed to answer from.' },
    { id: 'process', stage: 'plan', icon: 'doc', label: 'Document Processing', text: 'Cleans each document and keeps the structure and metadata needed for citations.' },
    { id: 'chunk', stage: 'plan', icon: 'scissors', label: 'Chunking', text: 'Splits documents into passages small enough to retrieve precisely.' },
    { id: 'embed', stage: 'search', icon: 'vector', label: 'Embedding Generation', text: 'Turns each passage into a vector that captures its meaning.' },
    { id: 'index', stage: 'search', icon: 'db', label: 'SQLite FTS5 + Vector Index', text: 'Stores keyword and vector indexes side by side for hybrid retrieval.' },
    { id: 'publish', stage: 'check', icon: 'tag', label: 'Versioned Index Publishing', text: 'Publishes each finished index as a version, so the assistant can move to it cleanly.' }
  ];
  const INGEST_EDGES = [['source', 'process'], ['process', 'chunk'], ['chunk', 'embed'], ['embed', 'index'], ['index', 'publish']];

  const arch = find('#arch');
  const queryStage = find('#query-diagram');
  const ingestStage = find('#ingest-diagram');
  if (!arch || !queryStage || !ingestStage) return;

  /* ---------- Diagram ---------- */
  function createDiagram(stage, nodes, edges) {
    stage.innerHTML = nodes.map((node) => `<button class="node" type="button" data-node="${node.id}" data-stage="${node.stage}" style="grid-area:${node.id}" aria-pressed="false">${icon(node.icon)}<span>${escapeHtml(node.label)}</span></button>`).join('');

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'diagram__edges');
    svg.setAttribute('aria-hidden', 'true');
    stage.prepend(svg);

    const getNode = (id) => find(`[data-node="${id}"]`, stage);
    const createPath = (className) => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('class', className);
      svg.append(path);
      return path;
    };
    const links = edges.map(([from, to]) => ({ from, to, line: createPath('edge'), flow: createPath('edge edge--flow') }));

    // offset* values ignore hover transforms, so lines stay attached to the layout position
    const boxOf = (element) => ({
      left: element.offsetLeft, top: element.offsetTop,
      right: element.offsetLeft + element.offsetWidth, bottom: element.offsetTop + element.offsetHeight,
      centerX: element.offsetLeft + element.offsetWidth / 2, centerY: element.offsetTop + element.offsetHeight / 2
    });

    function drawEdges() {
      links.forEach((link) => {
        const a = boxOf(getNode(link.from));
        const b = boxOf(getNode(link.to));
        const stacked = a.left < b.right && b.left < a.right; // share a column: connect vertically
        let d;
        if (stacked) {
          const down = b.centerY > a.centerY;
          const startY = down ? a.bottom : a.top;
          const endY = down ? b.top : b.bottom;
          const middle = (startY + endY) / 2;
          d = `M${a.centerX} ${startY}C${a.centerX} ${middle} ${b.centerX} ${middle} ${b.centerX} ${endY}`;
        } else {
          const right = b.centerX > a.centerX;
          const startX = right ? a.right : a.left;
          const endX = right ? b.left : b.right;
          const middle = (startX + endX) / 2;
          d = `M${startX} ${a.centerY}C${middle} ${a.centerY} ${middle} ${b.centerY} ${endX} ${b.centerY}`;
        }
        link.line.setAttribute('d', d);
        link.flow.setAttribute('d', d);
      });
    }

    new ResizeObserver(drawEdges).observe(stage);
    drawEdges();
    return { svg, links, getNode };
  }

  const queryDiagram = createDiagram(queryStage, QUERY_NODES, QUERY_EDGES);
  createDiagram(ingestStage, INGEST_NODES, INGEST_EDGES);

  /* ---------- Inspector ---------- */
  // Each pipeline has its own details panel, so they stay next to the selected step
  const PANELS = [
    { nodes: QUERY_NODES, stage: queryStage, panel: find('#inspector-node') },
    { nodes: INGEST_NODES, stage: ingestStage, panel: find('#ingest-note') }
  ];

  // Shows a step's details and returns the panel they appear in
  function inspect(id) {
    const { nodes, stage, panel } = PANELS.find((item) => item.nodes.some((node) => node.id === id));
    const node = nodes.find((item) => item.id === id);
    find('h4', panel).textContent = node.label;
    find('p', panel).textContent = node.text;
    findAll('.node', stage).forEach((element) => element.setAttribute('aria-pressed', String(element.dataset.node === id)));
    return panel;
  }
  arch.addEventListener('click', (event) => {
    const node = event.target.closest('.node');
    if (!node) return;
    const panel = inspect(node.dataset.node);
    // On tablets the details panel can be off screen
    const box = panel.getBoundingClientRect();
    if (box.top < 70 || box.bottom > innerHeight) panel.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  });
  inspect('query');
  inspect('source');

  /* ---------- Demo: a scripted run, no network calls ---------- */
  const runButton = find('#run-demo');
  const log = find('#demo-log');
  const answer = find('#demo-answer');
  const preview = find('#demo-preview'); // sample question shown until the demo runs
  if (!runButton || !log || !answer) return;

  // Sample rankings. The fusion scores in the log are really computed from them.
  const RANKINGS = { bm25: ['doc-a', 'doc-c', 'doc-b'], vector: ['doc-b', 'doc-a', 'doc-d'] };
  const RRF_K = 60;

  function fuseRankings(lists) {
    const scores = {};
    lists.forEach((list) => list.forEach((doc, index) => { scores[doc] = (scores[doc] || 0) + 1 / (RRF_K + index + 1); }));
    return Object.entries(scores).sort((a, b) => b[1] - a[1]);
  }

  const fused = fuseRankings([RANKINGS.bm25, RANKINGS.vector]);
  const ANSWER = 'It runs two searches. BM25 catches exact terms and vector search catches meaning [1]. Reciprocal Rank Fusion then merges both lists, so passages that rank well in either rise to the top [2].';

  // Each stage lists the nodes that light up together and what gets logged
  const STAGES = [
    { nodes: ['query'], log: ['query', '"How does hybrid retrieval pick a passage?"'] },
    { nodes: ['gateway'], log: ['gateway', 'request valid, stream open'] },
    { nodes: ['orchestrator'], log: ['graph', 'state created'] },
    { nodes: ['intent'], log: ['intent', 'documentation question'] },
    { nodes: ['hybrid'], log: ['retrieve', 'two searches in parallel'] },
    { nodes: ['bm25', 'vector'], log: ['ranked', `bm25: ${RANKINGS.bm25.join(', ')} / vector: ${RANKINGS.vector.join(', ')}`] },
    { nodes: ['rrf'], log: ['rrf', fused.slice(0, 2).map(([doc, score]) => `${doc} ${score.toFixed(4)}`).join(', ')] },
    { nodes: ['context'], log: ['context', `${fused[0][0]} as [1], ${fused[1][0]} as [2]`] },
    { nodes: ['llm'], log: ['llm', 'drafting from 2 passages'] },
    { nodes: ['citation'], log: ['verify', '2 of 2 citations match'] },
    { nodes: ['stream'], log: ['stream', 'sending answer'] }
  ];

  let currentRun = 0; // changes whenever a run starts or stops, which cancels older runs

  function setButton(label, iconName) {
    runButton.innerHTML = `${icon(iconName)}<span>${label}</span>`;
  }

  function resetDemo() {
    log.replaceChildren();
    if (preview) preview.hidden = false;
    answer.hidden = true;
    answer.textContent = '';
    findAll('.pulse', queryDiagram.svg).forEach((pulse) => pulse.remove());
    findAll('.is-active, .is-done', queryStage).forEach((element) => element.classList.remove('is-active', 'is-done'));
  }

  function sendPulse(path, runId) {
    if (reducedMotion()) return Promise.resolve();
    const DURATION = 420;
    const length = path.getTotalLength();
    const pulse = document.createElementNS(SVG_NS, 'circle');
    pulse.setAttribute('class', 'pulse');
    pulse.setAttribute('r', '5');
    queryDiagram.svg.append(pulse);

    return new Promise((resolve) => {
      const startedAt = performance.now();
      (function step(now) {
        const progress = Math.min(Math.max((now - startedAt) / DURATION, 0), 1);
        const point = path.getPointAtLength(length * progress);
        pulse.setAttribute('cx', point.x);
        pulse.setAttribute('cy', point.y);
        if (progress < 1 && runId === currentRun) requestAnimationFrame(step);
        else { pulse.remove(); resolve(); }
      })(startedAt);
    });
  }

  function addLog([label, message]) {
    const item = document.createElement('li');
    const name = document.createElement('b');
    name.textContent = label;
    item.append(name, ` ${message}`);
    log.append(item);
    log.scrollTop = log.scrollHeight;
  }

  // The phone layout is taller than the screen, so keep the active step in view
  function followOnPhones(node) {
    const archBox = arch.getBoundingClientRect();
    const isOnScreen = archBox.top < innerHeight && archBox.bottom > 0;
    if (isOnScreen && matchMedia('(max-width: 767px)').matches) {
      node.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }

  async function streamAnswer(runId) {
    answer.hidden = false;
    if (reducedMotion()) { answer.textContent = ANSWER; return; }
    for (const word of ANSWER.split(' ')) {
      if (runId !== currentRun) return;
      answer.textContent += `${word} `;
      await wait(45);
    }
  }

  async function runDemo() {
    const runId = ++currentRun;
    resetDemo();
    if (preview) preview.hidden = true;
    setButton('Stop', 'stop');

    for (const stage of STAGES) {
      const incoming = queryDiagram.links.filter((link) => stage.nodes.includes(link.to));
      await Promise.all(incoming.map((link) => sendPulse(link.line, runId)));
      if (runId !== currentRun) return;

      incoming.forEach((link) => link.line.classList.add('is-done'));
      findAll('.is-active', queryStage).forEach((node) => node.classList.replace('is-active', 'is-done'));
      stage.nodes.forEach((id) => queryDiagram.getNode(id).classList.add('is-active'));
      followOnPhones(queryDiagram.getNode(stage.nodes[0]));
      inspect(stage.nodes[0]);
      addLog(stage.log);

      await wait(stage.nodes.includes('stream') ? 250 : 620);
      if (runId !== currentRun) return;
    }

    await streamAnswer(runId);
    if (runId !== currentRun) return;
    currentRun++;
    findAll('.is-active', queryStage).forEach((node) => node.classList.replace('is-active', 'is-done'));
    setButton('Run Again', 'play');
  }

  runButton.addEventListener('click', () => {
    const isRunning = runButton.textContent.trim() === 'Stop';
    if (!isRunning) { runDemo(); return; }
    currentRun++;
    resetDemo();
    inspect('query');
    setButton('Run Demo', 'play');
  });
})();
