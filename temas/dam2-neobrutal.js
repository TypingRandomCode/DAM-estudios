(() => {
  const LS_THEME = 'dam2_theme_v1';
  const LS_RA_DONE = 'dam2_ra_topics_done_v1';
  const LS_RECENT = 'dam2_recent_v1';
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

  // Expone setter global para la paleta Ctrl+K
  window.__dam2SetTheme = applyTheme;

  // Aplica inmediatamente antes del render para evitar flash
  applyTheme(localStorage.getItem(LS_THEME) || 'acid');

  // Convierte backticks inline (`codigo`) en <code> reales dentro de prosa, quizzes, flashcards y ejercicios
  const SKIP_BT_SELECTOR = 'pre, code, script, style, noscript, textarea, input, select, option, svg, .sim-out, .lab-out, .sim-log, .bs-log, .phone-log, .sol-box, .bug-code, .fill-box, .code-win, .code-block, .code-wrap, .ide-box, .starter-pre, .dam2-study-foot';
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

  // ===== PROGRESO REAL POR TEMA + "CONTINUAR DONDE LO DEJASTE" =====
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function notifyParentProgress() {
    if (window.self === window.top) return;
    try {
      window.parent.postMessage({ type: 'DAM2_PROGRESS_SYNC' }, window.location.origin);
    } catch {}
  }

  function getActiveViewKey() {
    const activeSec = document.querySelector('section.view.active[id^="view-"]');
    if (activeSec && activeSec.id) {
      return activeSec.id.replace(/^view-/, '');
    }
    const activeNav = document.querySelector('.nav-item.active[data-view]');
    if (activeNav && activeNav.dataset.view) return activeNav.dataset.view;
    const sp = new URLSearchParams(window.location.search);
    return sp.get('view') || '';
  }

  function getRelPagePath() {
    const m = window.location.pathname.match(/temas\/[^/]+\/[^/]+\.html$/i);
    return m ? ('./' + m[0].replace(/^\/+/, '')) : '';
  }

  function resolveCurrentTopic() {
    const catalog = window.DAM2_ASIGNATURAS;
    const relPath = getRelPagePath();
    if (!catalog || !relPath) return null;

    const viewKey = getActiveViewKey();
    const candidates = [];

    for (const sub of Object.values(catalog)) {
      for (const ra of (sub.ras || [])) {
        for (const t of (ra.topics || [])) {
          if (!t.href) continue;
          const [baseHref, qs] = t.href.split('?');
          if (baseHref.toLowerCase() !== relPath.toLowerCase()) continue;
          const params = new URLSearchParams(qs || '');
          const tView = params.get('view') || '';
          candidates.push({
            id: t.id,
            tag: t.tag || '',
            title: t.title || '',
            href: t.href,
            view: tView,
            subId: sub.id,
            subShort: sub.short,
            subName: sub.name,
            raId: ra.id
          });
        }
      }
    }

    if (!candidates.length) return null;
    if (viewKey) {
      const exact = candidates.find(c => c.view === viewKey);
      if (exact) return exact;
    }
    // Si es una guía en vista "home" (portada del RA), devuelve un descriptor de la guía sin pisar el ID de un módulo específico
    if (viewKey === 'home' && candidates.some(c => c.view)) {
      const first = candidates[0];
      return {
        id: null,
        tag: `${first.subShort} · ${first.raId}`,
        title: `${first.subName} · ${first.raId} (Portada)`,
        href: relPath,
        view: 'home',
        subId: first.subId,
        subShort: first.subShort,
        subName: first.subName,
        raId: first.raId,
        siblings: candidates
      };
    }
    return candidates[0];
  }

  function recordRecentTopic(topic) {
    if (!topic || !topic.href) return;
    const list = readJson(LS_RECENT, []);
    const arr = Array.isArray(list) ? list : [];
    const entry = {
      id: topic.id || '',
      title: topic.title,
      tag: topic.tag,
      subId: topic.subId,
      subShort: topic.subShort,
      subName: topic.subName,
      raId: topic.raId,
      href: topic.href,
      ts: Date.now()
    };
    const key = entry.id || entry.href;
    const filtered = arr.filter(x => x && (x.id || x.href) !== key);
    filtered.unshift(entry);
    try { localStorage.setItem(LS_RECENT, JSON.stringify(filtered.slice(0, 6))); } catch {}
    notifyParentProgress();
  }

  let currentTopic = null;

  function isTopicDone(tid) {
    if (!tid) return false;
    const map = readJson(LS_RA_DONE, {});
    return Boolean(map[tid]);
  }

  function toggleCurrentTopicDone() {
    if (!currentTopic || !currentTopic.id) return;
    const map = readJson(LS_RA_DONE, {});
    map[currentTopic.id] = !map[currentTopic.id];
    try { localStorage.setItem(LS_RA_DONE, JSON.stringify(map)); } catch {}
    renderStudyControls();
    notifyParentProgress();
  }

  function ensureFooterWidget(container) {
    if (!container) return null;
    let box = document.getElementById('dam2-study-foot');
    if (!box) {
      box = document.createElement('div');
      box.id = 'dam2-study-foot';
      box.className = 'dam2-study-foot';
      box.innerHTML = `
        <div class="dsf-left">
          <span class="dsf-kicker" id="dsf-kicker">PROGRESO REAL · DAM2</span>
          <strong class="dsf-title" id="dsf-title">Tema actual</strong>
          <span class="dsf-meta" id="dsf-meta">Se sincroniza automáticamente con tu barra de progreso en Inicio y Asignaturas.</span>
        </div>
        <div class="dsf-acts">
          <button class="dsf-btn primary" id="dsf-toggle" type="button">[ ] MARCAR COMO ESTUDIADO</button>
          <button class="dsf-btn" id="dsf-print" type="button" title="Imprimir o guardar este tema en PDF limpio">PDF / IMPRIMIR</button>
          <a class="dsf-btn" href="${backHref}">VER TODOS LOS RAs →</a>
        </div>
      `;
      box.querySelector('#dsf-toggle').addEventListener('click', toggleCurrentTopicDone);
      box.querySelector('#dsf-print').addEventListener('click', () => triggerCleanPrint(false, true));
    }
    if (box.parentNode !== container) {
      container.appendChild(box);
    }
    return box;
  }

  function renderStudyControls() {
    const topBtn = document.getElementById('dam2-nb-done');
    const topic = currentTopic;

    if (!topic || !topic.id) {
      if (topBtn) topBtn.style.display = 'none';
      const oldFoot = document.getElementById('dam2-study-foot');
      if (oldFoot) oldFoot.style.display = 'none';
      return;
    }

    const done = isTopicDone(topic.id);
    if (topBtn) {
      topBtn.style.display = 'inline-flex';
      topBtn.classList.toggle('is-done', done);
      topBtn.innerHTML = done
        ? '<span class="nb-lbl-full">[✓] ESTUDIADO</span><span class="nb-lbl-short">✓ LISTO</span>'
        : '<span class="nb-lbl-full">[ ] MARCAR TEMA</span><span class="nb-lbl-short">MARCAR</span>';
      topBtn.title = done
        ? `Tema dominado: ${topic.title}. Pulsa para desmarcar.`
        : `Marcar como estudiado: ${topic.title}`;
    }

    const activeView = document.querySelector('section.view.active');
    const host = activeView || document.querySelector('.stage-inner, .wrap, main') || document.body;
    const box = ensureFooterWidget(host);
    if (box) {
      box.style.display = 'flex';
      box.classList.toggle('is-done', done);
      box.querySelector('#dsf-kicker').textContent = `${topic.subShort} · ${topic.raId} · ${topic.tag || 'PROGRESO'}`;
      box.querySelector('#dsf-title').textContent = done
        ? `✓ Dominado: ${topic.title}`
        : `¿Terminaste «${topic.title}»?`;
      const btn = box.querySelector('#dsf-toggle');
      btn.classList.toggle('is-done', done);
      btn.textContent = done ? '[✓] TEMA ESTUDIADO' : '[ ] MARCAR COMO ESTUDIADO';
    }
  }

  let lastTrackedKey = '';
  function syncActiveTopic() {
    const topic = resolveCurrentTopic();
    currentTopic = topic;
    if (topic) {
      const k = (topic.id || topic.href) + '|' + (topic.view || '');
      if (k !== lastTrackedKey) {
        lastTrackedKey = k;
        // Solo guardamos en "Continuar donde lo dejaste" módulos concretos o páginas de ejercicios
        if (topic.id) recordRecentTopic(topic);
      }
    }
    renderStudyControls();
  }

  function initStudyTracking() {
    const start = () => {
      syncActiveTopic();
      // Observa cambios de módulo interno (.view.active) en guías interactivas
      const views = document.querySelectorAll('section.view');
      if (views.length && typeof MutationObserver === 'function') {
        const vObs = new MutationObserver(() => {
          requestAnimationFrame(syncActiveTopic);
        });
        views.forEach(v => vObs.observe(v, { attributes: true, attributeFilter: ['class'] }));
      }
      window.addEventListener('popstate', () => setTimeout(syncActiveTopic, 40));
      window.addEventListener('hashchange', () => setTimeout(syncActiveTopic, 40));
      window.addEventListener('storage', (e) => {
        if (e.key === LS_RA_DONE) renderStudyControls();
      });
    };

    if (window.DAM2_ASIGNATURAS) {
      start();
      return;
    }
    const sc = document.createElement('script');
    sc.src = '../../asignaturas-data.js';
    sc.dataset.dam2Catalog = '1';
    sc.onload = start;
    document.head.appendChild(sc);
  }

  // ===== IMPRESIÓN / EXPORTAR A PDF LIMPIO =====
  let printDetailsOpened = [];

  function ensurePrintHeader(modeAll) {
    let hdr = document.getElementById('dam2-print-header');
    if (!hdr) {
      hdr = document.createElement('div');
      hdr.id = 'dam2-print-header';
      hdr.className = 'dam2-print-header';
      document.body.prepend(hdr);
    }
    const nowStr = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
    const subTitle = modeAll
      ? `${tagLabel} · RA COMPLETO`
      : (currentTopic ? `${currentTopic.subShort} · ${currentTopic.raId} · ${currentTopic.title}` : `${tagLabel} · ${document.title.replace(/\s*[—|·]\s*Cuaderno DAM2.*$/i, '')}`);
    hdr.innerHTML = `
      <div class="dph-left">
        <strong>CUADERNO DAM2 // APUNTES LIMPIOS</strong>
        <span>${subTitle}</span>
      </div>
      <div class="dph-right">
        <div>Exportado: ${nowStr}</div>
        <div>dam.cuaderno-estudios.workers.dev</div>
      </div>
    `;
  }

  function cleanupAfterPrint() {
    root.classList.remove('dam2-print-all', 'dam2-print-solutions');
    printDetailsOpened.forEach(d => { try { d.open = false; } catch {} });
    printDetailsOpened = [];
  }

  window.addEventListener('afterprint', cleanupAfterPrint);

  function triggerCleanPrint(allViews, includeSolutions) {
    const pop = document.getElementById('dam2-print-pop');
    if (pop) pop.classList.remove('open');

    cleanupAfterPrint();
    if (allViews) root.classList.add('dam2-print-all');
    if (includeSolutions) {
      root.classList.add('dam2-print-solutions');
      document.querySelectorAll('details:not([open])').forEach(d => {
        d.open = true;
        printDetailsOpened.push(d);
      });
    }
    ensurePrintHeader(Boolean(allViews));
    setTimeout(() => {
      window.print();
      // Respaldo por si algún navegador no dispara afterprint tras cancelar
      setTimeout(cleanupAfterPrint, 1200);
    }, 60);
  }

  function mountBar() {
    if (document.getElementById('dam2-nb-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'dam2-nb-bar';
    bar.className = 'dam2-nb-bar';
    const hasMultiViews = document.querySelectorAll('section.view').length > 1;
    bar.innerHTML = `
      <div class="dam2-nb-left">
        <a class="dam2-nb-back" href="${backHref}" title="${backLabel}"><span class="nb-lbl-full">${backLabel}</span><span class="nb-lbl-short">${shortBackLabel}</span></a>
        <a class="dam2-nb-home" href="../../index.html"><span class="nb-lbl-full">INICIO DAM2</span><span class="nb-lbl-short">INICIO</span></a>
        <span class="dam2-nb-tag">${tagLabel}</span>
      </div>
      <div class="dam2-nb-right">
        <button class="dam2-nb-study" id="dam2-nb-done" type="button" style="display:none;">[ ] MARCAR TEMA</button>
        <div class="dam2-nb-print-wrap">
          <button class="dam2-nb-print" id="dam2-nb-print-btn" type="button" title="Imprimir o guardar en PDF limpio"><span class="nb-lbl-full">PDF / IMPRIMIR</span><span class="nb-lbl-short">PDF</span></button>
          <div class="dam2-print-pop" id="dam2-print-pop" role="dialog" aria-label="Opciones de exportación PDF">
            <div class="dpp-head"><span>EXPORTAR A PDF LIMPIO</span><button type="button" id="dpp-close" style="background:none;border:0;color:inherit;font:inherit;cursor:pointer;">×</button></div>
            <button class="dpp-opt" id="dpp-cur" type="button">${hasMultiViews ? 'ESTE MÓDULO ACTUAL' : 'ESTA PÁGINA COMPLETA'}<span>Fondo blanco, sin barras y código sin cortes.</span></button>
            ${hasMultiViews ? '<button class="dpp-opt" id="dpp-all" type="button">TODO EL RA COMPLETO<span>Exporta todos los módulos de esta guía en un solo PDF.</span></button>' : ''}
            <label class="dpp-chk"><input type="checkbox" id="dpp-sol" checked /><span>Incluir soluciones y respuestas desplegables</span></label>
            <div class="dpp-hint">En el diálogo del navegador elige <strong>Guardar como PDF</strong> (A4 vertical).</div>
          </div>
        </div>
        <button class="dam2-nb-search" id="dam2-nb-cmdk" data-cmdk-open type="button" title="Buscador global (Ctrl + K)"><span class="nb-lbl-full">BUSCAR [CTRL+K]</span><span class="nb-lbl-short">BUSCAR</span></button>
        <div class="dam2-nb-themes" role="group" aria-label="Cambiar paleta DAM2">
          <button class="dam2-nb-th" data-th="acid" type="button">ÁCIDO</button>
          <button class="dam2-nb-th" data-th="editorial" type="button"><span class="nb-lbl-full">EDITORIAL</span><span class="nb-lbl-short">EDIT</span></button>
          <button class="dam2-nb-th" data-th="dark" type="button">DARK</button>
          <button class="dam2-nb-th" data-th="minimal" type="button">MINIMAL</button>
        </div>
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
    const doneBtn = document.getElementById('dam2-nb-done');
    if (doneBtn) doneBtn.addEventListener('click', toggleCurrentTopicDone);
    const cmdkBtn = document.getElementById('dam2-nb-cmdk');
    if (cmdkBtn) {
      cmdkBtn.addEventListener('click', () => {
        if (typeof window.__dam2OpenCmdk === 'function') window.__dam2OpenCmdk();
      });
    }
    const printBtn = document.getElementById('dam2-nb-print-btn');
    const printPop = document.getElementById('dam2-print-pop');
    const dppSol = document.getElementById('dpp-sol');
    const dppCur = document.getElementById('dpp-cur');
    const dppAll = document.getElementById('dpp-all');
    const dppClose = document.getElementById('dpp-close');
    if (printBtn && printPop) {
      printBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        printPop.classList.toggle('open');
      });
      printPop.addEventListener('click', (e) => e.stopPropagation());
      document.addEventListener('click', () => printPop.classList.remove('open'));
      if (dppClose) dppClose.addEventListener('click', () => printPop.classList.remove('open'));
      if (dppCur) dppCur.addEventListener('click', () => triggerCleanPrint(false, Boolean(dppSol && dppSol.checked)));
      if (dppAll) dppAll.addEventListener('click', () => triggerCleanPrint(true, Boolean(dppSol && dppSol.checked)));
    }
    // Re-aplica tras los scripts internos de la guía para que gane siempre la paleta global DAM2
    const current = localStorage.getItem(LS_THEME) || 'acid';
    applyTheme(current);
    setTimeout(() => applyTheme(localStorage.getItem(LS_THEME) || 'acid'), 60);
    initBackticks();
    initStudyTracking();

    // Carga el puente de Radio continua + buscador global Ctrl+K
    if (!document.getElementById('dam2-radio-dock-js')) {
      const rs = document.createElement('script');
      rs.id = 'dam2-radio-dock-js';
      rs.defer = true;
      rs.src = '../../radio-dock.js';
      document.body.appendChild(rs);
    }
    if (!document.getElementById('dam2-cmdk-js')) {
      const cs = document.createElement('script');
      cs.id = 'dam2-cmdk-js';
      cs.defer = true;
      cs.src = '../../dam2-cmdk.js';
      document.body.appendChild(cs);
    }
    if (!document.querySelector('link[rel="manifest"]')) {
      const ml = document.createElement('link');
      ml.rel = 'manifest';
      ml.href = '../../manifest.webmanifest';
      (document.head || document.documentElement).appendChild(ml);
    }
    if (!document.getElementById('dam2-pwa-js')) {
      const ps = document.createElement('script');
      ps.id = 'dam2-pwa-js';
      ps.defer = true;
      ps.src = '../../dam2-pwa.js';
      document.body.appendChild(ps);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar);
  else mountBar();
})();
