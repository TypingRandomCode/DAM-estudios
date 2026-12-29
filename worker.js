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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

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
