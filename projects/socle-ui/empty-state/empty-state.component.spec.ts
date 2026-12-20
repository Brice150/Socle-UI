import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { EmptyStateComponent } from './empty-state.component';
import { UI_ASSISTANT } from '@brice150/socle-ui';

describe('EmptyStateComponent', () => {
  let component: EmptyStateComponent;
  const assistant = { name: () => 'Bob', ask: vi.fn() };
  let fixture: ComponentFixture<EmptyStateComponent>;

  beforeEach(async () => {
    await configureTestBed({
      providers: [{ provide: UI_ASSISTANT, useValue: assistant }],
    });
    fixture = TestBed.createComponent(EmptyStateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('text', 'Aucune dépense');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide the action without label', () => {
    expect(fixture.nativeElement.querySelector('.ui-empty-action')).toBeFalsy();
  });

  it('should emit the action', () => {
    const spy = vi.fn();
    component.action.subscribe(spy);
    fixture.componentRef.setInput('actionLabel', 'Ajouter la première');
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.ui-empty-action').click();

    expect(spy).toHaveBeenCalled();
  });

  it('should switch to the filtered message', () => {
    const spy = vi.fn();
    component.resetEvent.subscribe(spy);
    fixture.componentRef.setInput('filtered', true);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.ui-empty-label').textContent,
    ).toContain('Aucun résultat');

    fixture.nativeElement.querySelector('.ui-empty-action').click();

    expect(spy).toHaveBeenCalled();
  });

  it('propose de laisser Bob commencer quand une demande est fournie', () => {
    const requestPrompt = assistant.ask;

    expect(fixture.nativeElement.textContent).not.toContain('Laisser');

    fixture.componentRef.setInput('aiPrompt', 'Compose le menu de la semaine');
    fixture.detectChanges();

    const button = [
      ...fixture.nativeElement.querySelectorAll('.ui-empty-action'),
    ].find((item: HTMLElement) => item.textContent?.includes('Laisser'));

    expect(button.textContent).toContain('Laisser Bob commencer');
    expect(button.classList.contains('ai-only')).toBe(true);

    button.click();

    expect(requestPrompt).toHaveBeenCalledWith('Compose le menu de la semaine');
  });
});
