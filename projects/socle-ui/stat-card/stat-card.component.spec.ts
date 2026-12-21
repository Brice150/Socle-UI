import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { StatCardComponent } from './stat-card.component';

describe('StatCardComponent', () => {
  let component: StatCardComponent;
  let fixture: ComponentFixture<StatCardComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(StatCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Dépenses de septembre');
    fixture.componentRef.setInput('value', '1 240 €');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide the progress bar without ratio', () => {
    expect(component.percent()).toBeUndefined();
    expect(fixture.nativeElement.querySelector('.ui-progress-bar')).toBeFalsy();
  });

  it('should clamp the ratio between 0 and 100', () => {
    fixture.componentRef.setInput('ratio', 1.4);
    fixture.detectChanges();

    expect(component.percent()).toBe(100);

    fixture.componentRef.setInput('ratio', -2);
    fixture.detectChanges();

    expect(component.percent()).toBe(0);
  });

  it('should show the icon when given', () => {
    expect(fixture.nativeElement.querySelector('.stat-icon')).toBeFalsy();

    fixture.componentRef.setInput('icon', 'bxs-wallet');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.stat-icon i').className,
    ).toContain('bxs-wallet');
  });

  it('should keep the accent badge without icon color', () => {
    fixture.componentRef.setInput('icon', 'bxs-wallet');
    fixture.detectChanges();

    const badge: HTMLElement =
      fixture.nativeElement.querySelector('.stat-icon');

    expect(component.iconTint()).toBeUndefined();
    expect(badge.style.color).toBe('');
    expect(badge.style.backgroundColor).toBe('');
  });

  it('should tint the badge with the icon color', () => {
    fixture.componentRef.setInput('icon', 'bxs-leaf');
    fixture.componentRef.setInput('iconColor', '#84cc16');
    fixture.detectChanges();

    const badge: HTMLElement =
      fixture.nativeElement.querySelector('.stat-icon');

    expect(component.iconTint()).toBe(
      'color-mix(in oklab, #84cc16 14%, transparent)',
    );
    expect(badge.style.color).toBe('rgb(132, 204, 22)');
  });

  it('should use the tone color on the bar', () => {
    fixture.componentRef.setInput('ratio', 0.5);
    fixture.componentRef.setInput('tone', 'danger');
    fixture.detectChanges();

    const bar: HTMLElement =
      fixture.nativeElement.querySelector('.ui-progress-bar');

    expect(bar.style.width).toBe('50%');
    expect(component.toneColor()).toBe('var(--danger)');
  });

  it('devient un lien vers la page du chiffre', () => {
    expect(fixture.nativeElement.querySelector('a')).toBeNull();

    fixture.componentRef.setInput('link', '/food/recipes/main/r1');
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a.stat-card');

    expect(link.getAttribute('href')).toBe('/food/recipes/main/r1');
    expect(link.classList.contains('ui-card-link')).toBe(true);
    expect(link.textContent).toContain('Dépenses de septembre');
  });

  it('remplace la valeur par un squelette en chargement', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.value-skeleton')).not.toBeNull();
    expect(element.querySelector('.value')).toBeNull();
    expect(element.querySelector('.stat-card')?.getAttribute('aria-busy')).toBe(
      'true',
    );
  });
});
