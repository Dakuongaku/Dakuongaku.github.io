// Auto-fill the footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Highlight the current page in the nav
(function () {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

// Galleries: click a cover to load it in the player below
(function () {
  document.querySelectorAll('.credit-gallery').forEach(function (gallery) {
    const player = gallery.nextElementSibling;
    if (!player || !player.classList.contains('credit-player')) return;

    const emptyEl = player.querySelector('.credit-player-empty');
    const frameEl = player.querySelector('.credit-player-frame');
    const iframeEl = frameEl ? frameEl.querySelector('iframe') : null;
    if (!emptyEl || !frameEl || !iframeEl) return;

    // On phones (one column) the player opens right under the tile you
    // tapped; on wider screens it stays below the whole gallery.
    const homeParent = player.parentNode;
    const homeNext = player.nextSibling;
    let activeTile = null;

    function placePlayer(scroll) {
      const oneColumn = getComputedStyle(gallery).gridTemplateColumns.split(' ').length === 1;
      if (activeTile && oneColumn) {
        activeTile.after(player);
        player.style.gridColumn = '1 / -1';
        if (scroll === true) player.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else if (player.parentNode !== homeParent) {
        homeParent.insertBefore(player, homeNext);
        player.style.gridColumn = '';
      }
    }
    window.addEventListener('resize', function () { placePlayer(); });

    gallery.querySelectorAll('.credit-tile').forEach(function (tile) {
      tile.setAttribute('tabindex', '0');
      tile.setAttribute('role', 'button');

      function activate(explicitSrc) {
        const src = explicitSrc || tile.getAttribute('data-embed');
        if (!src) return;
        iframeEl.src = src;
        frameEl.hidden = false;
        emptyEl.hidden = true;
        gallery.querySelectorAll('.credit-tile.is-active').forEach(function (t) {
          t.classList.remove('is-active');
        });
        tile.classList.add('is-active');
        activeTile = tile;
        placePlayer(true);
      }

      tile.addEventListener('click', function (e) {
        if (e.target.closest('.credit-link')) return; // let the corner link navigate normally
        if (e.target.closest('.track-select')) return; // let the dropdown open normally
        e.preventDefault();
        activate();
      });

      tile.addEventListener('keydown', function (e) {
        if (e.target.closest('.credit-link')) return;
        if (e.target.closest('.track-select')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });

      // track dropdown
      const select = tile.querySelector('.track-select');
      if (select) {
        select.addEventListener('click', function (e) { e.stopPropagation(); });
        select.addEventListener('change', function (e) {
          e.stopPropagation();
          const trackSrc = select.value || select.getAttribute('data-album') || tile.getAttribute('data-embed');
          activate(trackSrc);
        });
      }
    });
  });
})();

// Contact form -> mailto link
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const subject = form.elements.subject.value.trim() || 'Message from your site';
    const message = form.elements.message.value.trim();
    const body = (name ? 'From: ' + name + (email ? ' (' + email + ')' : '') + '\n\n' : '') + message;
    const mailto = 'mailto:ignorantfalse+daku@gmail.com'
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);
    window.location.href = mailto;
  });
})();


// Hero art height follows the text block
(function () {
  const portrait = document.querySelector('.hero-portrait');
  const stack = document.querySelector('.hero-text-stack');
  const row = document.querySelector('.hero-row');
  const hero = document.querySelector('.hero');
  if (!portrait || !stack || !row || !hero) return;

  function place() {
    for (let i = 0; i < 3; i++) placeOnce();
  }

  function placeOnce() {
    const pad = parseFloat(getComputedStyle(hero).paddingTop) || 0;
    const h = stack.getBoundingClientRect().height + pad;
    portrait.style.top = '';
    portrait.style.marginTop = (-pad) + 'px';
    portrait.style.height = h + 'px';
    if (portrait.naturalWidth && portrait.naturalHeight) {
      portrait.style.width = (h * portrait.naturalWidth / portrait.naturalHeight) + 'px';
    }
  }

  function sizePortrait() {
    // shrink the text (and with it the art) until the whole group fits
    const cs = getComputedStyle(hero);
    const room = hero.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      - Math.abs(parseFloat(getComputedStyle(row).left) || 0);
    let scale = 1;
    hero.style.setProperty('--hero-scale', scale);
    place();
    while (row.getBoundingClientRect().width > room && scale > 0.4) {
      scale -= 0.03;
      hero.style.setProperty('--hero-scale', scale.toFixed(2));
      place();
    }
  }

  sizePortrait();
  if (!portrait.complete) {
    portrait.addEventListener('load', sizePortrait);
  }
  window.addEventListener('resize', sizePortrait);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(sizePortrait);
  }
})();
