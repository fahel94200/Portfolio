# Ajouter un jeu au portfolio

Tout est en HTML simple : pas d'installation, pas de compilation. Compter 20 à 30 minutes avec les images prêtes.

## 1. Préparer les images

Créer un dossier `jeux/nom-du-jeu/` (minuscules, tirets, pas d'accent ni d'espace) et y mettre :

| Fichier | Taille conseillée | Usage |
|---|---|---|
| `banniere.webp` | 1600 × 780 | grande image en haut de la fiche et carte sur `jeux.html` |
| `capture-1.webp`, `capture-2.webp`… | 1600 × 900 | galerie |
| `partage.jpg` | 1200 × 630, moins de 300 Ko | aperçu quand le lien est envoyé |
| `video.mp4` + `video.webp` (vignette) | 1280 de large, moins de 10 Mo | facultatif |

Pour convertir en WebP : https://squoosh.app (qualité 80).

## 2. Créer la fiche

1. Copier `modele-jeu.html` et renommer la copie `jeu-nom-du-jeu.html`.
2. Remplacer tout ce qui est écrit EN MAJUSCULES.
3. Remplacer les cadres en pointillés par les vraies images. Le code à copier est en commentaire au-dessus de chaque cadre.
4. En haut du fichier : changer `<title>`, `description`, `og:title`, `og:description`, et l'adresse de `og:image` vers `jeux/nom-du-jeu/partage.jpg`.
5. Supprimer la ligne `<meta name="robots" content="noindex">`.
6. Supprimer les blocs inutiles : chaque bloc commence par `<div class="g-block">`.

## 3. L'ajouter à la page « Projets personnels »

Le site est centré sur le BTS : les jeux restent discrets. Dans `jeux.html`, section « Les jeux, en bref », deux possibilités.

Pour un jeu qui a sa fiche, ajouter une carte dans `<div class="g-pair">` (les cartes se rangent deux par deux) :

```html
<a class="g-card" href="jeu-nom-du-jeu.html">
    <span class="g-shot"><img src="jeux/nom-du-jeu/banniere.webp" width="1600" height="780" alt="Décrire l'image" loading="lazy"></span>
    <h3>Nom du jeu</h3>
    <p>Le jeu en une phrase.</p>
    <p class="g-meta"><span data-stat="nom-du-jeu.visites">0</span> visites au <span data-stat-date>JOUR MOIS ANNÉE</span></p>
</a>
```

Pour un jeu sans fiche, ajouter seulement une ligne dans la petite liste qui suit (`<dl class="e-skills e-mini">`) :

```html
<div><dt>Nom du jeu</dt><dd>Le genre. Publié, <span data-stat="nom-du-jeu.visites">0</span> visites.</dd></div>
```

L'accueil (`index.html`) ne montre pas les jeux un par un : rien à y changer.

## 4. Suivre les chiffres du nouveau jeu

Les visites et les favoris se mettent à jour seuls, chaque matin. Il suffit de déclarer le jeu dans `jeux/chiffres.json`, en ajoutant une ligne (attention à la virgule à la fin de la ligne précédente) :

```json
"nom-du-jeu": { "nom": "Nom du jeu", "placeId": 1234567890, "visites": 0, "favoris": 0 }
```

`placeId` est le numéro dans l'adresse du jeu : `roblox.com/games/`**`1234567890`**`/…`

Dans les pages, `data-stat="nom-du-jeu.visites"` ou `data-stat="nom-du-jeu.favoris"` affiche le chiffre, et `data-stat-date` la date du relevé. Le nom doit être le même que dans `chiffres.json`.

- Mettre à jour tout de suite : sur GitHub, onglet **Actions** > **Chiffres Roblox** > **Run workflow**.
- Si Roblox ne répond pas, rien ne change : le site garde les derniers chiffres et leur date.
- La tâche enregistre un fichier sur GitHub. Avant de travailler sur la copie du PC, récupérer ces changements avec `git pull`.

## 5. Compléter une fiche existante

| À ajouter | Où |
|---|---|
| Une mise à jour | bloc « Historique » : copier une ligne `<div><dt>date</dt><dd>texte</dd></div>` |
| Un retour de joueur | bloc « Retours des joueurs » : remplacer le cadre `g-empty`, avec la date et la source |
| Une capture | `<div class="g-gallery">` : copier un bloc `<figure>` |
| Une vidéo | copier un bloc `<figure class="g-video">` |

## 6. Vérifier puis publier

1. Ouvrir la page dans un navigateur, puis la réduire à la largeur d'un téléphone.
2. Cliquer sur chaque lien et chaque image.
3. Envoyer les fichiers sur GitHub. Le site est à jour en une ou deux minutes.

Si un changement de style n'apparaît pas, augmenter le numéro après `?v=` dans la ligne `jeux.css?v=jeux1`.

**Règle à garder :** aucun chiffre, avis ou partenariat qui ne puisse être vérifié.
