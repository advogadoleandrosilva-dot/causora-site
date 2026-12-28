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

  /* Origem da visita (canal, campanha e página de entrada), para saber de onde veio cada cadastro.
     Vai no link do teste grátis; só fica guardada (cookie causora_origem, 90 dias) com o consentimento.
     Não guarda identificador de clique (gclid, fbclid). Mesmas regras de lib/origem.ts do sistema. */
  var CANAIS = ['google_ads', 'meta_ads', 'meta', 'google', 'whatsapp', 'email', 'site', 'direto'];
  function limpa(s) { return (s || '').replace(/[^\p{L}\p{N} _.\-|#/]/gu, '').trim().slice(0, 100); }
  function doSite(q) {
    return CANAIS.indexOf(q.get('origem')) > -1 ? { origem: q.get('origem'), campanha: limpa(q.get('campanha')), entrada: limpa(q.get('entrada')) } : null;
  }
  function classifica(q) {
    var fonte = (q.get('utm_source') || '').toLowerCase(), meio = (q.get('utm_medium') || '').toLowerCase();
    var pago = /cpc|ppc|paid|pago|ads|anuncio/.test(meio), host = '';
    if (q.get('gclid') || q.get('gbraid') || q.get('wbraid') || q.get('gad_campaignid')) return 'google_ads';
    if (/google/.test(fonte)) return pago ? 'google_ads' : 'google';
    if (/facebook|instagram|meta|^fb$|^ig$/.test(fonte)) return pago ? 'meta_ads' : 'meta';
    if (/whatsapp/.test(fonte)) return 'whatsapp';
    if (/e-?mail/.test(fonte) || /e-?mail/.test(meio)) return 'email';
    if (q.get('fbclid')) return 'meta';
    if (fonte) return 'site';
    try { host = new URL(document.referrer).hostname; } catch (e) { /* sem página anterior */ }
    if (!host || /(^|\.)causora\.com\.br$/.test(host)) return 'direto';
    if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google';
    if (/(^|\.)(facebook|instagram)\.com$/.test(host)) return 'meta';
    if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(host)) return 'whatsapp';
    return 'site';
  }
  var origem = (function () {
    var q = new URLSearchParams(location.search), o = doSite(q), m;
    if (o) return o;
    o = { origem: classifica(q), campanha: limpa(q.get('utm_campaign') || q.get('gad_campaignid')), entrada: limpa(location.pathname) };
    if (o.origem === 'direto' && (m = document.cookie.match(/(?:^|;\s*)causora_origem=([^;]+)/))) {
      try { return doSite(new URLSearchParams(decodeURIComponent(m[1]))) || o; } catch (e) { /* cookie inválido */ }
    }
    return o;
  })();
  function guardaOrigem() {
    if (origem.origem === 'direto') return;
    var dom = /causora\.com\.br$/.test(location.hostname) ? '; domain=.causora.com.br' : '';
    document.cookie = 'causora_origem=' + encodeURIComponent(new URLSearchParams(origem).toString()) + '; max-age=7776000; path=/; samesite=lax; secure' + dom;
  }
  /* Leva a origem para o cadastro e, quando não é visita direta, para as outras páginas do site. */
  function levaOrigem(a) {
    var u; try { u = new URL(a.href); } catch (e) { return; }
    var cadastro = u.hostname === 'app.causora.com.br' && u.pathname.indexOf('/assinar') === 0;
    var interna = u.host === location.host && u.pathname !== location.pathname && origem.origem !== 'direto';
    if (!cadastro && !interna) return;
    for (var k in origem) { if (origem[k]) u.searchParams.set(k, origem[k]); }
    a.href = u.href;
  }
  ['click', 'auxclick', 'contextmenu'].forEach(function (t) {
    document.addEventListener(t, function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a) levaOrigem(a);
    }, true);
  });

  var ok = false;
  function carrega() {
    if (ok || consent() !== 'sim') return ok;
    ok = true;
    guardaOrigem();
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
