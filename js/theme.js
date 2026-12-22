/* theme.js: dark/light theme. Loaded in <head> without defer so the saved
   theme is applied before the first paint. */
(function () {
  'use strict';

  const STORAGE_KEY = 'portfolio-theme';
  const THEME_COLORS = { dark: '#080B14', light: '#F5F7FC' };
  const root = document.documentElement;

  // Lets CSS know scripts are running (loader, reveals and accordions depend on it)
  root.classList.add('js');

  // Storage can be blocked in private windows, so every access is guarded
  function readSavedTheme() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (error) { return null; }
  }
  function saveTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (error) { /* preference just won't persist */ }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = THEME_COLORS[theme];
    const toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    document.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  }

  // Dark is the default until the visitor chooses otherwise
  applyTheme(readSavedTheme() === 'light' ? 'light' : 'dark');

  function toggleTheme(event) {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    saveTheme(next);

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion) {
      applyTheme(next);
      return;
    }

    // Circular reveal that grows from the toggle button
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    document.startViewTransition(() => applyTheme(next)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => { /* transition skipped by the browser; the theme is already applied */ });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(root.dataset.theme);
    const toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.addEventListener('click', toggleTheme);
  });
})();
