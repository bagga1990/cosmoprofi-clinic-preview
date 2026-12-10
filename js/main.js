// Cosmo Profi — главная: шапка, карусели, появление блоков, форма записи
(function () {
  var SMOOTH = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  var header = document.querySelector('.header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // меню на телефоне
  var menuBtn = document.querySelector('.menu-btn');
  menuBtn.addEventListener('click', function () {
    var open = header.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  header.querySelectorAll('.nav a').forEach(function (a) {
    a.addEventListener('click', function () { header.classList.remove('is-open'); });
  });

  // карусели: стрелки + полоса прогресса
  document.querySelectorAll('.arrows[data-for]').forEach(function (arrows) {
    var track = document.getElementById(arrows.dataset.for);
    var bar = document.getElementById(arrows.dataset.for + '-bar');
    var prev = arrows.querySelector('[data-dir="-1"]');
    var next = arrows.querySelector('[data-dir="1"]');
    var step = function () {
      var card = track.firstElementChild;
      return card ? card.getBoundingClientRect().width + 6 : track.clientWidth;
    };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 0;
      var share = max > 0 ? track.clientWidth / track.scrollWidth : 1;
      if (bar) {
        bar.style.width = share * 100 + '%';
        bar.style.transform = 'translateX(' + p * (1 / share - 1) * 100 + '%)';
      }
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
    };
    arrows.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-dir]');
      if (btn) track.scrollBy({ left: step() * Number(btn.dataset.dir), behavior: SMOOTH });
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  // фильтр популярных процедур
  var grid = document.getElementById('pc-grid');
  document.querySelectorAll('.filters .chip-btn').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.classList.contains('is-on'));
    btn.addEventListener('click', function () {
      var f = btn.dataset.f;
      document.querySelectorAll('.filters .chip-btn').forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });
      grid.querySelectorAll('.pc[data-cat]').forEach(function (card) {
        card.hidden = f !== 'all' && card.dataset.cat !== f;
      });
    });
  });

  // подвал закрепляем, только если он целиком помещается в экран
  var footerEl = document.querySelector('.footer');
  if (footerEl) {
    var fitFooter = function () {
      document.documentElement.classList.toggle('footer-reveal', footerEl.offsetHeight <= window.innerHeight - 40);
    };
    fitFooter();
    window.addEventListener('resize', fitFooter);
    window.addEventListener('load', fitFooter);
  }

  // «Записаться к врачу» подставляет врача в форму
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-doctor]');
    if (!a) return;
    var sel = document.querySelector('.booking__form select[name="doctor"]');
    if (sel) sel.value = a.dataset.doctor;
    showDoctor(a.dataset.doctor);
  });
  // сводка над формой показывает выбранного специалиста
  function showDoctor(name) {
    var b = document.querySelector('[data-sum-doctor]');
    if (b) b.textContent = name || b.dataset.sumDoctor;
  }
  document.addEventListener('change', function (e) {
    if (e.target.matches('.booking__form select[name="doctor"]')) showDoctor(e.target.value);
  });

  // прайс: поиск и активный раздел в оглавлении
  var priceQs = document.querySelectorAll('.js-price-q');
  if (priceQs.length) {
    var secs = document.querySelectorAll('.psec');
    var priceList = document.getElementById('price-list');
    // бытовые слова → как это называется в прайсе
    var PRICE_ALIASES = {
      'ботокс': ['ботулинотерап', 'ботулакс', 'релатокс', 'ксеомин', 'бта'], 'botox': ['ботулинотерап'], 'диспорт': ['ботулинотерап'],
      'уколы красоты': ['ботулинотерап', 'мезотерап', 'биоревитал', 'плазмолифт', 'контурн'],
      'губы': ['губ'], 'увеличение губ': ['губ'], 'филлер': ['контурн', 'филлер'], 'гиалуронка': ['биоревитал', 'контурн'],
      'носогубки': ['носогуб'], 'скулы': ['скул'], 'подбородок': ['подбород'],
      'чистка': ['чистк'], 'чистка лица': ['чистк'], 'уход': ['уход'], 'маска': ['маск'],
      'нити': ['нит'], 'подтяжка': ['лифтинг', 'нит'], 'лифтинг': ['лифтинг'],
      'плазма': ['плазмолифт'], 'prp': ['плазмолифт'], 'прп': ['плазмолифт'],
      'смас': ['smas'], 'ультразвук': ['smas'],
      'рф': ['rf'], 'морфиус': ['rf'], 'микроиглы': ['rf', 'микроиг'],
      'эпиляция': ['эпиляц'], 'удаление волос': ['эпиляц'], 'лазер': ['лазер', 'эпиляц', 'co2', 'сосуд', 'татуир', 'татуаж'],
      'тату': ['татуир', 'татуаж'], 'татуировка': ['татуир'],
      'сосуды': ['сосуд'], 'купероз': ['сосуд'], 'звездочки': ['сосуд'],
      'шлифовка': ['co2', 'шлифовк'], 'со2': ['co2'], 'фракционный': ['co2'],
      'фотоомоложение': ['bbi', 'фото'], 'bbl': ['bbi'], 'ббл': ['bbi'], 'ббай': ['bbi'], 'ipl': ['bbi'],
      'перманент': ['перманент'], 'татуаж бровей': ['перманент', 'бров'],
      'брови': ['бров'], 'ресницы': ['ресниц'], 'ламинирование': ['ламинир'],
      'похудение': ['коррекция фигуры'], 'фигура': ['коррекция фигуры'], 'жир': ['липол'], 'крио': ['крио'],
      'обезболивание': ['анестез', 'обезбол'], 'анестезия': ['анестез'],
      'волосы': ['трихолог'], 'выпадение волос': ['трихолог'], 'кожа головы': ['трихолог'],
      'коллаген': ['коллаген'], 'пилинг': ['пилинг'], 'мезо': ['мезо'], 'биорев': ['биоревитал']
    };
    // слово плюс его основа (губы → губ, чистка → чистк) плюс бытовые синонимы
    var priceTerms = function (q) {
      if (!q) return [];
      var terms = [q], alias = false;
      Object.keys(PRICE_ALIASES).forEach(function (k) {
        if (k === q || (q.length >= 3 && (k.indexOf(q) === 0 || q.indexOf(k) === 0))) { terms = terms.concat(PRICE_ALIASES[k]); alias = true; }
      });
      if (!alias && q.length >= 5) terms.push(q.replace(/[аяыиеоуюйь]+$/, ''));
      return terms.filter(function (w) { return w.length >= 2; });
    };
    var priceFilter = function (src) {
      priceQs.forEach(function (i) { if (i !== src) i.value = src.value; });
      var q = src.value.trim().toLowerCase().replace(/ё/g, 'е');
      var terms = priceTerms(q);
      var any = false;
      secs.forEach(function (sec) {
        var hit = 0;
        sec.querySelectorAll('.ptable__row').forEach(function (row) {
          var hay = row.dataset.q.replace(/ё/g, 'е') + ' ' + sec.querySelector('h2').textContent.toLowerCase().replace(/ё/g, 'е');
          var ok = !q || terms.some(function (w) { return hay.indexOf(w) > -1; });
          row.hidden = !ok;
          if (ok) hit++;
        });
        sec.querySelectorAll('.ptable__sub,.ptable__note').forEach(function (el) { el.hidden = !!q; });
        sec.hidden = hit === 0;
        if (hit) any = true;
      });
      document.getElementById('price-empty').style.display = any ? 'none' : 'block';
      document.querySelectorAll('.pgroup').forEach(function (g) {
        g.hidden = !g.querySelector('.psec:not([hidden])');
        g.querySelector('.pgroup__head').hidden = !!q;
      });
      // результаты сразу под строкой поиска: если список ушёл выше экрана, возвращаем к его началу
      var bar = src.closest('.toc');
      var offset = (bar ? bar.offsetHeight : 0) + 96; // при прокрутке вверх шапка возвращается: оставляем место под неё
      // разделы без совпадений в меню слева приглушаем
      document.querySelectorAll('.ptoc__list a, #toc-track a').forEach(function (a) {
        var sec = document.querySelector(a.getAttribute('href'));
        a.classList.toggle('is-off', !!q && !!sec && sec.hidden);
      });
      var top = priceList.getBoundingClientRect().top + window.scrollY - offset;
      if (window.scrollY > top + 4) window.scrollTo({ top: top, behavior: 'auto' });
    };
    priceQs.forEach(function (i) { i.addEventListener('input', function () { priceFilter(i); }); });
    // разделы прайса: стрелки листают ленту, крайние гаснут
    var tocTrack = document.getElementById('toc-track');
    var tocArrows = document.querySelector('.toc__arrows');
    if (tocTrack && tocArrows) {
      var tocPrev = tocArrows.querySelector('[data-dir="-1"]');
      var tocNext = tocArrows.querySelector('[data-dir="1"]');
      var tocUpdate = function () {
        var max = tocTrack.scrollWidth - tocTrack.clientWidth;
        tocArrows.hidden = max <= 2;
        tocPrev.disabled = tocTrack.scrollLeft <= 2;
        tocNext.disabled = tocTrack.scrollLeft >= max - 2;
      };
      tocArrows.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-dir]');
        if (btn) tocTrack.scrollBy({ left: tocTrack.clientWidth * 0.7 * Number(btn.dataset.dir), behavior: SMOOTH });
      });
      tocTrack.addEventListener('scroll', tocUpdate, { passive: true });
      window.addEventListener('resize', tocUpdate);
      tocUpdate();
    }
    var tocLinks = document.querySelectorAll('.toc a, .ptoc a');
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          tocLinks.forEach(function (l) {
            var on = l.getAttribute('href') === '#' + en.target.id;
            l.classList.toggle('is-on', on);
            if (on && window.pageYOffset > 300 && l.closest('.toc')) l.parentNode.scrollTo({ left: l.offsetLeft - l.parentNode.clientWidth / 2 + l.offsetWidth / 2, behavior: SMOOTH });
            if (on && l.closest('.ptoc')) { var box = l.closest('.ptoc__list') || l.closest('.ptoc'); if (l.offsetTop < box.scrollTop || l.offsetTop > box.scrollTop + box.clientHeight - 40) box.scrollTo({ top: l.offsetTop - box.clientHeight / 3, behavior: SMOOTH }); }
          });
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      secs.forEach(function (s) { tio.observe(s); });
    }
  }

  // анализы: все строки уже в HTML, вкладки и поиск только скрывают лишнее
  var anList = document.getElementById('an-list');
  if (anList) {
    var anInput = document.getElementById('an-q');
    var anTrack = document.getElementById('an-tabs');
    var anTabs = Array.prototype.slice.call(anTrack.querySelectorAll('a'));
    var anSecs = Array.prototype.slice.call(anList.querySelectorAll('.an-sec'));
    var anCount = document.getElementById('an-count');
    var anEmpty = document.getElementById('an-empty');
    var anArrows = document.querySelector('.an-toc .toc__arrows');
    var anTab = 'all';
    var norm = function (s) { return s.toLowerCase().replace(/ё/g, 'е').replace(/ /g, ' '); };
    var anWord = function (n) {
      var m = n % 100, d = n % 10;
      if (m > 10 && m < 15) return 'анализов';
      return d === 1 ? 'анализ' : d > 1 && d < 5 ? 'анализа' : 'анализов';
    };
    // как ищут люди → как написано в названиях
    var anAlias = [
      [/щитовидка/g, 'щитовидн'], [/сахар/g, 'глюкоз'], [/витамин д(?=\s|$)/g, 'витамин d'], [/витамин с(?=\s|$)/g, 'витамин c'],
      [/витамин б/g, 'витамин b'], [/(^|\s)б(6|9|12)(?=\s|$)/g, '$1b$2']
    ];
    var anLayout = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";
    var anRu = 'йцукенгшщзхъфывапролджэячсмитьбю';
    var swapLayout = function (s) {
      return s.replace(/[a-z\[\];',.]/g, function (c) { return anRu.charAt(anLayout.indexOf(c)); });
    };
    var anRows = [];
    anSecs.forEach(function (sec) {
      sec.querySelectorAll('.ptable__row').forEach(function (row) {
        var name = row.querySelector('.ptable__name');
        var text = norm(name.textContent);
        // сокращения, которых нет в названиях: только для поиска
        if (text.indexOf('общий анализ крови') > -1) text += ' оак';
        if (text.indexOf('с-реактивный') > -1) text += ' срб';
        anRows.push({ el: row, name: name, plain: name.textContent, text: text, sec: sec.id });
      });
    });
    var anTerms = function (q) {
      var s = norm(q).trim();
      anAlias.forEach(function (a) { s = s.replace(a[0], a[1]); });
      return s.split(/\s+/).filter(Boolean);
    };
    var anMatch = function (terms) {
      return function (r) { return terms.every(function (w) { return r.text.indexOf(w) > -1; }); };
    };
    var mark = function (r, terms) {
      if (!terms.length) { if (r.marked) { r.name.textContent = r.plain; r.marked = false; } return; }
      var low = r.plain.toLowerCase().replace(/ё/g, 'е').replace(/ /g, ' ');
      var hit = [];
      terms.forEach(function (w) { var i = low.indexOf(w); if (i > -1) hit.push([i, i + w.length]); });
      hit.sort(function (a, b) { return a[0] - b[0]; });
      r.name.textContent = '';
      var pos = 0;
      hit.forEach(function (h) {
        if (h[0] < pos) return;
        r.name.appendChild(document.createTextNode(r.plain.slice(pos, h[0])));
        var m = document.createElement('mark');
        m.textContent = r.plain.slice(h[0], h[1]);
        r.name.appendChild(m);
        pos = h[1];
      });
      r.name.appendChild(document.createTextNode(r.plain.slice(pos)));
      r.marked = true;
    };
    var anApply = function () {
      var q = anInput.value;
      var terms = anTerms(q);
      var found = terms.length ? anRows.filter(anMatch(terms)) : anRows;
      if (terms.length && !found.length && /[a-z]/i.test(q)) {
        terms = anTerms(swapLayout(norm(q)));
        found = anRows.filter(anMatch(terms));
      }
      var bySec = {};
      found.forEach(function (r) { bySec[r.sec] = (bySec[r.sec] || 0) + 1; });
      if (terms.length && anTab !== 'all' && !bySec[anTab]) anTab = 'all';
      var hit = new Set(found);
      var shown = 0;
      anRows.forEach(function (r) {
        var on = hit.has(r) && (anTab === 'all' || r.sec === anTab);
        r.el.hidden = !on;
        if (on) { shown++; mark(r, terms); }
      });
      anList.querySelectorAll('.an-group').forEach(function (g) { g.hidden = !g.querySelector('.ptable__row:not([hidden])'); });
      anSecs.forEach(function (s) {
        s.hidden = !s.querySelector('.ptable__row:not([hidden])');
        s.querySelector('.an-sec__title .muted').textContent = bySec[s.id] || 0;
      });
      anTabs.forEach(function (a) {
        var id = a.dataset.tab;
        var n = id === 'all' ? found.length : bySec[id] || 0;
        a.querySelector('span').textContent = n;
        a.classList.toggle('is-on', id === anTab);
        a.classList.toggle('is-off', !n);
        if (id === anTab) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      anEmpty.hidden = shown > 0;
      anCount.hidden = !shown;
      anCount.textContent = (terms.length ? 'Найдено: ' : '') + shown + ' ' + anWord(shown);
    };
    var anTop = function () {
      var y = anList.getBoundingClientRect().top + window.pageYOffset - document.getElementById('an-tools').offsetHeight - 76;
      if (window.pageYOffset > y) window.scrollTo(0, y);
    };
    var anTimer;
    anInput.addEventListener('input', function () {
      clearTimeout(anTimer);
      anTimer = setTimeout(function () { anApply(); anTop(); }, 120);
    });
    anTrack.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      e.preventDefault();
      anTab = a.dataset.tab;
      history.replaceState(null, '', anTab === 'all' ? location.pathname : '#' + anTab);
      anApply();
      if (!still && anList.animate) anList.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
      a.scrollIntoView({ block: 'nearest', inline: 'center' });
      anTop();
    });
    document.getElementById('an-reset').addEventListener('click', function () {
      anInput.value = '';
      anTab = 'all';
      anApply();
      anInput.focus();
    });
    if (anArrows) {
      var anPrev = anArrows.querySelector('[data-dir="-1"]');
      var anNext = anArrows.querySelector('[data-dir="1"]');
      var anArrowsUpdate = function () {
        var max = anTrack.scrollWidth - anTrack.clientWidth;
        anArrows.hidden = max <= 2;
        anPrev.disabled = anTrack.scrollLeft <= 2;
        anNext.disabled = anTrack.scrollLeft >= max - 2;
      };
      anArrows.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-dir]');
        if (btn) anTrack.scrollBy({ left: anTrack.clientWidth * 0.7 * Number(btn.dataset.dir), behavior: SMOOTH });
      });
      anTrack.addEventListener('scroll', anArrowsUpdate, { passive: true });
      window.addEventListener('resize', anArrowsUpdate);
      anArrowsUpdate();
    }
    var anHash = location.hash.slice(1);
    if (anTabs.some(function (a) { return a.dataset.tab === anHash; })) anTab = anHash;
    anApply();
  }

  // зоны ботулинотерапии: строка списка подсвечивает точку на фото
  var zones = document.getElementById('zones');
  if (zones) {
    var setZone = function (z) {
      zones.querySelectorAll('[data-z]').forEach(function (el) { el.classList.toggle('is-on', el.dataset.z === z); });
    };
    zones.querySelectorAll('[data-z]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { setZone(el.dataset.z); });
      el.addEventListener('click', function () { setZone(el.dataset.z); });
    });
    zones.querySelector('.zlist').addEventListener('mouseleave', function () { setZone(null); });
  }

  // появление при прокрутке: карточки в ряду идут по очереди, после этого классы снимаются,
  // чтобы задержка и transform не мешали наведению
  var calm = !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEP = 60, MAX_STEP = 4;
  if (!calm) {
    document.querySelectorAll('.rel-grid.reveal,.doers.reveal,.cn-grid.reveal,.pc-grid.reveal,.steps.reveal,.care__card.reveal').forEach(function (grid) {
      grid.classList.remove('reveal');
      Array.prototype.forEach.call(grid.children, function (el, i) {
        el.classList.add('rise');
        el.style.setProperty('--d', Math.min(i, MAX_STEP) * STEP + 'ms');
      });
    });
    document.querySelectorAll('.reveal').forEach(function (el) {
      var i = 0, p = el.previousElementSibling;
      while (p && p.classList.contains('reveal')) { i++; p = p.previousElementSibling; }
      if (i) el.style.transitionDelay = Math.min(i, MAX_STEP) * STEP + 'ms';
    });
  }
  var items = document.querySelectorAll('.reveal,.rise');
  if (!calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-in');
        io.unobserve(el);
        setTimeout(function () {
          el.classList.remove('rise', 'reveal', 'is-in');
          el.style.removeProperty('--d');
          el.style.transitionDelay = '';
        }, 1200);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }


  // ---------- живые кнопки: заливка от курсора и кружок со стрелкой ----------
  var fine = matchMedia('(pointer: fine)').matches;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function enhanceButton(b) {
    if (b.dataset.fx) return;
    b.dataset.fx = '1';
    var parts = [], arr = null;
    Array.prototype.slice.call(b.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.matches('svg.arr')) { arr = n; return; }
      if (n.nodeType === 3 && !n.textContent.trim()) { b.removeChild(n); return; }
      parts.push(n);
    });
    if (arr && b.classList.contains('btn--lg')) {
      var ic = document.createElement('i');
      ic.className = 'btn__ic';
      b.appendChild(ic);
      ic.appendChild(arr);
    }
    var at = function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--x', (e.clientX - r.left) + 'px');
      b.style.setProperty('--y', (e.clientY - r.top) + 'px');
    };
    b.addEventListener('pointerenter', at);
    b.addEventListener('pointerleave', at);
  }
  document.querySelectorAll('.btn').forEach(enhanceButton);
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.matches('.btn')) enhanceButton(n);
        n.querySelectorAll && n.querySelectorAll('.btn').forEach(enhanceButton);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });

  // ---------- карусели перетаскиваются мышью ----------
  if (fine) {
    document.querySelectorAll('.carousel').forEach(function (tr) {
      var x0 = 0, s0 = 0, down = false, moved = false;
      tr.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        down = true; moved = false; x0 = e.clientX; s0 = tr.scrollLeft;
      });
      window.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - x0;
        if (!moved && Math.abs(dx) > 6) { moved = true; tr.classList.add('is-drag'); }
        if (moved) tr.scrollLeft = s0 - dx;
      });
      window.addEventListener('pointerup', function () {
        if (!down) return;
        down = false;
        if (moved) {
          tr.classList.remove('is-drag');
          var card = tr.firstElementChild, w = card ? card.getBoundingClientRect().width + 6 : 1;
          tr.scrollTo({ left: Math.round(tr.scrollLeft / w) * w, behavior: SMOOTH });
        }
      });
      tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
      tr.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
  }

  // ---------- врачи: сцена с переключением, автопрокрутка по полосе ----------
  document.querySelectorAll('[data-tm]').forEach(function (tm) {
    var imgs = tm.querySelectorAll('.tm__img'), items = tm.querySelectorAll('.tm__item'), th = tm.querySelectorAll('.tm__thumb');
    var cur = 0;
    var show = function (i) {
      cur = (i + th.length) % th.length;
      [imgs, items, th].forEach(function (list) {
        list.forEach(function (el, k) { el.classList.toggle('is-on', k === cur); });
      });
      items.forEach(function (el, k) { el.hidden = false; el.setAttribute('aria-hidden', k !== cur); el.inert = k !== cur; });
      th.forEach(function (el, k) { el.setAttribute('aria-selected', k === cur); });
    };
    th.forEach(function (b, k) {
      b.addEventListener('click', function () { show(k); });
      b.querySelector('.tm__bar').addEventListener('animationend', function () { if (k === cur) show(cur + 1); });
    });
    show(0);
    if ('IntersectionObserver' in window) {
      tm.classList.add('is-away');
      new IntersectionObserver(function (en) { tm.classList.toggle('is-away', !en[0].isIntersecting); }, { threshold: 0.35 }).observe(tm);
    }
    tm.addEventListener('pointerenter', function () { tm.classList.add('is-paused'); });
    tm.addEventListener('pointerleave', function () { tm.classList.remove('is-paused'); });
    tm.addEventListener('focusin', function () { tm.classList.add('is-paused'); });
    tm.addEventListener('focusout', function () { tm.classList.remove('is-paused'); });
  });

  // ---------- цифры набегают при появлении ----------
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !still) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, raw = el.dataset.count, m = raw.match(/^([\d\s]+)(?:,(\d+))?(.*)$/);
        if (!m) return;
        var target = parseFloat(m[1].replace(/\s/g, '') + (m[2] ? '.' + m[2] : '')), dec = m[2] ? m[2].length : 0, t0 = null;
        var tick = function (ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / 1400), v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = v.toFixed(dec).replace('.', ',') + m[3];
          if (p < 1) requestAnimationFrame(tick); else el.textContent = raw;
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: .6 });
    counters.forEach(function (el) { cio.observe(el); });
  }


  // ---------- подвал: название поднимается по буквам, когда подвал показался ----------
  var fBrand = document.querySelector('.footer__brand'), fWord = fBrand && fBrand.querySelector('.footer__word');
  if (fWord && !still) {
    var txt = fWord.textContent;
    fWord.setAttribute('aria-label', txt);
    fWord.textContent = '';
    txt.split('').forEach(function (ch, k) {
      var s = document.createElement('span');
      s.className = ch === ' ' ? 'fw fw--sp' : 'fw';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', k);
      s.textContent = ch === ' ' ? ' ' : ch;
      fWord.appendChild(s);
    });
    var fMain = document.querySelector('.footer').previousElementSibling;
    var fCheck = function () {
      var r = fBrand.getBoundingClientRect();
      var cover = fMain ? Math.max(r.top, fMain.getBoundingClientRect().bottom) : r.top;
      var shown = Math.min(r.bottom, window.innerHeight) - cover;
      if (shown > r.height * 0.35) fBrand.classList.add('is-in');
      else if (shown <= 0) fBrand.classList.remove('is-in');
    };
    window.addEventListener('scroll', fCheck, { passive: true });
    window.addEventListener('resize', fCheck);
    fCheck();
  }


  // ---------- шапка: подменю «Услуги» — наведение и клик, Esc и клик мимо закрывают ----------
  var dd = document.querySelector('.nav__dd');
  if (dd) {
    var ddBtn = dd.querySelector('.nav__btn'), ddTimer;
    var dim = document.createElement('div');
    dim.className = 'mega-dim';
    dim.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dim);
    var ddSet = function (open) {
      clearTimeout(ddTimer);
      dd.classList.toggle('is-open', open);
      dim.classList.toggle('is-on', open && innerWidth > 1180);
      ddBtn.setAttribute('aria-expanded', open);
    };
    ddBtn.addEventListener('click', function (e) { e.stopPropagation(); ddSet(fine && innerWidth > 1180 ? true : !dd.classList.contains('is-open')); });
    if (fine) {
      dd.addEventListener('pointerenter', function () { if (innerWidth > 1180) { clearTimeout(ddTimer); ddTimer = setTimeout(function () { ddSet(true); }, 160); } });
      dd.addEventListener('pointerleave', function () { if (innerWidth > 1180) { clearTimeout(ddTimer); ddTimer = setTimeout(function () { ddSet(false); }, 260); } });
    }
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) ddSet(false); });
    dd.querySelectorAll('.mega a').forEach(function (a) { a.addEventListener('click', function () { ddSet(false); header.classList.remove('is-open'); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dd.classList.contains('is-open')) { ddSet(false); ddBtn.focus(); } });
    // фото направления справа меняется шторкой при наведении на группу или услугу
    var mCols = dd.querySelectorAll('.mega__col'), mImgs = dd.querySelectorAll('.mega__img'), mCaps = dd.querySelectorAll('.mega__capi'), mCur = 0;
    var mShow = function (g) {
      if (g === mCur) return;
      mImgs.forEach(function (im, k) { im.classList.toggle('was-on', k === mCur); im.classList.toggle('is-on', k === g); });
      mCaps.forEach(function (c, k) { c.classList.toggle('is-on', k === g); });
      mCols.forEach(function (c, k) { c.classList.toggle('is-on', k === g); });
      mCur = g;
    };
    if (mCols.length) mCols[0].classList.add('is-on');
    mCols.forEach(function (c) {
      c.addEventListener('pointerenter', function () { mShow(Number(c.dataset.g)); });
      c.addEventListener('focusin', function () { mShow(Number(c.dataset.g)); });
    });
  }


  // ---------- поп-ап записи: любая «Записаться» (#booking) открывает форму в окне ----------
  var bmTpl = document.getElementById('bm-src');

  // номер телефона в обычном тексте не рвётся; до копирования формы в окно записи
  (function () {
    var PHONE = /((?:\+7|8)\s*\(?\d{3}\)?\s*\d{3}-\d\d-\d\d)/;
    [document.body].concat(bmTpl ? [bmTpl.content] : []).forEach(function (root) {
      var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [], node;
      while ((node = walk.nextNode())) {
        var el = node.parentElement;
        if (PHONE.test(node.data) && !(el && el.closest('script,style,textarea,option,svg,a[href^="tel:"]'))) found.push(node);
      }
      found.forEach(function (text) {
        var box = document.createDocumentFragment();
        // split с группой: нечётные части — номера
        text.data.split(PHONE).forEach(function (part, i) {
          var out = document.createTextNode(part);
          if (i % 2) { var s = document.createElement('span'); s.className = 'tel-nw'; s.appendChild(out); out = s; }
          box.appendChild(out);
        });
        text.parentNode.replaceChild(box, text);
      });
    });
  })();
  var bookForm = document.querySelector('#booking .booking__form') || (bmTpl && bmTpl.content.querySelector('.booking__form'));
  var bm = null;
  if (bookForm) {
    bm = document.createElement('div');
    bm.className = 'bm';
    bm.setAttribute('role', 'dialog');
    bm.setAttribute('aria-modal', 'true');
    bm.setAttribute('aria-label', 'Запись на приём');
    bm.hidden = true;
    bm.innerHTML = '<div class="bm__overlay" data-close></div><div class="bm__panel"><button class="bm__close" type="button" data-close aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="bm__aside"></div><div class="bm__main"></div></div>';
    var bmForm = bookForm.cloneNode(true);
    bmForm.classList.remove('reveal', 'rise', 'is-in');
    bmForm.querySelectorAll('.reveal').forEach(function (el) { el.classList.remove('reveal'); });
    bm.querySelector('.bm__main').appendChild(bmForm);
    var srcAside = document.querySelector('#booking .booking__aside') || (bmTpl && bmTpl.content.querySelector('.booking__aside'));
    if (srcAside) {
      var a2 = srcAside.cloneNode(true);
      a2.classList.remove('reveal', 'rise', 'is-in');
      bm.querySelector('.bm__aside').appendChild(a2);
    }
    // на телефоне боковая колонка скрыта — короткая строка связи над формой
    bmForm.insertAdjacentHTML('afterbegin', '<div class="bm__quick"><a href="tel:+79169991479">Позвонить</a><a href="https://wa.me/79169991479" target="_blank" rel="noopener">WhatsApp</a></div>');
    document.body.appendChild(bm);
    var bmLast = null, bmTimer;
    var bmSel = function (name, val) {
      var sel = bmForm.querySelector('select[name="' + name + '"]');
      if (!sel || !val) return;
      var opt = Array.prototype.find.call(sel.options, function (o) { return o.text.trim() === val; });
      if (!opt) { opt = new Option(val, val); sel.add(opt, 0); }
      sel.value = opt.value;
    };
    var bmOpen = function (doctor, service) {
      clearTimeout(bmTimer);
      bmLast = document.activeElement;
      if (doctor) {
        bmSel('doctor', doctor);
        var sum = bmForm.querySelector('[data-sum-doctor]');
        if (sum) sum.textContent = doctor;
      }
      bmSel('service', service);
      bmForm.classList.remove('is-sent', 'is-failed');
      bm.hidden = false;
      document.documentElement.classList.add('bm-lock');
      void bm.offsetHeight; // стартовое состояние применилось — теперь анимация
      bm.classList.add('is-open');
      setTimeout(function () { var f = bmForm.querySelector('input[name="name"]'); if (f) f.focus({ preventScroll: true }); }, still ? 0 : 320);
    };
    var bmClose = function () {
      bm.classList.remove('is-open');
      document.documentElement.classList.remove('bm-lock');
      bmTimer = setTimeout(function () { bm.hidden = true; }, still ? 0 : 340);
      if (bmLast && bmLast.focus) bmLast.focus({ preventScroll: true });
    };
    bm.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) bmClose(); });
    document.addEventListener('keydown', function (e) {
      if (bm.hidden) return;
      if (e.key === 'Escape') bmClose();
      if (e.key === 'Tab') { // фокус не уходит из окна
        var f = bm.querySelectorAll('button, a[href], input, select, textarea');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href="#booking"], a[href="/cosmoprofi-clinic-preview/#booking"]');
      if (!a || bm.contains(a)) return;
      if (a.getAttribute('href') === '/cosmoprofi-clinic-preview/#booking' && location.pathname !== '/cosmoprofi-clinic-preview/' && !document.getElementById('booking')) return;
      e.preventDefault();
      var service = a.dataset.service;
      if (!service) { // карточка акции или цены, внутри которой нажали
        var card = a.closest('.promo-big, .promo-mini, .pc, .rel');
        var t = card && card.querySelector('h2, h3, .pc__name');
        if (t) service = t.textContent.replace(/\s+/g, ' ').trim();
      }
      bmOpen(a.dataset.doctor, service);
      goal('booking_open');
    });
  }


  // ---------- шапка прячется при прокрутке вниз и возвращается при прокрутке вверх ----------
  var lastY = window.pageYOffset, hdrTick = false;
  var hdrUpdate = function () {
    hdrTick = false;
    var y = window.pageYOffset, dy = y - lastY;
    var busy = header.classList.contains('is-open') || document.querySelector('.nav__dd.is-open') || document.documentElement.classList.contains('bm-lock');
    if (busy || y < 120) document.documentElement.classList.remove('hdr-hidden');
    else if (dy > 6) document.documentElement.classList.add('hdr-hidden');
    else if (dy < -6) document.documentElement.classList.remove('hdr-hidden');
    if (Math.abs(dy) > 6 || y < 120) lastY = y;
  };
  window.addEventListener('scroll', function () {
    if (!hdrTick) { hdrTick = true; requestAnimationFrame(hdrUpdate); }
  }, { passive: true });
  header.addEventListener('focusin', function () { document.documentElement.classList.remove('hdr-hidden'); });


  // ---------- цели Метрики: работают, когда в build.py задан METRIKA_ID ----------
  function goal(name) { try { if (window.ym && window.YM_ID) window.ym(window.YM_ID, 'reachGoal', name); } catch (err) { /* без счётчика */ } }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="tel:"], a[href*="wa.me/"], a[href*="t.me/"]');
    if (a) goal(a.href.indexOf('tel:') === 0 ? 'call' : a.href.indexOf('wa.me') > -1 ? 'whatsapp' : 'telegram');
  });

  // ---------- WhatsApp: готовый текст с названием страницы ----------
  var pageName = (function () { // процедура страницы — та, что выбрана в форме записи
    var o = document.querySelector('#booking select[name="service"] option[selected]');
    return o && o.value ? o.textContent.replace(/\s+/g, ' ').trim() : '';
  })();
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
    if (a.href.indexOf('?') > -1) return;
    var msg = pageName ? 'Здравствуйте! Хочу записаться: ' + pageName : 'Здравствуйте! Хочу записаться на приём';
    a.href = a.href + '?text=' + encodeURIComponent(msg);
  });

  // ---------- маска телефона: +7 (900) 000-00-00 ----------
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('input[type="tel"]')) return;
    var d = el.value.replace(/\D/g, '');
    if (!d) { el.value = ''; return; }
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var r = '+7';
    if (d.length > 1) r += ' (' + d.slice(1, 4);
    if (d.length >= 4) r += ')';
    if (d.length > 4) r += ' ' + d.slice(4, 7);
    if (d.length > 7) r += '-' + d.slice(7, 9);
    if (d.length > 9) r += '-' + d.slice(9, 11);
    el.value = r;
  });
  document.querySelectorAll('input[type="tel"]').forEach(function (el) { el.setAttribute('pattern', '\\+7 \\(\\d{3}\\) \\d{3}-\\d{2}-\\d{2}'); el.setAttribute('inputmode', 'tel'); });

  // ---------- телефон: нижняя панель записи, пока на экране нет формы ----------
  var mbar = document.createElement('div');
  mbar.className = 'mbar';
  mbar.innerHTML = '<a class="mbar__ic" href="tel:+79169991479" aria-label="Позвонить"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></a>'
    + '<a class="mbar__ic" href="https://wa.me/79169991479?text=' + encodeURIComponent(pageName ? 'Здравствуйте! Хочу записаться: ' + pageName : 'Здравствуйте! Хочу записаться на приём') + '" target="_blank" rel="noopener" aria-label="Написать в WhatsApp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/></svg></a>'
    + '<a class="btn btn--ink mbar__cta" href="#booking">Записаться</a>';
  document.body.appendChild(mbar);
  document.documentElement.classList.add('has-mbar');
  var formsOnScreen = 0;
  var mbarSync = function () { mbar.classList.toggle('is-hidden', formsOnScreen > 0 || document.documentElement.classList.contains('bm-lock') || window.pageYOffset < 200); };
  if ('IntersectionObserver' in window) {
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { formsOnScreen += en.isIntersecting ? 1 : -1; if (formsOnScreen < 0) formsOnScreen = 0; });
      mbarSync();
    }, { threshold: 0.15 });
    document.querySelectorAll('main .booking__form, .footer').forEach(function (f) { mio.observe(f); });
  }
  window.addEventListener('scroll', function () { mbarSync(); }, { passive: true });
  new MutationObserver(mbarSync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  mbarSync();

  // ---------- фото и сканы открываются крупно ----------
  var zooms = document.querySelectorAll('.zoom');
  if (zooms.length) {
    var lb = document.createElement('dialog');
    lb.className = 'lb';
    lb.innerHTML = '<button class="lb__x" type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img alt=""><p></p>';
    document.body.appendChild(lb);
    zooms.forEach(function (b) {
      b.addEventListener('click', function (e) {
        if (e.defaultPrevented) return; // ленту тащили мышью
        var src = b.querySelector('img'), big = lb.querySelector('img');
        big.src = src.getAttribute('src');
        big.alt = src.alt;
        lb.querySelector('p').textContent = src.alt;
        lb.showModal();
      });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.lb__x')) lb.close(); });
  }

  // ---------- перенос строк: ни одинокого слова в конце, ни висячего предлога ----------
  // два последних слова держатся вместе, если помещаются; после коротких слов и перед тире — неразрывный пробел
  (function () {
    var NB = ' ';
    var SHORT = /^(в|во|без|до|для|за|из|к|ко|на|над|о|об|от|по|под|при|про|с|со|у|и|а|но|да|или|ни|не|что|как)$/i;
    var INLINE = /^(inline|contents)/;
    var items = [], seen = new Set();

    var collect = function (root) {
      var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = tw.nextNode())) {
        if (!/\S/.test(n.data)) continue;
        var el = n.parentElement;
        if (!el || el.closest('script,style,template,svg,select,textarea,.btn,.footer__word')) continue;
        while (el.parentElement && el !== root && getComputedStyle(el).display === 'inline') el = el.parentElement;
        if (seen.has(el)) continue;
        seen.add(el);
        items.push({ el: el });
      }
    };
    ['main', '.footer', '.bm', '.cookie', '.header .mega'].forEach(function (q) {
      document.querySelectorAll(q).forEach(collect);
    });

    items.forEach(function (it) {
      var nodes = [];
      var take = function (parent) {
        Array.prototype.forEach.call(parent.childNodes, function (c) {
          if (c.nodeType === 3) {
            var t = c.data.replace(/[ \t\r\n]+/g, ' ');
            if (t !== c.data) c.data = t;
            nodes.push(c);
          } else if (c.nodeType === 1) {
            if (/^(svg|sup|br|script|style|select|textarea|input)$/i.test(c.tagName) || seen.has(c)) return;
            if (INLINE.test(getComputedStyle(c).display)) take(c);
          }
        });
      };
      take(it.el);
      var s = '', at = [];
      nodes.forEach(function (c) {
        for (var i = 0; i < c.data.length; i++) at.push([c, i]);
        s += c.data;
      });
      var glue = function (i) { at[i][0].replaceData(at[i][1], 1, NB); };
      var end = s.replace(/\s+$/, '').length, begin = s.length - s.replace(/^\s+/, '').length;
      var gaps = [];
      for (var i = begin; i < end; i++) {
        if (s[i] !== ' ') continue;
        var before = (s.slice(0, i).match(/[^\s«(„"]+$/) || [''])[0];
        var after = s.slice(i + 1);
        if (SHORT.test(before) || /^[—–·]/.test(after) || /^(ли|же|бы)(?=[\s,.!?:;]|$)/.test(after) || (/\d$/.test(before) && !/\d{7}/.test(before) && /^[₽%А-Яа-яЁё]/.test(after))) glue(i);
        else gaps.push(i);
      }
      if (!gaps.length) return;
      var last = gaps[gaps.length - 1];
      if (/[A-Za-zА-Яа-яЁё0-9][^\s]*\u00a0[^\s—–·]*[A-Za-zА-Яа-яЁё0-9]/.test(s.slice(last + 1, end))) return; // в хвосте и так два слова
      it.node = at[last][0];
      it.pos = at[last][1];
      it.before = at[last - 1];
      it.lastChar = at[end - 1];
      it.head = /^H[12]$/.test(it.el.tagName);
    });
    items = items.filter(function (it) { return it.node; });

    var range = document.createRange();
    var charBox = function (c) {
      if (c[1] >= c[0].data.length) return null;
      range.setStart(c[0], c[1]);
      range.setEnd(c[0], c[1] + 1);
      var r = range.getClientRects();
      return r.length ? r[r.length - 1] : null;
    };
    var lonely = function (it) {
      var p = charBox(it.before), q = charBox(it.lastChar);
      return !!p && !!q && (q.top + q.bottom) / 2 - (p.top + p.bottom) / 2 > it.fs * 0.6;
    };
    // на сколько элемент вылезает: из себя, из родительских плашек, из экрана
    var excess = function (it) {
      var el = it.el, r = el.getBoundingClientRect(), out = el.clientWidth ? Math.max(0, el.scrollWidth - el.clientWidth) : 0, p = el.parentElement;
      for (var k = 0; p && p !== document.body && k < 4; k++, p = p.parentElement) {
        if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return out;
        if (p.clientWidth) out = Math.max(out, r.right - p.getBoundingClientRect().right);
      }
      return out;
    };
    var setGap = function (it, ch) {
      if (it.pos < it.node.data.length && it.node.data[it.pos] !== ch) it.node.replaceData(it.pos, 1, ch);
    };
    var pageWide = function () { return document.documentElement.scrollWidth - document.documentElement.clientWidth; };

    // каждый проход: сначала все записи, потом все замеры — страница пересчитывается считаные разы
    var fit = function () {
      items.forEach(function (it) {
        setGap(it, ' ');
        if (it.small) { it.el.style.fontSize = ''; it.small = false; }
      });
      var wide = pageWide();
      var todo = items.filter(function (it) {
        if (!it.el.getClientRects().length) return false;
        it.fs = parseFloat(getComputedStyle(it.el).fontSize);
        return lonely(it);
      });
      todo.forEach(function (it) { it.out = excess(it); it.width = it.el.getBoundingClientRect().width; it.base = it.fs; });
      var glued = [];
      // не помещаются два слова — ужимаем только H1 и H2: у одинаковых карточек кегль одинаковый
      [1, 0.94, 0.9, 0.85, 0.8, 0.75].forEach(function (k) {
        if (!todo.length) return;
        var active = todo.filter(function (it) {
          return k === 1 || (it.head && it.el !== h1);
        });
        if (!active.length) return;
        active.forEach(function (it) {
          setGap(it, NB);
          it.fs = it.base * k;
          if (k < 1) { it.el.style.fontSize = it.fs + 'px'; it.small = true; }
        });
        var pageBroke = pageWide() > wide + 1;
        var good = active.filter(function (it) {
          if (lonely(it) || excess(it) > it.out + 1) return false;
          return !pageBroke || it.el.getBoundingClientRect().width <= it.width + 1;
        });
        active.forEach(function (it) {
          if (good.indexOf(it) < 0) {
            setGap(it, ' ');
            if (it.small) { it.el.style.fontSize = ''; it.small = false; }
          }
        });
        glued = glued.concat(good);
        todo = todo.filter(function (it) { return good.indexOf(it) < 0; });
      });
      if (glued.length && pageWide() > wide + 1) {
        glued.forEach(function (it) {
          setGap(it, ' ');
          if (it.small) { it.el.style.fontSize = ''; it.small = false; }
        });
      }
    };

    // заголовок первого экрана: кегль одинаковый на всех страницах (решение владельца 10.12.2026),
    // длинный просто переносится; ужимаем, только если одно слово не влезает по ширине или выходит больше четырёх строк
    var h1 = document.querySelector('.p-hero h1');
    var fitTitle = function () {
      if (!h1) return;
      h1.style.fontSize = '';
      var base = parseFloat(getComputedStyle(h1).fontSize), min = innerWidth > 960 ? 40 : 26;
      var lines = function () { return Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight)); };
      var tryLines = function (max) {
        for (var size = base; size >= Math.min(base, min); size -= 2) {
          h1.style.fontSize = size === base ? '' : size + 'px';
          if (lines() <= max && h1.scrollWidth <= h1.clientWidth + 1) return true;
        }
        return false;
      };
      if (!tryLines(4)) h1.style.fontSize = '';
    };

    var run = function () { fitTitle(); fit(); };
    var queued = 0;
    var later = function () { clearTimeout(queued); queued = setTimeout(run, 60); };
    run();
    if (document.fonts) document.fonts.ready.then(run);
    var width = innerWidth;
    var resized = function () {
      if (innerWidth === width) return;
      width = innerWidth;
      later();
    };
    window.addEventListener('resize', resized);
    if ('ResizeObserver' in window) new ResizeObserver(resized).observe(document.documentElement);
    // скрытое стало видимым: ответы, меню, окно записи, фильтр
    document.addEventListener('toggle', later, true);
    document.addEventListener('click', function (e) {
      if (e.target.closest('.chip-btn,.menu-btn,.nav__btn,a[href="#booking"]')) later();
    });
  })();

  // формы: пока адрес не задан, только проверка и подтверждение на странице
  var FORM_URL = '';
  document.querySelectorAll('.booking__form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var done = function () { form.classList.remove('is-failed'); form.classList.add('is-sent'); form.reset(); goal('booking_sent'); };
      if (!FORM_URL) { done(); return; }
      var btn = form.querySelector('[type="submit"]');
      btn.disabled = true;
      fetch(FORM_URL, { method: 'POST', body: new FormData(form) }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        done();
      }).catch(function () {
        form.classList.add('is-failed');
      }).then(function () { btn.disabled = false; });
    });
  });

  // cookie: только технические, поэтому достаточно уведомления, которое закрывают один раз
  var cookieSeen = false;
  try { cookieSeen = localStorage.getItem('cookie-ok') === '1'; } catch (err) { cookieSeen = false; }
  if (!cookieSeen) {
    var bar = document.createElement('div');
    bar.className = 'cookie';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Уведомление о cookie');
    bar.innerHTML = '<p style="margin:0">Мы используем только технически необходимые файлы cookie. Подробнее\u00a0— в\u00a0<a href="/cosmoprofi-clinic-preview/cookies">политике использования cookie</a>.</p><button class="btn btn--white" type="button">Понятно</button>';
    bar.querySelector('button').addEventListener('click', function () {
      bar.remove();
      try { localStorage.setItem('cookie-ok', '1'); } catch (err) { /* без хранилища покажем снова */ }
    });
    document.body.appendChild(bar);
  }
})();
