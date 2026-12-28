import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import {
  AutocompleteComponent,
  AutocompleteOption,
} from './autocomplete.component';

const OPTIONS: AutocompleteOption[] = [
  { value: 'h1', label: 'Tomates', hint: '500 g', icon: 'bxs-leaf' },
  { value: 'h2', label: 'Beurre', color: '#facc15' },
  { value: 'h3', label: 'Épinards' },
];

describe('AutocompleteComponent', () => {
  let component: AutocompleteComponent;
  let fixture: ComponentFixture<AutocompleteComponent>;

  function type(text: string): void {
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      'input',
    )!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await configureTestBed();
    fixture = TestBed.createComponent(AutocompleteComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', OPTIONS);
    fixture.componentRef.setInput('createLabel', 'Créer');
    fixture.detectChanges();
  });

  it('propose tout tant que rien n est tape', () => {
    expect(component.matches()).toHaveLength(3);
    expect(component.canCreate()).toBe(false);
  });

  it('filtre sans tenir compte des accents ni de la casse', () => {
    type('EPIN');

    expect(component.matches().map((option) => option.label)).toEqual([
      'Épinards',
    ]);
    expect(component.open()).toBe(true);
  });

  it('propose la creation quand rien ne correspond', () => {
    type('Quinoa');

    expect(component.matches()).toEqual([]);
    expect(component.canCreate()).toBe(true);
  });

  it('ne propose pas la creation sur un libelle deja present', () => {
    type('tomates');

    expect(component.canCreate()).toBe(false);
  });

  it('ne propose jamais la creation sans libelle de creation', () => {
    fixture.componentRef.setInput('createLabel', undefined);
    type('Quinoa');

    expect(component.canCreate()).toBe(false);
  });

  it('emet la saisie a la creation', () => {
    const created = vi.fn();
    component.create.subscribe(created);

    type('  Quinoa  ');
    component.submitCreate();

    expect(created).toHaveBeenCalledWith('Quinoa');
    expect(component.open()).toBe(false);
  });

  it('ouvre le panneau quand le champ prend le focus', () => {
    component.handleFocus();

    expect(component.open()).toBe(true);
  });

  it('retient l option choisie et referme le panneau', () => {
    const changed = vi.fn();
    component.registerOnChange(changed);

    component.openPanel();
    component.select(OPTIONS[0]);

    expect(component.value()).toBe('h1');
    expect(component.query()).toBe('Tomates');
    expect(component.open()).toBe(false);
    expect(changed).toHaveBeenCalledWith('h1');
  });

  it('oublie le choix des que la saisie reprend', () => {
    const changed = vi.fn();
    component.registerOnChange(changed);
    component.select(OPTIONS[0]);

    type('Beu');

    expect(component.value()).toBe('');
    expect(changed).toHaveBeenLastCalledWith('');
  });

  it('valide la premiere proposition avec entree', () => {
    type('Beu');
    component.handleEnter();

    expect(component.value()).toBe('h2');
  });

  it('bascule sur la creation avec entree quand rien ne correspond', () => {
    const created = vi.fn();
    component.create.subscribe(created);

    type('Quinoa');
    component.handleEnter();

    expect(created).toHaveBeenCalledWith('Quinoa');
  });

  it('ne fait rien avec entree sur une saisie vide et sans resultat', () => {
    const created = vi.fn();
    component.create.subscribe(created);
    fixture.componentRef.setInput('options', []);
    fixture.detectChanges();

    component.handleEnter();

    expect(created).not.toHaveBeenCalled();
    expect(component.value()).toBe('');
  });

  it('efface la saisie et le choix', () => {
    component.select(OPTIONS[0]);

    component.clear();

    expect(component.query()).toBe('');
    expect(component.value()).toBe('');
    expect(component.open()).toBe(true);
  });

  it('garde la saisie a la fermeture quand rien n est choisi', () => {
    component.openPanel();
    type('Quinoa');

    component.close();

    expect(component.query()).toBe('Quinoa');
    expect(component.canCreate()).toBe(true);
    expect(component.open()).toBe(false);
  });

  it('remet le libelle choisi a la fermeture', () => {
    component.select(OPTIONS[0]);
    component.openPanel();

    component.close();

    expect(component.query()).toBe('Tomates');
    expect(component.open()).toBe(false);
  });

  it('reprend le libelle de la valeur ecrite par le formulaire', () => {
    component.writeValue('h2');
    fixture.detectChanges();

    expect(component.query()).toBe('Beurre');

    component.writeValue(null);
    fixture.detectChanges();

    expect(component.query()).toBe('');
  });

  it('reste ferme quand il est desactive', () => {
    component.setDisabledState(true);

    component.openPanel();

    expect(component.open()).toBe(false);
  });

  it('previent le formulaire au premier contact', () => {
    const touched = vi.fn();
    component.registerOnTouched(touched);

    component.openPanel();
    component.close();

    expect(touched).toHaveBeenCalled();
  });

  it('vide la saisie apres un choix pour enchainer', () => {
    fixture.componentRef.setInput('resetOnSelect', true);
    const values: string[] = [];
    const created = vi.fn();
    component.value.subscribe((value) => values.push(value));
    component.create.subscribe(created);

    type('tom');
    component.select(OPTIONS[0]);
    fixture.detectChanges();

    expect(values).toEqual(['h1', '']);
    expect(component.query()).toBe('');

    type('Quinoa');
    component.submitCreate();

    expect(created).toHaveBeenCalledWith('Quinoa');
    expect(component.query()).toBe('');
  });

  describe('saisie libre', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('freeText', true);
      fixture.detectChanges();
    });

    it('emet l option choisie puis vide la saisie', () => {
      const picked = vi.fn();
      const onChange = vi.fn();
      component.picked.subscribe(picked);
      component.registerOnChange(onChange);

      type('tom');
      component.select(OPTIONS[0]);

      expect(picked).toHaveBeenCalledWith(OPTIONS[0]);
      expect(component.query()).toBe('');
      expect(component.value()).toBe('');
      expect(onChange).not.toHaveBeenCalledWith('h1');
      expect(component.open()).toBe(false);
    });

    it('emet la saisie a Entree sans choisir la premiere option', () => {
      const submitted = vi.fn();
      const picked = vi.fn();
      component.submitted.subscribe(submitted);
      component.picked.subscribe(picked);

      type(' Tom ');
      component.handleEnter();

      expect(submitted).toHaveBeenCalledWith('Tom');
      expect(picked).not.toHaveBeenCalled();
    });
  });

  it('garde tout sans filtrer quand le filtre est coupe', () => {
    fixture.componentRef.setInput('filter', false);
    type('zzz');

    expect(component.matches()).toEqual(OPTIONS);
  });

  it('garde la saisie choisie en mode libre si demande', () => {
    fixture.componentRef.setInput('freeText', true);
    fixture.componentRef.setInput('clearOnPick', false);

    component.select(OPTIONS[0]);

    expect(component.query()).toBe(OPTIONS[0].label);
  });

  it('signale l option a oublier', () => {
    const removed = vi.fn();
    component.removed.subscribe(removed);

    component.remove(OPTIONS[0]);

    expect(removed).toHaveBeenCalledWith(OPTIONS[0]);
  });

  it('se parcourt au clavier, puis revient au champ', async () => {
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      'input',
    )!;
    const press = async (target: Element, key: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
    };
    document.body.appendChild(fixture.nativeElement);

    await press(input, 'ArrowDown');
    const first = document.querySelector('[role="option"]');
    expect(document.activeElement).toBe(first);
    await press(first!, 'ArrowUp');
    expect(document.activeElement).toBe(input);
    expect(component.open()).toBe(true);
    await press(input, 'ArrowDown');
    await press(document.activeElement!, 'Escape');

    expect(component.open()).toBe(false);
    expect(document.activeElement).toBe(input);
    fixture.nativeElement.remove();
  });
});
