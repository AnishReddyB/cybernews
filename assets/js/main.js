// main.js — shared UI logic: theme toggle, year, mobile enhancements
(function(){
  function setYear(){
    var y=new Date().getFullYear();
    ['year','year2','year3','year4','year5','year6'].forEach(id=>{
      var el=document.getElementById(id); if(el) el.textContent=y;
    });
  }

  function toggleTheme(){
    document.documentElement.classList.toggle('light-mode');
    localStorage.setItem('cn-theme', document.documentElement.classList.contains('light-mode')? 'light':'dark');
  }

  function initTheme(){
    const saved = localStorage.getItem('cn-theme');
    if(saved==='light') document.documentElement.classList.add('light-mode');
  }

  // Register service worker for PWA support
  function registerServiceWorker(){
    if('serviceWorker' in navigator){
      navigator.serviceWorker.register('sw.js').catch(err=>console.log('SW registration skipped:', err));
    }
  }

  // Prevent zoom on iOS input focus
  function preventIOSZoom(){
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input=>{
      input.addEventListener('focus', ()=>{
        document.documentElement.style.fontSize = '16px';
      });
      input.addEventListener('blur', ()=>{
        document.documentElement.style.fontSize = '';
      });
    });
  }

  window.addEventListener('DOMContentLoaded', ()=>{
    setYear(); initTheme(); registerServiceWorker(); preventIOSZoom();
    document.querySelectorAll('[id^="toggleTheme"]').forEach(btn=>btn.addEventListener('click', toggleTheme));

    // progressive enhancement: close mobile nav when clicking outside
    // mobile nav toggle
    const toggle = document.getElementById('mobileNavToggle');
    const toggle2 = document.getElementById('mobileNavToggle2');
    [toggle,toggle2].forEach(t=>{ if(t){ t.addEventListener('click', (e)=>{ e.stopPropagation(); const nav = t.nextElementSibling; if(nav) nav.classList.toggle('nav--open'); }); } });
    document.addEventListener('click', (e)=>{
      // close nav when clicking outside
      document.querySelectorAll('.nav.nav--open').forEach(nav=>{ if(!nav.contains(e.target) && !nav.previousElementSibling?.contains(e.target)) nav.classList.remove('nav--open'); });
    });

    // Optimize for touch: add touch feedback
    if('ontouchstart' in window){
      document.addEventListener('touchstart', function(){}, {passive:true});
    }
  });
})();
