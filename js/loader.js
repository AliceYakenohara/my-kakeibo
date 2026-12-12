// JSX の読み込み：変換済みのコードをブラウザ（Cache Storage）に保存し、2回目以降は
// Babel（約2.8MB）を読み込まずに、保存した変換済みコードをそのまま実行する。
// 保存できない環境では、毎回 Babel で変換する（以前と同じ動き）。
(function () {
  var VERSION = self.APP_VERSION;
  var FILES = self.APP_JSX_FILES;
  var CACHE_PREFIX = 'kakeibo-compiled-';
  var CACHE_NAME = CACHE_PREFIX + VERSION;

  function urlOf(path) {
    return new URL(path + '?v=' + VERSION, location.href).href;
  }

  // 変換済みコードの保存キー（元ファイルの URL とは別にする）
  function compiledKey(path) {
    return urlOf(path) + '&compiled=1';
  }

  function runCode(code, path) {
    var s = document.createElement('script');
    s.text = code + '\n//# sourceURL=' + path;
    document.body.appendChild(s);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error(src + ' を読み込めませんでした')); };
      document.head.appendChild(s);
    });
  }

  function openCache() {
    try {
      if (!('caches' in window)) return Promise.resolve(null);
      return caches.open(CACHE_NAME).catch(function () { return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  function fetchText(path) {
    return fetch(urlOf(path)).then(function (r) {
      if (!r.ok) throw new Error(path + ' を読み込めませんでした（' + r.status + '）');
      return r.text();
    });
  }

  async function main() {
    var cache = await openCache();
    var compiled = new Array(FILES.length);
    var misses = [];

    if (cache) {
      var hits = await Promise.all(FILES.map(function (p) {
        return cache.match(compiledKey(p)).then(function (r) { return r ? r.text() : null; }).catch(function () { return null; });
      }));
      hits.forEach(function (code, i) {
        if (code === null) misses.push(i); else compiled[i] = code;
      });
    } else {
      misses = FILES.map(function (_, i) { return i; });
    }

    if (misses.length > 0) {
      var sources = Promise.all(misses.map(function (i) { return fetchText(FILES[i]); }));
      if (typeof window.Babel === 'undefined') await loadScript('vendor/babel.min.js');
      var texts = await sources;
      misses.forEach(function (i, k) {
        compiled[i] = window.Babel.transform(texts[k], { presets: ['react'], filename: FILES[i] }).code;
      });
      if (cache) {
        await Promise.all(misses.map(function (i) {
          return cache.put(compiledKey(FILES[i]), new Response(compiled[i], { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } }))
            .catch(function () {});
        }));
      }
    }

    FILES.forEach(function (p, i) { runCode(compiled[i], p); });
    window.__appLoadInfo = { version: VERSION, compiledNow: misses.length, fromCache: FILES.length - misses.length };

    // 古いバージョンの変換済みコードを消す
    if ('caches' in window) {
      caches.keys().then(function (keys) {
        keys.forEach(function (k) {
          if (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME) caches.delete(k);
        });
      }).catch(function () {});
    }

    // オフライン対応（Service Worker）。https か localhost でのみ動く
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('Service Worker 登録失敗:', e); });
    }
  }

  main().catch(function (err) {
    // 起動失敗画面（boot.js）に出すため、通常のエラーとして投げ直す
    setTimeout(function () { throw err; });
  });
})();
