/* Menu, search, maps, printing, and opening the right entry when a link points at it. The site is readable without this file. */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var groups = Array.prototype.slice.call(document.querySelectorAll('.has-dropdown'));
  var phone = window.matchMedia('(max-width: 720px)');

  function setGroup(li, open) {
    li.classList.toggle('open', open);
    li.querySelector('.nav-group-title').setAttribute('aria-expanded', String(open));
  }
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  function closeGroups(except) {
    groups.forEach(function (li) { if (li !== except) setGroup(li, false); });
  }

  toggle.addEventListener('click', function () {
    var open = !nav.classList.contains('open');
    setMenu(open);
    // On a phone, start with the group you're in already open.
    if (open) groups.forEach(function (li) { setGroup(li, !!li.querySelector('.nav-group-title.active')); });
  });
  groups.forEach(function (li) {
    li.querySelector('.nav-group-title').addEventListener('click', function () {
      var open = !li.classList.contains('open');
      closeGroups(li);
      setGroup(li, open);
    });
  });
  document.addEventListener('click', function (e) {
    if (!phone.matches && !nav.contains(e.target)) closeGroups();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var li = groups.filter(function (g) { return g.classList.contains('open') && g.contains(document.activeElement); })[0];
    if (li) { setGroup(li, false); li.querySelector('.nav-group-title').focus(); }
    else if (nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });

  function openTarget() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  }
  window.addEventListener('hashchange', openTarget);
  openTarget();

  // Clicking the same link twice doesn't fire hashchange, so open it here as well.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (a && a.pathname === location.pathname && a.hash === location.hash) openTarget();
  });

  // Opening something puts its link in the address bar, ready to share.
  Array.prototype.forEach.call(document.querySelectorAll('details[id] > summary'), function (s) {
    s.addEventListener('click', function () {
      var d = s.parentNode;
      if (!d.open) history.replaceState(null, '', '#' + d.id);
    });
  });

  // Maps: full screen, zoom, drag and print. Without this the link just opens the picture.
  Array.prototype.forEach.call(document.querySelectorAll('.map-open'), function (link) {
    if (!window.HTMLDialogElement) return;
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      openMap(link);
    });
  });

  function openMap(link) {
    var small = link.querySelector('img');
    var view = document.createElement('dialog');
    var tools = document.createElement('div');
    var box = document.createElement('div');
    var sheet = document.createElement('div');
    var img = new Image();
    var zoom = 1;
    view.className = 'map-view';
    view.setAttribute('aria-label', small.alt);
    tools.className = 'map-tools';
    box.className = 'map-scroll';
    sheet.className = 'map-sheet';
    box.tabIndex = 0;
    img.alt = small.alt;
    img.src = link.href;
    img.draggable = false;
    var ratio = small.getAttribute('width') / small.getAttribute('height');

    function fit() { return Math.min(box.clientWidth, box.clientHeight * ratio); }
    function draw() {
      sheet.style.width = fit() * zoom + 'px';
      sheet.style.height = fit() * zoom / ratio + 'px';
    }
    // Keep the point at x, y (inside the box) still while zooming.
    function setZoom(z, x, y) {
      z = Math.max(1, Math.min(8, z));
      if (x === undefined) { x = box.clientWidth / 2; y = box.clientHeight / 2; }
      var k = z / zoom, left = box.scrollLeft, top = box.scrollTop;
      zoom = z;
      draw();
      box.scrollLeft = (left + x) * k - x;
      box.scrollTop = (top + y) * k - y;
    }
    function print() {
      var page = document.createElement('style');
      page.textContent = '@page { size: A4 ' + link.dataset.orientation + '; margin: 0; }';
      document.head.appendChild(page);
      document.documentElement.classList.add('print-map');
      window.addEventListener('afterprint', function () {
        document.documentElement.classList.remove('print-map');
        page.remove();
      }, { once: true });
      window.print();
    }
    [['\u2212', 'Zoom out', function () { setZoom(zoom / 1.5); }],
     ['+', 'Zoom in', function () { setZoom(zoom * 1.5); }],
     ['Print', '', print],
     ['Close', '', function () { view.close(); }]].forEach(function (b) {
      var el = document.createElement('button');
      el.type = 'button';
      el.textContent = b[0];
      if (b[1]) el.setAttribute('aria-label', b[1]);
      el.addEventListener('click', b[2]);
      tools.appendChild(el);
    });
    box.addEventListener('wheel', function (e) {
      e.preventDefault();
      var r = box.getBoundingClientRect();
      setZoom(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    // Touch screens pan by themselves. This is for a mouse.
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.target.closest('a')) return;
      var x = e.clientX + box.scrollLeft, y = e.clientY + box.scrollTop;
      function move(m) { box.scrollLeft = x - m.clientX; box.scrollTop = y - m.clientY; }
      function up() {
        box.classList.remove('dragging');
        box.removeEventListener('pointermove', move);
      }
      box.setPointerCapture(e.pointerId);
      box.classList.add('dragging');
      box.addEventListener('pointermove', move);
      box.addEventListener('pointerup', up, { once: true });
      box.addEventListener('pointercancel', up, { once: true });
    });
    window.addEventListener('resize', draw);
    view.addEventListener('close', function () {
      window.removeEventListener('resize', draw);
      view.remove();
      link.focus({ preventScroll: true });
    });
    sheet.appendChild(img);
    var pins = link.parentNode.querySelector('.map-pins');
    if (pins) {
      pins = pins.cloneNode(true);
      pins.addEventListener('click', function (e) { if (e.target.closest('a')) view.close(); });
      sheet.appendChild(pins);
    }
    box.appendChild(sheet);
    view.appendChild(tools);
    view.appendChild(box);
    document.body.appendChild(view);
    view.showModal();
    draw();
  }

  // Printing: open every entry, unless someone has already opened the ones they want.
  var opened = [];
  window.addEventListener('beforeprint', function () {
    if (document.documentElement.classList.contains('print-map')) return;
    if (document.querySelector('.content details[open]')) return;
    opened = Array.prototype.slice.call(document.querySelectorAll('.content details'));
    opened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    opened.forEach(function (d) { d.open = false; });
    opened = [];
  });

  // Search. The first search reads every page in the menu, so there is no separate index to keep up to date.
  var searchButton = document.querySelector('.search-open');
  var index = null;
  var box = null;

  function plain(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").toLowerCase();
  }
  function tidy(s) { return s.replace(/\s+/g, ' ').trim(); }

  function readPage(url, html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var main = doc.querySelector('.content-inner');
    var title = tidy(doc.querySelector('h1').textContent);
    var out = [];
    function add(name, text, id) {
      out.push({ name: name, page: title, text: tidy(text), url: url + (id ? '#' + id : '') });
    }
    var sub = main.querySelector('.page-subtitle');
    add(title, sub ? sub.textContent : '', '');
    Array.prototype.forEach.call(main.querySelectorAll('details'), function (d) {
      var name = d.querySelector('.entry-name, .session-title');
      var recap = d.querySelector('.session-recap');
      var body = d.querySelector('.entry-body, .session-facts');
      Array.prototype.forEach.call(body.querySelectorAll('.chips'), function (c) { c.remove(); });
      Array.prototype.forEach.call(body.querySelectorAll('li, p, h3'), function (c) { c.append(' '); });
      add(tidy(name.textContent), (recap ? recap.textContent + ' ' : '') + body.textContent, d.id);
    });
    var last = '';
    Array.prototype.forEach.call(main.querySelectorAll('h2, h3'), function (h) {
      if (h.closest('details')) return;
      var card = h.closest('.card, .hero');
      if (card && h !== card.querySelector('h2, h3')) return;
      if (h.id) last = h.id;
      var text = '';
      if (card) {
        text = card.textContent.replace(h.textContent, '');
      } else {
        for (var n = h.nextElementSibling; n && !/^H[23]$/.test(n.tagName); n = n.nextElementSibling) {
          if (n.matches('details, nav, .card-grid, .timeline') || n.querySelector('details')) continue;
          text += ' ' + n.textContent;
        }
      }
      if (tidy(text)) add(tidy(h.textContent), text, (card && card.id) || h.id || last);
    });
    return out;
  }

  function loadIndex() {
    if (index) return index;
    var home = document.querySelector('.site-banner-link').href;
    var urls = Array.prototype.map.call(nav.querySelectorAll('a'), function (a) { return a.href; })
      .filter(function (u) { return u !== home; });
    index = Promise.all(urls.map(function (u) {
      return fetch(u).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      }).then(function (html) { return readPage(u, html); });
    })).then(function (pages) {
      var all = [].concat.apply([], pages);
      all.forEach(function (e) { e.t = plain(e.text); e.n = bare(plain(e.name)).replace(/^(the|a) /, ''); e.b = bare(e.t); });
      return all;
    });
    index.catch(function () { index = null; });
    return index;
  }

  function bare(s) { return s.replace(/'/g, ''); }
  function find(all, query) {
    var q = bare(plain(tidy(query)));
    var words = q.split(' ');
    return all.map(function (e) {
      var inName = words.every(function (w) { return e.n.indexOf(w) >= 0; });
      if (!words.every(function (w) { return e.n.indexOf(w) >= 0 || e.b.indexOf(w) >= 0; })) return null;
      var score = (e.n === q ? 100 : 0) + (inName ? 50 + 40 * q.length / e.n.length : 0) + (e.n.indexOf(q) === 0 ? 10 : 0) + (e.b.indexOf(q) >= 0 ? 5 : 0);
      return { e: e, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).map(function (r) { return r.e; });
  }

  // A piece of the text around the first word found, with that word marked.
  function snippet(e, query) {
    var p = document.createElement('p');
    var word = plain(tidy(query)).split(' ').filter(function (w) { return e.t.indexOf(w) >= 0; })[0];
    var at = word && e.t.length === e.text.length ? e.t.indexOf(word) : -1;
    var from = at > 60 ? e.text.lastIndexOf(' ', at - 50) + 1 : 0;
    var to = e.text.length > from + 160 ? e.text.lastIndexOf(' ', from + 160) : e.text.length;
    var end = to < e.text.length ? '\u2026' : '';
    if (at < 0 || at + word.length > to) { p.textContent = e.text.slice(from, to) + end; return p; }
    var mark = document.createElement('mark');
    mark.textContent = e.text.slice(at, at + word.length);
    p.append((from ? '\u2026' : '') + e.text.slice(from, at), mark, e.text.slice(at + word.length, to) + end);
    return p;
  }

  function buildSearch() {
    box = document.createElement('dialog');
    box.className = 'search';
    box.setAttribute('aria-label', 'Search');
    box.innerHTML = '<div class="search-bar"><label for="search-text">Search</label>' +
      '<input id="search-text" type="search" autocomplete="off" spellcheck="false" placeholder="A name, a place, a thing">' +
      '<button type="button">Close</button></div><p class="search-count" role="status"></p><ul class="search-results"></ul>';
    document.body.appendChild(box);
    var input = box.querySelector('input');
    var count = box.querySelector('.search-count');
    var list = box.querySelector('ul');
    function run() {
      var query = input.value;
      if (tidy(query).length < 2) { list.textContent = ''; count.textContent = ''; return; }
      loadIndex().then(function (all) {
        if (query !== input.value) return;
        var hits = find(all, query);
        count.textContent = hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') + (hits.length > 30 ? ', showing the best 30' : '') : 'Nothing found. Try fewer or shorter words.';
        list.textContent = '';
        hits.slice(0, 30).forEach(function (e) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          var where = document.createElement('span');
          a.href = e.url;
          a.textContent = e.name;
          where.className = 'entry-note';
          where.textContent = e.page === e.name ? 'Page' : e.page;
          li.append(a, ' ', where, snippet(e, query));
          list.appendChild(li);
        });
      }).catch(function () { count.textContent = "Search couldn't load. Check your connection and try again."; });
    }
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      var first = list.querySelector('a');
      if (e.key === 'Enter' && first) first.click();
    });
    box.querySelector('button').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('a')) box.close();
    });
  }
  function openSearch() {
    if (document.querySelector('dialog[open]')) return;
    if (!box) buildSearch();
    setMenu(false);
    box.showModal();
    box.querySelector('input').focus();
    box.querySelector('input').select();
    loadIndex().catch(function () {});
  }
  if (window.HTMLDialogElement) {
    searchButton.addEventListener('click', openSearch);
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      e.preventDefault();
      openSearch();
    });
  } else {
    searchButton.hidden = true;
  }
})();
