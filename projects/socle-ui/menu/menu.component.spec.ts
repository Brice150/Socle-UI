import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { UI_ASSISTANT } from '@brice150/socle-ui';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
  let component: MenuComponent;
  const assistant = { name: () => 'Bob', ask: vi.fn() };
  let fixture: ComponentFixture<MenuComponent>;

  beforeEach(async () => {
    await configureTestBed({
      providers: [{ provide: UI_ASSISTANT, useValue: assistant }],
    });
    fixture = TestBed.createComponent(MenuComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      { value: 'edit', label: 'Modifier', icon: 'bx-edit' },
      { value: 'delete', label: 'Supprimer', icon: 'bxs-trash', danger: true },
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show a text next to the icon when given', () => {
    const trigger = fixture.nativeElement.querySelector('button');

    expect(trigger.querySelector('span')).toBeNull();

    fixture.componentRef.setInput('text', 'Ajouter');
    fixture.detectChanges();

    expect(trigger.textContent).toContain('Ajouter');
  });

  it('should open on the trigger', () => {
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(component.open()).toBe(true);
    expect(document.querySelectorAll('.ui-menu-item').length).toBe(2);
  });

  it('should emit the picked item and close', () => {
    const action = vi.fn();
    component.action.subscribe(action);
    component.toggle();
    fixture.detectChanges();

    const items = document.querySelectorAll('.ui-menu-item');
    (items[1] as HTMLElement).click();
    fixture.detectChanges();

    expect(action).toHaveBeenCalledWith(
      expect.objectContaining({ value: 'delete' }),
    );
    expect(component.open()).toBe(false);
  });

  it('confie a Bob une entree qui porte une demande, sans l emettre', () => {
    const requestPrompt = assistant.ask;
    const action = vi.fn();
    component.action.subscribe(action);

    component.pick({
      value: 'ai-0',
      label: 'Version plus légère',
      prompt: 'Crée une version plus légère',
    });

    expect(requestPrompt).toHaveBeenCalledWith('Crée une version plus légère');
    expect(action).not.toHaveBeenCalled();
  });

  it('masque les demandes a Bob quand l IA est coupee', () => {
    fixture.componentRef.setInput('items', [
      { value: 'ai-0', label: 'Résumé', prompt: 'Résume' },
    ]);
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(
      document.querySelector('.ui-menu-item')!.classList.contains('ai-only'),
    ).toBe(true);
  });

  it('se parcourt au clavier et rend le focus au bouton a la fermeture', async () => {
    const trigger: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    trigger.click();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));

    const items = document.querySelectorAll<HTMLElement>('.ui-menu-item');
    expect(document.activeElement).toBe(items[0]);

    const key = (name: string): KeyboardEvent =>
      new KeyboardEvent('keydown', { key: name });

    component.onKeydown(key('ArrowDown'));
    expect(document.activeElement).toBe(items[1]);

    component.onKeydown(key('ArrowDown'));
    expect(document.activeElement).toBe(items[0]);

    component.onKeydown(key('End'));
    expect(document.activeElement).toBe(items[1]);

    component.onKeydown(key('Escape'));
    fixture.detectChanges();

    expect(component.open()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
