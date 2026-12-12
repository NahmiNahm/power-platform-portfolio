/* site.js: the "Open full screen" button above the two working rebuilds. */
(function () {
  'use strict';
  var b = document.getElementById('fs');
  if (!b) return;
  var set = function (on) {
    document.body.classList.toggle('fs', on);
    b.textContent = on ? 'Exit full screen' : 'Open full screen';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    window.dispatchEvent(new Event('resize'));     // the report rebuild fits itself to the new width
    if (!on) b.scrollIntoView({ block: 'nearest' });
  };
  b.addEventListener('click', function () { set(!document.body.classList.contains('fs')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('fs')) set(false); });
})();
