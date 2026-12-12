// Theme selection, shared by the site and the demo pages (same origin, so the same localStorage).
// Load it in <head> without defer or async, after the theme-color metas and before the body, so
// the page never paints in the wrong theme. The site inlines it; the demos link /tema.js.
// It sets data-theme="light|dark" on <html> (tokens.css does the rest): the visitor's saved choice,
// else the system setting. It follows changes made in another document (the site toggles while a
// demo is open in an iframe or another tab) and system changes while no choice is saved, and fires
// "themechange" on document so scripts that paint with token colors can redraw.
// window.setTema(theme) saves and applies a choice; the site header toggle calls it.
(function () {
  var KEY = 'tema';
  var root = document.documentElement;
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function saved() {
    try {
      var value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (error) {
      // Storage blocked: behave as if nothing was saved.
      return null;
    }
  }

  function apply(theme) {
    if (root.getAttribute('data-theme') === theme) return;
    root.setAttribute('data-theme', theme);
    // One theme-color meta per theme (data-tema): make the browser use the applied one.
    var metas = document.querySelectorAll('meta[name="theme-color"][data-tema]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].media = metas[i].getAttribute('data-tema') === theme ? 'all' : 'not all';
    }
    document.dispatchEvent(new Event('themechange'));
  }

  function sync() {
    apply(saved() || (systemDark.matches ? 'dark' : 'light'));
  }

  window.setTema = function (theme) {
    try {
      localStorage.setItem(KEY, theme);
    } catch (error) {
      // Storage blocked: the choice still applies to this page.
    }
    apply(theme);
  };

  sync();
  window.addEventListener('storage', function (event) {
    if (event.key === KEY || event.key === null) sync();
  });
  systemDark.addEventListener('change', sync);
})();
