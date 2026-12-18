/**
 * fix-orphans v2.3
 * Eliminuje sieroty typograficzne w polskim tekście (spójniki na końcu wiersza)
 * MIT License
 */

(function() {
  'use strict';

  const VERSION = '2.3';
  const CONJUNCTIONS = /(^|[\s([{„"'‘«>—–-])(a|i|o|u|w|z|ze|że|za|na|do|od|po|bez|dla|przy|pod|nad|przed|między|mimo|około|ku|wobec|przeciw|przez|poprzez|we|jak|bo|czy|ale|lub|lecz|ani|zaś|gdyż|więc|jednak|te|ta|to|ten|ci|tę|tym|tej|tych|pan|pani)[ \t\r\n\f]+(?=[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ])/gi;
  const SKIP_TAGS = new Set(['CODE', 'PRE', 'SCRIPT', 'STYLE', 'A', 'BUTTON', 'INPUT', 'TEXTAREA']);
  const TARGET_SELECTORS = 'p,h1,h2,h3,h4,h5,h6,li,td,figcaption,blockquote';

  const replaceInTextNode = (node) => {
    const original = node.textContent;
    let replaced = original;
    let previous;
    do {
      previous = replaced;
      replaced = replaced.replace(CONJUNCTIONS, (match, prefix, conj) => prefix + conj + '\u00A0');
    } while (replaced !== previous);
    if (replaced !== original) node.textContent = replaced;
  };

  const processNode = (node) => {
    if (!node) return;

    let parent = node.parentElement;
    while (parent) {
      if (SKIP_TAGS.has(parent.tagName)) return;
      parent = parent.parentElement;
    }

    node.childNodes.forEach(child => {
      if (child.nodeType === Node.TEXT_NODE) {
        replaceInTextNode(child);
      } else if (child.nodeType === Node.ELEMENT_NODE && !SKIP_TAGS.has(child.tagName)) {
        processNode(child);
      }
    });
  };

  const fixOrphans = () => {
    document.querySelectorAll(TARGET_SELECTORS).forEach(el => {
      if (el.offsetWidth === 0 && el.offsetHeight === 0) return;
      processNode(el);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fixOrphans);
  } else {
    fixOrphans();
  }

  if (typeof MutationObserver !== 'undefined') {
    let timer;
    const observer = new MutationObserver((mutations) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        mutations.forEach(mutation => {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.matches && node.matches(TARGET_SELECTORS)) {
                processNode(node);
              }
              node.querySelectorAll?.(TARGET_SELECTORS).forEach(processNode);
            } else if (node.nodeType === Node.TEXT_NODE && node.parentElement) {
              replaceInTextNode(node);
            }
          });
        });
      }, 150);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: false
    });
  }

  window.fixOrphans = {
    version: VERSION,
    run: fixOrphans
  };
})();
