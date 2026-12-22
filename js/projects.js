/* projects.js: project data, cards and the details dialog.
   To add a project, copy an object in PROJECTS and edit it (see README). */
(function () {
  'use strict';

  const { find, findAll, escapeHtml, icon, isPlaceholder, reducedMotion } = window.Portfolio;

  /* diagram: nodes sit on a 400 x 170 canvas; x and y are each node's centre.
     edges connect nodes by position in the list: [from, to].
     githubUrl: leave empty for private work and no GitHub button is shown. */
  const PROJECTS = [
    {
      id: 'rag-support-assistant',
      title: 'Agentic RAG Support Assistant',
      kind: 'professional',
      categories: ['ai'],
      description: 'Production-grade AI-powered technical support assistant for PLEXOS, capable of answering user queries using internal documentation with citation-grounded responses.',
      technologies: ['Python', 'FastAPI', 'LangGraph', 'DeepAgents', 'SQLite FTS5', 'sqlite-vec', 'Azure Blob Storage', 'GitBook API'],
      features: ['Hybrid BM25 and vector retrieval', 'Reciprocal Rank Fusion', 'Citation-grounded responses', 'Automated document ingestion', 'Document chunking and embeddings', 'Versioned index publishing', 'Multi-agent orchestration', 'SSE streaming', 'Observability and tracing'],
      impact: [],
      githubUrl: '',
      showcase: true,
      diagram: {
        nodes: [{ x: 46, y: 85, label: 'Query' }, { x: 138, y: 85, label: 'Orchestrator', accent: true }, { x: 236, y: 40, label: 'BM25' }, { x: 236, y: 130, label: 'Vector' }, { x: 296, y: 85, label: 'RRF' }, { x: 361, y: 85, label: 'Answer', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]]
      }
    },
    {
      id: 'plexos-multi-agent',
      title: 'PLEXOS Multi-Agent AI Assistant',
      kind: 'professional',
      categories: ['ai'],
      description: 'An intelligent multi-agent system that automates energy model configuration, solution querying, simulation execution, and validation.',
      technologies: ['FastAPI', 'LangGraph', 'DeepAgents', 'Claude Agent SDK', 'PostgreSQL', 'Azure', 'AKS'],
      features: ['Four specialized AI agents', '30+ tools', 'Human-in-the-loop approvals', 'Execute, Plan, and Advisor modes', 'Tenant-scoped checkpointing', 'Multi-agent orchestration', 'Isolated execution environments'],
      impact: [{ value: '60–70%', label: 'reduction in model configuration time' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 48, y: 85, label: 'Request' }, { x: 148, y: 85, label: 'Orchestrator', accent: true }, { x: 256, y: 24, label: 'Configure' }, { x: 256, y: 65, label: 'Query' }, { x: 256, y: 106, label: 'Simulate' }, { x: 256, y: 147, label: 'Validate' }, { x: 355, y: 85, label: 'Approval', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 6], [3, 6], [4, 6], [5, 6]]
      }
    },
    {
      id: 'artifact-cloning',
      title: 'Distributed Artifact Cloning System',
      kind: 'professional',
      categories: ['backend'],
      description: 'A fault-tolerant distributed cloning system designed for large enterprise datasets.',
      technologies: ['C#', '.NET', 'MassTransit', 'Azure Service Bus', 'Azure Table Storage'],
      features: ['Saga state machines', 'Bounded concurrency', 'Fault-tolerant execution', 'Asynchronous processing', 'Priority-based workflows', 'Shared metadata synchronization'],
      impact: [{ value: '75–85%', label: 'projected reduction in cloning time' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 50, y: 85, label: 'Saga state', accent: true }, { x: 156, y: 85, label: 'Service Bus' }, { x: 256, y: 32, label: 'Worker' }, { x: 256, y: 85, label: 'Worker' }, { x: 256, y: 138, label: 'Worker' }, { x: 353, y: 85, label: 'Metadata', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]]
      }
    },
    {
      id: 'solution-querying',
      title: 'High-Performance Solution Querying',
      kind: 'professional',
      categories: ['backend'],
      description: 'Optimized large-scale solution querying using caching, streaming, and efficient data processing.',
      technologies: ['.NET', 'REST APIs', 'IMemoryCache', 'SQL'],
      features: ['In-memory caching', 'Streamed responses', 'Efficient data structures'],
      impact: [{ value: '90%', label: 'faster time to first byte' }, { value: '40%', label: 'smaller response payload' }, { value: '50%', label: 'lower peak memory usage' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 48, y: 85, label: 'REST API' }, { x: 152, y: 85, label: 'Cache', accent: true }, { x: 236, y: 132, label: 'SQL' }, { x: 344, y: 85, label: 'Stream', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [2, 3]]
      }
    },
    {
      id: 'conversational-agent',
      title: 'LLM-Powered Conversational AI Agent',
      kind: 'personal',
      categories: ['ai'],
      description: 'A conversational agent that retrieves relevant context, remembers earlier turns and traces every model call.',
      technologies: ['LangGraph', 'FastAPI', 'ChromaDB', 'LangSmith', 'AWS', 'SQLAlchemy'],
      features: ['Conversational AI', 'RAG', 'Persistent conversation state', 'LangGraph checkpointing', 'Vector retrieval', 'LLM tracing', 'Database persistence'],
      impact: [],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 44, y: 85, label: 'Chat' }, { x: 146, y: 85, label: 'LangGraph', accent: true }, { x: 262, y: 32, label: 'ChromaDB' }, { x: 262, y: 138, label: 'Checkpoints' }, { x: 358, y: 85, label: 'Reply', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [2, 4], [1, 4]]
      }
    }
  ];

  window.Portfolio.projects = PROJECTS; // stack.js links technologies to projects

  const KIND_LABELS = { professional: 'Professional work, Energy Exemplar', personal: 'Personal project' };

  /* ---------- Templates ---------- */
  function diagramTemplate({ diagram, title }) {
    const HALF_HEIGHT = 15;
    const halfWidth = (node) => node.label.length * 3.1 + 12;
    const paths = diagram.edges.map(([from, to]) => {
      const a = diagram.nodes[from];
      const b = diagram.nodes[to];
      const startX = a.x + halfWidth(a);
      const endX = b.x - halfWidth(b);
      const middle = (startX + endX) / 2;
      return `M${startX} ${a.y}C${middle} ${a.y} ${middle} ${b.y} ${endX} ${b.y}`;
    });
    const nodes = diagram.nodes.map((node) => `
      <rect class="preview__node${node.accent ? ' preview__node--accent' : ''}" x="${node.x - halfWidth(node)}" y="${node.y - HALF_HEIGHT}" width="${halfWidth(node) * 2}" height="${HALF_HEIGHT * 2}" rx="8"/>
      <text class="preview__label" x="${node.x}" y="${node.y}">${escapeHtml(node.label)}</text>`).join('');

    return `<svg class="preview" viewBox="0 0 400 170" role="img" aria-label="Simplified architecture of ${escapeHtml(title)}: ${escapeHtml(diagram.nodes.map((node) => node.label).join(', '))}">
      ${paths.map((d) => `<path class="preview__edge" pathLength="1" d="${d}"/>`).join('')}
      ${paths.map((d, index) => `<path class="preview__flow" d="${d}" stroke-dashoffset="${index * -14}"/>`).join('')}
      ${nodes}
    </svg>`;
  }

  const listTemplate = (items, className) => `<ul class="${className}">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;

  const impactTemplate = (impact) => impact.length
    ? `<dl class="impact">${impact.map((item) => `<div><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd></div>`).join('')}</dl>`
    : '';

  const kindTemplate = (project) => `<p class="project__kind project__kind--${project.kind}">${escapeHtml(KIND_LABELS[project.kind])}</p>`;

  // Only real URLs produce a button
  const githubTemplate = (project) => isPlaceholder(project.githubUrl)
    ? ''
    : `<a class="btn btn--ghost btn--small" href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer">${icon('github')}GitHub</a>`;

  function cardTemplate(project, index) {
    return `<article class="card project${index === 0 ? ' is-featured' : ''}" data-category="${[project.kind, ...project.categories].join(' ')}" data-reveal style="--i:${index % 2}">
      <div class="project__preview">${diagramTemplate(project)}</div>
      <div class="project__body">
        ${kindTemplate(project)}
        <h3>${escapeHtml(project.title)}</h3>
        <p class="project__text">${escapeHtml(project.description)}</p>
        ${impactTemplate(project.impact)}
        ${listTemplate(project.features.slice(0, 3), 'ticks')}
        ${listTemplate(project.technologies, 'tags')}
        <div class="project__foot">
          <button class="btn btn--ghost btn--small" type="button" data-open-project="${project.id}" aria-label="View project details: ${escapeHtml(project.title)}">View Project Details</button>
          ${githubTemplate(project)}
        </div>
      </div>
    </article>`;
  }

  function modalTemplate(project) {
    const isPrivate = project.kind === 'professional';
    return `<div class="modal__head">
        <div>${kindTemplate(project)}<h2 id="modal-title">${escapeHtml(project.title)}</h2></div>
        <button class="icon-btn" type="button" data-close-modal aria-label="Close project details">${icon('close')}</button>
      </div>
      <p class="modal__text">${escapeHtml(project.description)}</p>
      ${impactTemplate(project.impact)}
      <div class="project__preview in-view">${diagramTemplate(project)}</div>
      <h3>Key features</h3>
      ${listTemplate(project.features, 'ticks')}
      <h3>Technology</h3>
      ${listTemplate(project.technologies, 'tags')}
      <div class="project__foot">
        ${project.showcase ? '<a class="btn btn--primary btn--small" href="#architecture" data-close-modal>Explore the full architecture</a>' : ''}
        ${githubTemplate(project)}
        <button class="btn btn--ghost btn--small" type="button" data-copy-project aria-live="polite">Copy link to this project</button>
      </div>
      ${isPrivate ? '<p class="modal__note">Simplified view. The source code and internal details are private to the company.</p>' : ''}`;
  }

  /* ---------- Rendering ---------- */
  const grid = find('#projects-grid');
  if (grid) grid.innerHTML = PROJECTS.map(cardTemplate).join('');

  // The wide first card only makes sense while every project is showing
  document.addEventListener('filterchange', ({ detail }) => {
    if (detail.group !== 'projects' || !grid) return;
    findAll('.project', grid).forEach((card, index) => card.classList.toggle('is-featured', detail.filter === 'all' && index === 0));
  });

  /* ---------- Dialog ----------
     An open project is kept in the address (#project=id), so it can be shared. */
  const setAddress = (hash) => history.replaceState(null, '', location.pathname + location.search + hash);
  const projectInAddress = () => (location.hash.match(/^#project=([\w-]+)$/) || [])[1];

  const modal = find('#project-modal');
  const modalContent = find('#modal-content');
  if (!modal || !modalContent || !modal.showModal) return;

  function openProject(id) {
    const project = PROJECTS.find((item) => item.id === id);
    if (!project || modal.open) return;
    modalContent.innerHTML = modalTemplate(project);
    modal.showModal();
    setAddress(`#project=${id}`);
    modal.scrollTop = 0;
    document.documentElement.classList.add('is-locked');
  }

  function closeModal() {
    if (!modal.open || modal.classList.contains('is-closing')) return;
    modal.classList.add('is-closing');
    setTimeout(() => {
      modal.classList.remove('is-closing');
      modal.close(); // returns focus to the button that opened it
    }, reducedMotion() ? 0 : 200);
  }

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open-project]');
    if (opener) openProject(opener.dataset.openProject);
  });

  modal.addEventListener('click', async (event) => {
    const copier = event.target.closest('[data-copy-project]');
    if (!copier) return;
    const copied = await window.Portfolio.copyText(location.href);
    copier.textContent = copied ? 'Link copied' : 'Copy it from the address bar';
    setTimeout(() => { copier.textContent = 'Copy link to this project'; }, 2500);
  });

  modal.addEventListener('click', (event) => {
    const closer = event.target.closest('[data-close-modal]');
    if (closer && closer.hash) {
      // Close first, then travel, because the page is scroll-locked while open
      event.preventDefault();
      modal.addEventListener('close', () => {
        const target = find(closer.hash);
        if (target) target.scrollIntoView();
      }, { once: true });
    }
    if (closer || event.target === modal) closeModal(); // a click on the backdrop targets the dialog itself
  });
  // Escape fires "cancel": replace the instant close with the animated one
  modal.addEventListener('cancel', (event) => { event.preventDefault(); closeModal(); });
  modal.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    if (projectInAddress()) setAddress('');
  });

  // Arriving through a shared project link
  function openFromAddress() {
    const id = projectInAddress();
    if (!PROJECTS.some((project) => project.id === id)) return;
    find('#projects').scrollIntoView({ behavior: 'instant' });
    openProject(id);
  }
  addEventListener('hashchange', openFromAddress);
  openFromAddress();
})();
