import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { configureTestBed } from '../testing/test-setup';
import type { UiCommand } from './command';
import { CommandPaletteComponent } from './command-palette.component';
import { CommandPaletteService } from './command-palette.service';

describe('CommandPaletteComponent', () => {
  let component: CommandPaletteComponent;
  let fixture: ComponentFixture<CommandPaletteComponent>;
  let service: CommandPaletteService;
  const action = vi.fn();

  const commands: UiCommand[] = [
    { id: 'tasks', label: 'Tâches', group: 'Pages', route: '/taches' },
    {
      id: 'budget',
      label: 'Budget',
      group: 'Pages',
      route: ['/budget'],
      keywords: 'argent',
    },
    { id: 'theme', label: 'Changer de thème', group: 'Actions', action },
  ];

  const results = (): string[] =>
    Array.from(
      document.querySelectorAll<HTMLElement>('.result .label'),
      (label) => label.textContent!.trim(),
    );

  const type = (value: string): void => {
    const input =
      document.querySelector<HTMLInputElement>('.search-bar input')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  const press = (key: string): void => {
    document
      .querySelector<HTMLInputElement>('.search-bar input')!
      .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    action.mockReset();
    await configureTestBed();
    fixture = TestBed.createComponent(CommandPaletteComponent);
    component = fixture.componentInstance;
    service = TestBed.inject(CommandPaletteService);
    fixture.componentRef.setInput('commands', commands);
    fixture.detectChanges();
  });

  afterEach(() => service.close());

  const open = (): void => {
    fixture.nativeElement.querySelector('.trigger').click();
    fixture.detectChanges();
  };

  it('should open from the trigger with every command, grouped', () => {
    expect(fixture.nativeElement.querySelector('.palette')).toBeNull();

    open();

    expect(fixture.nativeElement.querySelector('.palette')).not.toBeNull();
    expect(results()).toEqual(['Tâches', 'Budget', 'Changer de thème']);
    expect(
      Array.from(
        fixture.nativeElement.querySelectorAll('.group'),
        (group: Element) => group.textContent!.trim(),
      ),
    ).toEqual(['Pages', 'Actions']);
  });

  it('should toggle with Ctrl+K', () => {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
    );
    expect(service.isOpen()).toBe(true);

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'K', metaKey: true }),
    );
    expect(service.isOpen()).toBe(false);
  });

  it('should ignore Ctrl+K when the shortcut is off', () => {
    fixture.componentRef.setInput('shortcut', false);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
    );

    expect(service.isOpen()).toBe(false);
  });

  it('should filter on label and keywords, accents ignored', () => {
    open();

    type('theme');
    expect(results()).toEqual(['Changer de thème']);

    type('ARGENT');
    expect(results()).toEqual(['Budget']);

    type('zzz');
    expect(results()).toEqual([]);
    expect(fixture.nativeElement.querySelector('.empty').textContent).toContain(
      'zzz',
    );
  });

  it('should add creations computed from the query after the matches', () => {
    fixture.componentRef.setInput('create', (query: string) => [
      { id: 'new', label: `Créer « ${query} »`, group: 'Créer' },
    ]);
    open();

    type('tâ');

    expect(results()).toEqual(['Tâches', 'Créer « tâ »']);
  });

  it('should list commands registered on the fly until removed', () => {
    const remove = service.register([
      { id: 'extra', label: 'Nouvelle dépense' },
    ]);
    open();
    expect(results()).toContain('Nouvelle dépense');

    remove();
    fixture.detectChanges();
    expect(results()).not.toContain('Nouvelle dépense');
  });

  it('should move with the arrows and run the active command on Enter', () => {
    const selected = vi.fn();
    component.selected.subscribe(selected);
    open();

    press('ArrowUp');
    expect(component.activeIndex()).toBe(2);

    press('Enter');

    expect(action).toHaveBeenCalled();
    expect(selected).toHaveBeenCalledWith(commands[2]);
    expect(service.isOpen()).toBe(false);
  });

  it('should navigate to the route of a clicked command', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    open();

    document.querySelectorAll<HTMLElement>('.result')[1].click();

    expect(navigate).toHaveBeenCalledWith(['/budget'], {
      queryParams: undefined,
    });
  });

  it('should close on Escape and on the backdrop', () => {
    open();
    press('Escape');
    expect(service.isOpen()).toBe(false);

    open();
    fixture.nativeElement.querySelector('.backdrop').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.palette')).toBeNull();
  });

  it('should open with the query given to the service', () => {
    service.open('budg');
    fixture.detectChanges();

    expect(
      document.querySelector<HTMLInputElement>('.search-bar input')!.value,
    ).toBe('budg');
    expect(results()).toEqual(['Budget']);
  });

  it('should list recent commands first, only before typing', () => {
    fixture.componentRef.setInput('recent', [
      { id: 'recent-budget', label: 'Budget récent', group: 'Récents' },
    ]);
    open();
    expect(results()[0]).toBe('Budget récent');

    type('budget');
    expect(results()).toEqual(['Budget']);
  });

  it('should show search-only commands once typing', () => {
    fixture.componentRef.setInput('commands', [
      ...commands,
      { id: 'note', label: 'Note budget', searchOnly: true },
    ]);
    open();
    expect(results()).not.toContain('Note budget');

    type('budget');
    expect(results()).toEqual(['Budget', 'Note budget']);
  });

  it('should put pinned commands first', () => {
    fixture.componentRef.setInput('create', (query: string) => [
      { id: 'create', label: `Créer ${query}`, pinned: true },
    ]);
    open();
    type('budget');

    expect(results()).toEqual(['Créer budget', 'Budget']);
  });

  it('should show a loading row while typing', () => {
    fixture.componentRef.setInput('loading', true);
    open();
    expect(fixture.nativeElement.querySelector('.loading')).toBeNull();

    type('zzz');
    expect(fixture.nativeElement.querySelector('.loading')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.empty')).toBeNull();
  });

  it('should hide the trigger when asked', () => {
    fixture.componentRef.setInput('showTrigger', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.trigger')).toBeNull();

    service.open();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.palette')).not.toBeNull();
  });
});
