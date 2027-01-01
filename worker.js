// Cloudflare Worker para Cuaderno DAM2
// - Sirve /api/radar agregando prensa IA, Dev/Tech, Ciencia y Videojuegos (ES, UK, US, Hacker News).
// - Filtra ruido comercial, extrae resumen de 1-2 líneas, traduce titulares EN por lotes y cachea 30 min en Edge (0 €).
// - Sirve /api/report para crear Issues en GitHub desde about.html.
// - El resto de archivos estáticos se sirven directamente desde ASSETS.

const FEEDS = [
  { name: 'Genbeta',        region: 'ES',  lang: 'es', defCat: 'dev',     limit: 4, url: 'https://www.genbeta.com/feedburner.xml' },
  { name: 'Xataka',         region: 'ES',  lang: 'es', defCat: 'dev',     limit: 4, url: 'https://www.xataka.com/feedburner.xml' },
  { name: 'Xataka Ciencia', region: 'ES',  lang: 'es', defCat: 'science', limit: 3, url: 'https://www.xatakaciencia.com/feedburner.xml' },
  { name: 'Agencia SINC',   region: 'ES',  lang: 'es', defCat: 'science', limit: 3, url: 'https://www.agenciasinc.es/feed/noticias' },
  { name: 'Vandal',         region: 'ES',  lang: 'es', defCat: 'gamedev', limit: 3, url: 'https://vandal.elespanol.com/xml.cgi' },
  { name: '3DJuegos',       region: 'ES',  lang: 'es', defCat: 'gamedev', limit: 3, url: 'https://www.3djuegos.com/universo/rss/rss.php' },
  { name: 'Kotlin Blog',    region: 'INT', lang: 'en', defCat: 'dev',     limit: 2, url: 'https://blog.jetbrains.com/kotlin/feed/' },
  { name: 'Ars Technica',   region: 'US',  lang: 'en', defCat: 'dev',     limit: 3, url: 'https://feeds.arstechnica.com/arstechnica/index' },
  { name: 'NASA',           region: 'US',  lang: 'en', defCat: 'science', limit: 2, url: 'https://www.nasa.gov/news-release/feed/' },
  { name: 'The Verge',      region: 'US',  lang: 'en', defCat: 'dev',     limit: 3, url: 'https://www.theverge.com/rss/index.xml' },
  { name: 'BBC Tech',       region: 'UK',  lang: 'en', defCat: 'dev',     limit: 2, url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
  { name: 'Eurogamer',      region: 'UK',  lang: 'en', defCat: 'gamedev', limit: 2, url: 'https://www.eurogamer.net/feed/news' }
];

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const NOISE_RE = /\b(chollo|chollos|ofertón|oferta relámpago|precio mínimo histórico|rebajas? de|black friday|prime day|dónde ver|horóscopo|lotería|sorteo de|mejores animes|estrenos de netflix|estrenos de hbo|estrenos de disney|cupones? descuento|guía de compra de colchones|receta de)\b/i;

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      try { return String.fromCodePoint(parseInt(hex, 16)); } catch { return ''; }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try { return String.fromCodePoint(parseInt(dec, 10)); } catch { return ''; }
    })
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '...')
    .replace(/&mdash;|&ndash;/g, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanSummary(raw, title) {
  let s = decodeEntities(raw || '');
  if (!s) return '';
  s = s
    .replace(/The post .*? appeared first on .*$/i, '')
    .replace(/Continue reading\.\.\.?$/i, '')
    .replace(/Leer (?:más|la noticia completa|artículo completo).*$/i, '')
    .replace(/Ver más contenido.*$/i, '')
    .replace(/Comments?\s*$/i, '')
    .trim();
  if (title && s.toLowerCase().startsWith(title.toLowerCase())) {
    s = s.slice(title.length).replace(/^[\s.:—-]+/, '').trim();
  }
  if (s.length < 24) return '';
  if (s.length > 165) {
    const cut = s.slice(0, 165);
    const sp = cut.lastIndexOf(' ');
    s = (sp > 100 ? cut.slice(0, sp) : cut).replace(/[,;:\s]+$/, '') + '…';
  }
  return s;
}

function formatDateEs(raw) {
  if (!raw) return 'HOY';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return 'HOY';
  return `${d.getUTCDate()} ${MONTHS_ES[d.getUTCMonth()]}`;
}

function classifyItem(title, summary, defCat) {
  const blob = `${title} ${summary || ''}`.toLowerCase();
  if (/\b(ia|ai|openai|chatgpt|gpt-?\d|gemini|claude|anthropic|llm|copilot|deepmind|nvidia|inteligencia artificial|grok|deepseek|machine learning|agente[s]? de ia|redes neuronales|hugging face|mistral|llama \d)\b/i.test(blob)) {
    return 'ai';
  }
  if (defCat === 'science' || /\b(ciencia|science|cuántic[oa]|quantum|física|physics|astronomía|astronomy|nasa|esa\b|cern|telescopio|james webb|agujero negro|black hole|marte|mars|galaxia|galaxy|exoplaneta|biología|genética|adn|dna|crispr|neurociencia|vacuna|fósil|fusión nuclear|nuclear fusion|molécula|química|matemáticas|espacio|spacex|starship|órbita|asteroide|planeta|clima|volcán)\b/i.test(blob)) {
    return 'science';
  }
  if (defCat === 'gamedev' || /\b(juego|videojuego|game|gaming|playstation|ps5|ps6|xbox|nintendo|switch|steam|gta|epic games|unity|unreal engine|godot|esports|fps|rpg|dlc|rockstar|valve|capcom|fromsoftware|zelda|gameplay|tráiler|consola|indie)\b/i.test(blob)) {
    return 'gamedev';
  }
  return 'dev';
}

function parseFeedXml(xml, feed) {
  const items = [];
  const blocks = [
    ...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi),
    ...xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)
  ];

  for (const m of blocks) {
    if (items.length >= feed.limit) break;
    const block = m[1];
    const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    if (!titleMatch) continue;
    const title = decodeEntities(titleMatch[1]);
    if (!title || title.length < 8 || NOISE_RE.test(title)) continue;

    let link = '';
    const atomLink = block.match(/<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i)
      || block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
    if (atomLink) {
      link = decodeEntities(atomLink[1]);
    } else {
      const rssLink = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
      if (rssLink) link = decodeEntities(rssLink[1]);
    }
    if (!link || !/^https?:\/\//i.test(link)) continue;

    const descMatch = block.match(/<(?:description|summary)\b[^>]*>([\s\S]*?)<\/(?:description|summary)>/i)
      || block.match(/<content(?::encoded)?\b[^>]*>([\s\S]*?)<\/content(?::encoded)?>/i);
    const summary = cleanSummary(descMatch ? descMatch[1] : '', title);

    const dateMatch = block.match(/<(?:pubDate|published|updated|dc:date)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated|dc:date)>/i);
    const rawDate = dateMatch ? decodeEntities(dateMatch[1]) : '';
    const parsedTs = rawDate ? Date.parse(rawDate) : NaN;
    const ts = Number.isNaN(parsedTs) ? Date.now() : parsedTs;

    items.push({
      cat: classifyItem(title, summary, feed.defCat),
      media: feed.name,
      region: feed.region,
      lang: feed.lang,
      date: formatDateEs(rawDate),
      ts,
      title,
      summary,
      meta: '',
      url: link
    });
  }
  return items;
}

async function fetchHackerNews(limit = 5) {
  try {
    const idsRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', {
      signal: AbortSignal.timeout(3500)
    });
    if (!idsRes.ok) return [];
    const ids = await idsRes.json();
    if (!Array.isArray(ids)) return [];

    const topIds = ids.slice(0, limit + 3);
    const stories = await Promise.allSettled(
      topIds.map(async (id) => {
        const r = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
          signal: AbortSignal.timeout(3000)
        });
        return r.ok ? r.json() : null;
      })
    );

    const out = [];
    for (const s of stories) {
      if (out.length >= limit) break;
      if (s.status !== 'fulfilled' || !s.value) continue;
      const it = s.value;
      if (!it.title || !it.url || !/^https?:\/\//i.test(it.url) || NOISE_RE.test(it.title)) continue;
      const ts = it.time ? it.time * 1000 : Date.now();
      let host = '';
      try { host = new URL(it.url).hostname.replace(/^www\./, ''); } catch {}
      const pts = Number(it.score || 0);
      const com = Number(it.descendants || 0);
      out.push({
        cat: classifyItem(it.title, '', 'dev'),
        media: 'Hacker News',
        region: 'INT',
        lang: 'en',
        date: formatDateEs(new Date(ts).toISOString()),
        ts,
        title: it.title.trim(),
        summary: host ? `Tendencia dev en ${host} · ${pts} puntos y ${com} comentarios en Hacker News.` : `${pts} puntos y ${com} comentarios en Hacker News.`,
        meta: `${pts} pts · ${com} com.`,
        url: it.url
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function translateBatchToEs(texts) {
  if (!texts.length) return [];
  const results = texts.map(t => ({ text: t, translated: false }));
  const SEP = '\n[[[SEP]]]\n';

  // Agrupamos en bloques <= 1400 chars para hacer solo 1-2 subrequests totales
  const chunks = [];
  let cur = [];
  let curLen = 0;
  texts.forEach((t, idx) => {
    const clean = (t || '').replace(/\s+/g, ' ').trim().slice(0, 220);
    if (cur.length && (curLen + clean.length + SEP.length > 1400 || cur.length >= 8)) {
      chunks.push(cur);
      cur = [];
      curLen = 0;
    }
    cur.push({ idx, text: clean });
    curLen += clean.length + SEP.length;
  });
  if (cur.length) chunks.push(cur);

  await Promise.allSettled(
    chunks.map(async (chunk) => {
      const joined = chunk.map(c => c.text).join(SEP);
      try {
        const res = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(joined)}`,
          {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(4000)
          }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data) || !Array.isArray(data[0])) return;
        const full = data[0].map(seg => (Array.isArray(seg) ? seg[0] : '')).join('');
        const parts = full.split(/\s*\[\[\[SEP\]\]\]\s*/);
        if (parts.length === chunk.length) {
          chunk.forEach((c, i) => {
            const tr = (parts[i] || '').trim();
            if (tr && tr.toLowerCase() !== c.text.toLowerCase()) {
              results[c.idx] = { text: tr, translated: true };
            }
          });
        }
      } catch {}
    })
  );

  return results;
}

async function buildRadarPayload() {
  const [rssResults, hnItems] = await Promise.all([
    Promise.allSettled(
      FEEDS.map(async (feed) => {
        const res = await fetch(feed.url, {
          headers: {
            'User-Agent': 'CuadernoDAM2-Radar/2.0 (+https://dam.cuaderno-estudios.workers.dev)',
            'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9'
          },
          signal: AbortSignal.timeout(4500)
        });
        if (!res.ok) return [];
        const xml = await res.text();
        return parseFeedXml(xml, feed);
      })
    ),
    fetchHackerNews(5)
  ]);

  const rawItems = [
    ...rssResults.filter(r => r.status === 'fulfilled').flatMap(r => r.value),
    ...hnItems
  ];

  // Deduplicar antes de traducir para no gastar peticiones duplicadas
  const seenPre = new Set();
  const uniqueRaw = rawItems.filter(it => {
    if (seenPre.has(it.url)) return false;
    seenPre.add(it.url);
    return true;
  });

  // Traducción por lotes de titulares (y resúmenes RSS en inglés)
  const enIndices = [];
  const enTitles = [];
  const enSummaryIndices = [];
  const enSummaries = [];

  uniqueRaw.forEach((it, idx) => {
    if (it.lang === 'en') {
      enIndices.push(idx);
      enTitles.push(it.title);
      if (it.summary && it.media !== 'Hacker News') {
        enSummaryIndices.push(idx);
        enSummaries.push(it.summary);
      }
    }
  });

  const [trTitles, trSummaries] = await Promise.all([
    translateBatchToEs(enTitles),
    translateBatchToEs(enSummaries)
  ]);

  const titleMap = new Map();
  enIndices.forEach((origIdx, i) => titleMap.set(origIdx, trTitles[i]));
  const sumMap = new Map();
  enSummaryIndices.forEach((origIdx, i) => sumMap.set(origIdx, trSummaries[i]));

  const finalItems = uniqueRaw.map((it, idx) => {
    const trT = titleMap.get(idx);
    const trS = sumMap.get(idx);
    const translated = Boolean(trT && trT.translated);
    const finalTitle = translated ? trT.text : it.title;
    const finalSummary = trS && trS.translated ? trS.text : it.summary;
    // Reclasificar también con el texto traducido por si una keyword española aclara categoría
    const finalCat = classifyItem(`${it.title} ${finalTitle}`, `${it.summary} ${finalSummary}`, it.cat);

    return {
      cat: finalCat,
      src: `${it.media.toUpperCase()} · ${it.region}`,
      media: it.media,
      region: it.region,
      lang: it.lang,
      translated,
      date: it.date,
      ts: it.ts,
      title: finalTitle,
      originalTitle: translated ? it.title : '',
      summary: finalSummary,
      meta: it.meta || '',
      url: it.url
    };
  });

  // Ordenar por fecha más reciente primero
  finalItems.sort((a, b) => b.ts - a.ts);

  return {
    updatedAt: new Date().toISOString(),
    sources: [...FEEDS.map(f => `${f.name} (${f.region})`), 'Hacker News (INT)'],
    items: finalItems
  };
}

const ALLOWED_TYPES = new Set(['Error / Errata', 'Fallo visual', 'Sugerencia / Mejora']);
const ALLOWED_SUBJECTS = new Set([
  'General / Portada',
  'Acceso a Datos',
  'Desarrollo de Interfaces',
  'PSP',
  'Kotlin',
  'Sistemas de Gestión'
]);

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

async function handleReport(request, env, ctx) {
  if (request.method !== 'POST') {
    return jsonRes({ ok: false, error: 'Método no permitido' }, 405);
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return jsonRes({ ok: false, error: 'JSON no válido' }, 400);
  }

  // Honeypot anti-bots: si viene relleno fingimos éxito sin crear Issue
  if (typeof data.website === 'string' && data.website.trim().length > 0) {
    return jsonRes({ ok: true, ignored: true });
  }

  const type = ALLOWED_TYPES.has(data.type) ? data.type : 'Error / Errata';
  const subject = ALLOWED_SUBJECTS.has(data.subject) ? data.subject : 'General / Portada';
  const title = String(data.title || '').trim().slice(0, 120);
  const details = String(data.details || '').trim().slice(0, 2000);
  const page = String(data.page || '').trim().slice(0, 160);
  const author = String(data.author || '').trim().slice(0, 50) || 'Anónimo (web)';

  if (title.length < 4 || details.length < 10) {
    return jsonRes({ ok: false, error: 'Escribe un título (mín. 4 caracteres) y una descripción (mín. 10).' }, 400);
  }

  // Si aún no hay token configurado en Cloudflare Secrets, devolvemos fallback limpio
  if (!env.GITHUB_ISSUE_TOKEN) {
    return jsonRes({ ok: false, fallback: true, reason: 'token_not_configured' }, 200);
  }

  // Rate limit ligero por IP (1 envío cada 60 s en Edge Cache)
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rlKey = new Request(`https://rate-limit.internal/report/${encodeURIComponent(ip)}`, { method: 'GET' });
  const cache = caches.default;
  if (await cache.match(rlKey)) {
    return jsonRes({ ok: false, error: 'Espera 1 minuto antes de enviar otro reporte.' }, 429);
  }

  const issueTitle = `[${subject} · ${type}] ${title}`;
  const issueBody = [
    '### Reporte enviado desde Cuaderno DAM2 (`about.html`)',
    '',
    `- **Tipo:** ${type}`,
    `- **Asignatura / Sección:** ${subject}`,
    `- **Página / RA:** ${page || 'No especificado'}`,
    `- **Enviado por:** ${author}`,
    '',
    '### Descripción',
    '',
    details
  ].join('\n');

  try {
    const ghRes = await fetch('https://api.github.com/repos/TypingRandomCode/DAM-estudios/issues', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.GITHUB_ISSUE_TOKEN}`,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'CuadernoDAM2-Worker/1.0',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title: issueTitle, body: issueBody }),
      signal: AbortSignal.timeout(8000)
    });

    if (!ghRes.ok) {
      return jsonRes({ ok: false, fallback: true, reason: `github_${ghRes.status}` }, 200);
    }

    const ghData = await ghRes.json();
    ctx.waitUntil(cache.put(rlKey, new Response('1', { headers: { 'Cache-Control': 'public, max-age=60' } })));
    return jsonRes({ ok: true, number: ghData.number, issueUrl: ghData.html_url }, 201);
  } catch {
    return jsonRes({ ok: false, fallback: true, reason: 'network_error' }, 200);
  }
}

const RADIO_MIRRORS = [
  'https://de1.api.radio-browser.info',
  'https://fi1.api.radio-browser.info',
  'https://at1.api.radio-browser.info'
];

const RADIO_GENRES = {
  electronic: ['tag=electronic&limit=32', 'name=hardcore%20radio&limit=6'],
  pop:        ['tag=pop&limit=32'],
  rock:       ['tag=rock&limit=32'],
  rap:        ['tag=rap&limit=22', 'tag=hiphop&limit=20'],
  reggaeton:  ['tag=reggaeton&limit=26', 'tag=latin&limit=16']
};

async function queryRadioMirror(pathAndQuery) {
  for (const base of RADIO_MIRRORS) {
    try {
      const res = await fetch(`${base}${pathAndQuery}`, {
        headers: {
          'User-Agent': 'CuadernoDAM2-Radio/1.0 (+https://dam.cuaderno-estudios.workers.dev)',
          'Accept': 'application/json'
        },
        signal: AbortSignal.timeout(4000)
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) return data;
      }
    } catch {}
  }
  return [];
}

function normalizeRadioStations(rawList, max = 18) {
  const seenUrl = new Set();
  const seenName = new Set();
  const out = [];

  for (const st of rawList) {
    if (!st || st.lastcheckok === 0) continue;
    const streamUrl = String(st.url_resolved || st.url || '').trim();
    if (!/^https:\/\//i.test(streamUrl)) continue;
    if (/\.(m3u8?|pls|asx)(\?|$)/i.test(streamUrl)) continue;
    const codec = String(st.codec || '').toUpperCase();
    if (codec && !/^(MP3|AAC\+?|OGG|OPUS|UNKNOWN)$/.test(codec) && !codec.includes('MP3') && !codec.includes('AAC')) continue;

    const cleanName = String(st.name || '').replace(/\s+/g, ' ').trim().slice(0, 64);
    if (!cleanName) continue;
    const nameKey = cleanName.toLowerCase();
    if (seenUrl.has(streamUrl) || seenName.has(nameKey)) continue;
    seenUrl.add(streamUrl);
    seenName.add(nameKey);

    const tags = String(st.tags || '')
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(' · ');

    out.push({
      id: st.stationuuid || streamUrl,
      name: cleanName,
      country: String(st.country || st.countrycode || 'INT').slice(0, 28),
      cc: String(st.countrycode || '').toUpperCase().slice(0, 3),
      tags,
      bitrate: Number(st.bitrate) || 0,
      codec: codec || 'STREAM',
      url: streamUrl,
      homepage: /^https?:\/\//i.test(st.homepage || '') ? st.homepage : ''
    });
    if (out.length >= max) break;
  }
  return out;
}

async function handleRadio(request, url, ctx) {
  const q = (url.searchParams.get('q') || '').trim().slice(0, 60);
  const rawGenre = (url.searchParams.get('genre') || 'electronic').toLowerCase();
  const genre = RADIO_GENRES[rawGenre] ? rawGenre : 'electronic';

  const cache = caches.default;
  const cacheKey = new Request(
    `${url.origin}/api/radio?v=1&${q ? 'q=' + encodeURIComponent(q.toLowerCase()) : 'genre=' + genre}`,
    { method: 'GET' }
  );

  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  let raw = [];
  if (q) {
    const enc = encodeURIComponent(q);
    const [byName, byTag] = await Promise.all([
      queryRadioMirror(`/json/stations/search?name=${enc}&hidebroken=true&order=clickcount&reverse=true&limit=24`),
      queryRadioMirror(`/json/stations/search?tag=${enc}&hidebroken=true&order=clickcount&reverse=true&limit=16`)
    ]);
    raw = [...byName, ...byTag];
  } else {
    const queries = RADIO_GENRES[genre];
    const batches = await Promise.all(
      queries.map(qs => queryRadioMirror(`/json/stations/search?${qs}&hidebroken=true&order=clickcount&reverse=true`))
    );
    // Para electrónica priorizamos Hardcore Radio al principio si apareció
    raw = genre === 'electronic' && batches.length > 1
      ? [...batches[1], ...batches[0]]
      : batches.flat();
  }

  const stations = normalizeRadioStations(raw, 18);
  const response = new Response(JSON.stringify({ ok: true, genre, q, stations }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=900',
      'Access-Control-Allow-Origin': '*'
    }
  });

  if (stations.length > 0) {
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
  }
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/report') {
      return handleReport(request, env, ctx);
    }

    if (url.pathname === '/api/radio') {
      return handleRadio(request, url, ctx);
    }

    if (url.pathname === '/api/radar') {
      const forceFresh = url.searchParams.get('fresh') === '1';
      const cache = caches.default;
      const cacheKey = new Request(`${url.origin}/api/radar?v=2`, { method: 'GET' });

      if (!forceFresh) {
        const cached = await cache.match(cacheKey);
        if (cached) return cached;
      }

      const payload = await buildRadarPayload();
      const response = new Response(JSON.stringify(payload), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=1800',
          'Access-Control-Allow-Origin': '*'
        }
      });

      if (payload.items.length > 0) {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }
      return response;
    }

    return env.ASSETS.fetch(request);
  }
};
