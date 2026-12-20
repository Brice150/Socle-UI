import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { ActivityUtility } from '@brice150/socle-ui/utils';
import { ActivityHeatmapComponent } from './activity-heatmap.component';

const TODAY = new Date(2026, 2, 10);

describe('ActivityHeatmapComponent', () => {
  let fixture: ComponentFixture<ActivityHeatmapComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await configureTestBed({ imports: [ActivityHeatmapComponent] });
    fixture = TestBed.createComponent(ActivityHeatmapComponent);
    element = fixture.nativeElement;
  });

  function render(keys: string[]): void {
    fixture.componentRef.setInput(
      'activity',
      ActivityUtility.year(
        [{ key: 'sessions', label: 'séances', icon: 'bx-dumbbell', keys }],
        2026,
        TODAY,
      ),
    );
    fixture.detectChanges();
  }

  it('montre les chiffres, la grille et le detail par source', () => {
    render(['2026-03-08', '2026-03-09', '2026-03-10', '2026-03-10']);

    expect(element.querySelector('.ui-section-title')?.textContent).toContain(
      'Jours actifs en 2026',
    );
    expect(element.querySelector('.figure-value')?.textContent).toContain('3');
    expect(fixture.componentInstance.streakHint()).toBe('Record : 3 jours');
    expect(element.querySelectorAll('.week')).toHaveLength(53);
    expect(element.querySelectorAll('.week .cell.level-4')).toHaveLength(1);
    expect(
      element.querySelector('[title="10 mars : 2 activités"]'),
    ).toBeTruthy();
    expect(element.querySelector('.source')?.textContent).toContain('séances');
    expect(element.textContent).toContain('record le 10 mars (2)');
  });

  it('affiche un message generique sans activite', () => {
    render([]);

    expect(fixture.componentInstance.streakHint()).toBe(
      'Revenez demain pour la lancer',
    );
    expect(element.querySelector('.sources')).toBeNull();
    expect(element.textContent).toContain(
      'Aucune activité cette année pour le moment.',
    );
  });

  it('affiche le message fourni par l application', () => {
    fixture.componentRef.setInput(
      'emptyText',
      'Cochez une séance pour commencer.',
    );
    render([]);

    expect(element.textContent).toContain('Cochez une séance pour commencer.');
  });
});
