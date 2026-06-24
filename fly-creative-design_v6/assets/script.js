// Fly Creative Design — interactions v2
(function(){
  var yr = document.getElementById('yr'); if(yr) yr.textContent = new Date().getFullYear();

  // NAV — switch to solid after hero scroll
  var nav = document.querySelector('[data-nav]');
  function onScroll(){
    if(!nav) return;
    var solid = window.scrollY > 60;
    nav.classList.toggle('nav--solid', solid);
    nav.classList.toggle('nav--over', !solid);
  }
  window.addEventListener('scroll', onScroll, { passive:true }); onScroll();

  // MOBILE MENU
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('mobile-menu');
  if(toggle && menu){
    var setOpen = function(open){
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.dataset.open = open ? 'true' : 'false';
      menu.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', function(){ setOpen(menu.dataset.open !== 'true'); });
    menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setOpen(false); }); });
  }

  // REVEAL on scroll
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.reveal').forEach(function(el, i){
    if(io){ el.style.transitionDelay = Math.min(i%6,5)*60 + 'ms'; io.observe(el); }
    else { el.classList.add('is-in'); }
  });

  // HERO background cycle
  var slides = document.querySelectorAll('[data-hero-bg] .hero__slide');
  if(slides.length > 1){
    var i = 0;
    setInterval(function(){
      slides[i].classList.remove('is-active');
      i = (i+1) % slides.length;
      slides[i].classList.add('is-active');
    }, 6500);
  }

  // CAROUSELS
  document.querySelectorAll('[data-carousel]').forEach(function(car){
    var track = car.querySelector('[data-track]');
    var prev = car.querySelector('[data-prev]');
    var next = car.querySelector('[data-next]');
    function step(dir){
      var slide = track.querySelector('.carousel__slide');
      if(!slide) return;
      var w = slide.getBoundingClientRect().width + 16;
      track.scrollBy({ left: dir*w, behavior:'smooth' });
    }
    prev && prev.addEventListener('click', function(){ step(-1); });
    next && next.addEventListener('click', function(){ step(1); });
  });

  // LIGHTBOX (grouped by data-group)
  var lb = document.getElementById('lightbox');
  var stage = document.getElementById('lightboxStage');
  var allTiles = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  var group = []; var idx = 0;

  function mediaFrom(tile){
    var img = tile.querySelector('img'); if(img) return { type:'img', src: img.currentSrc || img.src, alt: img.alt || '' };
    var vid = tile.querySelector('video'); if(vid){ var src = vid.currentSrc || vid.src || (vid.querySelector('source')||{}).src; return { type:'video', src: src }; }
    return null;
  }
  function render(){
    var m = mediaFrom(group[idx]); stage.innerHTML = ''; if(!m) return;
    if(m.type==='img'){ var i=document.createElement('img'); i.src=m.src; i.alt=m.alt; stage.appendChild(i); }
    else { var v=document.createElement('video'); v.src=m.src; v.controls=true; v.autoplay=true; v.muted=false; v.playsInline=true; stage.appendChild(v); }
  }
  function open(tile){
    var g = tile.getAttribute('data-group') || '__all';
    group = allTiles.filter(function(t){ return (t.getAttribute('data-group')||'__all') === g; });
    idx = group.indexOf(tile);
    if(idx<0) idx = 0;
    lb.hidden = false; requestAnimationFrame(function(){ lb.dataset.open='true'; });
    lb.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; render();
  }
  function close(){ lb.dataset.open='false'; lb.setAttribute('aria-hidden','true'); setTimeout(function(){ lb.hidden=true; stage.innerHTML=''; }, 240); document.body.style.overflow=''; }
  function nextN(d){ idx=(idx+d+group.length)%group.length; render(); }

  allTiles.forEach(function(t){
    var sx=0, sy=0, moved=false;
    t.addEventListener('pointerdown', function(e){
      sx=e.clientX; sy=e.clientY; moved=false;
    });
    t.addEventListener('pointermove', function(e){
      if(Math.abs(e.clientX-sx)>8 || Math.abs(e.clientY-sy)>8) moved=true;
    });
    t.addEventListener('click', function(e){
      if(e.target.closest('.carousel__btn')) return;
      if(moved){ moved=false; return; }
      e.preventDefault(); open(t);
    });
  });

  // Smooth scroll for in-page anchors (works under file:// too)
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var href = a.getAttribute('href');
      if(!href || href.length < 2) return;
      var target = document.querySelector(href);
      if(!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior:'smooth', block:'start' });
      history.replaceState(null, '', href);
    });
  });
  if(lb){
    lb.querySelector('.lightbox__close').addEventListener('click', close);
    lb.querySelector('.lightbox__nav--prev').addEventListener('click', function(){ nextN(-1); });
    lb.querySelector('.lightbox__nav--next').addEventListener('click', function(){ nextN(1); });
    lb.addEventListener('click', function(e){ if(e.target===lb) close(); });
    document.addEventListener('keydown', function(e){ if(lb.hidden) return; if(e.key==='Escape') close(); if(e.key==='ArrowRight') nextN(1); if(e.key==='ArrowLeft') nextN(-1); });
  }

  // Force inline videos to autoplay muted/looped
  document.querySelectorAll('.carousel video, .process__video video').forEach(function(v){
    v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline','');
    var p = v.play(); if(p && p.catch) p.catch(function(){});
  });

  // FORM (goes nowhere)
  var form = document.getElementById('quoteForm');
  var note = document.getElementById('formNote');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!form.checkValidity()){ form.reportValidity(); return; }
      note.textContent = 'Thanks — your request has been received. We\u2019ll be in touch shortly.';
      form.reset();
    });
  }
})();
