# fix-orphans

fix-orphans keeps short Polish words together with the word that follows them. It replaces the ordinary space after words such as w, i, na and do with a nonbreaking space, so a line cannot end with one of those words on its own.

## The problem

Polish typography does not leave a short conjunction or preposition at the end of a line. Browsers know nothing about that rule. They wrap text wherever the line runs out of room, which can leave a single short word hanging at the edge while the word it belongs with starts the next line.

This project fixes the text itself. Once the space after a short word becomes a nonbreaking space, the browser has to move both words to the next line together.

## Installation

There is no npm package and there are no dependencies. Clone this repository or download the file you need, then copy that file into your project.

```bash
git clone https://github.com/MatPawluk/fix-orphans.git
```

Use `fix-orphans.js` when the fix should run in the browser. Use `fix-orphans-ssr.js` when you process HTML on the server or during a build.

## Usage

### In the browser

Copy `fix-orphans.js` to a folder that your site serves to visitors. Add the script just before the closing body tag.

```html
<script src="/fix-orphans.js"></script>
```

The script runs as soon as it loads and keeps watching the page, so content added later is processed as well. It covers paragraphs, headings, list items, table cells and other common text elements. It leaves code, preformatted text, scripts, styles, links, buttons and form fields unchanged.

You can also run it yourself at any point.

```js
window.fixOrphans.run();
window.fixOrphans.version; // "2.3"
```

### On the server or during a build

Import `fixOrphansSSR` and pass it an HTML string. It returns the same HTML with the relevant spaces replaced.

```js
import { fixOrphansSSR } from "./fix-orphans-ssr.js";

const html = fixOrphansSSR("<p>Kredyt w Polsce</p>");
```

Astro projects can use the integration that ships in the same file. It processes the generated HTML files once the build has finished.

```js
// astro.config.mjs
import { defineConfig } from "astro/config";
import { astroIntegration } from "./fix-orphans-ssr.js";

export default defineConfig({
  integrations: [astroIntegration()],
});
```

## Example

Input:

```text
Kredyt w Polsce i rata na czas
```

The spaces after w, i and na become nonbreaking spaces. The result is shown with `\u00A0` so that the change stays visible.

```text
Kredyt w\u00A0Polsce i\u00A0rata na\u00A0czas
```

On the page the text looks exactly as before. The browser simply cannot break a line at those three spaces any more.

## Word list

Both files contain the same fixed list of Polish words.

```text
a, i, o, u, w, z, ze, że, za, na, do, od, po, bez, dla, przy, pod, nad, przed, między, mimo, około, ku, wobec, przeciw, przez, poprzez, we, jak, bo, czy, ale, lub, lecz, ani, zaś, gdyż, więc, jednak, te, ta, to, ten, ci, tę, tym, tej, tych, pan, pani
```

## Known limitations

The browser script expects the page body to exist when it loads, so keep it near the end of the page as shown above.

The server side file works with regular expressions instead of an HTML parser. It protects code, preformatted text, scripts, styles, links and a few other elements, but attributes in other tags can still be changed. Look over the generated pages before you ship them.

The Eleventy and Next.js helpers in `fix-orphans-ssr.js` are not covered here. They need more testing before anyone relies on them.

## Files

`fix-orphans.js` is the browser script. It needs no build step and exposes `window.fixOrphans`.

`fix-orphans-ssr.js` contains `fixOrphansSSR`, the Astro integration and the helpers mentioned above.

`fix-orphans.test.mjs` contains the test suite.

`package.json` defines the test command and marks the package as private, so nothing gets published to npm by accident.

`LICENSE` contains the full MIT License text.

`README.md` is this file.

## Tests

Run the test suite with Node from the root of this repository.

```bash
npm test
```

The tests cover typical Polish sentences, the word że after a space and at the start of a sentence, consecutive short words and HTML with code that must stay unchanged.

## License

This project is available under the MIT License. See `LICENSE` for the full text.
