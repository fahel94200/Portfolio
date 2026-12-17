/* Agrandissement des captures : tout lien portant data-zoom s'ouvre en plein écran.
   Sans JavaScript, le lien ouvre simplement l'image. */
(function () {
    'use strict';
    var links = Array.prototype.slice.call(document.querySelectorAll('a[data-zoom]'));
    if (!links.length || typeof HTMLDialogElement === 'undefined') return;

    var box = document.createElement('dialog');
    box.className = 'g-zoom';
    box.setAttribute('aria-label', 'Capture agrandie');
    box.innerHTML = '<img alt=""><p></p><button class="x" type="button">Fermer</button>' +
        '<button class="p" type="button" aria-label="Image précédente">&larr;</button>' +
        '<button class="n" type="button" aria-label="Image suivante">&rarr;</button>';
    document.body.appendChild(box);
    var img = box.querySelector('img'), text = box.querySelector('p'), at = 0;

    function show(i) {
        at = (i + links.length) % links.length;
        var thumb = links[at].querySelector('img');
        img.src = links[at].href;
        img.alt = thumb ? thumb.alt : '';
        text.textContent = links[at].getAttribute('data-zoom') || img.alt;
    }
    links.forEach(function (a, i) {
        a.addEventListener('click', function (e) {
            if (e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();
            morph(a.querySelector('img'), function () { show(i); box.showModal(); }, img);
        });
    });
    /* Transition fluide si le navigateur la propose, ouverture directe sinon */
    function morph(from, change, to) {
        if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { change(); return; }
        from.style.viewTransitionName = 'capture';
        var t = document.startViewTransition(function () {
            from.style.viewTransitionName = '';
            change();
            to.style.viewTransitionName = 'capture';
            return to.decode ? Promise.race([to.decode().catch(function () {}), new Promise(function (r) { setTimeout(r, 600); })]) : undefined;
        });
        t.finished.finally(function () { from.style.viewTransitionName = to.style.viewTransitionName = ''; });
    }
    function leave() {
        var thumb = links[at].querySelector('img'), r = thumb.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) { box.close(); return; }
        morph(img, function () { box.close(); }, thumb);
    }
    box.querySelector('.x').addEventListener('click', leave);
    box.addEventListener('cancel', function (e) { e.preventDefault(); leave(); });
    box.querySelector('.p').addEventListener('click', function () { show(at - 1); });
    box.querySelector('.n').addEventListener('click', function () { show(at + 1); });
    box.addEventListener('click', function (e) { if (e.target === img || e.target === box) leave(); });
    box.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') show(at - 1);
        if (e.key === 'ArrowRight') show(at + 1);
    });
    box.addEventListener('close', function () { links[at].focus(); });
})();
