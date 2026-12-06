/* Demo-only: a "Phone view" switch for laptops and desktops. It shows this same site at phone width in a phone frame.
   Hidden on phones and inside the frame itself. Remove this file from the client's live build. */
(function () {
  'use strict';
  if (window.top !== window.self) return;                       // already inside the phone frame
  var wide = window.matchMedia('(min-width: 900px)');

  var css = '' +
    '.pv-btn{white-space:nowrap;position:fixed;z-index:9000;right:16px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border:1px solid rgba(255,255,255,.18);border-radius:999px;background:#1d1916;color:#f8f6f2;font:500 .875rem/1 "General Sans","Hanken Grotesk",system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 24px -10px rgba(11,2,10,.55);transition:transform .2s cubic-bezier(.3,1.5,.55,1),background-color .2s ease}' +
    '.pv-btn:hover{background:#da6318;color:#1d1916}' +
    '.pv-btn:active{transform:translateY(-50%) scale(.96)}' +
    '.pv-btn:focus-visible{outline:2px solid #da6318;outline-offset:3px}' +
    '.pv-btn svg{width:18px;height:18px;flex:none}' +
    '.pv-ov{position:fixed;inset:0;z-index:9001;display:grid;place-items:center;background:rgba(11,2,10,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);animation:pv-in .3s ease both}' +
    '.pv-ov.is-out{animation:pv-out .25s ease both}' +
    '.pv-stage{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px}' +
    '.pv-bar{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%}' +
    '.pv-bar p{margin:0;color:#d9d1c7;font:400 .875rem/1.3 "General Sans","Hanken Grotesk",system-ui,sans-serif}' +
    '.pv-close{white-space:nowrap;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:0;border-radius:999px;background:#f8f6f2;color:#1d1916;font:500 .875rem/1 "General Sans","Hanken Grotesk",system-ui,sans-serif;cursor:pointer;transition:background-color .2s ease,transform .2s cubic-bezier(.3,1.5,.55,1)}' +
    '.pv-close:hover{background:#da6318}' +
    '.pv-close:active{transform:scale(.96)}' +
    '.pv-close:focus-visible{outline:2px solid #da6318;outline-offset:3px}' +
    '.pv-phone{position:relative;width:calc(390px * var(--pv-s));height:calc(844px * var(--pv-s));border-radius:calc(54px * var(--pv-s));background:#0b020a;box-shadow:0 0 0 calc(12px * var(--pv-s)) #0b020a,0 0 0 calc(13px * var(--pv-s)) #3a2c35,0 40px 80px -30px rgba(0,0,0,.7);overflow:hidden;animation:pv-up .45s cubic-bezier(.16,1,.3,1) both}' +
    '.pv-phone iframe{position:absolute;left:0;top:0;width:390px;height:844px;border:0;transform:scale(var(--pv-s));transform-origin:0 0;background:#f8f6f2}' +
    '@keyframes pv-in{from{opacity:0}to{opacity:1}}@keyframes pv-out{to{opacity:0}}' +
    '@keyframes pv-up{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.pv-ov,.pv-ov.is-out,.pv-phone{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3" stroke-linecap="round"/></svg>';
  var DESK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8.5 20h7M12 16v4" stroke-linecap="round"/></svg>';

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'pv-btn'; btn.innerHTML = PHONE + '<span>Phone view</span>';
  btn.setAttribute('aria-label', 'Show the site at phone size');

  var ov = null, frame = null, lastFocus = null;

  function scale() {
    var s = Math.min(1, (window.innerHeight - 110) / 844, (window.innerWidth - 48) / 390);
    return Math.max(0.5, s).toFixed(3);
  }
  function fit() { if (ov) ov.style.setProperty('--pv-s', scale()); }

  function open() {
    if (ov) return;
    lastFocus = document.activeElement;
    var src = location.pathname + '?intro=1&pv=1' + location.hash;
    ov = document.createElement('div');
    ov.className = 'pv-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Phone view');
    ov.innerHTML = '<div class="pv-stage"><div class="pv-bar"><p>Phone view, 390 pixels wide</p>' +
      '<button type="button" class="pv-close">' + DESK + '<span>Desktop view</span></button></div>' +
      '<div class="pv-phone"><iframe title="This site at phone size" src="' + src + '"></iframe></div></div>';
    document.body.appendChild(ov);
    frame = ov.querySelector('iframe');
    fit();
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.pv-close')) close(); });
    ov.querySelector('.pv-close').focus();
    document.documentElement.style.overflow = 'hidden';
    btn.hidden = true;
  }
  function close() {
    if (!ov) return;
    // carry the page they were on in the phone back to the desktop view
    try { var h = frame.contentWindow.location.hash; if (h && h !== location.hash) location.hash = h; } catch (e) {}
    var el = ov; ov = null; frame = null;
    el.classList.add('is-out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    document.documentElement.style.overflow = '';
    sync();
    if (lastFocus && lastFocus.focus) lastFocus.focus(); else btn.focus();
  }
  function sync() { btn.hidden = !wide.matches || !!ov; if (!wide.matches && ov) close(); }

  btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov) close(); });
  window.addEventListener('resize', fit);
  if (wide.addEventListener) wide.addEventListener('change', sync); else if (wide.addListener) wide.addListener(sync);

  function mount() { document.body.appendChild(btn); sync(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
