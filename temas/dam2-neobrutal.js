(() => {
  const LS_THEME = 'dam2_theme_v1';
  const root = document.documentElement;
  const metaScript = document.currentScript;
  const backHref = (metaScript && metaScript.dataset.back) || '../../asignatura.html?id=kotlin';
  const backLabel = (metaScript && metaScript.dataset.backLabel) || '← VOLVER A KOTLIN (RA-2)';
  const tagLabel = (metaScript && metaScript.dataset.tag) || 'KOTLIN · RA-2';

  function applyTheme(t) {
    const valid = ['acid', 'editorial', 'dark'].includes(t) ? t : 'acid';
    root.setAttribute('data-dam2-theme', valid);
    // Sincroniza también el data-theme interno de las guías (dark vs light) para contrastes de SVGs/elementos internos
    root.setAttribute('data-theme', valid === 'dark' ? 'dark' : 'light');
    document.querySelectorAll('.dam2-nb-th').forEach(b => b.classList.toggle('active', b.dataset.th === valid));
    try { localStorage.setItem(LS_THEME, valid); } catch {}
  }

  // Aplica inmediatamente antes del render para evitar flash
  applyTheme(localStorage.getItem(LS_THEME) || 'acid');

  function mountBar() {
    if (document.getElementById('dam2-nb-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'dam2-nb-bar';
    bar.className = 'dam2-nb-bar';
    bar.innerHTML = `
      <div class="dam2-nb-left">
        <a class="dam2-nb-back" href="${backHref}">${backLabel}</a>
        <a class="dam2-nb-home" href="../../index.html">INICIO DAM2</a>
        <span class="dam2-nb-tag">${tagLabel}</span>
      </div>
      <div class="dam2-nb-themes" role="group" aria-label="Cambiar paleta DAM2">
        <button class="dam2-nb-th" data-th="acid" type="button">ÁCIDO</button>
        <button class="dam2-nb-th" data-th="editorial" type="button">EDITORIAL</button>
        <button class="dam2-nb-th" data-th="dark" type="button">DARK</button>
      </div>
    `;
    document.body.prepend(bar);
    const syncBarHeight = () => {
      const h = Math.ceil(bar.getBoundingClientRect().height);
      if (h > 0) root.style.setProperty('--nb-bar-h', h + 'px');
    };
    syncBarHeight();
    window.addEventListener('resize', syncBarHeight);
    if (typeof ResizeObserver === 'function') new ResizeObserver(syncBarHeight).observe(bar);
    bar.querySelectorAll('.dam2-nb-th').forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.th));
    });
    // Re-aplica tras los scripts internos de la guía para que gane siempre la paleta global DAM2
    const current = localStorage.getItem(LS_THEME) || 'acid';
    applyTheme(current);
    setTimeout(() => applyTheme(localStorage.getItem(LS_THEME) || 'acid'), 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar);
  else mountBar();
})();
