/* Pixel da Meta (conjunto "Causora - site e sistema") e etiqueta do Google Ads (AW-18644827783).
   Só carregam com o consentimento do aviso de cookies; a escolha fica no cookie causora_cookies
   do domínio .causora.com.br e vale também para app.causora.com.br. */
(function () {
  var ID = '1417374486927174';
  var GADS = 'AW-18644827783';
  function consent() { var m = document.cookie.match(/(?:^|;\s*)causora_cookies=(sim|nao)/); return m ? m[1] : null; }
  function grava(v) {
    var dom = /causora\.com\.br$/.test(location.hostname) ? '; domain=.causora.com.br' : '';
    document.cookie = 'causora_cookies=' + v + '; max-age=31536000; path=/; samesite=lax; secure' + dom;
  }
  var ok = false;
  function carrega() {
    if (ok || consent() !== 'sim') return ok;
    ok = true;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('set', 'autoConfig', false, ID);
    fbq('init', ID);
    fbq('track', 'PageView');
    // Google Ads: só a etiqueta, sem conversões melhoradas (nenhum e-mail ou telefone é enviado).
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GADS;
    document.head.appendChild(g);
    gtag('js', new Date());
    gtag('config', GADS, { allow_enhanced_conversions: false });
    return true;
  }
  window.causoraEvento = function (nome, dados, custom) { if (carrega()) fbq(custom ? 'trackCustom' : 'track', nome, dados || {}); };

  // Cliques no funil: teste grátis (com o plano) e contato.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.indexOf('app.causora.com.br/assinar') > -1) {
      var p = (h.match(/plano=([a-z]+)/) || [])[1], c = (h.match(/ciclo=([a-z]+)/) || [])[1] || 'mensal';
      window.causoraEvento('CliqueTesteGratis', { plano: p || 'nao escolhido', ciclo: c }, true);
      // Contagem anônima, sem cookies (Vercel Web Analytics).
      if (window.va) window.va('event', { name: 'Clique teste gratis', data: { pagina: location.pathname } });
    } else if (h.indexOf('mailto:') === 0 || h.indexOf('wa.me') > -1 || h.indexOf('whatsapp') > -1) {
      window.causoraEvento('Contact');
    }
  });

  // Aviso de cookies.
  function aviso() {
    if (consent() !== null) { carrega(); return; }
    var d = document.createElement('div');
    d.className = 'aviso-cookies'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.innerHTML = '<p><b>Cookies da Meta e do Google para medir anúncios?</b> <a href="https://app.causora.com.br/termos/#privacidade" target="_blank" rel="noopener">Saiba mais</a></p>' +
      '<div><button type="button" class="btn-cookie">Não</button><button type="button" class="btn-cookie on">Aceitar</button></div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.classList.contains('on') ? 'sim' : 'nao';
      grava(v); d.remove(); document.body.classList.remove('com-aviso'); if (v === 'sim') carrega();
    });
    document.body.appendChild(d);
    document.body.classList.add('com-aviso');
    document.body.style.setProperty('--altura-aviso', d.offsetHeight + 'px');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aviso); else aviso();
})();
