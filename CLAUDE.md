# Carnet de voyage Thaïlande : consignes pour Claude

App web pour téléphone (PWA), en français, pour un voyage en famille en Thaïlande, du 10 au 20 décembre 2026 : Khao Sok → Railay → Koh Yao Yai → Phuket (Nai Yang). Vols Air France AF156 / AF157, Paris CDG ⇄ Phuket.

- En ligne : https://vincetheprincex.github.io/Thailande-Caro/ (GitHub Pages, branche `main`, dossier racine).
- Les voyageurs lisent l'app. Seules les personnes qui ont accès au dépôt la modifient, en demandant les changements à Claude.
- Réponds en français.

## Message pour le Claude de Mathilde (6 décembre)

Vincent modifie aussi l'app, avec son propre Claude. Le 6 décembre, il a ajouté par-dessus ton travail du 5 (météo, bingo, illustration du départ…) les détails de l'e-mail du Magical Mountain View Resort : porte 2 et WhatsApp du chauffeur le 11, entrée du parc à 340 THB le 12, `VERSION` passée à `v22`. Rien de ton travail n'a été retiré.

Pour ne pas vous écraser mutuellement :
- **Au début de chaque nouvelle demande, faire `git pull`**, même si la session est déjà ouverte : une session ouverte la veille garde la copie de la veille.
- Publier sur `main` (c'est la branche que sert GitHub Pages), jamais avec `--force`. Si le push est refusé, `git pull --rebase`, vérifier que le résultat garde les deux versions, puis relancer le push.
- `VERSION` dans `sw.js` : partir de la valeur actuelle après le pull et ajouter 1.

## Fichiers

- `data.js` : **tout le contenu** (étapes, programme jour par jour, réservations, À faire, infos pratiques, heure de décollage pour le décompte de l'accueil). C'est presque toujours le seul fichier à modifier.
- `index.html`, `styles.css`, `app.js` : structure, design et logique. Un seul pays (`paysDe()` renvoie toujours `"thailande"`) : le code vient d'un carnet Japon & Thaïlande qui avait un bouton pour changer de pays.
- `sw.js` : mode hors-ligne. Les fichiers de `SHELL` doivent tous exister, sinon le mode hors-ligne ne s'installe pas.
- `img/` : photos des étapes, `icons/` : icône de l'app (photo de Railay), `img/apercu.jpg` : aperçu du lien (1200 × 630).

## Publier une modification

Deux personnes modifient l'app (Vincent et Mathilde), chacune avec son Claude.

0. **Avant toute modification : `git pull`**, pour partir de la dernière version publiée. Si `git push` est refusé, faire `git pull --rebase` puis relancer le push : ne jamais écraser le travail de l'autre (pas de `--force`).
1. Modifier `data.js` (ou un autre fichier).
2. **Augmenter `VERSION` dans `sw.js`** (valeur actuelle + 1, par exemple `"v22"` → `"v23"`) : sinon les téléphones gardent l'ancienne version en cache.
3. Vérifier en local : `python -m http.server 8791`, puis http://localhost:8791 en taille téléphone.
4. `git commit` puis `git push` : le site est à jour 1 à 2 minutes plus tard.

## Règles de contenu

- **Le site est public** : prénoms seulement, jamais de nom de famille, d'e-mail, de numéro de passeport, de carte bancaire ni de code. Pour une référence de réservation, ne garder que la fin (`•••8107`).
- Dates au format `"AAAA-MM-JJ"`, heures `"HH:MM"`, en heure locale.
- Ce qui n'est pas encore réservé (transferts, bateaux, excursions) va dans `aFaire`. Les questions à trancher vont dans `aVerifier`. Une fois réglé, supprimer le point ou mettre `fait: true` : il disparaît de l'app.
- Rappels en haut de toutes les pages : `rappels` (data.js), affichés entre `du` et `au`, et retirés dès que la tâche liée (`tache`) passe à `fait: true`.
- Notes de 0 à 5 étoiles (sans commentaire) sur toutes les activités, repas et hôtels, visibles dès avant le voyage : gardées seulement sur le téléphone de chacun (localStorage), partageables depuis l'onglet Infos. Pour noter un restaurant, l'ajouter dans `jours` avec `type: "repas"`.
- Météo : lue en direct sur l'API gratuite Open-Meteo (sans clé) pour les coordonnées `gps` de chaque étape, au plus toutes les 3 h, gardée sur le téléphone pour le hors-ligne. Affichée tout en bas de l'accueil (« Météo des étapes ») et en haut de chaque jour du programme. Rien à mettre à jour à la main.
- Check-list « Formalités » à cocher : liste `valise` (data.js : TDAC et enregistrements des vols), cochée sur le téléphone de chacun (onglet À faire).
- Liste de valise (onglet À faire, entre les Formalités et le Bingo) : liste `bagages` (data.js), objets regroupés par thème (`groupe` avec un emoji). Chacun coche sur son téléphone (localStorage) : un objet coché disparaît de la liste et passe dans « Déjà dans la valise », d'où on peut le remettre.
- Bingo des saveurs (onglet À faire, sous les Formalités) : spécialités thaïes uniquement, liste `bingo` de 16 plats/boissons (data.js), grille 4 × 4 cochée sur le téléphone de chacun ; lignes, colonnes et diagonales font « Bingo ».
- Carte du parcours : `departCarte` (data.js) = aéroport de Phuket en n° 1, les étapes sont numérotées ensuite (Khao Sok 2 … Nai Yang 5).
- Coucher du soleil : calculé dans l'app à partir des coordonnées `gps` des étapes (en haut de chaque jour et sur les cartes des étapes) : ne pas écrire d'heure à la main dans les notes.
- Ne pas multiplier les ⚠️ : seulement pour un vrai risque (rater un vol ou un bateau, mauvais aéroport, enregistrement qui ferme). Une petite marge sur un horaire n'en mérite pas.
- Quand une réservation arrive (capture d'écran, e-mail), mettre à jour à la fois le programme du jour (`jours`), la réservation (`reservations`) et retirer la tâche correspondante de `aFaire`.

## Photos

- Photos des étapes : licences libres uniquement, avec le crédit dans `infos.thailande.credits` (onglet Infos) et dans le README. Bonne source : l'API Openverse (`api.openverse.org`) qui donne des photos Flickr en CC BY / CC BY-SA. Wikimedia Commons limite fortement les téléchargements (erreur 429, attendre 10 min) : une photo à la fois, avec des pauses. Unsplash bloque les scripts.
- Un jour du programme peut avoir sa propre image (`photo` dans `jours`) : le 10 décembre utilise `img/depart.svg`, une illustration d'avion dessinée pour le carnet.
- Le carnet photo a été retiré de l'app (décembre 2026), ainsi que la ligne des prénoms sur l'accueil : ne pas les remettre sans qu'on le demande.
- Aucun prénom de voyageur ni « les parents » dans le contenu de l'app (même pour une pancarte de chauffeur : écrire « à notre nom »), ni dans le dépôt, l'app ou l'image d'aperçu du lien (`img/apercu.jpg`, refaite sans prénoms ; changer `?v=` dans la balise og:image de index.html quand on la refait).
