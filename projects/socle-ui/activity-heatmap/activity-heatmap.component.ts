import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { ActivityYear } from '@brice150/socle-ui/utils';

const WEEKDAYS = ['Lun.', '', 'Mer.', '', 'Ven.', '', ''];

/** Calendrier des jours actifs de l'année, façon carte de chaleur. */
@Component({
  selector: 'ui-activity-heatmap',
  templateUrl: './activity-heatmap.component.html',
  styleUrl: './activity-heatmap.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityHeatmapComponent implements AfterViewInit {
  readonly activity = input.required<ActivityYear>();
  /** Message affiché tant qu'aucune action n'est comptée. */
  readonly emptyText = input('Aucune activité cette année pour le moment.');

  readonly weekdays = WEEKDAYS;
  readonly levels = [0, 1, 2, 3, 4];

  private readonly scroller = viewChild<ElementRef<HTMLDivElement>>('scroller');

  readonly streakHint = computed(() => {
    const best = this.activity().bestStreak;
    return best > 1
      ? `Record : ${best} jours`
      : 'Revenez demain pour la lancer';
  });

  /** Sur petit écran, la fin de l'année (le présent) reste en vue. */
  ngAfterViewInit(): void {
    const element = this.scroller()?.nativeElement;
    if (element) {
      element.scrollLeft = element.scrollWidth;
    }
  }
}
