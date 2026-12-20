import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type TraceStatus =
  'done' | 'running' | 'pending' | 'error' | 'cancelled';

const STATUS_ICONS: Record<TraceStatus, string> = {
  done: 'bx-check',
  running: '',
  pending: 'bx-circle',
  error: 'bx-error-circle',
  cancelled: 'bx-x',
};

const STATUS_LABELS: Record<TraceStatus, string> = {
  done: 'terminé',
  running: 'en cours',
  pending: 'en attente',
  error: 'échec',
  cancelled: 'annulé',
};

@Component({
  selector: 'ui-trace-line',
  templateUrl: './trace-line.component.html',
  styleUrl: './trace-line.component.css',
  host: {
    role: 'listitem',
    '[attr.data-status]': 'status()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TraceLineComponent {
  readonly icon = input<string>();
  readonly status = input<TraceStatus>('done');
  readonly description = input<string>();
  readonly wrap = input(false);

  statusIcon(): string {
    return STATUS_ICONS[this.status()];
  }

  statusLabel(): string {
    return STATUS_LABELS[this.status()];
  }
}
