import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
} from '@angular/core';

/**
 * Puce (étiquette, filtre, destinataire…). `selectable` en fait un bouton
 * bascule (`aria-pressed`) ; `removable` ajoute une croix nommée « Retirer
 * <libellé> », que les touches Suppr et Retour arrière déclenchent aussi.
 */
@Component({
  selector: 'ui-chip',
  imports: [NgTemplateOutlet],
  templateUrl: './chip.component.html',
  styleUrl: './chip.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipComponent {
  readonly label = input.required<string>();
  readonly icon = input<string>();
  /** Couleur de l'icône ou de la pastille. */
  readonly color = input<string>();
  readonly count = input<number>();
  readonly selectable = input(false);
  readonly selected = model(false);
  readonly removable = input(false);
  readonly disabled = input(false);
  readonly removed = output<void>();

  toggle(): void {
    if (this.selectable() && !this.disabled()) {
      this.selected.update((selected) => !selected);
    }
  }

  remove(): void {
    if (!this.disabled()) {
      this.removed.emit();
    }
  }

  handleKeydown(event: KeyboardEvent): void {
    if (
      this.removable() &&
      (event.key === 'Delete' || event.key === 'Backspace')
    ) {
      event.preventDefault();
      this.remove();
    }
  }
}
