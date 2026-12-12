(function () {
  function showFatalBox(title, detail) {
    var root = document.getElementById('root');
    if (!root || root.children.length > 0) return;
    root.innerHTML =
      '<div style="max-width:440px;margin:24px auto;padding:20px;background:#fff;border:2px solid #e11d48;border-radius:16px;font-family:sans-serif;font-size:13px;line-height:1.6;">' +
      '<div style="font-weight:bold;color:#e11d48;font-size:15px;margin-bottom:8px;">⚠️ ' + title + '</div>' +
      '<pre style="white-space:pre-wrap;word-break:break-all;background:#fff1f2;padding:12px;border-radius:10px;color:#881337;font-size:11px;">' + detail + '</pre>' +
      '<button onclick="location.reload();" style="margin-top:12px;width:100%;padding:10px;background:#1e293b;color:#fff;border:none;border-radius:10px;font-weight:bold;cursor:pointer;">再読み込み</button>' +
      '</div>';
  }

  window.addEventListener('error', function (e) {
    var msg = e && e.message ? String(e.message) : '';
    if (!msg || msg === 'Script error.' || msg === 'Script error') return;
    showFatalBox('JavaScriptエラー検出', msg + '\nLine: ' + (e.lineno || '?'));
  });

  setTimeout(function () {
    var root = document.getElementById('root');
    if (root && root.children.length === 0) {
      var status = [
        'React: ' + (typeof window.React !== 'undefined' ? 'OK' : '未読込'),
        'ReactDOM: ' + (typeof window.ReactDOM !== 'undefined' ? 'OK' : '未読込'),
        'Babel: ' + (typeof window.Babel !== 'undefined' ? 'OK' : '未読込')
      ];
      showFatalBox(
        '画面の描画が開始されませんでした',
        'コードの結合漏れ、または通信環境によるCDN読み込み失敗の可能性があります。\n\n' + status.join(' / ')
      );
    }
  }, 12000);
})();
