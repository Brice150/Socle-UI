import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { normalize, SelectComponent } from './select.component';

describe('SelectComponent', () => {
  let component: SelectComponent;
  let fixture: ComponentFixture<SelectComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', [
      { value: 'logement', label: 'Logement', color: '#14b8a6' },
      { value: 'nourriture', label: 'Nourriture', color: '#f59e0b' },
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the placeholder without value', () => {
    expect(component.selected()).toBeUndefined();
    expect(
      fixture.nativeElement.querySelector('.is-placeholder').textContent.trim(),
    ).toBe('Sélectionner');
  });

  it('should open the panel and pick an option', () => {
    component.toggle();
    fixture.detectChanges();

    expect(component.open()).toBe(true);

    const options = document.querySelectorAll('.ui-select-option');
    expect(options.length).toBe(2);

    (options[1] as HTMLElement).click();
    fixture.detectChanges();

    expect(component.value()).toBe('nourriture');
    expect(component.selected()?.label).toBe('Nourriture');
    expect(component.open()).toBe(false);
  });

  it('should push the picked value to the form', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.select(component.options()[0]);

    expect(onChange).toHaveBeenCalledWith('logement');
  });

  it('should take the value written by the form', () => {
    component.writeValue('nourriture');
    fixture.detectChanges();

    expect(component.selected()?.label).toBe('Nourriture');
  });

  it('should stay closed while disabled', () => {
    component.setDisabledState(true);
    component.toggle();

    expect(component.open()).toBe(false);
  });

  it('should close on a second toggle', () => {
    component.toggle();
    component.toggle();

    expect(component.open()).toBe(false);
  });

  it('filtre la liste sans tenir compte des accents', () => {
    fixture.componentRef.setInput('searchable', true);
    fixture.componentRef.setInput('width', '12rem');
    component.toggle();
    component.query.set('LOGE');
    fixture.detectChanges();

    expect(component.visibleOptions().map((o) => o.value)).toEqual([
      'logement',
    ]);
    expect(document.querySelector('.search input')).not.toBeNull();
    expect(fixture.nativeElement.style.width).toBe('12rem');

    component.query.set('zzz');
    fixture.detectChanges();
    expect(document.querySelector('.no-result')?.textContent).toContain(
      'Aucun résultat',
    );
  });

  it('vide la recherche a chaque ouverture', () => {
    component.query.set('nour');
    component.toggle();

    expect(component.query()).toBe('');
  });

  it('range les options sous leur groupe, filtrees comprises', () => {
    fixture.componentRef.setInput('options', [
      { value: 'loyer', label: 'Loyer', group: 'Maison' },
      { value: 'eau', label: 'Eau', group: 'Maison' },
      { value: 'bus', label: 'Bus', group: 'Transport' },
      { value: 'autre', label: 'Autre' },
    ]);
    component.toggle();
    fixture.detectChanges();

    const titles = () =>
      [...document.querySelectorAll('.ui-select-group')].map((title) =>
        title.textContent?.trim(),
      );

    expect(titles()).toEqual(['Maison', 'Transport']);
    expect(
      [...document.querySelectorAll('[role="group"]')].map((group) =>
        group.getAttribute('aria-label'),
      ),
    ).toEqual(['Maison', 'Transport']);
    expect(document.querySelectorAll('[role="option"]').length).toBe(4);

    component.query.set('bus');
    fixture.detectChanges();

    expect(titles()).toEqual(['Transport']);
  });

  it('normalise accents et casse', () => {
    expect(normalize(' Élevé ')).toBe('eleve');
  });

  it('se parcourt au clavier, puis rend le focus au champ', async () => {
    const trigger = fixture.nativeElement.querySelector(
      '[role="combobox"]',
    ) as HTMLElement;
    const press = async (target: Element, key: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
    };
    document.body.appendChild(fixture.nativeElement);

    await press(trigger, 'ArrowDown');
    expect(document.activeElement?.textContent).toContain('Logement');
    await press(document.activeElement!, 'ArrowDown');
    expect(document.activeElement?.textContent).toContain('Nourriture');
    await press(document.activeElement!, 'Escape');

    expect(component.open()).toBe(false);
    expect(document.activeElement).toBe(trigger);
    fixture.nativeElement.remove();
  });
});
