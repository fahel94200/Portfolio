/* Animations et interactions communes — sans dépendance (JavaScript natif) */
(function () {
    'use strict';
    var rootEl = document.documentElement;
    rootEl.classList.add('js');
    /* Entrée du hero : déclenchée ici pour rester fiable partout */
    var ready = function () { rootEl.classList.add('x-ready'); };
    requestAnimationFrame(function () { requestAnimationFrame(ready); });
    setTimeout(ready, 150);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* Barre de progression + état de la navbar */
    var bar = document.createElement('div');
    bar.className = 'x-progress';
    document.body.appendChild(bar);
    var nav = document.querySelector('.navbar');
    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            var h = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0) + ')';
            if (nav) nav.classList.toggle('scrolled', window.scrollY > 30);
            ticking = false;
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Apparition au scroll : éléments marqués + cartes des anciennes pages */
    var auto = document.querySelectorAll(
        '.cv-main-card, .cv-section-card, .cv-profile-card, .project-card-full, .project-preview-card, ' +
        '.veille-card-modern, .source-card, .security-card, .screen-card, .cert-card, .realization-card, ' +
        '.result-card, .stat-box, .chapter, .alternance-card, .contact-info-card, .contact-form-card, .comparison-card'
    );
    auto.forEach(function (el) { el.classList.add('x-auto'); });
    var targets = document.querySelectorAll('[data-reveal], .x-auto');
    if ('IntersectionObserver' in window && !reduce) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('in', 'animate-in');
                io.unobserve(e.target);
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
        targets.forEach(function (el) { io.observe(el); });
    } else {
        targets.forEach(function (el) { el.classList.add('in', 'animate-in'); });
    }
    /* Sécurité : rien ne doit rester invisible */
    setTimeout(function () {
        targets.forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.top < window.innerHeight) el.classList.add('in', 'animate-in');
        });
    }, 1200);

    /* Compteurs */
    var counters = document.querySelectorAll('[data-count]');
    if (counters.length) {
        var run = function (el) {
            var end = parseFloat(el.getAttribute('data-count'));
            var suffix = el.getAttribute('data-suffix') || '';
            if (reduce) { el.textContent = end + suffix; return; }
            var t0 = null, dur = 1500;
            function step(t) {
                if (!t0) t0 = t;
                var p = Math.min((t - t0) / dur, 1);
                var eased = 1 - Math.pow(1 - p, 4);
                el.textContent = Math.round(end * eased) + suffix;
                if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        };
        if ('IntersectionObserver' in window) {
            var co = new IntersectionObserver(function (es) {
                es.forEach(function (e) { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } });
            }, { threshold: 0.5 });
            counters.forEach(function (c) { co.observe(c); });
        } else { counters.forEach(run); }
    }

    /* Texte tapé au clavier */
    var typed = document.querySelector('[data-typed]');
    if (typed) {
        var words = typed.getAttribute('data-typed').split('|');
        if (reduce) { typed.textContent = words[0]; }
        else {
            var wi = 0, ci = 0, del = false;
            (function tick() {
                var w = words[wi];
                ci += del ? -1 : 1;
                typed.textContent = w.slice(0, ci);
                var wait = del ? 28 : 55;
                if (!del && ci === w.length) { del = true; wait = 1700; }
                else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; wait = 280; }
                setTimeout(tick, wait);
            })();
        }
    }

    /* Halo qui suit la souris + inclinaison 3D */
    if (fine && !reduce) {
        document.querySelectorAll('.x-card').forEach(function (card) {
            var tilt = card.hasAttribute('data-tilt');
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                var x = e.clientX - r.left, y = e.clientY - r.top;
                card.style.setProperty('--mx', x + 'px');
                card.style.setProperty('--my', y + 'px');
                if (tilt) {
                    var rx = ((y / r.height) - 0.5) * -7, ry = ((x / r.width) - 0.5) * 7;
                    card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
                }
            });
            card.addEventListener('pointerleave', function () { if (tilt) card.style.transform = ''; });
        });
        /* Boutons magnétiques */
        document.querySelectorAll('[data-magnet]').forEach(function (b) {
            b.addEventListener('pointermove', function (e) {
                var r = b.getBoundingClientRect();
                b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.22 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.3 + 'px)';
            });
            b.addEventListener('pointerleave', function () { b.style.transform = ''; });
        });
    }

    /* Fond du hero : constellation de points reliés */
    var cv = document.querySelector('.x-hero canvas');
    if (cv && !reduce) {
        var ctx = cv.getContext('2d'), W, H, pts = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
        var mouse = { x: -9999, y: -9999 }, visible = true;
        function size() {
            var r = cv.getBoundingClientRect();
            W = r.width; H = r.height;
            cv.width = W * dpr; cv.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var n = Math.min(90, Math.round(W * H / 16000));
            pts = [];
            for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28, r: Math.random() * 1.4 + 0.5 });
        }
        function frame() {
            if (visible) {
                ctx.clearRect(0, 0, W, H);
                for (var i = 0; i < pts.length; i++) {
                    var p = pts[i];
                    p.x += p.vx; p.y += p.vy;
                    if (p.x < 0 || p.x > W) p.vx *= -1;
                    if (p.y < 0 || p.y > H) p.vy *= -1;
                    var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r + (dm < 150 ? 1.2 : 0), 0, 6.283);
                    ctx.fillStyle = dm < 150 ? 'rgba(103,232,249,0.95)' : 'rgba(160,180,220,0.5)';
                    ctx.fill();
                    for (var j = i + 1; j < pts.length; j++) {
                        var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
                        if (d < 130) {
                            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
                            ctx.strokeStyle = 'rgba(129,140,248,' + (0.2 * (1 - d / 130)) + ')';
                            ctx.lineWidth = 1; ctx.stroke();
                        }
                    }
                    if (dm < 170) {
                        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = 'rgba(34,211,238,' + (0.35 * (1 - dm / 170)) + ')';
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(frame);
        }
        size();
        window.addEventListener('resize', size);
        cv.parentElement.addEventListener('pointermove', function (e) {
            var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        });
        cv.parentElement.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
        if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
        frame();
    }

    /* Terminal animé */
    var term = document.querySelector('[data-term]');
    if (term) {
        var lines = JSON.parse(term.getAttribute('data-term'));
        var html = function (n) { return lines.slice(0, n).join('\n'); };
        if (reduce || !('IntersectionObserver' in window)) { term.innerHTML = html(lines.length); }
        else {
            var started = false;
            new IntersectionObserver(function (es, o) {
                if (!es[0].isIntersecting || started) return;
                started = true; o.disconnect();
                var n = 0;
                (function next() {
                    n++; term.innerHTML = html(n) + (n < lines.length ? '<span class="x-caret"></span>' : '');
                    if (n < lines.length) setTimeout(next, 420);
                })();
            }, { threshold: 0.35 }).observe(term);
        }
    }

    /* Parallaxe légère */
    var par = document.querySelectorAll('[data-parallax]');
    if (par.length && !reduce) {
        window.addEventListener('scroll', function () {
            var y = window.scrollY;
            par.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * parseFloat(el.getAttribute('data-parallax'))) + 'px,0)'; });
        }, { passive: true });
    }

    /* Année du pied de page */
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* Mise à l'échelle des aperçus de CV (page A4 rendue en 794 px de large) */
(function () {
    var boxes = document.querySelectorAll('.x-pdf');
    if (!boxes.length) return;
    function fit() { boxes.forEach(function (b) { var f = b.querySelector('iframe'); if (f) f.style.transform = 'scale(' + (b.clientWidth / 794) + ')'; }); }
    fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);
})();
