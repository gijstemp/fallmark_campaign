/* Menu, and opening the right entry when a link points at it. The site is readable without this file. */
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
    var img = new Image();
    var zoom = 1;
    view.className = 'map-view';
    view.setAttribute('aria-label', small.alt);
    tools.className = 'map-tools';
    box.className = 'map-scroll';
    box.tabIndex = 0;
    img.alt = small.alt;
    img.src = link.href;
    img.draggable = false;
    var ratio = small.getAttribute('width') / small.getAttribute('height');

    function fit() { return Math.min(box.clientWidth, box.clientHeight * ratio); }
    function draw() {
      img.style.width = fit() * zoom + 'px';
      img.style.height = fit() * zoom / ratio + 'px';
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
      if (e.pointerType !== 'mouse') return;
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
      link.focus();
    });
    box.appendChild(img);
    view.appendChild(tools);
    view.appendChild(box);
    document.body.appendChild(view);
    view.showModal();
    draw();
  }
})();
