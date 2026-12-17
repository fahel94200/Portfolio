"""Relève les visites et favoris publics des jeux Roblox et met à jour jeux/chiffres.json.

Les jeux suivis sont ceux du fichier : pour en ajouter un, y ajouter une ligne avec son placeId
(le numéro dans l'adresse du jeu). En cas de réponse absente ou douteuse, rien n'est écrit :
le site garde les derniers chiffres corrects.
"""
import json
import sys
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[2] / "jeux" / "chiffres.json"


def lire(url):
    for essai in range(4):
        try:
            demande = urllib.request.Request(url, headers={"User-Agent": "portfolio-stats"})
            with urllib.request.urlopen(demande, timeout=30) as reponse:
                return json.load(reponse)
        except Exception as erreur:
            print(f"essai {essai + 1} : {erreur}")
            if essai == 3:
                raise
            time.sleep(5 * (essai + 1))


def main():
    donnees = json.loads(FICHIER.read_text(encoding="utf-8"))
    jeux = donnees["jeux"]

    univers = {}
    for cle, jeu in jeux.items():
        identifiant = lire(f"https://apis.roblox.com/universes/v1/places/{int(jeu['placeId'])}/universe").get("universeId")
        if not identifiant:
            sys.exit(f"Jeu introuvable : {cle}. Rien n'est modifié.")
        univers[identifiant] = cle

    recus = lire("https://games.roblox.com/v1/games?universeIds=" + ",".join(map(str, univers)))["data"]
    releves = {univers[r["id"]]: (r["visits"], r["favoritedCount"]) for r in recus if r["id"] in univers}

    change = False
    for cle, jeu in jeux.items():
        if cle not in releves:
            sys.exit(f"Aucune réponse pour {cle}. Rien n'est modifié.")
        visites, favoris = releves[cle]
        # Roblox peut corriger légèrement un compteur ; une chute de plus de 20 % signale une réponse erronée.
        if not isinstance(visites, int) or not isinstance(favoris, int) or visites < 0.8 * jeu.get("visites", 0) or favoris < 0:
            sys.exit(f"Chiffres douteux pour {cle} : {visites} visites, {favoris} favoris. Rien n'est modifié.")
        if (visites, favoris) != (jeu.get("visites"), jeu.get("favoris")):
            change = True
            print(f"{cle} : {jeu.get('visites')} -> {visites} visites, {favoris} favoris")
        jeu["visites"], jeu["favoris"] = visites, favoris

    if not change:
        print("Aucun changement.")
        return

    donnees["date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    lignes = [f"    {json.dumps(c)}: {{ " + ", ".join(f"{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}" for k, v in j.items()) + " }" for c, j in jeux.items()]
    texte = "{\n  \"date\": " + json.dumps(donnees["date"]) + ",\n  \"jeux\": {\n" + ",\n".join(lignes) + "\n  }\n}\n"
    json.loads(texte)
    FICHIER.write_text(texte, encoding="utf-8", newline="\n")


main()
