(() => {
  // Puente ligero para páginas abiertas dentro del reproductor continuo (misma pestaña, sin cortes)
  // - Cuando esta página corre dentro del stage de index.html:
  //   1) Intercepta enlaces de vuelta a index.html para volver a la portada al instante sin recargar.
  //   2) Sincroniza en tiempo real los cambios de tema con la barra inferior de radio.
  if (window.__DAM2_STAGE_BRIDGE__) return;
  window.__DAM2_STAGE_BRIDGE__ = true;
  if (window.self === window.top) return;

  const LS_THEME = 'dam2_theme_v1';

  function notifyTheme() {
    try {
      const t = document.documentElement.getAttribute('data-dam2-theme')
        || (document.body && document.body.getAttribute('data-theme'))
        || localStorage.getItem(LS_THEME);
      if (t) window.parent.postMessage({ type: 'DAM2_THEME', theme: t }, window.location.origin);
    } catch {}
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const raw = a.getAttribute('href') || '';
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return;
    let u;
    try { u = new URL(a.href, window.location.href); } catch { return; }
    if (u.origin !== window.location.origin) return;
    const cleanPath = u.pathname.replace(/\/+$/, '');
    if (cleanPath === '' || /\/index\.html$/i.test(cleanPath)) {
      e.preventDefault();
      const taskId = u.searchParams.get('tarea') || u.searchParams.get('ev') || '';
      window.parent.postMessage({ type: 'DAM2_STAGE_HOME', hash: u.hash || '', taskId }, window.location.origin);
    }
  }, true);

  if (typeof MutationObserver === 'function') {
    const obs = new MutationObserver(notifyTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dam2-theme'] });
    const watchBody = () => {
      if (document.body) obs.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchBody);
    else watchBody();
  }
})();
