import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { formatLocaleString } from '@brice150/socle-ui/utils';

export interface ChartLegendItem {
  label: string;
  value: number;
  color: string;
}

@Component({
  selector: 'ui-chart-legend',
  imports: [],
  templateUrl: './chart-legend.component.html',
  styleUrl: './chart-legend.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartLegendComponent {
  readonly items = input.required<ChartLegendItem[]>();
  readonly hidden = input<string[]>([]);
  readonly unit = input('');
  readonly share = input(true);
  readonly decimals = input(0);
  readonly toggled = output<string>();

  readonly visibleTotal = computed(() =>
    this.items()
      .filter((item) => !this.isHidden(item.label))
      .reduce((sum, item) => sum + Math.max(item.value, 0), 0),
  );

  isHidden(label: string): boolean {
    return this.hidden().includes(label);
  }

  format(value: number): string {
    const decimals = this.decimals();
    const amount = decimals
      ? formatLocaleString(value, 'fr-FR', { maximumFractionDigits: decimals })
      : formatLocaleString(Math.round(value));

    return this.unit() ? `${amount} ${this.unit()}` : amount;
  }

  percent(item: ChartLegendItem): number | null {
    const total = this.visibleTotal();

    if (this.isHidden(item.label) || total <= 0) {
      return null;
    }

    return Math.round((item.value / total) * 100);
  }
}
