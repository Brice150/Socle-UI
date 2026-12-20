import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import { DateKeyUtility } from '@brice150/socle-ui/utils';
import { DateFieldComponent } from '@brice150/socle-ui/date-field';

export interface DateRange {
  from: string;
  to: string;
}

/** Deux dates « du … au … », chacune facultative (clés AAAA-MM-JJ). */
@Component({
  selector: 'ui-date-range',
  imports: [DateFieldComponent],
  template: `
    <div class="range">
      <ui-date-field
        label="Du"
        placeholder="Début"
        [max]="to() || undefined"
        [value]="from()"
        (valueChange)="from.set($event)"
      />
      <ui-date-field
        label="Au"
        placeholder="Fin"
        [min]="from() || undefined"
        [value]="to()"
        (valueChange)="to.set($event)"
      />
    </div>
    @if (from() || to()) {
      <button
        type="button"
        class="ui-btn ui-btn-ghost ui-btn-sm clear"
        [attr.aria-label]="
          'Effacer les dates' + (label() ? ' : ' + label() : '')
        "
        (click)="from.set(''); to.set('')"
      >
        <i class="bx bx-x" aria-hidden="true"></i>
        <span>Effacer les dates</span>
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      width: 100%;
    }

    .range {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-2);
    }

    .clear {
      align-self: flex-start;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateRangeComponent {
  readonly from = model('');
  readonly to = model('');
  readonly label = input('');

  /** Une date (clé AAAA-MM-JJ) tombe-t-elle dans la plage ? */
  static includes(range: DateRange, key: string | null | undefined): boolean {
    if (!range.from && !range.to) {
      return true;
    }

    if (!key) {
      return false;
    }

    return (!range.from || key >= range.from) && (!range.to || key <= range.to);
  }

  static isActive(range: DateRange): boolean {
    return !!(range.from || range.to);
  }

  /** « Du 01/03/2026 au 31/03/2026 », « À partir du … », « Jusqu’au … ». */
  static label(range: DateRange): string {
    if (range.from && range.to) {
      return `Du ${DateKeyUtility.format(range.from)} au ${DateKeyUtility.format(range.to)}`;
    }

    return range.from
      ? `À partir du ${DateKeyUtility.format(range.from)}`
      : `Jusqu’au ${DateKeyUtility.format(range.to)}`;
  }
}
