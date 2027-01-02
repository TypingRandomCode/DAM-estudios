(() => {
  if (window.__DAM2_PWA_LOADED__) return;
  window.__DAM2_PWA_LOADED__ = true;

  const CACHE_NAME = 'dam2-offline-v1';
  const inTemas = /\/temas\/[^/]+\//i.test(window.location.pathname);
  const ROOT = inTemas ? '../../' : './';

  let deferredInstallPrompt = null;
  let swRegistered = false;

  // 1. Registrar Service Worker (solo en HTTPS o localhost)
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT })
        .then(() => {
          swRegistered = true;
          updateModalOfflineStats();
        })
        .catch(() => {});
    });
  }

  // 2. Capturar evento nativo de instalación PWA
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    syncInstallButtons();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    syncInstallButtons();
  });

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function syncInstallButtons() {
    const canInstall = Boolean(deferredInstallPrompt) && !isStandalone();
    document.querySelectorAll('[data-pwa-install]').forEach((btn) => {
      btn.style.display = canInstall ? '' : 'none';
    });
    const modalInstBtn = document.getElementById('d2-pwa-install-btn');
    const modalInstHint = document.getElementById('d2-pwa-install-hint');
    if (modalInstBtn) {
      if (isStandalone()) {
        modalInstBtn.textContent = '✓ APP YA INSTALADA';
        modalInstBtn.disabled = true;
      } else if (deferredInstallPrompt) {
        modalInstBtn.textContent = 'INSTALAR APP (PWA) ↓';
        modalInstBtn.disabled = false;
      } else {
        modalInstBtn.textContent = 'CÓMO INSTALAR EN ESTE NAVEGADOR';
        modalInstBtn.disabled = false;
      }
    }
    if (modalInstHint) {
      modalInstHint.textContent = isStandalone()
        ? 'Estás usando Cuaderno DAM2 en modo aplicación instalada.'
        : (deferredInstallPrompt
          ? 'Tu navegador permite instalar Cuaderno DAM2 en 1 clic en el escritorio o pantalla de inicio.'
          : 'En Chrome/Edge pulsa el icono de instalar en la barra de direcciones; en iPhone/iPad (Safari) pulsa Compartir → Añadir a pantalla de inicio.');
    }
  }

  async function triggerInstallPwa() {
    if (isStandalone()) return;
    if (!deferredInstallPrompt) {
      openDataModal();
      return;
    }
    try {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
    } catch {}
    deferredInstallPrompt = null;
    syncInstallButtons();
  }

  window.__dam2InstallPwa = triggerInstallPwa;
  window.__dam2CanInstallPwa = () => Boolean(deferredInstallPrompt) && !isStandalone();

  // 3. Indicador discreto de MODO OFFLINE (solo visible cuando se pierde la red)
  let offlinePill = null;
  function syncOnlineBadge() {
    if (!document.body) return;
    if (!offlinePill) {
      offlinePill = document.createElement('div');
      offlinePill.id = 'dam2-offline-pill';
      offlinePill.className = 'd2-off-pill';
      offlinePill.textContent = 'MODO OFFLINE · LECTURA LOCAL ACTIVA';
      document.body.appendChild(offlinePill);
    }
    offlinePill.classList.toggle('show', !navigator.onLine);
    const stEl = document.getElementById('d2-net-status');
    if (stEl) stEl.textContent = navigator.onLine ? 'CONECTADO' : 'SIN CONEXIÓN (OFFLINE)';
  }
  window.addEventListener('online', syncOnlineBadge);
  window.addEventListener('offline', syncOnlineBadge);

  // 4. Backup local (.json) — exportar / importar todo el estado de Cuaderno DAM2
  const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

  function collectLocalBackup() {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || FORBIDDEN_KEYS.has(k) || k.startsWith('firebase:')) continue;
        const val = localStorage.getItem(k);
        if (typeof val === 'string') data[k] = val;
      }
    } catch {}
    return {
      app: 'cuaderno-dam2',
      version: 1,
      exportedAt: new Date().toISOString(),
      origin: window.location.origin,
      count: Object.keys(data).length,
      data
    };
  }

  function summarizeLocalState() {
    let topicsDone = 0;
    let calDone = 0;
    let todosCnt = 0;
    let radioFavs = 0;
    let savedNews = 0;
    let totalKeys = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && !k.startsWith('firebase:')) totalKeys++;
      }
      const td = JSON.parse(localStorage.getItem('dam2_ra_topics_done_v1') || '{}');
      topicsDone = Object.values(td).filter(Boolean).length;
      const cd = JSON.parse(localStorage.getItem('dam2_personal_ev_done_v1') || '{}');
      calDone = Object.values(cd).filter(Boolean).length;
      const todos = JSON.parse(localStorage.getItem('dam2_study_todos_v1') || '[]');
      todosCnt = Array.isArray(todos) ? todos.length : 0;
      const rf = JSON.parse(localStorage.getItem('dam2_radio_favs_v1') || '[]');
      radioFavs = Array.isArray(rf) ? rf.length : 0;
      const sn = JSON.parse(localStorage.getItem('dam2_radar_saved_v1') || '{}');
      savedNews = Object.keys(sn || {}).length;
    } catch {}
    return { topicsDone, calDone, todosCnt, radioFavs, savedNews, totalKeys };
  }

  function exportBackupJson() {
    const payload = collectLocalBackup();
    const today = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cuaderno-dam2-backup-${today}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setModalFeedback(`✓ Backup descargado (${payload.count} entradas guardadas).`, 'ok');
  }

  function importBackupFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setModalFeedback('El archivo supera el límite de 5 MB.', 'err');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || parsed.app !== 'cuaderno-dam2' || !parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
          setModalFeedback('Archivo inválido: debe ser un backup exportado desde Cuaderno DAM2.', 'err');
          return;
        }
        const entries = Object.entries(parsed.data).filter(([k, v]) =>
          typeof k === 'string' && k.length > 0 && k.length < 120 && !FORBIDDEN_KEYS.has(k) && !k.startsWith('firebase:') && typeof v === 'string'
        );
        if (!entries.length) {
          setModalFeedback('El backup no contiene datos para restaurar.', 'err');
          return;
        }
        const fecha = parsed.exportedAt ? new Date(parsed.exportedAt).toLocaleString('es-ES') : 'fecha desconocida';
        const ok = window.confirm(`Se restaurarán ${entries.length} registros de tu copia (${fecha}) y se recargará la página para aplicar los cambios. ¿Continuar?`);
        if (!ok) return;
        for (const [k, v] of entries) {
          localStorage.setItem(k, v);
        }
        setModalFeedback(`✓ ${entries.length} registros restaurados. Recargando...`, 'ok');
        setTimeout(() => window.location.reload(), 650);
      } catch {
        setModalFeedback('No se pudo leer el JSON del archivo seleccionado.', 'err');
      }
    };
    reader.readAsText(file);
  }

  // 5. Descarga completa del temario para lectura offline (39 páginas + core)
  function ensureCatalog() {
    if (window.DAM2_ASIGNATURAS) return Promise.resolve(window.DAM2_ASIGNATURAS);
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = ROOT + 'asignaturas-data.js';
      s.dataset.dam2Catalog = '1';
      s.onload = () => resolve(window.DAM2_ASIGNATURAS || {});
      s.onerror = () => resolve({});
      document.head.appendChild(s);
    });
  }

  async function getAllLessonUrls() {
    const catalog = await ensureCatalog();
    const set = new Set();
    for (const sub of Object.values(catalog || {})) {
      for (const ra of (sub.ras || [])) {
        for (const t of (ra.topics || [])) {
          if (!t.href) continue;
          const clean = t.href.split('?')[0].replace(/^\.\//, '');
          if (clean) set.add(ROOT + clean);
        }
      }
    }
    return Array.from(set);
  }

  async function updateModalOfflineStats() {
    const statEl = document.getElementById('d2-off-count');
    if (!statEl || !('caches' in window)) return;
    try {
      const urls = await getAllLessonUrls();
      const cache = await caches.open(CACHE_NAME);
      let cachedCount = 0;
      for (const u of urls) {
        const abs = new URL(u, window.location.href).href;
        const m = await cache.match(abs, { ignoreSearch: true });
        if (m) cachedCount++;
      }
      statEl.textContent = `${cachedCount} / ${urls.length} páginas de temario en caché local`;
    } catch {
      statEl.textContent = 'Caché offline disponible en navegadores compatibles';
    }
  }

  let cachingBusy = false;
  async function cacheAllLessonsOffline() {
    if (cachingBusy) return;
    if (!('caches' in window)) {
      setModalFeedback('Tu navegador no soporta Cache Storage offline.', 'err');
      return;
    }
    if (!navigator.onLine) {
      setModalFeedback('Necesitas conexión a internet para descargar los temas por primera vez.', 'err');
      return;
    }
    cachingBusy = true;
    const btn = document.getElementById('d2-cache-all-btn');
    const bar = document.getElementById('d2-cache-bar');
    const lbl = document.getElementById('d2-off-count');
    if (btn) { btn.disabled = true; btn.textContent = 'DESCARGANDO TEMARIO...'; }
    try {
      const lessonUrls = await getAllLessonUrls();
      const extraCore = [
        ROOT + 'index.html',
        ROOT + 'asignatura.html',
        ROOT + 'about.html',
        ROOT + 'asignaturas-data.js',
        ROOT + 'actividades.json',
        ROOT + 'temas/dam2-neobrutal.css',
        ROOT + 'temas/dam2-neobrutal.js'
      ];
      const all = [...extraCore, ...lessonUrls];
      const cache = await caches.open(CACHE_NAME);
      let done = 0;
      let okLessons = 0;
      const batchSize = 5;

      for (let i = 0; i < all.length; i += batchSize) {
        const slice = all.slice(i, i + batchSize);
        await Promise.all(slice.map(async (u) => {
          try {
            const abs = new URL(u, window.location.href).href;
            const res = await fetch(abs, { cache: 'no-cache' });
            if (res && res.ok) {
              await cache.put(new Request(abs), res.clone());
              if (lessonUrls.includes(u)) okLessons++;
            }
          } catch {}
          done++;
        }));
        const pct = Math.round((done / all.length) * 100);
        if (bar) bar.style.width = pct + '%';
        if (lbl) lbl.textContent = `Descargando: ${okLessons} / ${lessonUrls.length} páginas (${pct}%)`;
      }
      setModalFeedback(`✓ ${okLessons} / ${lessonUrls.length} páginas del temario guardadas para leer sin internet.`, 'ok');
      await updateModalOfflineStats();
    } catch {
      setModalFeedback('Ocurrió un error al guardar la caché offline.', 'err');
    } finally {
      cachingBusy = false;
      if (btn) { btn.disabled = false; btn.textContent = 'GUARDAR TODO EL TEMARIO OFFLINE'; }
    }
  }

  async function clearOfflineCache() {
    if (!('caches' in window)) return;
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('dam2-offline-')).map(k => caches.delete(k)));
    const bar = document.getElementById('d2-cache-bar');
    if (bar) bar.style.width = '0%';
    await updateModalOfflineStats();
    setModalFeedback('Caché offline vaciada. Se regenerará al navegar con conexión.', 'ok');
  }

  // 6. Modal UI (4 temas compatibles: ÁCIDO, EDITORIAL, DARK, MINIMAL)
  function injectStyles() {
    if (document.getElementById('dam2-pwa-css')) return;
    const st = document.createElement('style');
    st.id = 'dam2-pwa-css';
    st.textContent = `
      .d2-off-pill {
        position: fixed; bottom: 3.1rem; left: 1rem; z-index: 99980;
        display: none; padding: 0.34rem 0.7rem;
        background: #ff4d1c; color: #ffffff;
        border: 2.5px solid #111111; box-shadow: 4px 4px 0 #111111;
        font-family: 'Space Mono', monospace; font-size: 0.68rem; font-weight: 800;
      }
      .d2-off-pill.show { display: inline-flex; align-items: center; gap: 0.4rem; }

      .d2-modal-bg {
        position: fixed; inset: 0; z-index: 99990;
        background: rgba(10, 10, 14, 0.74);
        display: none; align-items: center; justify-content: center;
        padding: 1rem; backdrop-filter: blur(4px);
      }
      .d2-modal-bg.open { display: flex; }
      .d2-modal {
        width: 100%; max-width: 660px; max-height: min(86vh, 720px); overflow-y: auto;
        overscroll-behavior: contain;
        background: var(--surface, var(--nb-surface, #ffffff));
        color: var(--ink, var(--nb-ink, #111111));
        border: 3px solid var(--border, var(--nb-border, #111111));
        box-shadow: 10px 10px 0 var(--border, var(--nb-border, #111111));
        padding: 1.25rem;
        font-family: 'Space Grotesk', system-ui, sans-serif;
      }
      .d2-m-head {
        display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem;
        padding-bottom: 0.85rem; margin-bottom: 1rem;
        border-bottom: 3px solid var(--border, var(--nb-border, #111111));
      }
      .d2-m-head h3 {
        margin: 0.25rem 0 0; font-family: 'Archivo Black', 'Syne', sans-serif;
        font-size: 1.2rem; text-transform: uppercase; line-height: 1.1;
      }
      .d2-m-kicker {
        display: inline-block; background: var(--accent, var(--nb-accent, #c6ff00));
        color: var(--accent-ink, var(--nb-accent-ink, #111111));
        border: 2px solid var(--border, var(--nb-border, #111111));
        padding: 0.1rem 0.45rem; font-family: 'Space Mono', monospace; font-size: 0.64rem; font-weight: 800;
      }
      .d2-m-x {
        background: transparent; color: inherit;
        border: 2.5px solid var(--border, var(--nb-border, #111111));
        padding: 0.26rem 0.6rem; font-family: 'Space Mono', monospace; font-size: 0.7rem; font-weight: 800; cursor: pointer;
      }
      .d2-m-x:hover { background: var(--accent-2, var(--nb-accent-2, #ff4d1c)); color: #ffffff; }
      .d2-sec {
        background: var(--surface-alt, var(--nb-surface-alt, #fbf9f3));
        border: 2.5px solid var(--border, var(--nb-border, #111111));
        box-shadow: 4px 4px 0 var(--border, var(--nb-border, #111111));
        padding: 0.95rem 1rem; margin-bottom: 0.95rem;
      }
      .d2-sec h4 {
        margin: 0 0 0.35rem; font-family: 'Archivo Black', 'Syne', sans-serif;
        font-size: 0.95rem; text-transform: uppercase;
      }
      .d2-sec p { margin: 0 0 0.7rem; font-size: 0.85rem; color: var(--ink-muted, var(--nb-muted, #4b4b54)); line-height: 1.48; }
      .d2-stats {
        display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.75rem;
      }
      .d2-stat {
        background: var(--bg, var(--nb-bg, #f3efe4));
        border: 2px solid var(--border, var(--nb-border, #111111));
        padding: 0.22rem 0.5rem; font-family: 'Space Mono', monospace; font-size: 0.66rem; font-weight: 700;
      }
      .d2-btns { display: flex; gap: 0.5rem; flex-wrap: wrap; }
      .d2-btn {
        background: var(--surface, var(--nb-surface, #ffffff));
        color: var(--ink, var(--nb-ink, #111111));
        border: 2.5px solid var(--border, var(--nb-border, #111111));
        box-shadow: 3px 3px 0 var(--border, var(--nb-border, #111111));
        padding: 0.48rem 0.82rem; font-family: 'Space Mono', monospace; font-size: 0.7rem; font-weight: 800;
        cursor: pointer; transition: transform 90ms ease, background 100ms ease;
      }
      .d2-btn:hover:not(:disabled) { background: var(--accent, var(--nb-accent, #c6ff00)); color: #111111; transform: translate(-1px, -1px); }
      .d2-btn.primary { background: #111111; color: var(--accent, var(--nb-accent, #c6ff00)); box-shadow: 3px 3px 0 var(--accent-2, var(--nb-accent-2, #ff4d1c)); }
      .d2-btn.primary:hover:not(:disabled) { background: var(--accent, var(--nb-accent, #c6ff00)); color: #111111; }
      .d2-btn:disabled { opacity: 0.6; cursor: default; }
      .d2-bar-wrap {
        height: 10px; background: var(--bg, var(--nb-bg, #f3efe4));
        border: 2px solid var(--border, var(--nb-border, #111111));
        margin: 0.55rem 0 0.75rem; overflow: hidden;
      }
      .d2-bar-fill { height: 100%; width: 0%; background: var(--accent, var(--nb-accent, #c6ff00)); transition: width 180ms ease; }
      .d2-fb {
        min-height: 1.25rem; font-family: 'Space Mono', monospace; font-size: 0.72rem; font-weight: 700;
        margin-top: 0.25rem;
      }
      .d2-fb.ok { color: #15803d; }
      .d2-fb.err { color: #dc2626; }

      body[data-theme="dark"] .d2-modal,
      html[data-dam2-theme="dark"] .d2-modal {
        background: #1b1b1f; color: #f7f7f7; border-color: #ffffff; box-shadow: 10px 10px 0 #d4ff00;
      }
      body[data-theme="dark"] .d2-sec,
      html[data-dam2-theme="dark"] .d2-sec { background: #222228; border-color: #ffffff; box-shadow: 4px 4px 0 #d4ff00; }
      body[data-theme="dark"] .d2-stat,
      html[data-dam2-theme="dark"] .d2-stat { background: #141418; border-color: #52525b; color: #f7f7f7; }
      body[data-theme="dark"] .d2-btn,
      html[data-dam2-theme="dark"] .d2-btn { background: #1b1b1f; color: #f7f7f7; border-color: #ffffff; box-shadow: 3px 3px 0 #d4ff00; }
      body[data-theme="dark"] .d2-btn.primary,
      html[data-dam2-theme="dark"] .d2-btn.primary { background: #d4ff00; color: #111111; }
      body[data-theme="dark"] .d2-fb.ok,
      html[data-dam2-theme="dark"] .d2-fb.ok { color: #d4ff00; }
      body[data-theme="dark"] .d2-fb.err,
      html[data-dam2-theme="dark"] .d2-fb.err { color: #ff5e5b; }

      body[data-theme="minimal"] .d2-modal,
      html[data-dam2-theme="minimal"] .d2-modal {
        background: #1c2128; color: #e6edf3; border: 1px solid #2d333b; border-radius: 10px;
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55); font-family: 'IBM Plex Sans', system-ui, sans-serif;
      }
      body[data-theme="minimal"] .d2-m-head,
      html[data-dam2-theme="minimal"] .d2-m-head { border-bottom: 1px solid #2d333b; }
      body[data-theme="minimal"] .d2-m-head h3,
      body[data-theme="minimal"] .d2-sec h4,
      html[data-dam2-theme="minimal"] .d2-m-head h3,
      html[data-dam2-theme="minimal"] .d2-sec h4 { font-family: 'IBM Plex Sans', system-ui, sans-serif; font-weight: 700; }
      body[data-theme="minimal"] .d2-m-kicker,
      html[data-dam2-theme="minimal"] .d2-m-kicker { background: #1d2d44; color: #58a6ff; border: 1px solid #30496b; border-radius: 4px; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .d2-sec,
      html[data-dam2-theme="minimal"] .d2-sec { background: #14171c; border: 1px solid #2d333b; border-radius: 8px; box-shadow: none; }
      body[data-theme="minimal"] .d2-stat,
      html[data-dam2-theme="minimal"] .d2-stat { background: #1c2128; border: 1px solid #2d333b; border-radius: 5px; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .d2-btn,
      html[data-dam2-theme="minimal"] .d2-btn { background: #22272f; color: #e6edf3; border: 1px solid #2d333b; border-radius: 6px; box-shadow: none; font-family: 'IBM Plex Mono', monospace; }
      body[data-theme="minimal"] .d2-btn.primary,
      html[data-dam2-theme="minimal"] .d2-btn.primary { background: #58a6ff; color: #0d1117; border-color: #58a6ff; }
      body[data-theme="minimal"] .d2-btn:hover:not(:disabled),
      html[data-dam2-theme="minimal"] .d2-btn:hover:not(:disabled) { background: #58a6ff; color: #0d1117; border-color: #58a6ff; transform: none; }
      body[data-theme="minimal"] .d2-bar-wrap,
      html[data-dam2-theme="minimal"] .d2-bar-wrap { border: 1px solid #2d333b; border-radius: 999px; background: #1c2128; }
      body[data-theme="minimal"] .d2-bar-fill,
      html[data-dam2-theme="minimal"] .d2-bar-fill { background: #58a6ff; }
      body[data-theme="minimal"] .d2-fb.ok,
      html[data-dam2-theme="minimal"] .d2-fb.ok { color: #3fb950; }
      body[data-theme="minimal"] .d2-fb.err,
      html[data-dam2-theme="minimal"] .d2-fb.err { color: #f85149; }
    `;
    document.head.appendChild(st);
  }

  let modalBg = null;

  function setModalFeedback(msg, kind) {
    const el = document.getElementById('d2-modal-fb');
    if (!el) return;
    el.className = 'd2-fb ' + (kind || '');
    el.textContent = msg || '';
  }

  function refreshBackupSummary() {
    const el = document.getElementById('d2-bkp-stats');
    if (!el) return;
    const s = summarizeLocalState();
    el.innerHTML = `
      <span class="d2-stat">TEMAS ESTUDIADOS: ${s.topicsDone}</span>
      <span class="d2-stat">AGENDA: ${s.calDone}</span>
      <span class="d2-stat">TO-DO: ${s.todosCnt}</span>
      <span class="d2-stat">RADIO FAVS: ${s.radioFavs}</span>
      <span class="d2-stat">NOTICIAS: ${s.savedNews}</span>
      <span class="d2-stat">TOTAL CLAVES: ${s.totalKeys}</span>
    `;
  }

  function ensureModal() {
    if (modalBg) return;
    injectStyles();
    modalBg = document.createElement('div');
    modalBg.id = 'dam2-data-modal';
    modalBg.className = 'd2-modal-bg';
    modalBg.setAttribute('role', 'dialog');
    modalBg.setAttribute('aria-modal', 'true');
    modalBg.setAttribute('aria-labelledby', 'd2-modal-title');
    modalBg.innerHTML = `
      <div class="d2-modal" data-lenis-prevent>
        <div class="d2-m-head">
          <div>
            <span class="d2-m-kicker">PWA OFFLINE &amp; COPIA LOCAL</span>
            <h3 id="d2-modal-title">Backup local (.JSON) y App Offline</h3>
          </div>
          <button class="d2-m-x" id="d2-m-close" type="button">CERRAR ×</button>
        </div>

        <section class="d2-sec">
          <h4>01 · Backup de tus datos locales (.JSON)</h4>
          <p>Exporta tu progreso de temas, agenda marcada, calculadora, bloc de notas, emisoras favoritas y noticias guardadas para llevarlo a otro ordenador o navegador sin cuentas ni login.</p>
          <div class="d2-stats" id="d2-bkp-stats"></div>
          <div class="d2-btns">
            <button class="d2-btn primary" id="d2-bkp-export" type="button">EXPORTAR BACKUP (.JSON) ↓</button>
            <button class="d2-btn" id="d2-bkp-import-btn" type="button">IMPORTAR BACKUP (.JSON) ↑</button>
            <input type="file" id="d2-bkp-file" accept=".json,application/json" style="display:none;" />
          </div>
        </section>

        <section class="d2-sec">
          <h4>02 · App instalable (PWA) y lectura sin internet</h4>
          <p id="d2-pwa-install-hint">Instala Cuaderno DAM2 en tu móvil o PC y descarga las 39 páginas del temario para estudiar en el metro o sin cobertura.</p>
          <div class="d2-stats">
            <span class="d2-stat">RED: <span id="d2-net-status">CONECTADO</span></span>
            <span class="d2-stat" id="d2-off-count">Comprobando caché offline...</span>
          </div>
          <div class="d2-bar-wrap"><div class="d2-bar-fill" id="d2-cache-bar"></div></div>
          <div class="d2-btns">
            <button class="d2-btn primary" id="d2-cache-all-btn" type="button">GUARDAR TODO EL TEMARIO OFFLINE</button>
            <button class="d2-btn" id="d2-pwa-install-btn" type="button">INSTALAR APP (PWA)</button>
            <button class="d2-btn" id="d2-cache-clear-btn" type="button">VACIAR CACHÉ</button>
          </div>
        </section>

        <div class="d2-fb" id="d2-modal-fb"></div>
      </div>
    `;
    document.body.appendChild(modalBg);

    modalBg.addEventListener('click', (e) => { if (e.target === modalBg) closeDataModal(); });
    modalBg.querySelector('#d2-m-close').addEventListener('click', closeDataModal);
    modalBg.querySelector('#d2-bkp-export').addEventListener('click', exportBackupJson);
    const fileIn = modalBg.querySelector('#d2-bkp-file');
    modalBg.querySelector('#d2-bkp-import-btn').addEventListener('click', () => {
      fileIn.value = '';
      fileIn.click();
    });
    fileIn.addEventListener('change', () => {
      if (fileIn.files && fileIn.files[0]) importBackupFile(fileIn.files[0]);
    });
    modalBg.querySelector('#d2-cache-all-btn').addEventListener('click', cacheAllLessonsOffline);
    modalBg.querySelector('#d2-cache-clear-btn').addEventListener('click', clearOfflineCache);
    modalBg.querySelector('#d2-pwa-install-btn').addEventListener('click', () => {
      if (deferredInstallPrompt) triggerInstallPwa();
      else setModalFeedback('En Chrome/Edge usa el icono de instalar de la barra superior; en Safari iOS pulsa Compartir → Añadir a pantalla de inicio.', 'ok');
    });
  }

  function openDataModal() {
    ensureModal();
    refreshBackupSummary();
    syncOnlineBadge();
    syncInstallButtons();
    updateModalOfflineStats();
    setModalFeedback('', '');
    modalBg.classList.add('open');
  }

  function closeDataModal() {
    if (modalBg) modalBg.classList.remove('open');
  }

  window.__dam2OpenDataModal = openDataModal;

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBg && modalBg.classList.contains('open')) closeDataModal();
  });

  function initDom() {
    injectStyles();
    syncOnlineBadge();
    syncInstallButtons();
    document.querySelectorAll('[data-dam2-data-modal]').forEach((btn) => {
      if (btn.dataset.d2Bound) return;
      btn.dataset.d2Bound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openDataModal();
      });
    });
    document.querySelectorAll('[data-pwa-install]').forEach((btn) => {
      if (btn.dataset.d2InstBound) return;
      btn.dataset.d2InstBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        triggerInstallPwa();
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDom);
  else initDom();
})();
