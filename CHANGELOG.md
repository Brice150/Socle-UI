# Changelog

## 1.7.0

- `ui-select` : `group` sur une option la range sous un intertitre.

## 1.6.0

- `ui-settings-layout` : page de réglages, menu à gauche sur grand écran ;
  sur téléphone, liste de toutes les rubriques puis rubrique seule avec un
  bouton de retour.

## 1.5.1

- `ui-select` et `ui-autocomplete` : les options se parcourent aux flèches,
  Début et Fin ; Échap et Tab referment la liste en revenant au champ.

## 1.5.0

- Les champs se branchent sur Signal Forms (`[formField]`) : `ui-slider` et
  `ui-quantity` acceptent des bornes non définies, `ui-input` la liste de
  `pattern` du schéma. Les règles (dont `min` et `max`) se déclarent alors
  dans le schéma du formulaire.
- `ui-side-panel` : la saisie non enregistrée est suivie aussi avec Signal
  Forms.
- `ui-file-upload` : sortie `filesChange`, pour recevoir les fichiers sans
  formulaire.
- `ui-date` : entrées `minDate` et `maxDate`, pour borner un champ en
  `[formField]`, à côté duquel Angular interdit `[min]` et `[max]`.

## 1.4.0

- Passage à Angular 22 : les pairs `@angular/*` demandent désormais
  `^22.0.0`. Une application en Angular 21 reste en 1.3.x.

## 1.3.1

- `ui-modal` : une fenêtre `compact` reste centrée sur téléphone, avec sa
  croix, au lieu de monter du bas en feuille.

## 1.3.0

### Composants

- `ui-accordion` : `keepContent` garde le contenu fermé dans la page.
- `ui-nav-rail` : `itemClick`, `childClick`, `queryParams`, badges texte
  (`badgeTone` neutre) et `horizontalOnMobile`. Les entrées sans lien sont
  désormais des boutons.
- `ui-filter-chips` et `ui-segmented` : `disabled` ; couleurs du choix actif
  par `--ui-chip-active-bg`, `--ui-chip-active-color`,
  `--ui-segmented-active-bg` et `--ui-segmented-active-color`.
- `ui-pagination` : `[(page)]` et `total` à la place de `state`.
- `ui-avatar` : `emoji`.
- `ui-data-table` : ligne de total (`totals`).

### Limites de saisie

- `ui-input` et `ui-textarea` : `minLength` et `maxLength`. `ui-number` :
  `min` et `max`.
- Ces limites valent comme validateurs du formulaire (mêmes clés d'erreur
  que ceux d'Angular) ; une fois le champ quitté, il affiche son message,
  sauf si `error` en donne un autre.
- `ui-autocomplete` : `maxLength` borne la saisie.
- `ui-input` vérifie le format des types `email` et `url` (protocole
  facultatif) et accepte `pattern` avec `patternMessage`.

## 1.2.0

### Palette de commandes

- `CommandPaletteService.open(query)` ouvre la palette avec un début de
  saisie (« tâche » pour proposer directement une création).
- `recent` : commandes récentes, en tête de la liste de départ.
- `UiCommand.searchOnly` : commande proposée seulement pendant la saisie
  (contenus nombreux : notes, recettes…).
- `UiCommand.pinned` : commande placée en tête des résultats de la saisie.
- `loading` : indicateur de chargement sous les résultats de la saisie.
- `showTrigger` : sans le bouton, la palette s'ouvre par le raccourci ou
  depuis un autre bouton de l'application.

## 1.1.0

### Noms plus simples

Plusieurs composants changent de nom (sélecteur, classe et point d'entrée) :

| Avant                                          | Après                                      |
| ---------------------------------------------- | ------------------------------------------ |
| `ui-date-field` (`DateFieldComponent`)         | `ui-date` (`DateComponent`)                |
| `ui-time-field` (`TimeFieldComponent`)         | `ui-time` (`TimeComponent`)                |
| `ui-search-field` (`SearchFieldComponent`)     | `ui-search` (`SearchComponent`)            |
| `ui-number-stepper` (`NumberStepperComponent`) | `ui-quantity` (`QuantityComponent`)        |
| `ui-user-avatar` (`UserAvatarComponent`)       | `ui-avatar` (`AvatarComponent`)            |
| `ui-dropzone` (`DropzoneComponent`)            | `ui-image-upload` (`ImageUploadComponent`) |

Les imports suivent : `@brice150/socle-ui/date`, `/time`, `/search`,
`/quantity`, `/avatar`, `/image-upload`. Les entrées et sorties ne changent pas.

### Champs texte : trois composants

- `ui-input` ne sert plus qu'à la saisie sur une ligne (`text`, `email`,
  `password`, `search`, `url`, `tel`).
- Nouveau `ui-textarea` (`@brice150/socle-ui/textarea`) pour le texte sur
  plusieurs lignes : `autoGrow`, `submitOnEnter` et `submitted` y passent.
- Nouveau `ui-number` (`@brice150/socle-ui/number`) : lettres et
  symboles refusés pendant la frappe, `decimals` (virgule ou point permis,
  vrai par défaut) et `negative` (signe moins, faux par défaut). Sa valeur est
  un `number`, ou `null` quand le champ est vide.

**Migration** : `<ui-input [multiline]="true" …>` devient `<ui-textarea …>` ;
`<ui-input type="number" …>` devient `<ui-number …>` (le formulaire
reçoit un nombre et non plus une chaîne comme « 72.5 »).

### Recherche

- Nouveau `ui-command-palette` (`@brice150/socle-ui/command-palette`) : bouton
  « Rechercher · Ctrl K » à placer en haut de page, qui ouvre une fenêtre de
  recherche vers les pages et actions de l'application (clavier : flèches,
  Entrée, Échap ; raccourci Ctrl K ou ⌘ K). Les pages ajoutent leurs
  commandes à la volée avec `CommandPaletteService.register()` ; `create`
  propose des créations d'après la saisie.
- `ui-search` perd l'entrée `shortcut` : le raccourci appartient à la
  palette.

### Correctifs

- Listes, date, heure, menus : un clic sous le contenu de la page ferme
  désormais le volet ouvert (`base.css` donne à `body` toute la hauteur de
  l'écran ; le clic extérieur est écouté sur `body`).
- Filtres : la liste complète d'une puce à plusieurs valeurs s'affiche au
  survol par l'attribut `title`, comme les autres boutons.

### Champs de formulaire : une seule API d'état

- Nouveau point d'entrée `@brice150/socle-ui/form-field` : `UiFormField`, socle
  commun de tous les champs (`hint`, `error`, `disabled`, branchement
  `ControlValueAccessor`, liaisons `aria-describedby` / `aria-invalid`).
- `ui-select`, `ui-multi-select`, `ui-autocomplete`, `ui-slider`,
  `ui-quantity`, `ui-rating` et `ui-radio-group` gagnent les entrées
  qui leur manquaient (`hint`, `error`, `disabled`).
- `disabled` s'utilise désormais sur tous les champs, en plus de
  `control.disable()`.
- Champs à déclencheur (listes, date, heure) désactivés : hors de l'ordre de
  tabulation et `aria-disabled`.
- `ui-input`, `ui-date`, `ui-time`, `ui-autocomplete` : aide et
  erreur reliées au champ par `aria-describedby` (elles ne l'étaient pas).
- `ui-autocomplete` : nom accessible (il n'en avait pas) et entrée `width`.

**À vérifier en migrant** : le `label` de `ui-select`, `ui-multi-select` et
`ui-autocomplete` est maintenant affiché au-dessus du champ, comme pour les
autres champs. Pour garder l'ancien rendu (libellé lu par les lecteurs d'écran
seulement), ajouter `[hideLabel]="true"`.

### Données : chargement et vide

- `loading` sur `ui-data-table` (avec `loadingRows`), `ui-spark-bars`,
  `ui-donut-chart` et `ui-stat-card`.
- `emptyText` sur `ui-spark-bars`, `ui-donut-chart` et `ui-release-notes` ;
  l'état vide de `ui-data-table` reprend l'encadré `ui-empty`.
- `ui-geo-map` : message pendant le chargement de la carte et en cas
  d'échec (`WorldMapService.status`).

### Filtres : plusieurs valeurs en « OU »

- Une puce de filtre à plusieurs valeurs affiche la première suivie de
  « +N » (« Pro +1 »), et la liste complète au survol (attribut `title`, comme les autres boutons) et pour
  les lecteurs d'écran. Un clic rouvre ses choix ; sa croix retire toute la
  catégorie.
- `ActiveFilter.items` : valeurs d'un filtre à choix multiples
  (`ActiveFilters.many` le remplit).
- `FilterDraftConfig.spaces` : comme `space`, mais plusieurs espaces à la
  fois (`draft.spaces`, `draft.toggleSpace()`, `draft.hasSpace()`). `space`
  ne change pas.

### Corrections

- Boutons radio : options trop espacées quand l'application ne pose pas
  `box-sizing: border-box` sur tous les éléments.
- Curseur : piste visible sur fond clair.
- Notes de version : plus de repère `banner` en double.

### Storybook

- Publié sur GitHub Pages : https://brice150.github.io/Socle-UI/
- Stories d'état homogènes pour chaque composant (`Avec aide`,
  `Avec erreur`, `Désactivé`, `Vide`, `Chargement`) et page
  « Saisie / États des champs ».

## 1.0.0

Première version.
