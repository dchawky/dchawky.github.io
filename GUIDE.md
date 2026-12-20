# Navai's Portfolio — 3D Character Artist

Site 100 % statique (HTML / CSS / JS). Aucune installation, aucun build : ça se publie tel quel sur GitHub Pages.

## 1. Remplacer ton ancien site

Dans ton dépôt GitHub, supprime l'ancien `index.html` et copie à la place **tout le contenu de ce dossier** :

```
index.html
css/style.css
js/main.js       ← la logique (tu n'y touches presque jamais)
js/data.js       ← TON CONTENU (c'est ici que tu modifies tout)
js/gsap.min.js   ← librairie d'animation (incluse, fonctionne hors-ligne)
fonts/Fidalga-Regular.ttf
videos/          ← tes vidéos de fond
images/          ← tes images
vampire.glb      ← ton modèle 3D (laisse-le à la racine, ou change le chemin dans data.js)
```

## 2. Tester dans Visual Studio Code

Ne double-clique pas sur `index.html` (les vidéos et modules sont bloqués en `file://`).
Installe l'extension **Live Server**, clic droit sur `index.html` → *Open with Live Server*.
La page se recharge toute seule à chaque enregistrement.

## 3. Ajouter ton contenu : tout est dans `js/data.js`

- **Identité** : nom, email, réseaux, pastille « Open to work ».
- **Vidéos de fond** (`videos`) : l'accueil alterne entre les vidéos listées dans `home` (toutes les ~9 s, avec fondu). Au survol ou à l'ouverture d'une section, c'est la vidéo de la section qui passe ; une section à `null` garde celle de l'accueil.
  Déjà branchées : `character.mp4` (ton guépard) et `jam.mp4` (The Chronos Weaver), compressées pour le web (sans son, 960 ou 854 px de large).
  Conseils pour en ajouter : mp4 H.264, sans son, 5 à 35 s, moins de 5 Mo. Le site les assombrit lui-même.
- **Chaque section** (Character, Enviro, Print, Jam) a une liste `items`. Un item peut avoir :
  `model: 'vampire.glb'` (viewer 3D), `video: 'videos/x.mp4'` (joue au survol) ou `image: 'images/x.jpg'` (clic = plein écran).

## 3 bis. Les visuels de l'accueil (dossier `images/`)

| Fichier | Rôle |
|---|---|
| `star.png` | L'étoile de l'intro (carré transparent ~512 px). Remplace-la par ton fichier pour en changer, rien d'autre à toucher. Actuellement : ton étoile jaune à l'ombre rouge (l'ombre est dans l'image). |
| `portrait.webp` | Ton illustration au centre (clic = section Me). |
| `title-3d.webp`, `title-artist.webp` | « 3D » et « ARTIST », deux calques qui flottent, bougent avec la souris et « glitchent » de temps en temps. |
| `title-me.webp` | « ME? » : remplace « 3D ARTIST » quand le curseur passe sur le portrait. |

Les positions de « 3D » et « ARTIST » sur le portrait sont dans `PORTRAIT` (haut de `js/main.js`). Si tu changes l'illustration, envoie-moi les nouveaux PNG et je recalcule ces valeurs.

## 4. À savoir

- **La police Fidalga n'a que des MAJUSCULES, pas de chiffres ni d'accents minuscules** : le CSS met les titres en majuscules, et les chiffres retombent automatiquement sur la police « Patrick Hand ». Son apostrophe est une petite étoile : c'est elle que ton étoile rebondissante vient remplacer dans « NAVAI'S ».
- Les titres sont en Fidalga, les petits textes « écrits à la main » en Patrick Hand, les paragraphes en Space Grotesk (Google Fonts, chargées en ligne).
- Palette : Golden Sand `#E3D473`, Tomato Jam `#D72E2E`, Pine Teal `#0E5047`, Dark Amethyst `#22153C`, Onyx `#000F08` (variables en haut de `css/style.css`). Quelques variantes plus claires (violet, vert, orange) servent uniquement aux accents sur fond sombre, pour rester lisibles.
- L'intro : écran noir, l'étoile rebondit, gonfle puis explose (flash, anneaux et étincelles de ta palette), les couleurs et les vidéos se déploient depuis elle, le titre s'écrit et l'étoile se pose dans l'apostrophe. Un clic pendant l'intro l'accélère ; elle est sautée si tu ouvres directement `#jam`, `#me`…, ou si le système demande moins de mouvement.
- Accessibilité : navigation clavier, Échap pour revenir, bouton « Pause animations », animations réduites si le système le demande.
- Les sections ont une adresse (`ton-site/#character`, `#jam`…) : le bouton retour du navigateur fonctionne.

## 5. Publier (GitHub Pages)

Dépôt GitHub → *Settings* → *Pages* → *Deploy from a branch* → branche `main`, dossier `/ (root)`.
