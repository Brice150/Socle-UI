/** Déplace le focus dans une liste d'options avec les flèches, Début et Fin.
 * Rend `true` si la touche a été prise en charge. */
export function moveListFocus(
  event: KeyboardEvent,
  list: HTMLElement | undefined,
): boolean {
  const items = Array.from(
    list?.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
  );
  const current = items.indexOf(document.activeElement as HTMLElement);
  // Dans un champ de saisie, Début et Fin déplacent le curseur.
  const typing = event.target instanceof HTMLInputElement;
  let next: number;

  if (event.key === 'ArrowDown') {
    next = (current + 1) % items.length;
  } else if (event.key === 'ArrowUp') {
    next = current <= 0 ? items.length - 1 : current - 1;
  } else if (event.key === 'Home' && !typing) {
    next = 0;
  } else if (event.key === 'End' && !typing) {
    next = items.length - 1;
  } else {
    return false;
  }

  event.preventDefault();
  items[next]?.focus();
  return true;
}
