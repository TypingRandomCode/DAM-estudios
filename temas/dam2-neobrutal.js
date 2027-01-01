(() => {
  const LS_THEME = 'dam2_theme_v1';
  const root = document.documentElement;
  const metaScript = document.currentScript;
  const backHref = (metaScript && metaScript.dataset.back) || '../../asignatura.html?id=kotlin';
  const backLabel = (metaScript && metaScript.dataset.backLabel) || '← VOLVER A KOTLIN (RA-2)';
  const tagLabel = (metaScript && metaScript.dataset.tag) || 'KOTLIN · RA-2';
  const shortBackLabel = backLabel
    .replace(/^←\s*VOLVER A\s+/i, '← ')
    .replace(/[()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const IBM_PLEX_URL = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap';
  const THEME_COLORS = { acid: '#c6ff00', editorial: '#f8f5ee', dark: '#111113', minimal: '#14171c' };

  function ensureMinimalFonts() {
    if (document.getElementById('dam2-ibm-plex-font')) return;
    const target = document.head || document.documentElement;
    if (!target) return;
    const link = document.createElement('link');
    link.id = 'dam2-ibm-plex-font';
    link.rel = 'stylesheet';
    link.href = IBM_PLEX_URL;
    target.appendChild(link);
  }

  function applyTheme(t) {
    const valid = ['acid', 'editorial', 'dark', 'minimal'].includes(t) ? t : 'acid';
    root.setAttribute('data-dam2-theme', valid);
    // Sincroniza también el data-theme interno de las guías (dark vs light) para contrastes de SVGs/elementos internos
    root.setAttribute('data-theme', (valid === 'dark' || valid === 'minimal') ? 'dark' : 'light');
    if (valid === 'minimal') ensureMinimalFonts();
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', THEME_COLORS[valid] || '#14171c');
    document.querySelectorAll('.dam2-nb-th').forEach(b => b.classList.toggle('active', b.dataset.th === valid));
    try { localStorage.setItem(LS_THEME, valid); } catch {}
  }

  // Aplica inmediatamente antes del render para evitar flash
  applyTheme(localStorage.getItem(LS_THEME) || 'acid');

  // Convierte backticks inline (`codigo`) en <code> reales dentro de prosa, quizzes, flashcards y ejercicios
  const SKIP_BT_SELECTOR = 'pre, code, script, style, noscript, textarea, input, select, option, svg, .sim-out, .lab-out, .sim-log, .bs-log, .phone-log, .sol-box, .bug-code, .fill-box, .code-win, .code-block, .code-wrap, .ide-box, .starter-pre';
  const BT_RE = /`([^`\n]{1,160})`/g;
  let btBusy = false;

  function upgradeBackticks(container) {
    if (!container || btBusy) return;
    btBusy = true;
    try {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || node.nodeValue.indexOf('`') === -1) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent || parent.closest(SKIP_BT_SELECTOR)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const nodes = [];
      let cur;
      while ((cur = walker.nextNode())) nodes.push(cur);
      for (const textNode of nodes) {
        const raw = textNode.nodeValue;
        BT_RE.lastIndex = 0;
        if (!BT_RE.test(raw)) continue;
        BT_RE.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0;
        let m;
        while ((m = BT_RE.exec(raw)) !== null) {
          if (m.index > last) frag.appendChild(document.createTextNode(raw.slice(last, m.index)));
          const codeEl = document.createElement('code');
          codeEl.textContent = m[1];
          frag.appendChild(codeEl);
          last = BT_RE.lastIndex;
        }
        if (last < raw.length) frag.appendChild(document.createTextNode(raw.slice(last)));
        if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
      }
    } finally {
      btBusy = false;
    }
  }

  function initBackticks() {
    upgradeBackticks(document.body);
    if (typeof MutationObserver !== 'function') return;
    let scheduled = false;
    const obs = new MutationObserver(() => {
      if (btBusy || scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        upgradeBackticks(document.body);
      });
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function mountBar() {
    if (document.getElementById('dam2-nb-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'dam2-nb-bar';
    bar.className = 'dam2-nb-bar';
    bar.innerHTML = `
      <div class="dam2-nb-left">
        <a class="dam2-nb-back" href="${backHref}" title="${backLabel}"><span class="nb-lbl-full">${backLabel}</span><span class="nb-lbl-short">${shortBackLabel}</span></a>
        <a class="dam2-nb-home" href="../../index.html"><span class="nb-lbl-full">INICIO DAM2</span><span class="nb-lbl-short">INICIO</span></a>
        <span class="dam2-nb-tag">${tagLabel}</span>
      </div>
      <div class="dam2-nb-themes" role="group" aria-label="Cambiar paleta DAM2">
        <button class="dam2-nb-th" data-th="acid" type="button">ÁCIDO</button>
        <button class="dam2-nb-th" data-th="editorial" type="button"><span class="nb-lbl-full">EDITORIAL</span><span class="nb-lbl-short">EDIT</span></button>
        <button class="dam2-nb-th" data-th="dark" type="button">DARK</button>
        <button class="dam2-nb-th" data-th="minimal" type="button">MINIMAL</button>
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
    initBackticks();
    // Carga el mini-dock sincronizado de Radio Global si existe en la raíz
    if (!document.getElementById('dam2-radio-dock-js')) {
      const rs = document.createElement('script');
      rs.id = 'dam2-radio-dock-js';
      rs.defer = true;
      rs.src = '../../radio-dock.js';
      document.body.appendChild(rs);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar);
  else mountBar();
})();
