import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger';

/**
 * Barre de progression (`role="progressbar"`) : envoi en cours, objectif,
 * quota. Sans `value`, elle devient indéterminée (attente sans durée
 * connue). Le libellé la nomme pour les lecteurs d'écran.
 */
@Component({
  selector: 'ui-progress-bar',
  templateUrl: './progress-bar.component.html',
  styleUrl: './progress-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  readonly label = input.required<string>();
  readonly value = input<number | null>(null);
  readonly max = input(100);
  readonly tone = input<ProgressTone>('accent');
  /** Couleur libre de la barre (catégorie…), prioritaire sur `tone`. */
  readonly color = input<string>();
  /** Affiche le libellé et le pourcentage au-dessus de la barre. */
  readonly showLabel = input(true);
  /** Texte de valeur à la place du pourcentage (« 3 sur 5 »). */
  readonly valueText = input<string>();

  readonly indeterminate = computed(() => this.value() === null);
  readonly percent = computed(() => {
    const max = this.max() || 1;
    const value = Math.min(max, Math.max(0, this.value() ?? 0));
    return Math.round((value / max) * 100);
  });
  readonly text = computed(() => this.valueText() ?? `${this.percent()} %`);
}
