# fix-orphans

Eliminuje sieroty typograficzne w polskim tekście (spójniki/przyimki na końcu wiersza).

## Instalacja

### Browser (Astro, Next.js, HTML)

**Astro:**
```astro
<html lang="pl">
  <body>
    <slot />
    <script src="/fix-orphans.js"></script>
  </body>
</html>
```

**Next.js:**
```tsx
import Script from 'next/script';

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>
        {children}
        <Script src="/fix-orphans.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
```

### SSR (lepsze dla SEO i performance)

**Astro:**
```javascript
// astro.config.mjs
import { astroIntegration } from './fix-orphans-ssr.js';

export default defineConfig({
  integrations: [astroIntegration()]
});
```

**Next.js:**
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import { nextjsMiddleware } from './fix-orphans-ssr.js';

export function middleware(request) {
  return nextjsMiddleware(NextResponse.next());
}
```

**Eleventy:**
```javascript
// .eleventy.js
const { eleventyFilter } = require('./fix-orphans-ssr.js');

module.exports = function(eleventyConfig) {
  eleventyConfig.addFilter('fixOrphans', eleventyFilter);
};
```

## API

### Browser

```javascript
// Manual trigger
window.fixOrphans.run();

// Version
window.fixOrphans.version; // "2.3"
```

### SSR

```javascript
import { fixOrphansSSR } from './fix-orphans-ssr.js';

const text = 'Kredyt w Polsce';
const fixed = fixOrphansSSR(text); // "Kredyt w\u00A0Polsce"

// Z zachowaniem tagów <code>, <a>
const html = '<p>Kredyt w <a>Polsce</a></p>';
const fixed = fixOrphansSSR(html, true);
```

## Obsługiwane spójniki

```
a, i, o, u, w, z, ze, że, za, na, do, od, po, bez, dla, przy, pod, nad,
przed, między, mimo, około, ku, wobec, przeciw, przez, poprzez, we, jak,
bo, czy, ale, lub, lecz, ani, zaś, gdyż, więc, jednak,
te, ta, to, ten, ci, tę, tym, tej, tych, pan, pani
```

## Performance

- Initial parse (100 elementów): ~2-5ms
- MutationObserver overhead: <1ms/mutation
- SSR processing (1MB HTML): ~10-15ms

## Licencja

MIT
