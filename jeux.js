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
            show(i);
            box.showModal();
        });
    });
    box.querySelector('.x').addEventListener('click', function () { box.close(); });
    box.querySelector('.p').addEventListener('click', function () { show(at - 1); });
    box.querySelector('.n').addEventListener('click', function () { show(at + 1); });
    box.addEventListener('click', function (e) { if (e.target === img || e.target === box) box.close(); });
    box.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') show(at - 1);
        if (e.key === 'ArrowRight') show(at + 1);
    });
    box.addEventListener('close', function () { links[at].focus(); });
})();
