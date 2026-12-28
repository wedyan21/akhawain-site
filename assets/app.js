(function(){
  /* أصناف مخفية: صور منشورات/إعلانات أو بلا صورة منتج حقيقية — تُخفى حتى تتوفر صورة نظيفة */
  var HIDDEN = {'p03':1,'p05':1,'p06':1,'p07':1,'p08':1,'p09':1,'p11':1,'p13':1,'p14':1,'p16':1,'p24':1,'p27':1,'p28':1,'p29':1,'p31':1,'p32':1,'p37':1,'p39':1,'p57':1,'p58':1,'p59':1,'p60':1,'p62':1,'p64':1,'p65':1,'p79':1,'p81':1,'p82':1,'p83':1,'p85':1,'p87':1,'p91':1,'p111':1,'p120':1,'p121':1,'p122':1,'p123':1};
  var P = (window.PRODUCTS || []).filter(function(p){ return !HIDDEN[p.id]; });
  var WA = 'https://wa.me/967770366311';
  var CATS = [
    {k:'all',  t:'كل المنتجات'},
    {k:'new',  t:'لابتوبات جديدة'},
    {k:'used', t:'لابتوبات مستخدمة'},
    {k:'acc',  t:'إكسسوارات'},
    {k:'power',t:'حلول طاقة'},
    {k:'comp', t:'كمبيوترات'}
  ];
  var BRAND_ORDER = ['HP','Dell','Lenovo','ASUS','MSI','Acer'];
  function catOf(pr){ return pr.c; }
  function inCat(pr, k){
    if(k === 'all') return true;
    if(k === 'comp') return pr.c === 'aio' || pr.c === 'desktop';
    return pr.c === k;
  }
  function brandRank(b){ var i = BRAND_ORDER.indexOf(b); return i < 0 ? 99 : i; }
  var state = {cat:'all', brand:'all', q:'', shown:24};
  var $ = function(s){ return document.querySelector(s); };
  var grid = $('#grid'), filters = $('#filters'), brands = $('#brands'), qEl = $('#q'), moreBtn = $('#moreBtn');

  $('#countAll').textContent = P.length;
  $('#yr').textContent = new Date().getFullYear();

  function money(p){ return p.toLocaleString('en-US'); }

  function waLink(pr){
    var name = pr.b + ' ' + pr.m + (pr.n ? ' ' + pr.n : '');
    var txt = 'السلام عليكم، أريد الاستفسار عن ' + name + ' لدى الأخوين.';
    return WA + '?text=' + encodeURIComponent(txt);
  }

  function matches(pr){
    /* عند البحث بالاسم نتجاهل الفلتر والصنف حتى يجد المنتج أينما كان */
    if(!state.q){
      if(state.cat !== 'all' && !inCat(pr, state.cat)) return false;
      if(state.brand !== 'all' && pr.b !== state.brand) return false;
      return true;
    }
    var q = state.q.toLowerCase();
    var hay = (pr.b + ' ' + pr.m + ' ' + (pr.n||'') + ' ' + pr.s.join(' ') + ' ' + (pr.tag||'')).toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function card(pr){
    var el = document.createElement('article');
    el.className = 'card';
    var priceHtml = pr.p
      ? '<div class="price">' + money(pr.p) + ' <small>دولار</small></div>'
      : '<div class="price ask">السعر عند الطلب</div>';
    var tagCls = (pr.c === 'new') ? 'tag' : 'tag soft';
    var cartSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6.2 6l1.2 6.4A2 2 0 0 0 9.4 14h7.8a2 2 0 0 0 2-1.6L20.6 6H6.2Z"/></svg>';
    var EYEBROW = {new:'لابتوبات جديدة', used:'لابتوبات مستعملة', acc:'إكسسوارات', power:'بطاريات وطاقة', comp:'كمبيوترات ومحطات عمل', aio:'كمبيوترات الكل في واحد', desktop:'كمبيوترات مكتبية'};
    var specLine = (pr.s || []).slice(0,3).join(' • ');
    el.innerHTML =
      '<div class="thumb' + (pr.fit === 'cover' ? ' fill' : '') + '">' +
        (pr.tag && pr.c === 'new' ? '<span class="' + tagCls + '">' + pr.tag + '</span>' : '') +
        '<img loading="lazy" decoding="async" src="assets/img/' + pr.i + '" alt="' + pr.b + ' ' + pr.m + '">' +
      '</div>' +
      '<div class="body">' +
        '<div class="eyebrow"><b class="br">' + pr.b + '</b><span>' + (EYEBROW[pr.c] || 'منتجات') + '</span></div>' +
        '<div class="model">' + pr.m + '</div>' +
        '<div class="spec">' + specLine + '</div>' +
        priceHtml +
        '<div class="card-acts">' +
          '<button class="add-btn" type="button" data-add="' + pr.id + '">أضف إلى طلب عرض السعر <b>＋</b></button>' +
          '<button class="details-btn" type="button" data-det="' + pr.id + '">التفاصيل</button>' +
        '</div>' +
      '</div>';
    el.querySelector('[data-det]').addEventListener('click', function(ev){ ev.stopPropagation(); openModal(pr); });
    el.querySelector('[data-add]').addEventListener('click', function(ev){ ev.stopPropagation(); addToCart(pr.id); });
    var mini = el.querySelector('.add-mini'); if (mini) mini.addEventListener('click', function(ev){ ev.stopPropagation(); addToCart(pr.id); });
    el.querySelector('.thumb img').addEventListener('click', function(){ openModal(pr); });
    el.querySelector('.model').addEventListener('click', function(){ openModal(pr); });
    el.querySelector('.model').style.cursor = 'pointer';
    el.querySelector('.thumb img').style.cursor = 'pointer';
    (function(im, box){
      var done = function(){ box.classList.add('loaded'); };
      if(im.complete && im.naturalWidth) done(); else im.addEventListener('load', done, {once:true});
      im.addEventListener('error', done, {once:true});
    })(el.querySelector('.thumb img'), el.querySelector('.thumb'));
    return el;
  }

  function render(){
    var list = P.filter(matches).sort(function(a,b){
      var d = brandRank(a.b) - brandRank(b.b);
      if(d) return d;
      if(a.b !== b.b) return a.b < b.b ? -1 : 1;
      return a.m < b.m ? -1 : (a.m > b.m ? 1 : 0);
    });
    grid.innerHTML = '';
    if(!list.length){
      grid.innerHTML = '<div class="empty">لا يوجد جهاز مطابق لبحثك. جرّب كلمة أخرى أو تواصل معنا على واتساب.</div>';
      moreBtn.parentNode.style.display = 'none';
      return;
    }
    list.slice(0, state.shown).forEach(function(pr){ grid.appendChild(card(pr)); });
    /* أول ٤ صور تُحمَّل فوراً حتى لا تظهر بطاقات فارغة على الشبكات البطيئة */
    [].slice.call(grid.querySelectorAll('.thumb img')).slice(0,4).forEach(function(im){
      im.loading = 'eager';
      if ('fetchPriority' in im) im.fetchPriority = 'high';
    });
    moreBtn.parentNode.style.display = (list.length > state.shown) ? 'flex' : 'none';
  }

  function renderFilters(){
    filters.innerHTML = '';
    CATS.forEach(function(c){
      var n = P.filter(function(p){ return inCat(p, c.k); }).length;
      if(!n) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = (state.cat === c.k ? 'on' : '');
      b.setAttribute('role','tab');
      b.textContent = c.t;
      b.addEventListener('click', function(){
        state.cat = c.k; state.brand = 'all'; state.shown = 24; renderFilters(); renderBrands(); render();
      });
      filters.appendChild(b);
    });
  }

  function renderBrands(){
    brands.innerHTML = '';
    var pool = P.filter(function(p){ return inCat(p, state.cat); });
    var list = [];
    pool.forEach(function(p){ if(list.indexOf(p.b) < 0) list.push(p.b); });
    list.sort(function(a,b){ return brandRank(a) - brandRank(b); });
    if(list.length < 2){ brands.style.display = 'none'; return; }
    brands.style.display = 'flex';
    var all = document.createElement('button');
    all.type = 'button';
    all.className = 'bchip' + (state.brand === 'all' ? ' on' : '');
    all.textContent = 'كل الماركات';
    all.addEventListener('click', function(){ state.brand = 'all'; state.shown = 24; renderBrands(); render(); });
    brands.appendChild(all);
    list.forEach(function(br){
      var n = pool.filter(function(p){ return p.b === br; }).length;
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'bchip' + (state.brand === br ? ' on' : '');
      el.textContent = br;
      el.addEventListener('click', function(){ state.brand = br; state.shown = 24; renderBrands(); render(); });
      brands.appendChild(el);
    });
  }

  var lastFocus = null;
  function openModal(pr){
    lastFocus = document.activeElement;
    $('#mImg').src = 'assets/img/' + pr.i;
    $('#mImg').alt = pr.b + ' ' + pr.m;
    $('#mBrand').textContent = pr.b;
    $('#mTitle').textContent = pr.m;
    $('#mNum').textContent = pr.n || '';
    $('#mPrice').innerHTML = pr.p ? money(pr.p) + ' <small>دولار</small>' : '<span style="font-size:15px;color:#e8b4b8">السعر عند الطلب</span>';
    var labels = ['المعالج','الذاكرة','التخزين','كرت الشاشة','الشاشة'];
    var rows = pr.s.map(function(x,i){
      var lab = (pr.s.length === 1) ? 'التفاصيل' : (labels[i] || ('مواصفة ' + (i+1)));
      return '<div><span>' + lab + '</span><span>' + x + '</span></div>';
    }).join('');
    $('#mSpecs').innerHTML = rows;
    $('#mBadges').innerHTML = (pr.c === 'used')
      ? '<span>ضمان شهرين — تنظيف وفحص مجاني</span>'
      : (pr.c === 'new' ? '<span>جديد</span><span>ضمان الوكيل</span>' : '');
    var wn = document.getElementById('mWarranty');
    if (wn) { wn.textContent = pr.w || ''; wn.style.display = pr.w ? 'block' : 'none'; }
    $('#mWa').href = waLink(pr);
    $('#mAdd').onclick = function(){ addToCart(pr.id); closeModal(); };
    var m = $('#modal');
    m.classList.add('open');
    m.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal(){
    var m = $('#modal');
    m.classList.remove('open');
    m.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-close]').forEach(function(el){ el.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });

  var t;
  qEl.addEventListener('input', function(){
    clearTimeout(t);
    t = setTimeout(function(){ state.q = qEl.value.trim(); state.shown = 24; render(); }, 120);
  });

  moreBtn.addEventListener('click', function(){ state.shown += 24; render(); });

  var menuBtn = $('#menuBtn'), hdr = $('#hdr');
  menuBtn.addEventListener('click', function(){
    var open = hdr.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $('#nav').addEventListener('click', function(e){
    if(e.target.tagName === 'A'){ hdr.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); }
  });


  // ---------- cart ----------
  var CART_KEY = 'akh_cart_v1';
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]') || []; } catch (e) { cart = []; }
  if (!Array.isArray(cart)) cart = [];
  var cartEl = $('#cart'), cartItems = $('#cartItems'), cartTotal = $('#cartTotal'),
      cartCount = $('#cartCount'), cartOrder = $('#cartOrder'), cartNote = $('#cartNote'),
      cartFab = $('#cartFab');

  function saveCart(){ try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} }
  function byId(id){ for (var i = 0; i < P.length; i++) { if (P[i].id === id) return P[i]; } return null; }
  function lines(){
    var out = [];
    cart.forEach(function(l){ var p = byId(l.id); if (p) out.push({p: p, q: l.q}); });
    return out;
  }
  function addToCart(id){
    var hit = null;
    cart.forEach(function(l){ if (l.id === id) hit = l; });
    if (hit) hit.q = Math.min(99, hit.q + 1); else cart.push({id: id, q: 1});
    saveCart(); renderCart(); openCart();
  }
  function setQty(id, d){
    cart.forEach(function(l){ if (l.id === id) l.q = l.q + d; });
    cart = cart.filter(function(l){ return l.q > 0; });
    saveCart(); renderCart();
  }
  function removeItem(id){ cart = cart.filter(function(l){ return l.id !== id; }); saveCart(); renderCart(); }

  function orderText(){
    var ls = lines(), priced = 0, unpriced = 0, total = 0;
    var body = ls.map(function(l, i){
      var line = (i + 1) + ') ' + l.p.b + ' ' + l.p.m + (l.p.n ? ' ' + l.p.n : '') + ' — الكمية: ' + l.q;
      if (l.p.p) { line += ' — ' + (l.p.p * l.q).toLocaleString('en-US') + ' دولار'; total += l.p.p * l.q; priced++; }
      else { line += ' — السعر عند الطلب'; unpriced++; }
      return line;
    }).join('\n');
    var txt = 'السلام عليكم، أريد أطلب من الأخوين:\n' + body;
    if (priced) txt += '\n\n' + (unpriced ? 'إجمالي المنتجات المسعّرة: ' : 'الإجمالي: ') + total.toLocaleString('en-US') + ' دولار';
    if (unpriced) txt += '\nوفي ' + unpriced + ' منتج سعره عند الطلب.';
    return {txt: txt, total: total, priced: priced, unpriced: unpriced, n: ls.length};
  }

  function renderCart(){
    var ls = lines(), n = ls.reduce(function(s, l){ return s + l.q; }, 0);
    cartCount.textContent = n;
    cartFab.classList.toggle('show', n > 0);
    if (!ls.length) {
      cartItems.innerHTML = '<div class="cart-empty">السلة فاضية.<br>أضف أجهزة من الكتالوج وترسل طلبك برسالة واتساب وحدة.</div>';
      cartTotal.textContent = '0 دولار';
      cartNote.textContent = '';
      cartOrder.classList.add('off');
      cartOrder.setAttribute('href', '#');
      return;
    }
    cartItems.innerHTML = ls.map(function(l){
      var sum = l.p.p ? (l.p.p * l.q).toLocaleString('en-US') + ' <small>دولار</small>' : '<small>السعر عند الطلب</small>';
      return '<div class="ci">' +
        '<div class="ci-img"><img src="assets/img/' + l.p.i + '" alt="' + l.p.b + ' ' + l.p.m + '"></div>' +
        '<div class="ci-body">' +
          '<div class="ci-name">' + l.p.b + ' ' + l.p.m + '</div>' +
          '<div class="ci-num">' + (l.p.n || '') + '</div>' +
          (l.q > 1 && l.p.p ? '<div class="ci-unit">' + l.p.p.toLocaleString('en-US') + ' دولار × ' + l.q + '</div>' : '') +
          '<div class="ci-price">' + sum + '</div>' +
        '</div>' +
        '<div class="ci-side">' +
          '<div class="qty"><button type="button" data-dec="' + l.p.id + '" aria-label="تقليل">−</button><span>' + l.q + '</span><button type="button" data-inc="' + l.p.id + '" aria-label="زيادة">+</button></div>' +
          '<button class="ci-del" type="button" data-del="' + l.p.id + '" aria-label="حذف">حذف</button>' +
        '</div>' +
      '</div>';
    }).join('');
    var o = orderText();
    cartTotal.innerHTML = (o.priced ? o.total.toLocaleString('en-US') + ' <small>دولار</small>' : '—');
    cartNote.textContent = o.unpriced ? ('* ' + o.unpriced + ' منتج سعره عند الطلب') : '';
    cartOrder.classList.remove('off');
    cartOrder.setAttribute('href', WA + '?text=' + encodeURIComponent(o.txt));
  }

  cartItems.addEventListener('click', function(e){
    var t = e.target.closest('[data-inc],[data-dec],[data-del]');
    if (!t) return;
    if (t.hasAttribute('data-inc')) setQty(t.getAttribute('data-inc'), 1);
    else if (t.hasAttribute('data-dec')) setQty(t.getAttribute('data-dec'), -1);
    else removeItem(t.getAttribute('data-del'));
  });
  $('#cartClear').addEventListener('click', function(){ cart = []; saveCart(); renderCart(); });

  function openCart(){ cartEl.classList.add('open'); cartEl.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
  function closeCart(){ cartEl.classList.remove('open'); cartEl.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  cartFab.addEventListener('click', openCart);
  cartEl.querySelectorAll('[data-cartclose]').forEach(function(el){ el.addEventListener('click', closeCart); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeCart(); });
  renderCart();


  // ---------- motion ----------
  (function(){
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -2% 0px' });
    var targets = document.querySelectorAll('section > .wrap > *, .svc article, .cta-band, .ccard, footer .wrap > *');
    var vh = window.innerHeight || 800;
    Array.prototype.forEach.call(targets, function(el, i){
      if (el.getBoundingClientRect().top < vh * 0.95) { el.classList.add('in'); return; }
      el.classList.add('reveal');
      if (i % 4) el.style.transitionDelay = ((i % 4) * 110) + 'ms';
      io.observe(el);
    });
    setTimeout(function(){
      Array.prototype.forEach.call(document.querySelectorAll('.reveal:not(.in)'), function(el){ el.classList.add('in'); });
    }, 6000);
  })();

  // keep the hero video alive on mobile
  (function(){
    var v = document.querySelector('.hero-media video');
    if (!v) return;
    function tryPlay(){ var p = v.play(); if (p && p.catch) p.catch(function(){}); }
    tryPlay();
    document.addEventListener('touchstart', tryPlay, { once: true, passive: true });
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) tryPlay(); });
  })();

  /* ---------- ربط أقسام الواجهة (شريط التصنيفات + بطاقات الأقسام) ---------- */
  function goCat(k){
    state.cat = k; state.brand = 'all'; state.shown = 24;
    renderFilters(); renderBrands(); render(); syncCatNav();
    var t = document.getElementById('products');
    if (t) t.scrollIntoView({behavior:'smooth', block:'start'});
  }
  function syncCatNav(){
    [].forEach.call(document.querySelectorAll('[data-cat]'), function(el){
      el.classList.toggle('on', el.getAttribute('data-cat') === state.cat);
    });
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('[data-cat]') : null;
    if (!b) return;
    e.preventDefault();
    goCat(b.getAttribute('data-cat'));
  });
  function renderFeatured(){
    var box = document.getElementById('featGrid');
    if (!box) return;
    var picks = ['p69','p01','p04','p110'];
    var list = picks.map(byId).filter(Boolean);
    if (list.length < 4) {
      list = P.filter(function(p){ return p.p && p.c === 'new'; }).slice(0,4);
    }
    box.innerHTML = '';
    list.forEach(function(pr){ box.appendChild(card(pr)); });
  }
  renderFeatured();
  syncCatNav();

  renderFilters();
  renderBrands();
  render();
})();

/* ---------- روابط التواصل الاجتماعي ---------- */
(function(){
  const S = window.SITE || {};
  const soc = S.social || {};
  const ICONS = {
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.5-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.6-1.4-1.8-.2-.3 0-.4.1-.6l.4-.5c.1-.1.2-.3.3-.4.1-.2 0-.3 0-.5 0-.1-.6-1.5-.8-2-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.4-.3.3-1 .9-1 2.3s1 2.7 1.2 2.9c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.6A4.4 4.4 0 1 0 12 16.4 4.4 4.4 0 0 0 12 7.6zm0 7.2a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6zM17.7 7.4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM12 4.6c1.9 0 2.2 0 2.9.05.7.03 1.2.15 1.6.3.4.15.7.35 1 .65.3.3.5.6.65 1 .15.4.27.9.3 1.6.05.7.05 1 .05 2.9s0 2.2-.05 2.9c-.03.7-.15 1.2-.3 1.6-.15.4-.35.7-.65 1-.3.3-.6.5-1 .65-.4.15-.9.27-1.6.3-.7.05-1 .05-2.9.05s-2.2 0-2.9-.05c-.7-.03-1.2-.15-1.6-.3-.4-.15-.7-.35-1-.65-.3-.3-.5-.6-.65-1-.15-.4-.27-.9-.3-1.6C4.6 14.2 4.6 13.9 4.6 12s0-2.2.05-2.9c.03-.7.15-1.2.3-1.6.15-.4.35-.7.65-1 .3-.3.6-.5 1-.65.4-.15.9-.27 1.6-.3.7-.05 1-.05 2.9-.05z"/></svg>'
  };
  const LABEL = { whatsapp: 'واتساب', facebook: 'فيسبوك', instagram: 'إنستغرام' };
  const order = ['whatsapp', 'facebook', 'instagram'];
  document.querySelectorAll('[data-social]').forEach(function(box){
    box.innerHTML = '';
    order.forEach(function(k){
      const url = (soc[k] || '').trim();
      const a = document.createElement('a');
      a.className = 'soc soc-' + k + (url ? '' : ' off');
      a.innerHTML = ICONS[k];
      a.setAttribute('aria-label', LABEL[k]);
      if (url) {
        a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.title = LABEL[k];
      } else {
        a.title = LABEL[k] + ' — الرابط يُضاف قريباً';
        a.setAttribute('aria-disabled', 'true');
      }
      box.appendChild(a);
    });
  });
})();
/* ================= motion v2 ================= */
(function(){
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){}
  var items = [].slice.call(document.querySelectorAll('.shead, .svc article, .ccard, .map-wrap, .social-row, .tools, .grid, .count'));
  items.forEach(function(el, i){ el.classList.add('rv'); el.style.setProperty('--i', String(i % 5)); });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function(el){ el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, {rootMargin:'0px 0px -8% 0px', threshold:0.06});
  items.forEach(function(el){ io.observe(el); });
  setTimeout(function(){ items.forEach(function(el){ el.classList.add('in'); }); }, 2500);

  var px = [].slice.call(document.querySelectorAll('[data-px]'));
  if (!px.length) return;
  var ticking = false, wide = window.innerWidth > 760;
  function frame(){
    ticking = false;
    if (!wide) return;
    var vh = window.innerHeight;
    px.forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var k = parseFloat(el.getAttribute('data-px')) || 0.08;
      var mid = r.top + r.height/2 - vh/2;
      el.style.transform = 'translate3d(0,' + (-mid * k).toFixed(1) + 'px,0)';
    });
  }
  window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, {passive:true});
  window.addEventListener('resize', function(){ wide = window.innerWidth > 760; if(!wide) px.forEach(function(el){ el.style.transform=''; }); });
  frame();
})();
