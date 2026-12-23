/* Transitions entre les pages (View Transitions du navigateur, sans bibliothèque).
   Chargé dans <head> : il doit être prêt avant le premier affichage.
   - menu : la page suivante se pose sur l'ancienne, dans le sens du menu
   - jeu : l'image et le titre de la carte deviennent ceux de la fiche, et inversement
   Navigateur non compatible : la page s'ouvre normalement. */
(function () {
    'use strict';
    var root = document.documentElement;
    if (!('onpagereveal' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* Laissé par la page précédente : '' (menu), '1' (image du jeu), '2' (image et titre) */
    var trip = '';
    try { trip = sessionStorage.getItem('vt') || ''; sessionStorage.removeItem('vt'); } catch (x) {}
    if (trip === '2') root.classList.add('titre-pose');
    addEventListener('pageshow', function (e) { if (e.persisted) { try { trip = sessionStorage.getItem('vt') || ''; sessionStorage.removeItem('vt'); } catch (x) {} } });

    /* Place de chaque page, pour connaître le sens du mouvement */
    var ORDER = { index: 0, bts: 1, projets: 2, certification: 2.5, maquette: 2.5, siciles: 2.5, ecole: 2.5, experiencePro: 3, securite: 3.5, stageimg: 3.5, explication: 3.5, 'cours-docker-migration': 3.5, veille: 4, derouler: 4.5, sourcesSupplementaire: 4.5, cv: 5, jeux: 6, contact: 7 };
    function name(url) { try { return new URL(url).pathname.split('/').pop().replace('.html', '') || 'index'; } catch (e) { return 'index'; } }
    function place(n) { return n in ORDER ? ORDER[n] : (n.indexOf('jeu-') === 0 ? 6.5 : 1); }
    function seen(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 60 && r.top < innerHeight - 40; }

    /* L'image et le titre qui voyagent : ceux de la carte (liste) ou ceux de la fiche */
    function pair(here, other) {
        if (here.indexOf('jeu-') === 0) return [document.querySelector('.g-banner img'), document.querySelector('.g-title')];
        var card = document.querySelector('a.g-feature[href^="' + other + '.html"], a.g-card[href^="' + other + '.html"]');
        return card ? [card.querySelector('.g-shot'), card.querySelector('.g-feature-name, .g-solo-name, h3')] : [];
    }
    function tag(els, title) {
        if (!seen(els[0])) return '';
        els[0].style.viewTransitionName = 'jeu-image';
        if (!title || !seen(els[1])) return '1';
        els[1].style.viewTransitionName = 'jeu-titre';
        return '2';
    }
    function clean(els, cls) {
        els.forEach(function (e) { if (e) e.style.viewTransitionName = ''; });
        root.classList.remove('vt', cls);
    }
    function between(a, b) { return (a.indexOf('jeu-') === 0) !== (b.indexOf('jeu-') === 0) && /^(index|jeux|jeu-)/.test(a) && /^(index|jeux|jeu-)/.test(b); }

    addEventListener('pageswap', function (e) {
        if (!e.viewTransition || !e.activation) return;
        var here = name(location.href), next = name(e.activation.entry.url), els = [], game = '';
        if (between(here, next)) { els = pair(here, next); game = els.length ? tag(els, true) : ''; }
        try { sessionStorage.setItem('vt', game); } catch (x) {}
        root.classList.add('vt');
        e.viewTransition.finished.finally(function () { clean(els, 'vt'); });
    });

    addEventListener('pagereveal', function (e) {
        if (!e.viewTransition) return;
        var here = name(location.href), act = window.navigation && navigation.activation;
        var from = name(act && act.from ? act.from.url : document.referrer), els = [], game = trip;
        trip = '';
        if (!game) { try { game = sessionStorage.getItem('vt') || ''; sessionStorage.removeItem('vt'); } catch (x) {} }
        if (game && between(here, from)) { els = pair(here, from); tag(els, game === '2'); }
        var cls = game ? 'vt-jeu' : place(here) >= place(from) ? 'vt-avant' : 'vt-arriere';
        root.classList.add('vt', cls);
        root.classList.add('arrive');
        if (cls === 'vt-arriere') root.classList.add('retour');
        e.viewTransition.finished.finally(function () { clean(els, cls); });
    });
})();
