document.addEventListener('DOMContentLoaded', function() {

  /* DISCLAIMER — the homepage always shows it (every visit); inner pages remember the
     acknowledgment (localStorage, shared across tabs) so it doesn't reappear on every click. */
  var DISC_KEY = 'snsco_disclaimer_ack';
  var isHome = (location.pathname === '/' || location.pathname === '/index.html');
  var discOv  = document.getElementById('discOv');
  var discChk = document.getElementById('disc-check');
  var discAgr = document.getElementById('discAgreeBtn');
  function hideDisc(skipAnim) {
    if (discOv) {
      if (skipAnim) { discOv.style.display='none'; }
      else { discOv.style.transition='opacity 0.3s'; discOv.style.opacity='0'; setTimeout(function(){ discOv.style.display='none'; },320); }
    }
    document.body.style.overflow='';
    if (discChk) discChk.checked=true;
  }
  if (!isHome) {
    try {
      if (localStorage.getItem(DISC_KEY) === '1') { hideDisc(true); }
    } catch (e) { /* localStorage unavailable (e.g. privacy mode) — disclaimer will show, which is the safe default */ }
  }
  if (discAgr) discAgr.addEventListener('click', function(e){ e.preventDefault(); try { localStorage.setItem(DISC_KEY,'1'); } catch(e){} hideDisc(); });
  if (discChk) discChk.addEventListener('change', function(){ if(this.checked){ try { localStorage.setItem(DISC_KEY,'1'); } catch(e){} hideDisc(); } });

  /* HAMBURGER */
  var hbg=document.getElementById('hamburger');
  var mob=document.getElementById('mobMenu');
  if (hbg && mob) {
    hbg.addEventListener('click', function(){ hbg.classList.toggle('open'); mob.classList.toggle('show'); });
    mob.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ hbg.classList.remove('open'); mob.classList.remove('show'); }); });
    document.addEventListener('click', function(e){ if (mob.classList.contains('show') && !mob.contains(e.target) && !hbg.contains(e.target)){ hbg.classList.remove('open'); mob.classList.remove('show'); } });
  }

  /* NEWSLETTER PRIVACY NOTICE — opens only when clicked (consent line or footer),
     never shown automatically; same open/close pattern as the hamburger menu above. */
  var pvOv = document.getElementById('pvOv');
  if (pvOv) {
    var openPV = function(e){ if(e) e.preventDefault(); pvOv.classList.add('open'); pvOv.setAttribute('aria-hidden','false'); };
    var closePV = function(){ pvOv.classList.remove('open'); pvOv.setAttribute('aria-hidden','true'); };
    document.querySelectorAll('[data-open-privacy]').forEach(function(el){ el.addEventListener('click', openPV); });
    document.querySelectorAll('[data-close-privacy]').forEach(function(el){ el.addEventListener('click', closePV); });
    pvOv.addEventListener('click', function(e){ if (e.target===pvOv) closePV(); });
    document.addEventListener('keydown', function(e){ if (e.key==='Escape') closePV(); });
  }

  /* LEGAL UPDATES TABS (homepage only) */
  var tabBtns=document.querySelectorAll('.ut-btn');
  var tabPanels=document.querySelectorAll('.ut-panel');
  function activateTab(id) {
    tabBtns.forEach(function(b){ b.classList.remove('active'); });
    tabPanels.forEach(function(p){ p.classList.remove('active'); });
    var panel=document.getElementById('utp-'+id);
    if (panel) panel.classList.add('active');
    tabBtns.forEach(function(b){ if (b.getAttribute('data-tab')===id) b.classList.add('active'); });
  }
  tabBtns.forEach(function(btn){ btn.addEventListener('click', function(){ activateTab(btn.getAttribute('data-tab')); }); });
  var hasActive=false;
  tabPanels.forEach(function(p){ if(p.classList.contains('active')) hasActive=true; });
  if (!hasActive && tabBtns.length>0) activateTab(tabBtns[0].getAttribute('data-tab'));

  /* FORMS: file-size check before submit (forms post to Netlify Forms) */
  document.querySelectorAll('input[type=file][data-maxmb]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var f=inp.files&&inp.files[0]; if(!f) return;
      if (f.size>parseFloat(inp.getAttribute('data-maxmb'))*1048576){ alert('Please attach a file smaller than '+inp.getAttribute('data-maxmb')+' MB, or email it to communications@snsco.in.'); inp.value=''; }
    });
  });

  /* EMAIL LINKS */
  document.querySelectorAll('.em-link').forEach(function(a){
    a.addEventListener('click', function(){
      window.location.href='mailto:'+a.getAttribute('data-u')+'@'+a.getAttribute('data-d');
    });
    a.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); window.location.href='mailto:'+a.getAttribute('data-u')+'@'+a.getAttribute('data-d'); } });
  });

  /* SMOOTH SCROLL (same-page hash links only, excluding links that open in a new tab) */
  document.querySelectorAll('a[href^="#"]:not([target="_blank"])').forEach(function(a){
    a.addEventListener('click', function(e){
      var t=document.querySelector(this.getAttribute('href'));
      if(t){ e.preventDefault(); t.scrollIntoView({behavior:'smooth',block:'start'}); }
    });
  });

});

/* NAV: Insights dropdown, click/keyboard toggle (hover is handled in CSS) */
(function(){
  var dd = document.querySelector('.nav-dd');
  if (!dd) return;
  var btn = dd.querySelector('.dd-toggle');
  btn.addEventListener('click', function(e){ e.stopPropagation(); var o = dd.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  document.addEventListener('click', function(e){ if (!dd.contains(e.target)) { dd.classList.remove('open'); btn.setAttribute('aria-expanded','false'); } });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { dd.classList.remove('open'); btn.setAttribute('aria-expanded','false'); } });
})();
