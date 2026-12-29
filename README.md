# Socle UI

Design system Angular partagé entre mes applications, publié sur npm sous le
nom `@brice150/socle-ui` : composants accessibles, jetons, thèmes clair et sombre.

**Storybook en ligne : https://brice150.github.io/Socle-UI/** (publié à
chaque push sur `main`).

## Développer

```bash
npm install
npm start          # Storybook sur http://localhost:6006
npm test           # tests unitaires
npm run lint
npm run build      # paquet dans dist/socle-ui
npm run pack       # archive dist/brice150-socle-ui-<version>.tgz
```

## Installer dans une application

```bash
npm install @brice150/socle-ui
```

Paquet sur npm : https://www.npmjs.com/package/@brice150/socle-ui. Une archive
locale (`npm run pack`) s'installe aussi avec
`npm install ./vendor/brice150-socle-ui-<version>.tgz`, pour essayer une
version avant de la publier.

```css
/* styles.css */
@import '@brice150/socle-ui/styles/fonts.css'; /* facultatif */
@import '@brice150/socle-ui/styles/tokens.css';
@import '@brice150/socle-ui/styles/base.css';
@import '@brice150/socle-ui/styles/primitives.css';
```

```ts
import { ButtonComponent } from '@brice150/socle-ui/button';
```

Les icônes viennent de [Boxicons](https://boxicons.com) : l'application charge
sa feuille de style. Si elle n'en garde qu'un sous-ensemble, il faut aussi lire
les icônes de `node_modules/@brice150/socle-ui/fesm2022`.

Pour `ui-geo-map`, copier les formes des pays dans les assets
(`angular.json`) :

```json
{
  "glob": "**/*",
  "input": "node_modules/@brice150/socle-ui/assets/data",
  "output": "assets/data"
}
```

## Organisation

Chaque composant et chaque directive a son dossier dans `projects/socle-ui`, et
son propre point d'entrée : une page ne charge que ce qu'elle utilise.

| Import                          | Contenu                                                        |
| ------------------------------- | -------------------------------------------------------------- |
| `@brice150/socle-ui`            | Points de branchement (`UI_ASSISTANT`, `UI_CONFIRM`…)          |
| `@brice150/socle-ui/button`…    | Un composant, préfixe `ui-`                                    |
| `@brice150/socle-ui/tooltip`…   | Une directive, préfixe `ui`                                    |
| `@brice150/socle-ui/form-field` | Socle commun des champs (`UiFormField`)                        |
| `@brice150/socle-ui/pipes`      | Pipes de mise en forme (`truncate`, `localeString`)            |
| `@brice150/socle-ui/utils`      | Utilitaires sans dépendance (dates, couches, thème, couleurs…) |
| `@brice150/socle-ui/styles/*`   | `tokens.css`, `base.css`, `primitives.css`, `fonts.css`        |

Pour ajouter un composant : un dossier avec ses fichiers, un `index.ts` qui les
exporte et un `ng-package.json` copié d'un dossier voisin. D'un dossier à
l'autre, importer par le nom du paquet, jamais par chemin relatif.

Côté composants, la bibliothèque couvre :

- les saisies : texte sur une ligne (`ui-input`), sur plusieurs lignes
  (`ui-textarea`), nombres (`ui-number`), listes simples et multiples avec recherche,
  dates, heures, notes, cases à cocher, interrupteurs, boutons radio,
  curseur, quantité (−/+), envoi de fichiers et d'images par glisser-déposer ;
- les actions : boutons (`button[uiButton]`, état de chargement), copie dans
  le presse-papiers, puces sélectionnables ou supprimables ;
- la navigation : palette de commandes (`ui-command-palette`, Ctrl K),
  fil d'Ariane, onglets de contenu (`ui-tabs`) et de pages
  (`ui-tab-bar`), rail, page de réglages (`ui-settings-layout`), pagination,
  menus, étapes de parcours, lien
  d'évitement ;
- les retours : messages en ligne (`ui-alert`), barre de progression,
  indicateur de chargement, info-bulles (`uiTooltip`), squelettes, états
  vides ;
- les volets et modales (tailles small à full, largeur libre, côté du volet),
  les filtres (volet, puces, sections, plages de dates), les tableaux de
  données (tri, sélection, ligne cliquable, en-tête collant, mode dense),
  les graphiques (anneau, barres, courbe, anneau de progression, carte de
  chaleur d'activité, légende) et la carte du monde.

Les champs acceptent une entrée `width` (ou le jeton `--ui-control-width`).

## États des composants

Les états se déclarent de la même façon partout ; la story
« Saisie / États des champs » les montre tous côte à côte.

### Champs de formulaire

Tous les champs (`ui-input`, `ui-textarea`, `ui-number`, `ui-select`, `ui-multi-select`,
`ui-autocomplete`, `ui-date`, `ui-time`, `ui-quantity`,
`ui-slider`, `ui-rating`, `ui-checkbox`, `ui-switch`, `ui-radio-group`,
`ui-file-upload`) héritent de `UiFormField` et exposent :

| Entrée      | Effet                                                                             |
| ----------- | --------------------------------------------------------------------------------- |
| `label`     | Libellé visible relié au champ (`legend` pour `ui-radio-group`)                   |
| `hideLabel` | Garde le libellé pour les lecteurs d'écran seulement (champs à libellé au-dessus) |
| `hint`      | Aide sous le champ                                                                |
| `error`     | Message d'erreur : remplace l'aide, colore le champ, pose `aria-invalid`          |
| `disabled`  | Désactive le champ ; `control.disable()` d'un formulaire réactif a le même effet  |

`ui-input` et `ui-textarea` acceptent aussi `minLength` et `maxLength`,
`ui-number` `min` et `max` : le formulaire reçoit les erreurs d'Angular
(`minlength`, `max`…) et le champ quitté affiche son message, `error` restant
prioritaire. `ui-autocomplete` accepte `maxLength`.
`ui-input` vérifie aussi le format des types `email` et `url`, et un `pattern`
facultatif (message : `patternMessage`).

Avec Signal Forms, les champs se branchent sur `[formField]`. Les règles
(`required`, `minLength`, `min`, `max`, `pattern`…) se déclarent de préférence
dans le schéma : les bornes (`[min]`, `[max]`) ne se lient pas à côté de
`[formField]`. Une date, stockée en texte, se borne par `[minDate]` et
`[maxDate]` de `ui-date`. Les limites vérifiées par un champ remontent aussi au
formulaire, avec les noms d'Angular (`minlength`, `maxlength`…), à côté de
celles du schéma (`minLength`, `maxLength`…).

L'aide et l'erreur sont reliées au contrôle par `aria-describedby`. Pour une
case à cocher, un interrupteur ou un envoi de fichiers, l'aide décrit
l'option et reste affichée avec l'erreur.

```html
<ui-select
  label="Catégorie"
  [options]="categories"
  formControlName="category"
  [error]="form.controls.category.invalid ? 'Choisissez une catégorie' : ''"
/>
```

### Données : chargement et vide

| Composant          | Chargement (`loading`)                       | Vide (`emptyText`)          |
| ------------------ | -------------------------------------------- | --------------------------- |
| `ui-data-table`    | En-têtes + lignes squelettes (`loadingRows`) | Encadré vide (`ui-empty`)   |
| `ui-spark-bars`    | Squelette à la hauteur du graphique          | Encadré vide                |
| `ui-donut-chart`   | Anneau qui pulse                             | Texte au centre de l'anneau |
| `ui-stat-card`     | Squelette à la place de la valeur            | —                           |
| `ui-release-notes` | —                                            | Encadré vide                |

Pendant un chargement, la zone porte `aria-busy="true"` et un texte
« Chargement… » est annoncé. `ui-geo-map` affiche seule un message pendant le
chargement des formes des pays, puis « La carte n'a pas pu être chargée » si
le fichier est introuvable (voir `UI_WORLD_MAP_URL`).

### Filtres à plusieurs valeurs

Plusieurs valeurs d'une même catégorie se combinent en « OU ». La puce du
volet de filtres affiche la première suivie de « +N » (« Pro +1 ») et la liste
complète au survol ; un clic rouvre ses choix, sa croix retire la catégorie.
Pour l'espace de la page, passer `spaces` (plusieurs espaces) au lieu de
`space` (un seul) à `FilterDraft` :

```ts
new FilterDraft<Filters>({
  // …
  spaces: {
    read: () => this.spaces(), // string[] ; vide = tous
    write: (spaces) => this.spaces.set(spaces),
    icon: (space) => SPACE_ICONS[space],
  },
});
```

## Thème

### Clair et sombre

Chaque couleur est déclarée une seule fois avec `light-dark(clair, sombre)`.
Le thème suit `color-scheme`, piloté par l'attribut `data-theme` :

- `data-theme="dark"` ou `"light"` sur `<html>` force un thème ;
- sans attribut, le thème suit le système ;
- `data-ui-theme` sur un autre élément thématise son sous-arbre (aperçu sombre).
  Ce n'est pas `data-theme`, déjà posé par ngx-sonner sur ses notifications.

`applyThemeMode(document, 'system' | 'light' | 'dark')` (`utils/theme-mode.ts`)
résout le mode « système » et pose l'attribut. Pour éviter un flash au
chargement, l'application pose le même attribut dans un script de `index.html`.

### Trois couches de jetons

1. **Marque** : `--primary`, `--secondary`, `--accent-color`, `--font-sans`,
   `--font-display`. C'est en général tout ce qu'une application redéclare.
   `--secondary` peut valoir `light-dark(…)` ; `--primary` et `--accent-color`
   restent une seule couleur, car `--accent` en est dérivée (luminosité bornée
   pour un contraste de 4,5:1 dans les deux thèmes, `--text-on-accent` blanc
   en clair et foncé en sombre). Ne pas redéfinir `--accent` directement.
2. **Sémantique** : surfaces, textes, bordures, états (`--success`…), rayons,
   ombres, espacements, hauteurs de contrôle. Les composants n'utilisent que
   ceux-ci ; une application peut aussi en redéfinir.
3. **Composants** : les primitives lisent d'abord un jeton facultatif
   `--ui-<composant>-<propriété>` avant le jeton sémantique : `--ui-card-radius`,
   `--ui-card-padding`, `--ui-btn-height`, `--ui-btn-radius`,
   `--ui-btn-primary-bg`, `--ui-control-radius`, `--ui-chip-radius`,
   `--ui-overlay-radius`, `--ui-checkbox-font-size`, `--ui-checkbox-color`,
   `--ui-switch-font-size`, `--ui-switch-color`…

Exemple de thème d'application (couleurs ambre de GAME TIME, boutons plus
arrondis) :

```css
:root {
  --primary: light-dark(#d97706, #f59e0b);
  --secondary: light-dark(#ea580c, #fb923c);
  --text-on-accent: light-dark(#ffffff, #2a1c05);
  --surface-sunken: light-dark(#fbf7ef, #12100b);
  --surface: light-dark(#ffffff, #1a160e);

  --ui-btn-radius: 999px;
  --ui-card-radius: 22px;
}
```

## Branchements

`src/config.ts` déclare ce que la bibliothèque attend de l'application, sans
l'importer :

- `UI_ASSISTANT` (facultatif) : nom et envoi d'une demande à l'assistant.
  Absent, les actions « Laisser … commencer » des états vides et des menus
  disparaissent.
- `UI_CONFIRM` : confirmation avant de perdre une saisie. Par défaut, la boîte
  native du navigateur.
- `UI_COUNTRY_NAME` : nom d'un pays depuis son code numérique, pour les
  infobulles de `ui-geo-map`. Par défaut, aucun nom.
- `UI_WORLD_MAP_URL` : adresse des formes de pays de `ui-geo-map`
  (`/assets/data/world-map.json` par défaut).

Les panneaux inscrivent leurs saisies en cours dans `utils/unsaved-changes.ts` ;
la garde de route de l'application s'en sert.

## Accessibilité (RGAA)

- Focus visible partout (`:focus-visible`, jetons `--focus-outline`,
  `--focus-offset`) et cible tactile de 44 px (`--tap-target`).
- Dialogues (`ui-modal`, `ui-side-panel`) : `aria-modal`, focus piégé puis
  rendu, nom accessible relié au titre (`aria-labelledby`), Échap pour fermer.
- `ui-menu` : motif ARIA « menu » (focus sur la première entrée, flèches,
  Début/Fin, Échap rend le focus au bouton).
- `ui-segmented` : groupe de boutons radio (`radiogroup`), une seule option
  atteinte par Tab, flèches pour changer, nom via l'entrée `label`.
- Graphiques : alternative textuelle (`ui-donut-chart` décrit chaque part,
  `ui-activity-heatmap` annonce le nombre de jours actifs).
- Tableaux (`ui-data-table`, classe `.ui-table`) : vrai `<table>`, légende,
  en-têtes de colonnes et de lignes (`scope`).
- Fil d'Ariane (`ui-breadcrumb`) : liste ordonnée dans une `nav` nommée, page
  en cours marquée `aria-current="page"`.
- Formulaires : chaque champ a un `label` relié, l'aide et l'erreur sont
  reliées par `aria-describedby`, les groupes radio sont dans un `fieldset`
  avec `legend`, l'interrupteur porte `role="switch"`.
- Envoi de fichiers (`ui-file-upload`) : la zone de dépôt est un vrai
  bouton, ajouts et refus (format, taille, nombre) sont annoncés dans une
  région `aria-live`, chaque fichier a un bouton « Retirer <nom> ».
- Onglets (`ui-tabs`) : motif ARIA « tabs » (flèches, Début/Fin, onglets
  désactivés sautés, panneau relié à son onglet).
- Messages : `ui-alert` en `role="alert"` pour une erreur, `status` sinon ;
  `ui-spinner` et `ui-progress-bar` nommés pour les lecteurs d'écran.
- Info-bulle (`uiTooltip`) : au survol et au focus, reliée par
  `aria-describedby`, fermée par Échap, survolable (RGAA 10.13).
- Lien d'évitement (`ui-skip-link`, RGAA 12.7) et étapes (`ui-stepper`,
  `aria-current="step"`).
- Animations : durées `--motion-*` ramenées à zéro avec
  `prefers-reduced-motion`.
- Les textes d'icônes sont `aria-hidden`, les boutons d'icône portent un
  `aria-label`.

## Storybook

Chaque composant a ses stories à côté de lui (`*.stories.ts`), et `docs/`
réunit l'introduction et les fondations (couleurs, typographie, classes CSS).
`npm run build-storybook` génère un site statique dans `dist/storybook`.

Un seul workflow, `.github/workflows/ci.yml` :

- sur une pull request (hors brouillon) : format, lint, tests des fichiers touchés, build de la
  bibliothèque et build de Storybook ;
- sur `main` : publication de Storybook sur GitHub Pages
  (https://brice150.github.io/Socle-UI/), sans refaire les vérifications
  déjà passées sur la pull request.

Un changement limité à la documentation (`*.md`) ne lance rien.

Chaque composant montre ses états avec les mêmes noms de stories :
`Avec aide`, `Avec erreur`, `Désactivé`, `Vide`, `Chargement`.

- Bouton **Thème** de la barre d'outils : clair, sombre ou système.
- Onglet **Accessibility** : audit axe-core de la story affichée.
- Onglet **Documentation** : options de chaque composant, lues par Compodoc
  dans les commentaires des entrées.

## Publier une version

Augmenter `version` dans `projects/socle-ui/package.json` et compléter
`CHANGELOG.md`. Une fois la pull request fusionnée, le workflow `publish.yml`
teste, construit et publie la version sur npm.

Réglage à faire une fois sur npmjs.com (paquet → Settings → Trusted
Publisher) : GitHub Actions, `Brice150`, `Socle-UI`, `publish.yml`, sans
environnement, avec `npm publish` coché dans « Allowed actions ».
