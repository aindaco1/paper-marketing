// Just the Docs binds keyup after indexing. Replay a query typed while the
// index was downloading, once, and only if the reader is still searching.
if (i === '0') {
  queueMicrotask(() => {
    const input = document.getElementById('search-input');
    if (input && input === document.activeElement && input.value) {
      input.dispatchEvent(new Event('keyup'));
    }
  });
}

// Keep the theme's search behavior, indexing only the current language.
if (docs[i].relUrl.startsWith('/es/') !== (document.documentElement.lang === 'es')) continue;
