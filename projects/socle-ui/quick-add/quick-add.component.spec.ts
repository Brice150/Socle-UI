import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { QuickAddComponent } from './quick-add.component';

describe('QuickAddComponent', () => {
  let component: QuickAddComponent;
  let fixture: ComponentFixture<QuickAddComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(QuickAddComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('placeholder', 'Ajouter un todo…');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a flat card with the placeholder and the label', () => {
    const root: HTMLElement = fixture.nativeElement.querySelector('.quick-add');

    expect(root.classList).toContain('ui-card');
    expect(root.classList).toContain('is-stack');
    expect(root.querySelector('textarea')?.getAttribute('placeholder')).toBe(
      'Ajouter un todo…',
    );
    expect(root.querySelector('.ui-btn-primary')?.textContent).toContain(
      'Ajouter',
    );
  });

  it('should render without card', () => {
    fixture.componentRef.setInput('card', false);
    fixture.componentRef.setInput('mobileLayout', 'wrap');
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement.querySelector('.quick-add');

    expect(root.classList).not.toContain('ui-card');
    expect(root.classList).toContain('is-wrap');
  });

  it('should update the value while typing', () => {
    const textarea: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('textarea');
    textarea.value = 'Acheter du pain';
    textarea.dispatchEvent(new Event('input'));

    expect(component.value()).toBe('Acheter du pain');
  });

  it('should emit add on click', () => {
    let added = 0;
    component.add.subscribe(() => added++);

    fixture.nativeElement.querySelector('.ui-btn-primary').click();

    expect(added).toBe(1);
  });
});
