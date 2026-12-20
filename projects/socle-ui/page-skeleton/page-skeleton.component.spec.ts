import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import {
  PageSkeletonComponent,
  PageSkeletonLayout,
} from './page-skeleton.component';

describe('PageSkeletonComponent', () => {
  let fixture: ComponentFixture<PageSkeletonComponent>;
  const element = (): HTMLElement => fixture.nativeElement;

  const render = (
    layout: PageSkeletonLayout,
    inputs: Record<string, unknown> = {},
  ): void => {
    fixture.componentRef.setInput('layout', layout);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(PageSkeletonComponent);
  });

  it('annonce le chargement aux technologies d assistance', () => {
    render('grid');

    expect(element().getAttribute('role')).toBe('status');
    expect(element().getAttribute('aria-busy')).toBe('true');
    expect(element().getAttribute('aria-label')).toBe('Chargement');
  });

  it('dessine l en-tete, les filtres, les indicateurs et la grille', () => {
    render('grid');

    expect(element().querySelector('.header')).not.toBeNull();
    expect(element().querySelector('.filters')).not.toBeNull();
    expect(
      element().querySelectorAll('.ui-kpi-grid ui-skeleton-card'),
    ).toHaveLength(3);
    expect(element().querySelectorAll('.grid ui-skeleton-card')).toHaveLength(
      6,
    );
  });

  it('suit les reglages de la page', () => {
    render('media', { header: false, filters: false, stats: 0, cards: 2 });

    expect(element().querySelector('.header')).toBeNull();
    expect(element().querySelector('.filters')).toBeNull();
    expect(element().querySelector('.ui-kpi-grid')).toBeNull();
    expect(element().querySelectorAll('.grid .media')).toHaveLength(2);
  });

  it.each<[PageSkeletonLayout, string]>([
    ['overview', '.grid .wide .days'],
    ['analytics', '.split .donut'],
    ['list', '.list-row'],
    ['detail', '.split.detail'],
    ['calendar', '.split.calendar .days'],
    ['form', '.split .field'],
  ])('dessine la mise en page %s', (layout, selector) => {
    render(layout);

    expect(element().querySelector(selector)).not.toBeNull();
  });

  it('ne montre pas de filtres sur une fiche', () => {
    render('detail');

    expect(element().querySelector('.filters')).toBeNull();
  });
});
