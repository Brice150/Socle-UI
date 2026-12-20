import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import {
  SkeletonCardComponent,
  SkeletonCardVariant,
} from './skeleton-card.component';

const VARIANTS: SkeletonCardVariant[] = [
  'stat',
  'chart',
  'list',
  'tile',
  'media',
  'donut',
  'calendar',
  'text',
  'form',
];

describe('SkeletonCardComponent', () => {
  let fixture: ComponentFixture<SkeletonCardComponent>;
  const element = (): HTMLElement => fixture.nativeElement;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SkeletonCardComponent);
  });

  it.each(VARIANTS)('dessine la carte %s', (variant) => {
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();

    expect(element().querySelector('.ui-card')).not.toBeNull();
    expect(element().querySelectorAll('ui-skeleton').length).toBeGreaterThan(2);
    expect(element().getAttribute('aria-hidden')).toBe('true');
  });

  it('dessine autant de lignes que demande', () => {
    fixture.componentRef.setInput('variant', 'list');
    fixture.componentRef.setInput('rows', 3);
    fixture.detectChanges();

    expect(element().querySelectorAll('.list-row')).toHaveLength(3);
  });

  it('dessine un mois complet pour le calendrier', () => {
    fixture.componentRef.setInput('variant', 'calendar');
    fixture.detectChanges();

    expect(element().querySelectorAll('.days ui-skeleton')).toHaveLength(35);
  });

  it('raccourcit la derniere ligne d un texte', () => {
    fixture.componentRef.setInput('variant', 'text');
    fixture.componentRef.setInput('rows', 2);
    fixture.detectChanges();

    const lines = element().querySelectorAll<HTMLElement>('.stack ui-skeleton');
    expect(lines[0].style.width).toBe('100%');
    expect(lines[1].style.width).toBe('56%');
  });
});
