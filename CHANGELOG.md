# Changelog

## 1.1.0

### Champs de formulaire : une seule API d'état

- Nouveau point d'entrée `@brice150/socle-ui/form-field` : `UiFormField`, socle
  commun de tous les champs (`hint`, `error`, `disabled`, branchement
  `ControlValueAccessor`, liaisons `aria-describedby` / `aria-invalid`).
- `ui-select`, `ui-multi-select`, `ui-autocomplete`, `ui-slider`,
  `ui-number-stepper`, `ui-rating` et `ui-radio-group` gagnent les entrées
  qui leur manquaient (`hint`, `error`, `disabled`).
- `disabled` s'utilise désormais sur tous les champs, en plus de
  `control.disable()`.
- Champs à déclencheur (listes, date, heure) désactivés : hors de l'ordre de
  tabulation et `aria-disabled`.
- `ui-input`, `ui-date-field`, `ui-time-field`, `ui-autocomplete` : aide et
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
