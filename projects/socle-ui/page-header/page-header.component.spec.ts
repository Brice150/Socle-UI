import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { PageHeaderComponent } from './page-header.component';

describe('PageHeaderComponent', () => {
  let component: PageHeaderComponent;
  let fixture: ComponentFixture<PageHeaderComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(PageHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Dépenses');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title without subtitle', () => {
    expect(
      fixture.nativeElement.querySelector('.ui-title').textContent,
    ).toContain('Dépenses');
    expect(fixture.nativeElement.querySelector('.ui-meta')).toBeFalsy();
  });

  it('tronque un titre de plus de 100 caracteres, texte complet au survol', () => {
    const long = 'Tâche '.repeat(30).trim();
    fixture.componentRef.setInput('title', long);
    fixture.detectChanges();

    const title: HTMLElement = fixture.nativeElement.querySelector('.ui-title');

    expect(title.textContent!.trim().length).toBeLessThanOrEqual(100);
    expect(title.textContent!.trim().endsWith('…')).toBe(true);
    expect(title.getAttribute('title')).toBe(long);
  });

  it('ne met pas d info-bulle sur un titre court', () => {
    expect(
      fixture.nativeElement.querySelector('.ui-title').getAttribute('title'),
    ).toBeNull();
  });

  it('should render the subtitle when given', () => {
    fixture.componentRef.setInput('subtitle', 'Septembre 2026');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.ui-meta').textContent,
    ).toContain('Septembre 2026');
  });
});
