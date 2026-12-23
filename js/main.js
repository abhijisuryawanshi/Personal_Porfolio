/* main.js: shared helpers, page details from config.js, navigation, filters,
   experience accordion and contact form. */

/* Shared helpers used by the other scripts */
window.Portfolio = (function () {
  'use strict';

  const LINK_NAMES = { github: 'GitHub', linkedin: 'LinkedIn', leetcode: 'LeetCode', codechef: 'CodeChef', codeforces: 'Codeforces', email: 'Email' };
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let toastTimer;

  return {
    config: SITE_CONFIG,
    LINK_NAMES,
    find: (selector, scope = document) => scope.querySelector(selector),
    findAll: (selector, scope = document) => [...scope.querySelectorAll(selector)],
    reducedMotion: () => motionQuery.matches,
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    // True on your own computer, false once the site is published
    isLocal: /^(localhost|\[::1\]|127\..*|192\.168\..*|10\..*|)$/.test(location.hostname),
    isPlaceholder: (value) => !value || /YOUR_|example\.com/i.test(value),
    icon: (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`,

    escapeHtml(value) {
      const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return String(value).replace(/[&<>"']/g, (character) => entities[character]);
    },

    toast(message) {
      const toast = document.getElementById('toast');
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3600);
    }
  };
})();

(function () {
  'use strict';

  const { config, LINK_NAMES, find, findAll, isLocal, isPlaceholder, reducedMotion, toast } = window.Portfolio;
  const root = document.documentElement;

  /* ---------- Page loader ---------- */
  function initLoader() {
    const MIN_TIME = reducedMotion() ? 0 : 750;
    const MAX_TIME = 2200; // never hold the page for a slow font or image
    const startedAt = performance.now();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      root.classList.add('is-loaded');
      document.dispatchEvent(new CustomEvent('siteready'));
    };
    const finishAfterMinimum = () => setTimeout(finish, Math.max(0, MIN_TIME - (performance.now() - startedAt)));

    if (document.readyState === 'complete') finishAfterMinimum();
    else addEventListener('load', finishAfterMinimum, { once: true });
    setTimeout(finish, MAX_TIME);
  }

  /* ---------- Details from config.js ----------
     The HTML holds the same text as a fallback for visitors without JavaScript. */
  function initDetails() {
    findAll('[data-config]').forEach((element) => {
      const value = config[element.dataset.config];
      if (typeof value === 'string') element.textContent = value;
    });
    if (!config.availability) findAll('.availability').forEach((badge) => { badge.hidden = true; });

    findAll('[data-resume]').forEach((link) => {
      link.href = config.resume;
      link.download = config.resumeDownloadName;
    });
    findAll('[data-photo]').forEach((image) => {
      // Setting an unchanged src would download the photo twice
      if (image.getAttribute('src') !== config.photo) image.src = config.photo;
      if (image.alt) image.alt = `Portrait of ${config.name}`;
    });
  }

  /* ---------- Profile photo ----------
     The image fades in once loaded. If it fails, it is removed and the
     initials behind it remain, so a broken image never shows. */
  function initPhotos() {
    findAll('[data-photo]').forEach((image) => {
      const settle = () => {
        if (image.naturalWidth) { image.classList.add('is-ready'); return; }
        const initials = image.previousElementSibling;
        if (initials && image.alt) {
          // Keep the portrait's name available to screen readers
          initials.setAttribute('role', 'img');
          initials.setAttribute('aria-label', image.alt);
          initials.removeAttribute('aria-hidden');
        }
        image.remove();
      };
      // The browser may have finished loading, or failed, before this script ran
      if (image.complete && (image.naturalWidth || image.loading !== 'lazy')) settle();
      else {
        image.addEventListener('load', settle, { once: true });
        image.addEventListener('error', settle, { once: true });
      }
    });
  }

  /* ---------- Profile links ---------- */
  function initLinks() {
    findAll('[data-link]').forEach((link) => {
      const key = link.dataset.link;
      const value = key === 'email' ? config.email : config.links[key];

      // Empty links are always hidden. Unfinished ones are hidden on the published
      // site, but stay visible on your computer as a reminder.
      if (!value || (isPlaceholder(value) && !isLocal)) {
        const item = link.closest('.award') ? link : link.closest('li') || link;
        item.hidden = true;
        return;
      }
      if (link.hasAttribute('data-link-text')) link.textContent = value;

      if (isPlaceholder(value)) {
        link.addEventListener('click', (event) => {
          event.preventDefault();
          toast(`${LINK_NAMES[key] || 'This'} link hasn't been added yet.`);
        });
        return;
      }
      if (key === 'email') {
        link.href = `mailto:${value}`;
      } else {
        link.href = value;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    });
  }

  /* A published form that cannot deliver would waste a visitor's message */
  function initFormVisibility() {
    const form = find('#contact-form');
    if (form && !isLocal && !config.formEndpoint && isPlaceholder(config.email)) form.hidden = true;
  }

  /* ---------- Navigation ---------- */
  function initNavigation() {
    const header = find('#site-header');
    const nav = find('#site-nav');
    const menuToggle = find('#menu-toggle');
    const indicator = find('#nav-indicator');
    if (!header || !nav || !menuToggle) return;

    const links = findAll('.nav__link', nav);
    const desktop = matchMedia('(min-width: 1024px)');

    function setMenu(open) {
      header.classList.toggle('is-open', open);
      root.classList.toggle('is-locked', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    function moveIndicator() {
      const active = links.find((link) => link.classList.contains('is-active'));
      if (!indicator || !active || !desktop.matches) return;
      const navBox = nav.getBoundingClientRect();
      const linkBox = active.getBoundingClientRect();
      indicator.style.width = `${linkBox.width}px`;
      indicator.style.transform = `translateX(${linkBox.left - navBox.left}px)`;
      indicator.style.opacity = '1';
    }

    function setActive(id) {
      links.forEach((link) => {
        const isActive = link.hash === `#${id}`;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      moveIndicator();
    }

    menuToggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('is-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });
    // Close the mobile menu when keyboard focus leaves the header
    header.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
    });
    desktop.addEventListener('change', () => { setMenu(false); moveIndicator(); });
    addEventListener('resize', moveIndicator);
    if (document.fonts) document.fonts.ready.then(moveIndicator);

    // Highlight whichever section crosses the middle of the screen
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.dataset.nav || entry.target.id);
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    findAll('[data-section]').forEach((section) => observer.observe(section));
  }

  /* ---------- Filters (shared by skills and projects) ---------- */
  function initFilters() {
    const itemsFor = {
      skills: () => findAll('#skills-grid [data-category]'),
      projects: () => findAll('#projects-grid [data-category]')
    };

    findAll('[data-filter-group]').forEach((group) => {
      const buttons = findAll('[data-filter]', group);
      const getItems = itemsFor[group.dataset.filterGroup];
      if (!getItems) return;

      group.addEventListener('click', (event) => {
        const chosen = event.target.closest('[data-filter]');
        if (!chosen) return;
        const filter = chosen.dataset.filter;

        buttons.forEach((button) => {
          button.classList.toggle('is-active', button === chosen);
          button.setAttribute('aria-pressed', String(button === chosen));
        });

        const visible = getItems().filter((item) => {
          const matches = filter === 'all' || item.dataset.category.split(' ').includes(filter);
          item.hidden = !matches;
          return matches;
        });
        if (visible[0]) visible[0].parentElement.classList.toggle('is-filtered', filter !== 'all');
        document.dispatchEvent(new CustomEvent('filterchange', { detail: { group: group.dataset.filterGroup, filter } }));

        visible.forEach((item, index) => {
          item.classList.add('is-visible');
          if (reducedMotion()) return;
          item.animate(
            [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }],
            { duration: 420, delay: index * 60, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' }
          );
        });
      });
    });
  }

  /* ---------- Experience accordion ---------- */
  function initExperience() {
    const entries = findAll('.entry');
    const expandAll = find('#expand-all');

    const setOpen = (entry, open) => {
      entry.classList.toggle('is-open', open);
      find('.entry__toggle', entry).setAttribute('aria-expanded', String(open));
    };
    const syncExpandAll = () => {
      if (!expandAll) return;
      const allOpen = entries.every((entry) => entry.classList.contains('is-open'));
      expandAll.textContent = allOpen ? 'Collapse all' : 'Expand all';
      expandAll.setAttribute('aria-expanded', String(allOpen));
    };

    entries.forEach((entry) => {
      find('.entry__toggle', entry).addEventListener('click', () => {
        setOpen(entry, !entry.classList.contains('is-open'));
        syncExpandAll();
      });
    });
    if (expandAll) {
      expandAll.addEventListener('click', () => {
        const open = expandAll.getAttribute('aria-expanded') !== 'true';
        entries.forEach((entry) => setOpen(entry, open));
        syncExpandAll();
      });
    }
  }

  /* ---------- Copy email ---------- */
  window.Portfolio.copyText = copyText; // projects.js copies project links
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      // Fallback for browsers or contexts without clipboard permission
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.style.cssText = 'position:fixed;opacity:0';
      // While a dialog is open, only elements inside it can be selected
      (find('dialog[open]') || document.body).append(helper);
      helper.select();
      const copied = document.execCommand('copy');
      helper.remove();
      return copied;
    }
  }

  function initCopyEmail() {
    const button = find('#copy-email');
    if (!button) return;
    const label = find('span', button);

    button.addEventListener('click', async () => {
      if (isPlaceholder(config.email)) {
        toast("An email address hasn't been added yet.");
        return;
      }
      const copied = await copyText(config.email);
      toast(copied ? 'Email address copied.' : `Couldn't copy. The address is ${config.email}`);
      if (copied) {
        label.textContent = 'Copied';
        setTimeout(() => { label.textContent = 'Copy email'; }, 2000);
      }
    });
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    const form = find('#contact-form');
    const status = find('#form-status');
    if (!form || !status) return;

    const fields = findAll('input, textarea', form);
    const submit = find('[type="submit"]', form);
    const requiredMessages = {
      name: 'Enter your name.',
      email: 'Enter your email address.',
      subject: 'Enter a subject.',
      message: 'Write a message.'
    };

    const setStatus = (message, state = '') => {
      status.textContent = message;
      status.dataset.state = state;
    };

    function getError(field) {
      const value = field.value.trim();
      if (!value) return requiredMessages[field.name];
      if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Use a full email address, like name@company.com.';
      if (field.name === 'message' && value.length < 10) return 'Write at least 10 characters.';
      return '';
    }

    function validate(field) {
      const error = getError(field);
      find(`#${field.id}-error`).textContent = error;
      if (error) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      return !error;
    }

    fields.forEach((field) => {
      field.addEventListener('blur', () => { if (field.value) validate(field); });
      // Once a field shows an error, re-check it on every keystroke
      field.addEventListener('input', () => { if (field.hasAttribute('aria-invalid')) validate(field); });
    });

    // Tells the paper plane (animations.js) how many fields are filled in correctly
    const reportProgress = () => form.dispatchEvent(new CustomEvent('formprogress', {
      detail: { done: fields.filter((field) => !getError(field)).length, total: fields.length }
    }));
    form.addEventListener('input', reportProgress);
    addEventListener('pageshow', reportProgress); // browsers may restore typed text

    async function sendToEndpoint(data) {
      submit.disabled = true;
      setStatus('Sending…');
      try {
        const response = await fetch(config.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Form service answered ${response.status}`);
        form.reset();
        form.dispatchEvent(new CustomEvent('messagesent'));
        reportProgress();
        setStatus("Message sent. I'll reply by email.", 'success');
      } catch (error) {
        setStatus("The message couldn't be sent. Check your connection and try again, or email me directly.", 'error');
      } finally {
        submit.disabled = false;
      }
    }

    function openEmailApp({ name, email, subject, message }) {
      const body = `${message}\n\nFrom: ${name}\nReply to: ${email}`;
      location.href = `mailto:${config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      form.dispatchEvent(new CustomEvent('messagesent'));
      setStatus('Your email app should now be open with this message. It is not sent until you press send there. If nothing opened, copy the email address instead.');
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const invalid = fields.filter((field) => !validate(field));
      if (invalid.length) {
        setStatus(invalid.length === 1 ? 'Fix the highlighted field to continue.' : `Fix the ${invalid.length} highlighted fields to continue.`, 'error');
        invalid[0].focus();
        return;
      }

      const data = Object.fromEntries(fields.map((field) => [field.name, field.value.trim()]));
      if (config.formEndpoint) sendToEndpoint(data);
      else if (isPlaceholder(config.email)) setStatus("Your message is valid, but this site doesn't have a contact address yet, so it wasn't sent.", 'error');
      else openEmailApp(data);
    });
  }

  function initFooterYear() {
    const year = find('#year');
    if (year) year.textContent = new Date().getFullYear();
  }

  initLoader();
  initDetails();
  initPhotos();
  initFormVisibility();
  initLinks();
  initNavigation();
  initFilters();
  initExperience();
  initCopyEmail();
  initContactForm();
  initFooterYear();
})();
