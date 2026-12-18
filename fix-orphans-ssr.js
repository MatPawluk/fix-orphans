/**
 * fix-orphans SSR v2.3
 * Build-time transformer dla Astro, Next.js, Eleventy
 */

const CONJUNCTIONS = /(^|[\s([{„"'‘«>—–-])(a|i|o|u|w|z|ze|że|za|na|do|od|po|bez|dla|przy|pod|nad|przed|między|mimo|około|ku|wobec|przeciw|przez|poprzez|we|jak|bo|czy|ale|lub|lecz|ani|zaś|gdyż|więc|jednak|te|ta|to|ten|ci|tę|tym|tej|tych|pan|pani)[ \t\r\n\f]+(?=[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ])/gi;

function applyFix(text) {
  let result = text;
  let previous;
  do {
    previous = result;
    result = result.replace(CONJUNCTIONS, (match, prefix, conj) => prefix + conj + '\u00A0');
  } while (result !== previous);
  return result;
}

function fixOrphansSSR(text, preserveTags = true) {
  if (!text || typeof text !== 'string') return text;

  if (!preserveTags) {
    return applyFix(text);
  }

  const SKIP_PATTERN = /<(code|pre|a|script|style|button|input|textarea)[^>]*>[\s\S]*?<\/\1>/gi;
  const segments = [];
  let lastIndex = 0;
  let match;

  SKIP_PATTERN.lastIndex = 0;

  while ((match = SKIP_PATTERN.exec(text)) !== null) {
    const beforeTag = text.slice(lastIndex, match.index);
    segments.push(applyFix(beforeTag));
    segments.push(match[0]);
    lastIndex = SKIP_PATTERN.lastIndex;
  }

  const remaining = text.slice(lastIndex);
  segments.push(applyFix(remaining));

  return segments.join('');
}

function astroIntegration() {
  return {
    name: 'fix-orphans',
    hooks: {
      'astro:build:done': async ({ dir, pages }) => {
        const fs = await import('fs/promises');
        const path = await import('path');

        for (const page of pages) {
          const htmlPath = path.join(dir.pathname, page.pathname, 'index.html');
          try {
            let html = await fs.readFile(htmlPath, 'utf-8');
            html = fixOrphansSSR(html, true);
            await fs.writeFile(htmlPath, html);
          } catch (err) {
            if (err.code !== 'ENOENT') throw err;
          }
        }
      }
    }
  };
}

function nextjsMiddleware(response) {
  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('text/html')) return response;

  return response.text().then((html) => {
    const processed = fixOrphansSSR(html, true);
    return new Response(processed, {
      status: response.status,
      headers: response.headers
    });
  });
}

function eleventyFilter(content) {
  return fixOrphansSSR(content, true);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { fixOrphansSSR, astroIntegration, nextjsMiddleware, eleventyFilter };
}

export { fixOrphansSSR, astroIntegration, nextjsMiddleware, eleventyFilter };
