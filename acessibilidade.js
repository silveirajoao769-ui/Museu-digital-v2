/* Menu de acessibilidade — Museu Digital Memórias de Meleiro
   Opções: aumentar/diminuir texto, alto contraste, modo escuro, destacar links, restaurar padrão.
   As preferências ficam salvas neste navegador e valem para todas as páginas do museu. */
(function () {
  'use strict';
  var KEY = 'museu-a11y';
  var EMBEDDED = window.top !== window; // ex.: estante interativa dentro da home
  var STEP = 10, MIN = 80, MAX = 150;
  var html = document.documentElement;
  var prefs = { size: 100, contrast: false, dark: false, links: false };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var p = JSON.parse(raw); for (var k in prefs) if (p && k in p) prefs[k] = p[k]; }
    } catch (e) {}
    prefs.size = Math.min(MAX, Math.max(MIN, Number(prefs.size) || 100));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  var css = [
    /* alto contraste */
    'html.za-contrast body,html.za-contrast body *:not(img):not(svg):not(path):not(video):not(canvas){background-color:#000!important;color:#fff!important;border-color:#fff!important;text-shadow:none!important;box-shadow:none!important}',
    'html.za-contrast a,html.za-contrast a *{color:#ffea00!important;text-decoration:underline!important}',
    'html.za-contrast button,html.za-contrast input,html.za-contrast select{border:2px solid #fff!important}',
    'html.za-contrast :focus-visible{outline:3px solid #ffea00!important;outline-offset:3px!important}',
    'html.za-contrast .grain{display:none!important}',
    /* modo escuro (inverte as cores da página e preserva fotografias) */
    'html.za-dark{filter:invert(1) hue-rotate(180deg);background:#fff}',
    'html.za-dark img,html.za-dark video,html.za-dark .exhibit,html.za-dark .hero-photo,html.za-dark .cv,html.za-dark .poster{filter:invert(1) hue-rotate(180deg)}',
    'html.za-dark iframe{filter:none}',
    'html.za-dark-inner img,html.za-dark-inner .cv,html.za-dark-inner .poster{filter:invert(1) hue-rotate(180deg)}',
    /* destacar links */
    'html.za-links a:not(.za-btn){text-decoration:underline!important;text-underline-offset:3px!important;text-decoration-thickness:2px!important;font-weight:700!important;background:#fff3b0;color:#0d2b46!important;outline:1px solid #b8860b;outline-offset:1px}',
    /* widget */
    '#za-root{position:fixed;right:18px;bottom:18px;z-index:2147483000;font-family:"DM Sans",system-ui,sans-serif;line-height:1.3}',
    'html.za-dark #za-root{filter:invert(1) hue-rotate(180deg)}',
    '#za-launch{width:58px;height:58px;border-radius:50%;border:3px solid #fff;background:#17629c;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 28px #0d2b4666;padding:0}',
    '#za-launch:hover{background:#0d4776}',
    '#za-launch:focus-visible,.za-btn:focus-visible,#za-close:focus-visible{outline:3px solid #e2bc4b;outline-offset:3px}',
    '#za-panel{position:absolute;right:0;bottom:72px;width:min(360px,calc(100vw - 36px));background:#fff;color:#132c45;border:1px solid #c7d8e5;border-radius:24px;padding:20px 20px 22px;box-shadow:0 20px 60px #0d2b4655}',
    '#za-panel[hidden]{display:none}',
    '.za-head{display:flex;align-items:center;gap:14px;padding-bottom:16px;border-bottom:1px solid #dbe6ee;margin-bottom:16px}',
    '.za-head svg{flex:none;color:#132c45}',
    '.za-head h2{margin:0;font:700 20px "DM Sans",system-ui,sans-serif;color:#132c45}',
    '.za-head p{margin:2px 0 0;font-size:13px;color:#50677a}',
    '#za-close{margin-left:auto;background:transparent;border:0;font-size:22px;line-height:1;color:#50677a;cursor:pointer;padding:6px 8px;border-radius:8px}',
    '.za-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.za-btn{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px 14px;border:1.5px solid #dbe6ee;background:#fff;border-radius:14px;font:500 14px "DM Sans",system-ui,sans-serif;color:#132c45;cursor:pointer;text-align:center}',
    '.za-btn:hover{border-color:#17629c;background:#f3f7fb}',
    '.za-btn[aria-pressed="true"]{border-color:#17629c;background:#e4edf4;box-shadow:inset 0 0 0 1px #17629c}',
    '.za-level{font-size:12px;color:#50677a;text-align:center;margin:12px 0 0}',
    '@media (prefers-reduced-motion:no-preference){#za-panel{animation:zaIn .18s ease-out}@keyframes zaIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}'
  ].join('\n');

  function apply() {
    html.classList.toggle('za-contrast', !!prefs.contrast);
    html.classList.toggle('za-links', !!prefs.links);
    if (EMBEDDED) {
      // o menu fica na página principal; aqui só se refletem as escolhas
      html.classList.toggle('za-dark-inner', !!prefs.dark && !prefs.contrast);
    } else {
      html.classList.toggle('za-dark', !!prefs.dark && !prefs.contrast);
      html.style.zoom = prefs.size === 100 ? '' : String(prefs.size / 100);
    }
    refreshUI();
  }

  var root, panel, launch, level, bContrast, bDark, bLinks;
  function ic(path) {
    return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  var ICONS = {
    access: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/></svg>',
    plus: ic('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6M8 11h6"/>'),
    minus: ic('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>'),
    contrast: ic('<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z" fill="currentColor"/>'),
    moon: ic('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
    link: ic('<path d="M6 3v7a6 6 0 0 0 12 0V3"/><path d="M4 21h16"/>'),
    reset: ic('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>')
  };

  function mkBtn(icon, label, onClick, toggle) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'za-btn';
    b.innerHTML = icon + '<span>' + label + '</span>';
    if (toggle) b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', onClick);
    return b;
  }
  function announce(msg) { level.textContent = msg; }

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'za-root';
    launch = document.createElement('button');
    launch.id = 'za-launch'; launch.type = 'button';
    launch.setAttribute('aria-label', 'Abrir menu de acessibilidade');
    launch.setAttribute('aria-expanded', 'false'); launch.setAttribute('aria-controls', 'za-panel');
    launch.innerHTML = ICONS.access.replace('width="40" height="40"', 'width="30" height="30"');

    panel = document.createElement('div');
    panel.id = 'za-panel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'za-title');

    var head = document.createElement('div'); head.className = 'za-head';
    head.innerHTML = ICONS.access + '<div><h2 id="za-title">Acessibilidade</h2><p>Ajuste o site às suas necessidades</p></div>';
    var close = document.createElement('button');
    close.id = 'za-close'; close.type = 'button'; close.setAttribute('aria-label', 'Fechar menu de acessibilidade'); close.textContent = '✕';
    head.appendChild(close);

    var grid = document.createElement('div'); grid.className = 'za-grid';
    var bPlus = mkBtn(ICONS.plus, 'Aumentar texto', function () { prefs.size = Math.min(MAX, prefs.size + STEP); commit(); announce('Texto em ' + prefs.size + '%'); });
    var bMinus = mkBtn(ICONS.minus, 'Diminuir texto', function () { prefs.size = Math.max(MIN, prefs.size - STEP); commit(); announce('Texto em ' + prefs.size + '%'); });
    bContrast = mkBtn(ICONS.contrast, 'Alto contraste', function () { prefs.contrast = !prefs.contrast; if (prefs.contrast) prefs.dark = false; commit(); announce(prefs.contrast ? 'Alto contraste ligado' : 'Alto contraste desligado'); }, true);
    bDark = mkBtn(ICONS.moon, 'Modo escuro', function () { prefs.dark = !prefs.dark; if (prefs.dark) prefs.contrast = false; commit(); announce(prefs.dark ? 'Modo escuro ligado' : 'Modo escuro desligado'); }, true);
    bLinks = mkBtn(ICONS.link, 'Destacar links', function () { prefs.links = !prefs.links; commit(); announce(prefs.links ? 'Links destacados' : 'Destaque de links desligado'); }, true);
    var bReset = mkBtn(ICONS.reset, 'Restaurar padrão', function () { prefs = { size: 100, contrast: false, dark: false, links: false }; commit(); announce('Configurações restauradas'); });
    [bPlus, bMinus, bContrast, bDark, bLinks, bReset].forEach(function (b) { grid.appendChild(b); });

    level = document.createElement('p'); level.className = 'za-level'; level.setAttribute('role', 'status'); level.setAttribute('aria-live', 'polite');

    panel.appendChild(head); panel.appendChild(grid); panel.appendChild(level);
    root.appendChild(panel); root.appendChild(launch);
    document.body.appendChild(root);

    function open() { panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); launch.setAttribute('aria-label', 'Fechar menu de acessibilidade'); close.focus(); }
    function shut(ret) { panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); launch.setAttribute('aria-label', 'Abrir menu de acessibilidade'); if (ret) launch.focus(); }
    launch.addEventListener('click', function () { panel.hidden ? open() : shut(true); });
    close.addEventListener('click', function () { shut(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) shut(true); });
    document.addEventListener('click', function (e) { if (!panel.hidden && !root.contains(e.target)) shut(false); });
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = panel.querySelectorAll('button'); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    refreshUI();
  }

  function refreshUI() {
    if (!bContrast) return;
    bContrast.setAttribute('aria-pressed', String(!!prefs.contrast));
    bDark.setAttribute('aria-pressed', String(!!prefs.dark));
    bLinks.setAttribute('aria-pressed', String(!!prefs.links));
    // mantém o menu com tamanho normal mesmo com o texto ampliado
    root.style.zoom = prefs.size === 100 ? '' : String(100 / prefs.size);
  }

  function commit() { save(); apply(); }

  load();
  apply();
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); apply(); } });
  if (!EMBEDDED) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  }
})();
