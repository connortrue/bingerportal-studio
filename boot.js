(function () {
  'use strict';
  var page = (document.body && document.body.dataset.page) || 'front';
  var isStudio = page === 'studio';
  var css = isStudio ? ['editorcss', 'studiocss'] : ['sharecss'];
  var js = isStudio ? 'studio' : 'share';
  function fail() {
    var d = document.createElement('div');
    d.setAttribute('role', 'alert');
    d.style.cssText = 'padding:24px;margin:0;color:#e6ebf5;background:#0b1020;font:16px/1.5 system-ui,sans-serif';
    d.textContent = 'Bingerportal Studio could not load its files. Check your connection and reload the page.';
    document.body.insertBefore(d, document.body.firstChild);
  }
  function text(name) {
    return fetch('./' + name, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(name);
      return r.text();
    });
  }
  function gunzip(b64) {
    var clean = b64.replace(/\s+/g, '');
    var bin = Uint8Array.from(atob(clean), function (c) { return c.charCodeAt(0); });
    var ds = new DecompressionStream('gzip');
    return new Response(new Blob([bin]).stream().pipeThrough(ds)).text();
  }
  (async function () {
    try {
      var manifest = JSON.parse(await text('assets.json'));
      for (var i = 0; i < css.length; i++) {
        var key = css[i];
        var cssB64 = '';
        for (var p = 1; p <= manifest[key].parts; p++) cssB64 += await text('assets/' + key + '.b64.' + p);
        var cssText = await gunzip(cssB64);
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = URL.createObjectURL(new Blob([cssText], { type: 'text/css' }));
        document.head.appendChild(link);
      }
      var b64 = '';
      for (var k = 1; k <= manifest[js].parts; k++) b64 += await text('assets/' + js + '.b64.' + k);
      var code = await gunzip(b64);
      var script = document.createElement('script');
      script.src = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      document.body.appendChild(script);
    } catch (e) {
      fail();
    }
  })();
})();
