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
})();
