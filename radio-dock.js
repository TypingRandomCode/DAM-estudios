(() => {
  // Mini Dock Flotante de Radio Global para todas las páginas de Cuaderno DAM2
  // - Si la ventana radio-player.html está abierta, controla la reproducción sin cortes vía BroadcastChannel.
  // - Si no está abierta pero dejaste una emisora activa, te permite reanudarla o abrir Modo Global en 1 clic.
  if (window.__DAM2_RADIO_DOCK__) return;
  window.__DAM2_RADIO_DOCK__ = true;
  if (/radio-player\.html$/i.test(window.location.pathname)) return;

  const LS_STATE = 'dam2_radio_state_v1';
  const LS_HOST  = 'dam2_radio_host_ts';
  const LS_DISMISS = 'dam2_radio_dock_dismiss_v1';
  const isHome = /(^|\/)(index\.html)?$/i.test(window.location.pathname);

  // Calcula ruta relativa hacia radio-player.html (raíz vs temas/<asig>/*.html)
  const rootPrefix = /\/temas\/[^/]+\//i.test(window.location.pathname.replace(/\\/g, '/')) ? '../../' : './';
  const playerUrl = `${rootPrefix}radio-player.html`;

  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('dam2_radio_sync') : null;
  let hostAlive = false;
  let localAudio = null;
  let localPlaying = false;
  let dockEl = null;

  function readState() {
    try { return JSON.parse(localStorage.getItem(LS_STATE) || 'null'); } catch { return null; }
  }

  function isHostFresh() {
    try {
      const ts = Number(localStorage.getItem(LS_HOST) || 0);
      return ts > 0 && (Date.now() - ts) < 6000;
    } catch { return false; }
  }

  function injectStyles() {
    if (document.getElementById('dam2-radio-dock-css')) return;
    const st = document.createElement('style');
    st.id = 'dam2-radio-dock-css';
    st.textContent = `
      .dam2-rdock {
        position: fixed; left: 14px; bottom: 16px; z-index: 1600;
        display: none; align-items: center; gap: 0.45rem; max-width: calc(100vw - 84px);
        background: #111115; color: #f7f7f7; border: 2.5px solid #111111;
        box-shadow: 4px 4px 0 #c6ff00; padding: 0.38rem 0.55rem;
        font-family: 'Space Mono', 'IBM Plex Mono', monospace; font-size: 0.68rem; font-weight: 700;
      }
      .dam2-rdock.show { display: inline-flex; }
      body[data-theme="dark"] .dam2-rdock,
      html[data-dam2-theme="dark"] .dam2-rdock { border-color: #ffffff; box-shadow: 4px 4px 0 #d4ff00; }
      body[data-theme="editorial"] .dam2-rdock,
      html[data-dam2-theme="editorial"] .dam2-rdock { box-shadow: 4px 4px 0 #f5c518; }
      body[data-theme="minimal"] .dam2-rdock,
      html[data-dam2-theme="minimal"] .dam2-rdock {
        background: #1c2128; color: #e6edf3; border: 1px solid #2d333b;
        box-shadow: none; border-radius: 8px; font-family: 'IBM Plex Mono', monospace;
      }
      .dam2-rdock-dot { width: 8px; height: 8px; background: #c6ff00; flex-shrink: 0; }
      .dam2-rdock.paused .dam2-rdock-dot { background: #71717a; }
      body[data-theme="minimal"] .dam2-rdock-dot,
      html[data-dam2-theme="minimal"] .dam2-rdock-dot { border-radius: 50%; background: #58a6ff; }
      .dam2-rdock-txt {
        max-width: 175px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        color: #ffffff; font-weight: 800;
      }
      .dam2-rdock-btn {
        background: #23232c; color: #ffffff; border: 1.5px solid #52525b;
        padding: 0.16rem 0.42rem; font-family: inherit; font-size: 0.62rem; font-weight: 800;
        cursor: pointer; white-space: nowrap;
      }
      .dam2-rdock-btn:hover { background: #c6ff00; color: #111111; border-color: #c6ff00; }
      body[data-theme="minimal"] .dam2-rdock-btn,
      html[data-dam2-theme="minimal"] .dam2-rdock-btn { border-radius: 5px; border-color: #2d333b; }
      body[data-theme="minimal"] .dam2-rdock-btn:hover,
      html[data-dam2-theme="minimal"] .dam2-rdock-btn:hover { background: #58a6ff; color: #0d1117; border-color: #58a6ff; }
      @media (max-width: 680px) {
        .dam2-rdock { left: 10px; bottom: 12px; padding: 0.34rem 0.46rem; gap: 0.35rem; }
        .dam2-rdock-txt { max-width: 112px; }
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function ensureDock() {
    if (dockEl) return dockEl;
    injectStyles();
    dockEl = document.createElement('div');
    dockEl.className = 'dam2-rdock';
    dockEl.setAttribute('role', 'region');
    dockEl.setAttribute('aria-label', 'Control rápido de radio DAM2');
    dockEl.innerHTML = `
      <span class="dam2-rdock-dot" aria-hidden="true"></span>
      <span class="dam2-rdock-txt" id="dam2-rdock-name">RADIO DAM2</span>
      <button class="dam2-rdock-btn" id="dam2-rdock-toggle" type="button">PLAY</button>
      <button class="dam2-rdock-btn" id="dam2-rdock-next" type="button" title="Siguiente emisora">SIG</button>
      <button class="dam2-rdock-btn" id="dam2-rdock-pop" type="button" title="Abrir ventana global sin cortes">GLOBAL</button>
      <button class="dam2-rdock-btn" id="dam2-rdock-close" type="button" aria-label="Ocultar dock de radio">X</button>
    `;
    document.body.appendChild(dockEl);

    dockEl.querySelector('#dam2-rdock-toggle').addEventListener('click', () => {
      if (hostAlive && bc) {
        bc.postMessage({ type: 'CMD_TOGGLE' });
        return;
      }
      const st = readState();
      if (!st || !st.station || !st.station.url) return;
      if (!localAudio) {
        localAudio = new Audio();
        localAudio.volume = typeof st.volume === 'number' ? st.volume : 0.75;
      }
      if (localPlaying) {
        localAudio.pause();
        localPlaying = false;
        st.playing = false;
        try { localStorage.setItem(LS_STATE, JSON.stringify({ ...st, updatedAt: Date.now() })); } catch {}
      } else {
        if (localAudio.src !== st.station.url) localAudio.src = st.station.url;
        localAudio.play().then(() => {
          localPlaying = true;
          st.playing = true;
          try { localStorage.setItem(LS_STATE, JSON.stringify({ ...st, updatedAt: Date.now() })); } catch {}
          if (bc) bc.postMessage({ type: 'LOCAL_PLAYING' });
          renderDock();
        }).catch(() => {});
      }
      renderDock();
    });

    dockEl.querySelector('#dam2-rdock-next').addEventListener('click', () => {
      if (hostAlive && bc) {
        bc.postMessage({ type: 'CMD_NEXT' });
        return;
      }
      const st = readState();
      if (!st || !Array.isArray(st.queue) || !st.queue.length) return;
      const idx = st.queue.findIndex(x => x.url === (st.station && st.station.url));
      const nextSt = st.queue[(idx === -1 ? 0 : idx + 1) % st.queue.length];
      st.station = nextSt;
      if (!localAudio) localAudio = new Audio();
      localAudio.volume = typeof st.volume === 'number' ? st.volume : 0.75;
      localAudio.src = nextSt.url;
      localAudio.play().then(() => {
        localPlaying = true;
        st.playing = true;
        try { localStorage.setItem(LS_STATE, JSON.stringify({ ...st, updatedAt: Date.now() })); } catch {}
        renderDock();
      }).catch(() => {});
      renderDock();
    });

    dockEl.querySelector('#dam2-rdock-pop').addEventListener('click', () => {
      if (localAudio && localPlaying) {
        localAudio.pause();
        localPlaying = false;
      }
      window.open(`${playerUrl}?autoplay=1`, 'dam2_radio_player', 'width=410,height=320,resizable=yes,scrollbars=no');
    });

    dockEl.querySelector('#dam2-rdock-close').addEventListener('click', () => {
      if (localAudio && localPlaying) {
        localAudio.pause();
        localPlaying = false;
      }
      try { sessionStorage.setItem(LS_DISMISS, '1'); } catch {}
      dockEl.classList.remove('show');
    });

    return dockEl;
  }

  function renderDock() {
    if (isHome) return; // En index.html el control vive en la pestaña RADIO LIVE
    if (!document.body) return;
    const st = readState();
    hostAlive = isHostFresh();
    const dismissed = sessionStorage.getItem(LS_DISMISS) === '1';

    const shouldShow = !dismissed && st && st.station && st.station.url && (hostAlive || st.playing || localPlaying);
    if (!shouldShow) {
      if (dockEl) dockEl.classList.remove('show');
      return;
    }

    const el = ensureDock();
    const isPlayingNow = hostAlive ? Boolean(st.playing) : localPlaying;
    el.classList.add('show');
    el.classList.toggle('paused', !isPlayingNow);
    el.querySelector('#dam2-rdock-name').textContent = st.station.name || 'RADIO DAM2';
    el.querySelector('#dam2-rdock-toggle').textContent = isPlayingNow ? 'PAUSA' : 'PLAY';
    el.querySelector('#dam2-rdock-pop').style.display = hostAlive ? 'none' : 'inline-block';
  }

  if (bc) {
    bc.onmessage = (ev) => {
      const msg = ev.data || {};
      if (msg.type === 'HOST_STATE' || msg.type === 'PONG') {
        hostAlive = true;
        if (localAudio && localPlaying) { localAudio.pause(); localPlaying = false; }
        try { sessionStorage.removeItem(LS_DISMISS); } catch {}
        renderDock();
      } else if (msg.type === 'HOST_CLOSED') {
        hostAlive = false;
        renderDock();
      } else if (msg.type === 'LOCAL_PLAYING') {
        if (localAudio && localPlaying) { localAudio.pause(); localPlaying = false; renderDock(); }
      }
    };
  }

  window.addEventListener('storage', (e) => {
    if (e.key === LS_STATE || e.key === LS_HOST) renderDock();
  });

  function boot() {
    hostAlive = isHostFresh();
    if (bc) bc.postMessage({ type: 'PING' });
    renderDock();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
