import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { SkeletonComponent } from './skeleton.component';

describe('SkeletonComponent', () => {
  let fixture: ComponentFixture<SkeletonComponent>;
  const host = (): HTMLElement => fixture.nativeElement;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SkeletonComponent);
    fixture.detectChanges();
  });

  it('dessine une ligne neutre masquee aux lecteurs d ecran', () => {
    expect(host().classList).toContain('ui-skeleton');
    expect(host().getAttribute('aria-hidden')).toBe('true');
    expect(host().style.width).toBe('100%');
    expect(host().style.height).toBe('14px');
    expect(host().style.borderRadius).toBe('var(--radius-control)');
  });

  it('prend la taille et la forme demandees', () => {
    fixture.componentRef.setInput('width', '40px');
    fixture.componentRef.setInput('height', '40px');
    fixture.componentRef.setInput('shape', 'circle');
    fixture.detectChanges();

    expect(host().style.width).toBe('40px');
    expect(host().style.borderRadius).toBe('var(--radius-pill)');

    fixture.componentRef.setInput('shape', 'pill');
    fixture.detectChanges();
    expect(host().style.borderRadius).toBe('var(--radius-pill)');

    fixture.componentRef.setInput('shape', 'block');
    fixture.detectChanges();
    expect(host().style.borderRadius).toBe('var(--radius-card-compact)');
  });
});
