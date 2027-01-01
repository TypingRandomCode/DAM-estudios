// Cloudflare Worker para Cuaderno DAM2
// - Sirve /api/radar agregando prensa tech/IA/videojuegos de España, Reino Unido y EE. UU.
// - Traduce automáticamente los titulares UK/US al español y cachea en Cloudflare Edge 30 min (0 €).
// - El resto de archivos estáticos se sirven directamente desde ASSETS.

const FEEDS = [
  { name: 'Xataka',       region: 'ES', lang: 'es', defCat: 'programming', limit: 3, url: 'https://www.xataka.com/feedburner.xml' },
  { name: 'Genbeta',      region: 'ES', lang: 'es', defCat: 'programming', limit: 3, url: 'https://www.genbeta.com/feedburner.xml' },
  { name: 'VidaExtra',    region: 'ES', lang: 'es', defCat: 'gamedev',     limit: 3, url: 'https://www.vidaextra.com/feedburner.xml' },
  { name: 'BBC Tech',     region: 'UK', lang: 'en', defCat: 'programming', limit: 2, url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
  { name: 'Eurogamer',    region: 'UK', lang: 'en', defCat: 'gamedev',     limit: 2, url: 'https://www.eurogamer.net/feed/news' },
  { name: 'The Verge',    region: 'US', lang: 'en', defCat: 'programming', limit: 2, url: 'https://www.theverge.com/rss/index.xml' },
  { name: 'Ars Technica', region: 'US', lang: 'en', defCat: 'programming', limit: 2, url: 'https://feeds.arstechnica.com/arstechnica/index' }
];

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDateEs(raw) {
  if (!raw) return 'HOY';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return 'HOY';
  return `${d.getUTCDate()} ${MONTHS_ES[d.getUTCMonth()]}`;
}

function classifyItem(title, defCat) {
  const t = title.toLowerCase();
  if (/\b(ia|ai|openai|chatgpt|gemini|claude|anthropic|llm|copilot|deepmind|nvidia|modelo|inteligencia artificial|grok|deepseek|machine learning)\b/i.test(t)) {
    return 'ai';
  }
  if (defCat === 'gamedev' || /\b(juego|videojuego|game|gaming|playstation|ps5|xbox|nintendo|switch|steam|gta|epic games|unity|unreal|godot|esports|fps|rpg|dlc)\b/i.test(t)) {
    return 'gamedev';
  }
  return 'programming';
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
    if (!title || title.length < 8) continue;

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

    const dateMatch = block.match(/<(?:pubDate|published|updated)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i);
    const rawDate = dateMatch ? decodeEntities(dateMatch[1]) : '';
    const ts = rawDate ? Date.parse(rawDate) || Date.now() : Date.now();

    items.push({
      cat: classifyItem(title, feed.defCat),
      media: feed.name,
      region: feed.region,
      lang: feed.lang,
      date: formatDateEs(rawDate),
      ts,
      title,
      url: link
    });
  }
  return items;
}

async function translateToEs(text) {
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 260))}&langpair=en|es`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return { text, translated: false };
    const data = await res.json();
    const out = data && data.responseData && data.responseData.translatedText;
    if (out && out.trim() && !/MYMEMORY WARNING/i.test(out)) {
      return { text: out.trim(), translated: true };
    }
  } catch {}
  return { text, translated: false };
}

async function buildRadarPayload() {
  const results = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const res = await fetch(feed.url, {
        headers: {
          'User-Agent': 'CuadernoDAM2-Radar/1.0 (+https://dam.cuaderno-estudios.workers.dev)',
          'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9'
        },
        signal: AbortSignal.timeout(4500)
      });
      if (!res.ok) return [];
      const xml = await res.text();
      return parseFeedXml(xml, feed);
    })
  );

  const rawItems = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value);

  // Translate English UK/US headlines to Spanish in parallel
  const finalItems = await Promise.all(
    rawItems.map(async (it) => {
      if (it.lang === 'en') {
        const tr = await translateToEs(it.title);
        return {
          cat: it.cat,
          src: `${it.media.toUpperCase()} · ${it.region}${tr.translated ? ' (ES)' : ''}`,
          region: it.region,
          date: it.date,
          ts: it.ts,
          title: tr.text,
          url: it.url
        };
      }
      return {
        cat: it.cat,
        src: `${it.media.toUpperCase()} · ${it.region}`,
        region: it.region,
        date: it.date,
        ts: it.ts,
        title: it.title,
        url: it.url
      };
    })
  );

  // Sort newest first while keeping a clean deduped list
  const seen = new Set();
  const deduped = finalItems
    .sort((a, b) => b.ts - a.ts)
    .filter(it => {
      if (seen.has(it.url)) return false;
      seen.add(it.url);
      return true;
    })
    .map(({ ts, ...rest }) => rest);

  return {
    updatedAt: new Date().toISOString(),
    sources: FEEDS.map(f => `${f.name} (${f.region})`),
    items: deduped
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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/report') {
      return handleReport(request, env, ctx);
    }

    if (url.pathname === '/api/radar') {
      const forceFresh = url.searchParams.get('fresh') === '1';
      const cache = caches.default;
      const cacheKey = new Request(`${url.origin}/api/radar`, { method: 'GET' });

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
