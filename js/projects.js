/* projects.js: project data, cards and the details dialog.
   To add a project, copy an object in PROJECTS and edit it (see README). */
(function () {
  'use strict';

  const { find, findAll, escapeHtml, icon, isPlaceholder, reducedMotion } = window.Portfolio;

  /* diagram: nodes sit on a 400 x 170 canvas; x and y are each node's centre.
     edges connect nodes by position in the list: [from, to].
     githubUrl: leave empty for private work and no GitHub button is shown.
     icon: any icon from the sprite in index.html, without the i- prefix.
     The first category sets the card's color. The first four projects show before "Show all".
     featured: true gives the project a wide card. */
  const PROJECTS = [
    {
      id: 'plexos-intelligence',
      title: 'PLEXOS Intelligence (AI Studio)',
      kind: 'professional',
      icon: 'agents',
      categories: ['ai', 'backend'],
      featured: true,
      description: 'An enterprise Agentic AI platform where energy analysts work with PLEXOS and Aurora power-market models through autonomous, tool-using AI agents.',
      technologies: ['Python', 'FastAPI', 'Claude Agent SDK', 'LangGraph', 'DeepAgents', 'MCP', 'LiteLLM', 'Kubernetes', 'Vue 3', '.NET', 'PostgreSQL'],
      features: ['Isolated Kubernetes pod for each user', 'Interchangeable agent runtimes: Claude Agent SDK and LangGraph DeepAgents', 'About 30 tool groups served through MCP', 'Specialist sub-agents for inspection, diagnostics, data analysis, ML and advice', '63 reusable agent skills', 'Human approval for sensitive operations', 'Long-term memory', 'Goal Mode with automated goal evaluation', 'Central model gateway, guardrails and model routing', 'Tracing with Arize Phoenix and Application Insights'],
      impact: [{ value: '150+', label: 'agent capabilities' }, { value: '63', label: 'reusable agent skills' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 42, y: 85, label: 'Analyst' }, { x: 138, y: 85, label: 'Agent pod', accent: true }, { x: 250, y: 32, label: 'Sub-agents' }, { x: 250, y: 85, label: 'MCP tools' }, { x: 250, y: 138, label: 'Skills' }, { x: 354, y: 85, label: 'Approval', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]]
      }
    },
    {
      id: 'plexos-multi-agent',
      title: 'Multi-Agent Assistant for PLEXOS Model Configuration',
      kind: 'professional',
      icon: 'graph',
      categories: ['ai'],
      description: 'A production-grade multi-agent assistant that automates complex PLEXOS model configuration, from database changes to simulation runs and validation.',
      technologies: ['Python', 'FastAPI', 'LangGraph', 'DeepAgents', 'Claude Agent SDK', 'PostgreSQL', 'SQLite', 'Azure Kubernetes Service'],
      features: ['Four specialized subagents with 30+ tools', 'Human-in-the-loop approvals', 'Execute, Plan and Advisor modes', 'Tenant-scoped checkpointing', 'Persistent, recoverable agent workflows', 'Isolated Kubernetes pods for secure multi-tenant execution'],
      impact: [{ value: '60–70%', label: 'reduction in model configuration time' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 48, y: 85, label: 'Request' }, { x: 148, y: 85, label: 'Orchestrator', accent: true }, { x: 256, y: 24, label: 'Database' }, { x: 256, y: 65, label: 'Edit' }, { x: 256, y: 106, label: 'Simulate' }, { x: 256, y: 147, label: 'Validate' }, { x: 355, y: 85, label: 'Approval', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 6], [3, 6], [4, 6], [5, 6]]
      }
    },
    {
      id: 'solution-querying',
      title: 'High-Performance Data Querying and APIs',
      kind: 'professional',
      icon: 'bolt',
      categories: ['backend'],
      description: 'Faster querying across large sets of simulation solutions, using streaming, caching and leaner data structures.',
      technologies: ['C#', '.NET', 'REST APIs', 'IMemoryCache', 'Streaming', 'SQL'],
      features: ['Streamed responses', 'In-memory metadata caching', 'Record-struct-based grouping', 'Lazy loading and query optimization', 'Faster dataset publishing and downloads'],
      impact: [{ value: '90%', label: 'faster time to first byte' }, { value: '40%', label: 'smaller response payload' }, { value: '50%', label: 'lower peak memory usage' }, { value: '60%', label: 'lower API latency' }, { value: '60s → 10s', label: 'dataset download time' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 48, y: 85, label: 'REST API' }, { x: 152, y: 85, label: 'Cache', accent: true }, { x: 236, y: 132, label: 'SQL' }, { x: 344, y: 85, label: 'Stream', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [2, 3]]
      }
    },
    {
      id: 'rag-support-assistant',
      title: 'Agentic RAG Support Assistant',
      kind: 'professional',
      icon: 'rag',
      categories: ['ai'],
      featured: true,
      description: 'A production-grade technical support assistant for PLEXOS that gives context-aware answers from enterprise documentation, each backed by citations.',
      technologies: ['Python', 'FastAPI', 'LangGraph', 'DeepAgents', 'SQLite FTS5', 'sqlite-vec', 'BM25', 'RRF', 'Azure Blob Storage', 'GitBook API'],
      features: ['Hybrid BM25 and vector retrieval', 'Reciprocal Rank Fusion', 'Citation-grounded responses', 'Automated document ingestion', 'Document normalization, chunking and embeddings', 'Versioned index publishing', 'Multi-agent orchestration', 'SSE streaming', 'Observability and tracing'],
      impact: [],
      githubUrl: '',
      showcase: true,
      diagram: {
        nodes: [{ x: 46, y: 85, label: 'Query' }, { x: 138, y: 85, label: 'Orchestrator', accent: true }, { x: 236, y: 40, label: 'BM25' }, { x: 236, y: 130, label: 'Vector' }, { x: 296, y: 85, label: 'RRF' }, { x: 361, y: 85, label: 'Answer', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]]
      }
    },
    {
      id: 'plexos-language-assistant',
      title: 'Natural Language Assistant for PLEXOS',
      kind: 'professional',
      icon: 'prompt',
      categories: ['ai'],
      description: 'Energy analysts ask questions about complex PLEXOS simulation data in plain language, with no need to learn database schemas or write SQL.',
      technologies: ['Python', 'FastAPI', 'LangGraph', 'OpenAI Agents SDK', 'LiteLLM', 'SQL Server', 'DuckDB', 'SSE'],
      features: ['Deterministic LangGraph workflow, from intent to answer', 'Agents that choose their own tools', 'SQL validation before anything reaches the database', 'Schema discovery and SQL caching', 'Congestion analysis', 'Live answers and tool updates over SSE', 'Tenant-level authorization', 'Controlled retries, timeouts and disconnect handling', 'Tracing with Arize Phoenix and Application Insights'],
      impact: [],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 42, y: 85, label: 'Question' }, { x: 155, y: 40, label: 'Workflow' }, { x: 155, y: 130, label: 'Agent' }, { x: 260, y: 85, label: 'SQL check', accent: true }, { x: 358, y: 85, label: 'Answer', accent: true }],
        edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]
      }
    },
    {
      id: 'artifact-cloning',
      title: 'Distributed Artifact Cloning System',
      kind: 'professional',
      icon: 'services',
      categories: ['backend'],
      description: 'A fault-tolerant system that clones artifacts and coordinates their complex dependencies across multi-tenant regional and hub environments.',
      technologies: ['C#', '.NET', 'MassTransit', 'Saga State Machines', 'Azure Service Bus', 'Azure Table Storage'],
      features: ['Saga state machines', '8-worker bounded concurrency', 'Compensating transactions for partial failures', 'Priority-based dependency orchestration', 'Fail-fast execution', 'Asynchronous, message-driven processing', 'Serialized shared metadata updates'],
      impact: [{ value: '75–85%', label: 'projected reduction in cloning time' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 50, y: 85, label: 'Saga state', accent: true }, { x: 156, y: 85, label: 'Service Bus' }, { x: 256, y: 32, label: 'Worker' }, { x: 256, y: 85, label: 'Worker' }, { x: 256, y: 138, label: 'Worker' }, { x: 353, y: 85, label: 'Metadata', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]]
      }
    },
    {
      id: 'real-time-interfaces',
      title: 'Real-Time Analytics and AI Chat Interfaces',
      kind: 'professional',
      icon: 'pulse',
      categories: ['frontend'],
      description: 'Responsive interfaces for enterprise analytics and AI applications that stay in sync with live data and stream AI answers as they are written.',
      technologies: ['React.js', 'Vue.js', 'WebSockets', 'Server-Sent Events', 'TanStack Query', 'AG Grid', 'Web Workers'],
      features: ['Live dashboards over WebSockets', 'AI answers streamed as small updates over SSE', 'Sequence validation and reducer-driven state', 'AG Grid virtualization', 'Code splitting, lazy loading and Web Workers'],
      impact: [{ value: '60%', label: 'less AG Grid load time' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 44, y: 85, label: 'Server', accent: true }, { x: 156, y: 40, label: 'WebSockets' }, { x: 156, y: 130, label: 'SSE' }, { x: 340, y: 40, label: 'Dashboard', accent: true }, { x: 246, y: 130, label: 'Reducer' }, { x: 340, y: 130, label: 'AI chat', accent: true }],
        edges: [[0, 1], [0, 2], [1, 3], [2, 4], [4, 5]]
      }
    },
    {
      id: 'component-library',
      title: 'Reusable Vue.js Component Library and Design System',
      kind: 'professional',
      icon: 'shapes',
      categories: ['frontend'],
      description: 'A shared library of documented, tested UI components that keeps interfaces consistent and saves several teams from building the same things twice.',
      technologies: ['Vue.js', 'JavaScript', 'Storybook', 'Jest', 'Component Architecture', 'Unit Testing'],
      features: ['Buttons, form controls, modals, dropdowns and tables', 'Flexible APIs built from props, events and slots', 'Interactive Storybook stories with usage docs', 'Variants, sizes, loading and disabled states', 'Unit tests for rendering, props, interactions, events and edge cases', 'No business-specific code inside the components', 'A shared reference for developers and designers'],
      impact: [{ value: '40%', label: 'faster frontend development cycle (approx.)' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 42, y: 85, label: 'Design' }, { x: 144, y: 85, label: 'Component', accent: true }, { x: 262, y: 38, label: 'Jest tests' }, { x: 262, y: 132, label: 'Storybook' }, { x: 360, y: 85, label: 'Teams', accent: true }],
        edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]]
      }
    },
    {
      id: 'grid-optimization',
      title: 'High-Performance AG Grid for Large Datasets',
      kind: 'professional',
      icon: 'table',
      categories: ['frontend'],
      description: 'A grid optimization strategy that keeps scrolling and editing responsive across enterprise datasets with hundreds of thousands of records.',
      technologies: ['AG Grid', 'JavaScript', 'React.js', 'Vue.js', 'Server-Side Row Model', 'REST APIs', 'Data Virtualization'],
      features: ['Rows loaded in blocks, only when needed', 'Only changed rows updated, with applyTransaction()', 'Bulk save and debounced auto-save', 'Lightweight value formatters in place of heavy cell components', 'Memoization and stable references to avoid extra re-renders', 'Dirty-data tracking for local edits'],
      impact: [{ value: '100K+', label: 'records in a dataset' }],
      githubUrl: '',
      diagram: {
        nodes: [{ x: 38, y: 85, label: 'Grid', accent: true }, { x: 148, y: 38, label: 'Row blocks' }, { x: 262, y: 38, label: 'REST API' }, { x: 148, y: 132, label: 'Edited rows' }, { x: 262, y: 132, label: 'Bulk save' }, { x: 360, y: 85, label: 'Server', accent: true }],
        edges: [[0, 1], [1, 2], [2, 5], [0, 3], [3, 4], [4, 5]]
      }
    },
    {
      id: 'conversational-agent',
      title: 'LLM-Powered Conversational AI Agent',
      kind: 'personal',
      icon: 'chain',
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

  const FIRST_SHOWN = 4;
  const KIND_LABELS = { professional: 'Work at Energy Exemplar', personal: 'Personal project' };

  // Icons inside the diagrams, by node label. Others get a cube.
  const NODE_ICONS = {
    Analyst: 'user', Question: 'user', Request: 'user', Query: 'user', Chat: 'user', 'Agent pod': 'cube', 'Sub-agents': 'agents', 'MCP tools': 'plug', Skills: 'wrench',
    Approval: 'eval', Workflow: 'graph', Agent: 'burst', 'SQL check': 'sql', Answer: 'sse', Orchestrator: 'graph', Database: 'db', Edit: 'wrench', Simulate: 'pulse', Validate: 'eval',
    BM25: 'doc', Vector: 'vector', RRF: 'bars', 'Saga state': 'saga', 'Service Bus': 'bus', Worker: 'services', Metadata: 'table', 'REST API': 'api', Cache: 'cache', SQL: 'sql', Stream: 'sse',
    Server: 'cube', WebSockets: 'socket', SSE: 'sse', Dashboard: 'bars', Reducer: 'merge', 'AI chat': 'burst', Design: 'shapes', Component: 'cube', 'Jest tests': 'eval', Storybook: 'blueprint', Teams: 'agents',
    Grid: 'table', 'Row blocks': 'layers', 'Edited rows': 'feather', 'Bulk save': 'db', LangGraph: 'graph', ChromaDB: 'chroma', Checkpoints: 'copy', Reply: 'sse'
  };

  /* ---------- Templates ---------- */
  const badgeTemplate = (project) => `<span class="card-badge" aria-hidden="true">${icon(project.icon)}</span>`;
  const artTemplate = (project) => `<div class="card-art" aria-hidden="true">${icon(project.icon)}</div>`;

  function diagramTemplate({ diagram, title }) {
    const HALF_HEIGHT = 15;
    const ICON = 11;
    const halfWidth = (node) => node.label.length * 2.95 + 15;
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
      <use class="preview__icon" href="#i-${NODE_ICONS[node.label] || 'cube'}" x="${node.x - halfWidth(node) + 7}" y="${node.y - ICON / 2}" width="${ICON}" height="${ICON}"/>
      <text class="preview__label" x="${node.x + 7}" y="${node.y}">${escapeHtml(node.label)}</text>`).join('');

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
    return `<article class="card project${project.featured ? ' is-featured' : ''}${index >= FIRST_SHOWN ? ' is-extra' : ''}" data-tone="${project.categories[0]}" data-category="${[project.kind, ...project.categories].join(' ')}" data-reveal style="--i:${index % 2}">
      ${artTemplate(project)}
      <div class="project__preview">${diagramTemplate(project)}</div>
      <div class="project__body">
        <header class="project__head">
          ${badgeTemplate(project)}
          <div>${kindTemplate(project)}<h3>${escapeHtml(project.title)}</h3></div>
        </header>
        <p class="project__text">${escapeHtml(project.description)}</p>
        ${impactTemplate(project.impact.slice(0, 3))}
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
        ${badgeTemplate(project)}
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

  // The best projects show first; one button reveals the rest. A filter always shows all its matches.
  const showAll = find('#show-all-projects');
  let expanded = false;
  let filter = 'all';
  function updateShown() {
    if (!grid || !showAll) return;
    grid.classList.toggle('is-collapsed', !expanded && filter === 'all');
    showAll.hidden = filter !== 'all' || PROJECTS.length <= FIRST_SHOWN;
    showAll.setAttribute('aria-expanded', String(expanded));
    find('span', showAll).textContent = expanded ? 'Show fewer projects' : `Show all ${PROJECTS.length} projects`;
  }
  if (showAll) {
    showAll.addEventListener('click', () => {
      expanded = !expanded;
      updateShown();
      if (!expanded) showAll.scrollIntoView({ block: 'center', behavior: 'instant' }); // the page above just got shorter
    });
  }
  updateShown();

  // The wide cards only make sense while every project is showing
  document.addEventListener('filterchange', ({ detail }) => {
    if (detail.group !== 'projects' || !grid) return;
    filter = detail.filter;
    updateShown();
    findAll('.project', grid).forEach((card, index) => card.classList.toggle('is-featured', detail.filter === 'all' && Boolean(PROJECTS[index].featured)));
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
    if (!project) return;
    modalContent.innerHTML = modalTemplate(project);
    modalContent.dataset.tone = project.categories[0];
    if (!modal.open) modal.showModal(); // already open when the address changes to another project
    setAddress(`#project=${id}`);
    modal.scrollTop = 0;
    modal.dataset.project = id;
    modal.dispatchEvent(new CustomEvent('projectopen')); // previews.js plays the scene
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
