/**
 * Registre des saisies en cours. Les panneaux y inscrivent leur état ;
 * l'application s'en sert pour retenir une navigation qui ferait perdre une
 * saisie (garde de route, fermeture d'onglet).
 */
export interface UnsavedChanges {
  dirty: () => boolean;
  discard: () => void;
}

const tracked = new Set<UnsavedChanges>();

/** Inscrit une saisie ; la fonction rendue la désinscrit. */
export function trackUnsavedChanges(entry: UnsavedChanges): () => void {
  tracked.add(entry);
  return () => tracked.delete(entry);
}

/** Saisies inscrites qui ont des modifications non enregistrées. */
export function dirtyUnsavedChanges(): UnsavedChanges[] {
  return [...tracked].filter((entry) => entry.dirty());
}

export function hasUnsavedChanges(): boolean {
  return dirtyUnsavedChanges().length > 0;
}
