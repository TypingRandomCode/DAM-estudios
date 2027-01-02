(() => {
  if (window.__DAM2_CMDK_LOADED__) return;
  window.__DAM2_CMDK_LOADED__ = true;

  const LS_THEME = 'dam2_theme_v1';
  const LS_RECENT = 'dam2_recent_v1';
  const LS_RA_DONE = 'dam2_ra_topics_done_v1';

  // Detecta si estamos en la raíz o dentro de temas/<asignatura>/
  const inTemas = /\/temas\/[^/]+\//i.test(window.location.pathname);
  const ROOT = inTemas ? '../../' : './';
  const isHomePage = !inTemas && (/\/$/i.test(window.location.pathname) || /\/index\.html$/i.test(window.location.pathname) || window.location.pathname === '');

  const norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  const esc = (s) => String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function resolveHref(relHref) {
    if (!relHref) return ROOT + 'index.html';
    if (/^https?:\/\//i.test(relHref)) return relHref;
    const clean = relHref.replace(/^\.\//, '');
    return ROOT + clean;
  }

  function navigateTo(item) {
    closePalette();
    if (!item) return;

    if (item.kind === 'theme') {
      applyGlobalTheme(item.theme);
      return;
    }

    if (item.kind === 'dataModal') {
      if (typeof window.__dam2OpenDataModal === 'function') window.__dam2OpenDataModal();
      return;
    }

    if (item.kind === 'pwaInstall') {
      if (typeof window.__dam2InstallPwa === 'function') window.__dam2InstallPwa();
      else if (typeof window.__dam2OpenDataModal === 'function') window.__dam2OpenDataModal();
      return;
    }

    if (item.kind === 'task') {
      if (isHomePage && typeof window.__dam2OpenTask === 'function') {
        window.__dam2OpenTask(item.taskId);
        return;
      }
      if (window.self !== window.top) {
        try {
          window.parent.postMessage({ type: 'DAM2_STAGE_HOME', taskId: item.taskId, hash: '#calendario' }, window.location.origin);
          return;
        } catch {}
      }
      window.location.href = `${ROOT}index.html?tarea=${encodeURIComponent(item.taskId)}`;
      return;
    }

    if (item.kind === 'homeHash') {
      if (isHomePage) {
        const el = document.querySelector(item.hash);
        if (el) {
          if (typeof window.__dam2ScrollTo === 'function') window.__dam2ScrollTo(el);
          else el.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
      if (window.self !== window.top) {
        try {
          window.parent.postMessage({ type: 'DAM2_STAGE_HOME', hash: item.hash }, window.location.origin);
          return;
        } catch {}
      }
      window.location.href = `${ROOT}index.html${item.hash}`;
      return;
    }

    if (item.kind === 'external' || item.newTab) {
      window.open(item.href, '_blank', 'noopener,noreferrer');
      return;
    }

    const url = resolveHref(item.href);
    if (isHomePage && typeof window.__dam2Nav === 'function') {
      window.__dam2Nav(url);
      return;
    }
    if (window.self !== window.top && /index\.html/i.test(url)) {
      try {
        const u = new URL(url, window.location.href);
        window.parent.postMessage({ type: 'DAM2_STAGE_HOME', hash: u.hash || '' }, window.location.origin);
        return;
      } catch {}
    }
    window.location.href = url;
  }

  function applyGlobalTheme(theme) {
    try { localStorage.setItem(LS_THEME, theme); } catch {}
    if (typeof window.__dam2SetTheme === 'function') {
      window.__dam2SetTheme(theme);
    } else {
      const btn = document.querySelector(`.th-btn[data-th="${theme}"], .dam2-nb-th[data-th="${theme}"]`);
      if (btn) btn.click();
      else {
        if (document.body) document.body.dataset.theme = theme;
        document.documentElement.setAttribute('data-dam2-theme', theme);
      }
    }
  }

  // Carga perezosa de asignaturas-data.js y actividades.json
  let dataLoaded = false;
  let dataPromise = null;
  let cachedEvents = [];

  function ensureCatalogScript() {
    if (window.DAM2_ASIGNATURAS) return Promise.resolve();
    return new Promise((resolve) => {
      const existing = document.querySelector('script[data-dam2-catalog]');
      if (existing) { existing.addEventListener('load', () => resolve(), { once: true }); setTimeout(resolve, 1200); return; }
      const s = document.createElement('script');
      s.src = ROOT + 'asignaturas-data.js';
      s.dataset.dam2Catalog = '1';
      s.onload = () => resolve();
      s.onerror = () => resolve();
      document.head.appendChild(s);
    });
  }

  function ensureEvents() {
    if (cachedEvents.length) return Promise.resolve(cachedEvents);
    return fetch(ROOT + 'actividades.json')
      .then(r => (r.ok ? r.json() : []))
      .then(d => { cachedEvents = Array.isArray(d) ? d : []; return cachedEvents; })
      .catch(() => []);
  }

  function ensureData() {
    if (dataLoaded) return Promise.resolve();
    if (!dataPromise) {
      dataPromise = Promise.all([ensureCatalogScript(), ensureEvents()]).then(() => {
        dataLoaded = true;
      });
    }
    return dataPromise;
  }

  function injectStyles() {
    if (document.getElementById('dam2-cmdk-css')) return;
    const style = document.createElement('style');
    style.id = 'dam2-cmdk-css';
    style.textContent = `
      .cmdk-backdrop {
        position: fixed; inset: 0; z-index: 99995;
        background: rgba(10, 10, 14, 0.72);
        display: none; align-items: flex-start; justify-content: center;
        padding: clamp(1rem, 8vh, 4.5rem) 1rem 1.5rem;
        backdrop-filter: blur(4px);
      }
      .cmdk-backdrop.open { display: flex; }
      .cmdk-dialog {
        width: 100%; max-width: 720px; max-height: min(78vh, 640px);
        background: var(--surface, var(--nb-surface, #ffffff));
        color: var(--ink, var(--nb-ink, #111111));
        border: 3px solid var(--border, var(--nb-border, #111111));
        box-shadow: 10px 10px 0 var(--border, var(--nb-border, #111111));
        display: flex; flex-direction: column; overflow: hidden;
        font-family: 'Space Grotesk', system-ui, sans-serif;
      }
      .cmdk-top {
        display: flex; align-items: center; gap: 0.65rem;
        padding: 0.85rem 1rem;
        border-bottom: 3px solid var(--border, var(--nb-border, #111111));
        background: var(--surface-alt, var(--nb-surface-alt, #fbf9f3));
      }
      .cmdk-prompt {
        font-family: 'JetBrains Mono', 'Space Mono', monospace;
        font-size: 0.78rem; font-weight: 800;
        background: var(--accent, var(--nb-accent, #c6ff00));
        color: var(--accent-ink, var(--nb-accent-ink, #111111));
        border: 2px solid var(--border, var(--nb-border, #111111));
        padding: 0.16rem 0.45rem; flex-shrink: 0;
      }
      .cmdk-input {
        flex: 1; min-width: 0; border: 0; outline: none; background: transparent;
        color: inherit; font-family: 'Space Grotesk', system-ui, sans-serif;
        font-size: 1rem; font-weight: 600;
      }
      .cmdk-input::placeholder { color: var(--ink-muted, var(--nb-muted, #52525b)); opacity: 0.8; }
      .cmdk-close {
        background: transparent; color: inherit;
        border: 2px solid var(--border, var(--nb-border, #111111));
        padding: 0.2rem 0.5rem;
        font-family: 'Space Mono', monospace; font-size: 0.66rem; font-weight: 800;
        cursor: pointer; flex-shrink: 0;
      }
      .cmdk-close:hover { background: var(--accent-2, var(--nb-accent-2, #ff4d1c)); color: #ffffff; }
      .cmdk-tabs {
        display: flex; align-items: center; justify-content: space-between; gap: 0.4rem; flex-wrap: wrap;
        padding: 0.5rem 1rem;
        border-bottom: 2px solid var(--border, var(--nb-border, #111111));
        background: var(--bg, var(--nb-bg, #f3efe4));
      }
      .cmdk-tab-grp { display: flex; gap: 0.35rem; flex-wrap: wrap; }
      .cmdk-tab {
        background: var(--surface, var(--nb-surface, #ffffff));
        color: var(--ink, var(--nb-ink, #111111));
        border: 2px solid var(--border, var(--nb-border, #111111));
        padding: 0.18rem 0.52rem;
        font-family: 'Space Mono', monospace; font-size: 0.65rem; font-weight: 700;
        cursor: pointer;
      }
      .cmdk-tab.active {
        background: var(--ink, var(--nb-ink, #111111));
        color: var(--accent, var(--nb-accent, #c6ff00));
      }
      .cmdk-count {
        font-family: 'Space Mono', monospace; font-size: 0.65rem; font-weight: 700;
        color: var(--ink-muted, var(--nb-muted, #52525b));
      }
      .cmdk-list {
        flex: 1; overflow-y: auto; overscroll-behavior: contain;
        padding: 0.5rem; display: flex; flex-direction: column; gap: 0.28rem;
        scrollbar-width: thin !important;
      }
      .cmdk-grp-lbl {
        font-family: 'Space Mono', monospace; font-size: 0.64rem; font-weight: 800;
        text-transform: uppercase; letter-spacing: 0.05em;
        color: var(--ink-muted, var(--nb-muted, #52525b));
        padding: 0.42rem 0.48rem 0.15rem;
      }
      .cmdk-item {
        width: 100%; text-align: left;
        background: var(--surface-alt, var(--nb-surface-alt, #fbf9f3));
        color: var(--ink, var(--nb-ink, #111111));
        border: 2px solid var(--border, var(--nb-border, #111111));
        padding: 0.58rem 0.72rem;
        display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
        cursor: pointer; transition: background 80ms ease, transform 80ms ease;
      }
      .cmdk-item:hover, .cmdk-item.sel {
        background: var(--accent, var(--nb-accent, #c6ff00));
        color: var(--accent-ink, var(--nb-accent-ink, #111111));
        transform: translate(-1px, -1px);
      }
      .cmdk-item-main { min-width: 0; flex: 1; }
      .cmdk-item-top { display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.15rem; }
      .cmdk-badge {
        font-family: 'Space Mono', monospace; font-size: 0.6rem; font-weight: 800;
        padding: 0.08rem 0.36rem; border: 1.5px solid currentColor;
        background: var(--ink, var(--nb-ink, #111111));
        color: var(--accent, var(--nb-accent, #c6ff00));
      }
      .cmdk-item:hover .cmdk-badge, .cmdk-item.sel .cmdk-badge {
        background: #111111; color: #ffffff; border-color: #111111;
      }
      .cmdk-done {
        font-family: 'Space Mono', monospace; font-size: 0.6rem; font-weight: 800;
        padding: 0.08rem 0.34rem; border: 1.5px solid currentColor;
      }
      .cmdk-title {
        font-weight: 700; font-size: 0.9rem; line-height: 1.25;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .cmdk-sub {
        font-size: 0.76rem; opacity: 0.78; margin-top: 0.1rem;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .cmdk-go {
        font-family: 'Space Mono', monospace; font-size: 0.7rem; font-weight: 800;
        flex-shrink: 0; opacity: 0.85;
      }
      .cmdk-empty {
        padding: 1.8rem 1rem; text-align: center;
        font-family: 'Space Mono', monospace; font-size: 0.76rem;
        color: var(--ink-muted, var(--nb-muted, #52525b));
        border: 2px dashed var(--border, var(--nb-border, #111111));
        margin: 0.4rem;
      }
      .cmdk-foot {
        padding: 0.45rem 0.95rem;
        border-top: 2px solid var(--border, var(--nb-border, #111111));
        background: var(--bg, var(--nb-bg, #f3efe4));
        display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;
        font-family: 'Space Mono', monospace; font-size: 0.63rem; font-weight: 700;
        color: var(--ink-muted, var(--nb-muted, #52525b));
      }
      .cmdk-kbd {
        display: inline-block; padding: 0.06rem 0.32rem;
        border: 1.5px solid var(--border, var(--nb-border, #111111));
        background: var(--surface, var(--nb-surface, #ffffff));
        color: var(--ink, var(--nb-ink, #111111));
        font-size: 0.6rem;
      }

      /* Dark theme adjustments */
      body[data-theme="dark"] .cmdk-dialog,
      html[data-dam2-theme="dark"] .cmdk-dialog {
        background: #1b1b1f; color: #f7f7f7; border-color: #ffffff;
        box-shadow: 10px 10px 0 #d4ff00;
      }
      body[data-theme="dark"] .cmdk-top,
      html[data-dam2-theme="dark"] .cmdk-top { background: #141418; border-color: #ffffff; }
      body[data-theme="dark"] .cmdk-tabs,
      body[data-theme="dark"] .cmdk-foot,
      html[data-dam2-theme="dark"] .cmdk-tabs,
      html[data-dam2-theme="dark"] .cmdk-foot { background: #111113; border-color: #ffffff; color: #c4c4cc; }
      body[data-theme="dark"] .cmdk-tab,
      html[data-dam2-theme="dark"] .cmdk-tab { background: #1b1b1f; color: #f7f7f7; border-color: #ffffff; }
      body[data-theme="dark"] .cmdk-tab.active,
      html[data-dam2-theme="dark"] .cmdk-tab.active { background: #d4ff00; color: #111111; }
      body[data-theme="dark"] .cmdk-item,
      html[data-dam2-theme="dark"] .cmdk-item { background: #222228; color: #f7f7f7; border-color: #52525b; }
      body[data-theme="dark"] .cmdk-item:hover,
      body[data-theme="dark"] .cmdk-item.sel,
      html[data-dam2-theme="dark"] .cmdk-item:hover,
      html[data-dam2-theme="dark"] .cmdk-item.sel { background: #d4ff00; color: #111111; border-color: #d4ff00; }
      body[data-theme="dark"] .cmdk-badge,
      html[data-dam2-theme="dark"] .cmdk-badge { background: #0d0d11; color: #d4ff00; border-color: #d4ff00; }

      /* Minimal theme adjustments */
      body[data-theme="minimal"] .cmdk-dialog,
      html[data-dam2-theme="minimal"] .cmdk-dialog {
        background: #1c2128; color: #e6edf3;
        border: 1px solid #2d333b; border-radius: 10px; box-shadow: 0 20px 48px rgba(0,0,0,0.55);
        font-family: 'IBM Plex Sans', system-ui, sans-serif;
      }
      body[data-theme="minimal"] .cmdk-top,
      html[data-dam2-theme="minimal"] .cmdk-top { background: #14171c; border-bottom: 1px solid #2d333b; }
      body[data-theme="minimal"] .cmdk-prompt,
      html[data-dam2-theme="minimal"] .cmdk-prompt { background: #1d2d44; color: #58a6ff; border: 1px solid #30496b; border-radius: 4px; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .cmdk-close,
      html[data-dam2-theme="minimal"] .cmdk-close { border: 1px solid #2d333b; border-radius: 6px; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .cmdk-tabs,
      body[data-theme="minimal"] .cmdk-foot,
      html[data-dam2-theme="minimal"] .cmdk-tabs,
      html[data-dam2-theme="minimal"] .cmdk-foot { background: #14171c; border-color: #2d333b; color: #9198a1; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .cmdk-tab,
      html[data-dam2-theme="minimal"] .cmdk-tab { background: #1c2128; color: #e6edf3; border: 1px solid #2d333b; border-radius: 6px; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .cmdk-tab.active,
      html[data-dam2-theme="minimal"] .cmdk-tab.active { background: #58a6ff; color: #0d1117; border-color: #58a6ff; }
      body[data-theme="minimal"] .cmdk-item,
      html[data-dam2-theme="minimal"] .cmdk-item { background: #1c2128; color: #e6edf3; border: 1px solid #2d333b; border-radius: 6px; }
      body[data-theme="minimal"] .cmdk-item:hover,
      body[data-theme="minimal"] .cmdk-item.sel,
      html[data-dam2-theme="minimal"] .cmdk-item:hover,
      html[data-dam2-theme="minimal"] .cmdk-item.sel { background: #1d2d44; color: #e6edf3; border-color: #58a6ff; transform: none; }
      body[data-theme="minimal"] .cmdk-badge,
      html[data-dam2-theme="minimal"] .cmdk-badge { background: #0f1217; color: #58a6ff; border: 1px solid #30496b; border-radius: 4px; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .cmdk-item:hover .cmdk-badge,
      body[data-theme="minimal"] .cmdk-item.sel .cmdk-badge,
      html[data-dam2-theme="minimal"] .cmdk-item:hover .cmdk-badge,
      html[data-dam2-theme="minimal"] .cmdk-item.sel .cmdk-badge { background: #58a6ff; color: #0d1117; border-color: #58a6ff; }
      body[data-theme="minimal"] .cmdk-kbd,
      html[data-dam2-theme="minimal"] .cmdk-kbd { background: #22272f; color: #e6edf3; border: 1px solid #2d333b; border-radius: 4px; }

      @media (max-width: 640px) {
        .cmdk-backdrop { padding: 0.75rem 0.65rem; }
        .cmdk-dialog { max-height: 86vh; }
        .cmdk-input { font-size: 16px; }
        .cmdk-go { display: none; }
      }
    `;
    document.head.appendChild(style);
  }

  let backdrop, inputEl, listEl, countEl;
  let activeTab = 'all';
  let currentItems = [];
  let selIdx = 0;

  function buildAllItems() {
    const out = [];
    const doneMap = readJson(LS_RA_DONE, {});
    const recent = readJson(LS_RECENT, []);

    if (Array.isArray(recent)) {
      recent.slice(0, 4).forEach(r => {
        if (!r || !r.href) return;
        out.push({
          cat: 'recent',
          group: 'CONTINUAR DONDE LO DEJASTE',
          badge: `${r.subShort || 'DAM2'} · ${r.raId || 'TEMA'}`,
          title: r.title || 'Tema reciente',
          sub: r.tag || 'Visitado recientemente',
          done: Boolean(r.id && doneMap[r.id]),
          href: r.href,
          search: norm(`${r.title} ${r.subShort} ${r.subName} ${r.raId} ${r.tag} reciente continuar`)
        });
      });
    }

    // Agenda / actividades.json
    const typeLbl = { examen: 'EXAMEN', entrega: 'ENTREGA', presentacion: 'PRESENTACIÓN', test: 'TEST' };
    cachedEvents.forEach(ev => {
      const files = Array.isArray(ev.files) ? ev.files : [];
      const fileNames = files.map(f => f.label || '').join(' ');
      out.push({
        cat: 'agenda',
        kind: 'task',
        taskId: ev.id,
        group: 'AGENDA · EXÁMENES, ENTREGAS Y TESTS',
        badge: `${typeLbl[ev.type] || 'EVENTO'} · ${ev.sub || 'DAM2'}`,
        title: ev.title,
        sub: `${ev.date}${ev.ra ? ' · ' + ev.ra : ''}${files.length ? ' · ' + files.length + ' archivo(s)' : ''}`,
        search: norm(`${ev.title} ${ev.sub} ${ev.ra || ''} ${ev.type} ${ev.date} ${ev.desc || ''} ${fileNames} calendario agenda examen entrega test pdf`)
      });
      files.forEach(f => {
        if (!f || !f.url) return;
        out.push({
          cat: 'agenda',
          kind: 'external',
          newTab: true,
          href: resolveHref(f.url),
          group: 'ARCHIVOS ADJUNTOS DE TAREAS',
          badge: /\.pdf$/i.test(f.url) ? 'PDF' : 'ARCHIVO',
          title: f.label || f.url,
          sub: `${ev.sub || 'DAM2'} · ${ev.title} (${ev.date})`,
          search: norm(`${f.label} ${f.url} ${ev.title} ${ev.sub} pdf zip adjunto`)
        });
      });
    });

    // Asignaturas, RAs y Temas
    const catalog = window.DAM2_ASIGNATURAS || {};
    Object.values(catalog).forEach(sub => {
      const ras = Array.isArray(sub.ras) ? sub.ras : [];
      out.push({
        cat: 'temas',
        group: 'ASIGNATURAS',
        badge: `${sub.order} · ${sub.short}`,
        title: sub.name,
        sub: `${ras.length} RAs · ${sub.tagline || ''}`,
        href: `./asignatura.html?id=${encodeURIComponent(sub.id)}`,
        search: norm(`${sub.name} ${sub.short} ${sub.id} ${sub.tagline} ${sub.description} asignatura`)
      });
      ras.forEach(ra => {
        out.push({
          cat: 'temas',
          group: 'BLOQUES POR RA',
          badge: `${sub.short} · ${ra.id}`,
          title: `${ra.id}: ${ra.title}`,
          sub: ra.summary || sub.name,
          href: `./asignatura.html?id=${encodeURIComponent(sub.id)}#${encodeURIComponent(ra.id)}`,
          search: norm(`${sub.name} ${sub.short} ${ra.id} ${ra.title} ${ra.summary}`)
        });
        (ra.topics || []).forEach(t => {
          if (!t.href) return;
          out.push({
            cat: 'temas',
            group: 'TEMAS Y GUÍAS INTERACTIVAS',
            badge: `${sub.short} · ${ra.id}`,
            title: t.title,
            sub: `${t.tag || ''}${t.summary ? ' — ' + t.summary : ''}`,
            done: Boolean(doneMap[t.id]),
            href: t.href,
            search: norm(`${t.title} ${t.tag || ''} ${t.summary || ''} ${(t.keywords || []).join(' ')} ${ra.id} ${ra.title} ${sub.name} ${sub.short}`)
          });
        });
      });
    });

    // Secciones & Acciones rápidas
    const actions = [
      { badge: 'INICIO', title: 'Ir a Calendario oficial de clase', sub: 'Exámenes, entregas, presentaciones, tests y .ics', kind: 'homeHash', hash: '#calendario', kws: 'calendario agenda fechas examenes entregas ics' },
      { badge: 'INICIO', title: 'Ir a Asignaturas y Progreso', sub: 'Las 5 asignaturas de 2.º DAM y laboratorios rápidos', kind: 'homeHash', hash: '#asignaturas', kws: 'asignaturas temario progreso checklist' },
      { badge: 'TOOLS', title: 'Caja de Utilidades Dev (JSON, Regex, JWT, Snippets)', sub: 'Formateador JSON, Regex live, SHA-256, UUID, Base64', kind: 'homeHash', hash: '#geek', kws: 'json regex jwt hash snippets comandos uuid base64 herramientas tools' },
      { badge: 'ESTUDIO', title: 'Estudio DAM2: Calculadora de Notas, Bloc y Radio Live', sub: 'Media ponderada, to-do local y emisoras en directo', kind: 'homeHash', hash: '#geek', kws: 'calculadora notas bloc todo radio musica directo' },
      { badge: 'JUEGO', title: 'Aim Lab // DAM Gridshot', sub: 'Ranking global Firestore y entrenamiento de puntería', kind: 'homeHash', hash: '#aimlab', kws: 'aim lab gridshot juego ranking' },
      { badge: 'SHELL', title: 'Terminal Interactiva y Matrix Visual Engine', sub: 'Comandos rápidos y visuales ASCII Matrix', kind: 'homeHash', hash: '#terminal', kws: 'terminal shell consola matrix easter egg' },
      { badge: 'INFO', title: 'Sobre el Proyecto · Cuaderno DAM2', sub: 'Misión, autoría, stack y reportar errores a GitHub', href: './about.html', kws: 'about sobre proyecto autor github issue reportar error' },
      { badge: 'BACKUP', title: 'Backup local (.JSON) y Lectura Offline (PWA)', sub: 'Exportar/importar tu progreso y guardar los 39 temas sin internet', kind: 'dataModal', kws: 'backup exportar importar json copia seguridad offline cache pwa sin internet' },
      { badge: 'APP', title: 'Instalar Cuaderno DAM2 como App (PWA)', sub: 'Añade un acceso directo en móvil o escritorio en modo ventana', kind: 'pwaInstall', kws: 'instalar app pwa movil escritorio pantalla inicio' },
      { badge: 'TEMA', title: 'Cambiar paleta → ÁCIDO (Lima brutalista)', sub: 'Tema principal con acento lima #c6ff00', kind: 'theme', theme: 'acid', kws: 'tema paleta color acido lima claro' },
      { badge: 'TEMA', title: 'Cambiar paleta → EDITORIAL (Papel cálido)', sub: 'Tema claro editorial con amarillo y rojo', kind: 'theme', theme: 'editorial', kws: 'tema paleta color editorial papel claro' },
      { badge: 'TEMA', title: 'Cambiar paleta → DARK (Alto contraste)', sub: 'Modo oscuro brutalista con lima eléctrico', kind: 'theme', theme: 'dark', kws: 'tema paleta color dark oscuro noche' },
      { badge: 'TEMA', title: 'Cambiar paleta → MINIMAL (Sin distracciones)', sub: 'Modo lectura sereno con IBM Plex y bordes suaves', kind: 'theme', theme: 'minimal', kws: 'tema paleta color minimal minimalista enfoque concentracion' }
    ];
    actions.forEach(a => {
      out.push({
        cat: 'acciones',
        group: 'SECCIONES Y ACCIONES RÁPIDAS',
        badge: a.badge,
        title: a.title,
        sub: a.sub,
        kind: a.kind,
        hash: a.hash,
        href: a.href,
        theme: a.theme,
        search: norm(`${a.title} ${a.sub} ${a.kws}`)
      });
    });

    return out;
  }

  function scoreItem(item, tokens) {
    const tNorm = norm(item.title);
    const bNorm = norm(item.badge);
    let score = 0;
    for (const tk of tokens) {
      if (!item.search.includes(tk)) return -1;
      if (tNorm.startsWith(tk)) score += 30;
      else if (tNorm.includes(tk)) score += 18;
      else if (bNorm.includes(tk)) score += 12;
      else score += 5;
    }
    if (item.cat === 'agenda') score += 4;
    if (item.cat === 'recent') score += 6;
    return score;
  }

  function renderResults() {
    if (!listEl) return;
    const rawQ = inputEl.value.trim();
    const q = norm(rawQ);
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const all = buildAllItems();

    let matches;
    if (!tokens.length) {
      if (activeTab === 'all') {
        const rec = all.filter(x => x.cat === 'recent');
        const ag = all.filter(x => x.cat === 'agenda' && x.kind === 'task').slice(0, 5);
        const subs = all.filter(x => x.group === 'ASIGNATURAS');
        const acts = all.filter(x => x.cat === 'acciones').slice(0, 6);
        matches = [...rec, ...ag, ...subs, ...acts];
      } else {
        matches = all.filter(x => x.cat === activeTab).slice(0, 40);
      }
    } else {
      matches = all
        .filter(x => x.cat !== 'recent') // evita duplicar recientes cuando hay búsqueda explícita
        .filter(x => activeTab === 'all' || x.cat === activeTab)
        .map(x => ({ item: x, sc: scoreItem(x, tokens) }))
        .filter(x => x.sc > 0)
        .sort((a, b) => b.sc - a.sc)
        .slice(0, 42)
        .map(x => x.item);
    }

    currentItems = matches;
    selIdx = 0;
    countEl.textContent = tokens.length
      ? `${matches.length} resultado${matches.length === 1 ? '' : 's'}`
      : `${matches.length} accesos rápidos`;

    if (!matches.length) {
      listEl.innerHTML = `<div class="cmdk-empty">Sin coincidencias para "${esc(rawQ)}". Prueba con "XPath", "MongoDB", "DataGrid", "Hibernate", "Compose" o "BaseX".</div>`;
      return;
    }

    let html = '';
    let lastGroup = '';
    matches.forEach((it, idx) => {
      if (it.group !== lastGroup) {
        lastGroup = it.group;
        html += `<div class="cmdk-grp-lbl">${esc(lastGroup)}</div>`;
      }
      html += `
        <button class="cmdk-item${idx === 0 ? ' sel' : ''}" data-cidx="${idx}" type="button">
          <div class="cmdk-item-main">
            <div class="cmdk-item-top">
              <span class="cmdk-badge">${esc(it.badge)}</span>
              ${it.done ? '<span class="cmdk-done">✓ ESTUDIADO</span>' : ''}
            </div>
            <div class="cmdk-title">${esc(it.title)}</div>
            ${it.sub ? `<div class="cmdk-sub">${esc(it.sub)}</div>` : ''}
          </div>
          <span class="cmdk-go">ABRIR ↵</span>
        </button>`;
    });
    listEl.innerHTML = html;

    listEl.querySelectorAll('.cmdk-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const it = currentItems[Number(btn.dataset.cidx)];
        navigateTo(it);
      });
      btn.addEventListener('mouseenter', () => {
        selIdx = Number(btn.dataset.cidx);
        updateSelection(false);
      });
    });
  }

  function updateSelection(scrollIntoView) {
    const els = listEl.querySelectorAll('.cmdk-item');
    els.forEach((el, i) => el.classList.toggle('sel', i === selIdx));
    if (scrollIntoView && els[selIdx]) {
      els[selIdx].scrollIntoView({ block: 'nearest' });
    }
  }

  function ensureModal() {
    if (backdrop) return;
    injectStyles();
    backdrop = document.createElement('div');
    backdrop.className = 'cmdk-backdrop';
    backdrop.id = 'dam2-cmdk-modal';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Buscador global Cuaderno DAM2');
    backdrop.innerHTML = `
      <div class="cmdk-dialog">
        <div class="cmdk-top">
          <span class="cmdk-prompt">DAM2://</span>
          <input class="cmdk-input" id="dam2-cmdk-in" type="search" autocomplete="off" spellcheck="false" placeholder="Buscar tema, concepto, examen, PDF o comando..." />
          <button class="cmdk-close" id="dam2-cmdk-x" type="button">ESC</button>
        </div>
        <div class="cmdk-tabs">
          <div class="cmdk-tab-grp" role="tablist">
            <button class="cmdk-tab active" data-ctab="all" type="button">TODO</button>
            <button class="cmdk-tab" data-ctab="temas" type="button">TEMAS (158)</button>
            <button class="cmdk-tab" data-ctab="agenda" type="button">AGENDA &amp; PDFs</button>
            <button class="cmdk-tab" data-ctab="acciones" type="button">ACCIONES</button>
          </div>
          <span class="cmdk-count" id="dam2-cmdk-cnt">0</span>
        </div>
        <div class="cmdk-list" id="dam2-cmdk-list" data-lenis-prevent></div>
        <div class="cmdk-foot">
          <span><span class="cmdk-kbd">↑</span> <span class="cmdk-kbd">↓</span> navegar · <span class="cmdk-kbd">↵</span> abrir · <span class="cmdk-kbd">ESC</span> cerrar</span>
          <span>ATAJO GLOBAL: <span class="cmdk-kbd">CTRL + K</span></span>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    inputEl = backdrop.querySelector('#dam2-cmdk-in');
    listEl = backdrop.querySelector('#dam2-cmdk-list');
    countEl = backdrop.querySelector('#dam2-cmdk-cnt');

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closePalette();
    });
    backdrop.querySelector('#dam2-cmdk-x').addEventListener('click', closePalette);
    backdrop.querySelectorAll('.cmdk-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.ctab;
        backdrop.querySelectorAll('.cmdk-tab').forEach(b => b.classList.toggle('active', b === btn));
        renderResults();
        inputEl.focus();
      });
    });
    inputEl.addEventListener('input', renderResults);
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (currentItems.length) { selIdx = (selIdx + 1) % currentItems.length; updateSelection(true); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (currentItems.length) { selIdx = (selIdx - 1 + currentItems.length) % currentItems.length; updateSelection(true); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (currentItems[selIdx]) navigateTo(currentItems[selIdx]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      }
    });
  }

  function openPalette(prefill) {
    ensureModal();
    backdrop.classList.add('open');
    if (typeof prefill === 'string') inputEl.value = prefill;
    renderResults();
    requestAnimationFrame(() => {
      inputEl.focus();
      inputEl.select();
    });
    ensureData().then(() => {
      if (backdrop && backdrop.classList.contains('open')) renderResults();
    });
  }

  function closePalette() {
    if (!backdrop) return;
    backdrop.classList.remove('open');
  }

  window.__dam2OpenCmdk = openPalette;

  // Atajo global Ctrl+K / Cmd+K (y '/' fuera de inputs)
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop && backdrop.classList.contains('open')) closePalette();
      else openPalette();
      return;
    }
    if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) {
      e.preventDefault();
      closePalette();
      return;
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement && document.activeElement.isContentEditable)) return;
      const mx = document.getElementById('matrix-ov');
      if (mx && mx.classList.contains('on')) return;
      e.preventDefault();
      openPalette();
    }
  });

  // Vincula cualquier botón [data-cmdk-open] presente en la página
  function bindTriggers() {
    document.querySelectorAll('[data-cmdk-open]').forEach(btn => {
      if (btn.dataset.cmdkBound) return;
      btn.dataset.cmdkBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openPalette();
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindTriggers);
  else bindTriggers();
  // Re-bind por si un script (como dam2-neobrutal.js) monta la barra después
  setTimeout(bindTriggers, 120);
})();
