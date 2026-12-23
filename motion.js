/* Mouvement dans la page : boutons, menu, images, apparitions, chiffres.
   JavaScript natif. Rien n'est caché avant que ce script tourne. */
(function () {
    'use strict';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

    /* ---------- Boutons : l'encre part du point d'entrée ---------- */
    all('.btn, .x-link, .sidebar .back-link, .meta-cta, .social-btn').forEach(function (b) {
        function at(e) {
            var r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            b.style.setProperty('--x', x + 'px');
            b.style.setProperty('--y', y + 'px');
            b.style.setProperty('--r', Math.ceil(Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))) + 4 + 'px');
        }
        if (fine) {
            b.addEventListener('pointerenter', function (e) { at(e); b.offsetWidth; b.classList.add('m-ink'); });
            b.addEventListener('pointerleave', function (e) { at(e); b.classList.remove('m-ink'); b.style.setProperty('--m-bx', '0px'); b.style.setProperty('--m-by', '0px'); });
        } else {
            b.addEventListener('pointerdown', function (e) { at(e); b.offsetWidth; b.classList.add('m-ink'); });
            ['pointerup', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { setTimeout(function () { b.classList.remove('m-ink'); }, 420); }); });
        }
    });

    /* ---------- Grands boutons : légère attraction ---------- */
    if (fine) all('.btn-lg').forEach(function (b) {
        var tx = 0, ty = 0, x = 0, y = 0, run = false;
        function step() {
            x += (tx - x) * 0.16; y += (ty - y) * 0.16;
            b.style.setProperty('--m-bx', x.toFixed(2) + 'px'); b.style.setProperty('--m-by', y.toFixed(2) + 'px');
            if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) requestAnimationFrame(step); else run = false;
        }
        function go() { if (!run) { run = true; requestAnimationFrame(step); } }
        b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); tx = (e.clientX - r.left + x - r.width / 2) * 0.14; ty = (e.clientY - r.top + y - r.height / 2) * 0.28; go(); });
        b.addEventListener('pointerleave', function () { tx = ty = 0; go(); });
    });

    /* ---------- Menu : une pastille glisse d'un lien à l'autre ---------- */
    var list = document.querySelector('.navbar-nav');
    if (list) {
        all('.nav-item', list).forEach(function (li, i) { li.style.setProperty('--i', i); });
        if (fine) {
            var pill = document.createElement('li');
            pill.className = 'm-pill'; pill.setAttribute('aria-hidden', 'true'); list.appendChild(pill);
            all('.nav-link', list).forEach(function (a) {
                a.addEventListener('pointerenter', function () {
                    var r = a.getBoundingClientRect(), o = list.getBoundingClientRect(), first = !pill.classList.contains('on');
                    if (first) pill.style.transition = 'opacity .25s';
                    pill.style.width = r.width + 'px'; pill.style.height = r.height + 'px';
                    pill.style.transform = 'translate(' + (r.left - o.left) + 'px,' + (r.top - o.top) + 'px)';
                    if (first) { pill.offsetWidth; pill.style.transition = ''; }
                    pill.classList.toggle('on', !a.classList.contains('active'));
                });
            });
            list.addEventListener('pointerleave', function () { pill.classList.remove('on'); });
        }
    }

    /* ---------- Images de jeux : parallaxe et étiquette ---------- */
    if (fine) {
        all('.g-feature, .g-card').forEach(function (c) {
            var s = c.querySelector('.g-shot');
            if (s) c.addEventListener('pointermove', function (e) {
                var r = s.getBoundingClientRect();
                s.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * -22).toFixed(1) + 'px');
                s.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * -16).toFixed(1) + 'px');
            });
        });
        var spots = all('a .g-shot, a[data-zoom]');
        if (spots.length) {
            var tagEl = document.createElement('div'), cx = 0, cy = 0, gx = 0, gy = 0, live = false;
            tagEl.className = 'm-cursor'; tagEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(tagEl);
            var follow = function () {
                cx += (gx - cx) * 0.2; cy += (gy - cy) * 0.2;
                tagEl.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
                if (live || Math.abs(gx - cx) + Math.abs(gy - cy) > 0.3) requestAnimationFrame(follow);
            };
            spots.forEach(function (s) {
                s.addEventListener('pointerenter', function (e) {
                    tagEl.textContent = s.hasAttribute('data-zoom') ? 'Agrandir' : 'Voir la fiche';
                    gx = e.clientX + 16; gy = e.clientY + 18;
                    if (!live) { cx = gx; cy = gy; live = true; requestAnimationFrame(follow); }
                    tagEl.classList.add('on');
                });
                s.addEventListener('pointermove', function (e) { gx = Math.min(e.clientX + 16, innerWidth - tagEl.offsetWidth - 8); gy = e.clientY + 18; });
                s.addEventListener('pointerleave', function () { tagEl.classList.remove('on'); live = false; });
                s.addEventListener('click', function () { tagEl.classList.remove('on'); live = false; });
            });
        }
        all('.x-card').forEach(function (c) {
            function side(e) { var r = c.getBoundingClientRect(); c.style.setProperty('--ox', ((e.clientX - r.left) / r.width * 100).toFixed(0) + '%'); }
            c.addEventListener('pointerenter', side); c.addEventListener('pointerleave', side);
        });
    }

    /* ---------- Liste de projets : l'aperçu suit la souris ---------- */
    var rows = all('.e-row[data-img]');
    if (fine && rows.length) {
        var pv = document.createElement('div'), shown = null, px = 0, py = 0, tx = 0, ty = 0, live2 = false, w = 0, h = 0;
        pv.className = 'e-preview'; pv.setAttribute('aria-hidden', 'true'); document.body.appendChild(pv);
        var pics = rows.map(function (r) { var i = new Image(); i.alt = ''; i.decoding = 'async'; i.dataset.src = r.getAttribute('data-img'); pv.appendChild(i); return i; });
        var glide = function () {
            px += (tx - px) * 0.13; py += (ty - py) * 0.13;
            var tilt = Math.max(-5, Math.min(5, (tx - px) * 0.05));
            pv.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px) rotate(' + tilt.toFixed(2) + 'deg)';
            if (live2 || Math.abs(tx - px) + Math.abs(ty - py) > 0.4) requestAnimationFrame(glide);
        };
        var aim = function (e) {
            w = pv.offsetWidth; h = pv.offsetHeight;
            tx = e.clientX + 28 + w > innerWidth - 12 ? e.clientX - w - 28 : e.clientX + 28;
            ty = Math.max(76, Math.min(innerHeight - h - 12, e.clientY - h / 2));
        };
        rows.forEach(function (r, k) {
            r.addEventListener('pointerenter', function (e) {
                pics.forEach(function (i) { if (!i.src) i.src = i.dataset.src; });
                aim(e);
                if (!live2) { if (!pv.classList.contains('on')) { px = tx; py = ty; } live2 = true; requestAnimationFrame(glide); }
                if (shown && shown !== pics[k]) { shown.classList.remove('on'); shown.style.zIndex = 1; }
                shown = pics[k]; shown.style.zIndex = 2; shown.classList.add('on');
                pv.classList.add('on');
            });
            r.addEventListener('pointermove', aim);
        });
        all('.e-list').forEach(function (l) {
            l.addEventListener('pointerleave', function () { pv.classList.remove('on'); live2 = false; if (shown) { shown.classList.remove('on'); shown = null; } });
        });
        addEventListener('scroll', function () { if (live2) { pv.classList.remove('on'); live2 = false; if (shown) { shown.classList.remove('on'); shown = null; } } }, { passive: true });
    }

    /* ---------- Grand titre, mot par mot (sauf s'il arrive déjà d'une carte) ---------- */
    var h1 = document.querySelector('.g-title');
    if (h1 && !h1.children.length && !document.documentElement.classList.contains('titre-pose')) {
        var words = h1.textContent.trim().split(/\s+/);
        h1.textContent = '';
        words.forEach(function (w, k) {
            var o = document.createElement('span'), i = document.createElement('span');
            o.className = 'w'; i.style.setProperty('--k', k); i.textContent = w; o.appendChild(i);
            if (k) h1.appendChild(document.createTextNode(' '));
            h1.appendChild(o);
        });
        h1.classList.add('m-mots');
    }

    /* ---------- Apparitions : uniquement ce qui est sous l'écran ---------- */
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('m-in'); io.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: '0px 0px -8% 0px' });
    /* On surveille le parent quand l'élément est rogné ou déplacé au départ */
    function arm(sel, cls, stagger) {
        all(sel).forEach(function (el) {
            if (el.getBoundingClientRect().top < innerHeight * 0.95) return;
            if (stagger) el.style.setProperty('--n', Array.prototype.indexOf.call(el.parentNode.children, el) % stagger);
            el.classList.add(cls);
            if (cls === 'm-t' || cls === 'm-i') {
                new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { el.classList.add('m-in'); o.disconnect(); } }, { threshold: 0.01, rootMargin: '0px 0px -10% 0px' }).observe(el.parentNode);
            } else io.observe(el);
        });
    }
    arm('.g-h2, .x-h2, .section-title', 'm-t');
    arm('.g-rows > li, .g-rows > div, .g-case, .g-three li', 'm-l', 6);
    arm('.g-maps a, .g-gallery a, .g-solo .g-shot', 'm-i');
    all('.g-maps a, .g-gallery a').forEach(function (a) { a.style.setProperty('--n', Array.prototype.indexOf.call(a.parentNode.parentNode.children, a.parentNode) % 4); });
    /* Pages principales (accueil, BTS, projets) */
    arm('.e-head h2, .e-end h2, .e-proj h2', 'm-t');
    arm('.e-row, .e-skills > div, .e-aside li, .e-split li', 'm-l', 6);
    arm('.e-media, .e-noimg', 'm-i');
    arm('.e-head p, .e-pillar, .e-blocs li, .e-steps > div, .e-split .where, .e-split h3, .e-split p, .e-certs a, .e-blocs h3, .e-end p, .e-end .e-mail, .e-end .e-actions, .e-more:not(.e-links .e-more), .e-links, .e-matrix-wrap, .e-proj .meta, .e-proj p, .e-proj ul, .e-proj .tags', 'm-r', 4);
    arm('.g-prose > p, .g-lead, .g-code, .g-video, .g-empty, .g-next, .g-maps b, .g-maps span, .g-gallery figcaption, .g-scroll, .g-figures > div, .g-solo-text > *, .g-feature-body > *, .g-three h3, .g-actions > .btn', 'm-r', 5);

    /* ---------- Chiffres qui montent ---------- */
    function fr(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    var ready = Promise.race([window.chiffresPrets || Promise.resolve(), new Promise(function (r) { setTimeout(r, 1500); })]);
    all('.g-figures dd, .x-stat b[data-stat]').forEach(function (el) {
        new IntersectionObserver(function (es, o) {
            if (!es[0].isIntersecting) return;
            o.disconnect();
            ready.then(function () {
                var txt = el.textContent, end = parseInt(txt.replace(/\D/g, ''), 10), plus = /\+\s*$/.test(txt) ? '+' : '', t0 = 0;
                if (!(end > 4)) return;
                el.style.minWidth = el.offsetWidth + 'px';
                requestAnimationFrame(function step(t) {
                    t0 = t0 || t;
                    var p = Math.min((t - t0) / 1300, 1), v = Math.round(end * (1 - Math.pow(1 - p, 4)));
                    el.textContent = p < 1 ? fr(v) + plus : txt;
                    if (p < 1) requestAnimationFrame(step);
                });
            });
        }, { threshold: 0.4 }).observe(el);
    });
})();
