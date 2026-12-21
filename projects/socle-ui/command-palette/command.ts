/** Une entrée de la palette de commandes : une page, une action, une création. */
export interface UiCommand {
  /** Identifiant unique (sert aussi de clé de suivi). */
  id: string;
  label: string;
  /** Icône Boxicons (« bx-task »). */
  icon?: string;
  /** Groupe affiché en en-tête (« Pages », « Actions », « Créer »). */
  group?: string;
  /** Précision à droite (raccourci, date, type). */
  detail?: string;
  /** Mots supplémentaires pour la recherche, sans accents ni majuscules requis. */
  keywords?: string;
  /** Page à ouvrir au choix (`router.navigate`). */
  route?: string | readonly unknown[];
  queryParams?: Record<string, unknown>;
  /** Action à lancer au choix, en plus ou à la place de `route`. */
  action?: () => void;
  /** Proposée seulement pendant la saisie, jamais dans la liste de départ
   * (contenus nombreux : notes, recettes…). */
  searchOnly?: boolean;
  /** Placée en tête des résultats de la saisie (création demandée
   * explicitement, par exemple). */
  pinned?: boolean;
}
