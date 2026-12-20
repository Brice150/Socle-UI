export type EnterKeyAction = 'submit' | 'newline' | 'native';

/**
 * Comportement « à la Teams » d'un champ multiligne : Entrée valide,
 * Ctrl/Alt/Cmd + Entrée insère un saut de ligne, Maj + Entrée garde le
 * saut de ligne natif du navigateur.
 */
export class EnterKeyUtility {
  static action(event: KeyboardEvent): EnterKeyAction {
    if (event.key !== 'Enter' || event.isComposing || event.shiftKey) {
      return 'native';
    }

    return event.ctrlKey || event.altKey || event.metaKey
      ? 'newline'
      : 'submit';
  }

  /**
   * Applique le comportement sur un textarea : empêche le saut de ligne
   * natif, insère celui demandé et renvoie l'action appliquée pour que
   * l'appelant synchronise sa valeur ou valide la saisie.
   */
  static handle(event: KeyboardEvent): EnterKeyAction {
    const action = this.action(event);
    if (action === 'native') return action;

    event.preventDefault();

    if (action === 'newline') {
      const textarea = event.target as HTMLTextAreaElement;
      textarea.setRangeText(
        '\n',
        textarea.selectionStart,
        textarea.selectionEnd,
        'end',
      );
    }

    return action;
  }
}
