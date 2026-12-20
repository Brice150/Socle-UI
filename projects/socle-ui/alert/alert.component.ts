import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const ICONS: Record<AlertTone, string> = {
  info: 'bx-info-circle',
  success: 'bx-check-circle',
  warning: 'bx-error',
  danger: 'bx-error-circle',
};

/**
 * Message en ligne dans la page (info, succès, avertissement, erreur), à ne
 * pas confondre avec les toasts éphémères. Une erreur est annoncée tout de
 * suite (`role="alert"`), les autres tons poliment (`role="status"`) ; mettez
 * `live` à faux pour un message présent dès l'affichage de la page.
 */
@Component({
  selector: 'ui-alert',
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertComponent {
  readonly tone = input<AlertTone>('info');
  readonly title = input<string>();
  /** Icône Boxicons à la place de celle du ton ; chaîne vide pour aucune. */
  readonly icon = input<string>();
  readonly dismissible = input(false);
  readonly live = input(true);
  readonly visible = model(true);
  readonly dismissed = output<void>();

  readonly iconClass = computed(() => this.icon() ?? ICONS[this.tone()]);
  readonly role = computed(() =>
    !this.live() ? null : this.tone() === 'danger' ? 'alert' : 'status',
  );

  dismiss(): void {
    this.visible.set(false);
    this.dismissed.emit();
  }
}
