/* Chiffres Roblox : jeux/chiffres.json est mis à jour chaque jour par une tâche GitHub.
   data-stat="cle-du-jeu.visites" | "cle-du-jeu.favoris" | "total" ; data-stat-date pour la date.
   Si le fichier ne répond pas, la page garde les chiffres et la date écrits dans le HTML. */
(function () {
    'use strict';
    var spots = document.querySelectorAll('[data-stat], [data-stat-date]');
    if (!spots.length || !window.fetch) return;
    function ok(n) { return typeof n === 'number' && isFinite(n) && n >= 0; }
    function fr(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }

    window.chiffresPrets = fetch('jeux/chiffres.json', { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
    }).then(function (d) {
        var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date);
        if (!p) return;
        var mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
        var date = (+p[3] === 1 ? '1er' : +p[3]) + ' ' + mois[+p[2] - 1] + ' ' + p[1];
        var total = 0, texts = [];
        Object.keys(d.jeux).forEach(function (k) { total += d.jeux[k].visites; });
        /* Tout est calculé avant d'écrire : un chiffre et sa date changent ensemble, ou pas du tout. */
        for (var i = 0; i < spots.length; i++) {
            if (spots[i].hasAttribute('data-stat-date')) { texts.push(date); continue; }
            var key = spots[i].getAttribute('data-stat').split('.');
            var n = key[0] === 'total' ? Math.floor(total / 1000) * 1000 : d.jeux[key[0]] && d.jeux[key[0]][key[1]];
            if (!ok(n)) return;
            texts.push(fr(n) + (key[0] === 'total' ? '+' : ''));
        }
        for (var j = 0; j < spots.length; j++) spots[j].textContent = texts[j];
    }).catch(function () {});
})();
