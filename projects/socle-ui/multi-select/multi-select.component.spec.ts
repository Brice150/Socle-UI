import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { MultiSelectComponent } from './multi-select.component';

describe('MultiSelectComponent', () => {
  let component: MultiSelectComponent;
  let fixture: ComponentFixture<MultiSelectComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(MultiSelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', [
      { value: 'logement', label: 'Logement' },
      { value: 'loisirs', label: 'Loisirs' },
      { value: 'santé', label: 'Santé' },
    ]);
    fixture.detectChanges();
  });

  it('coche et decoche des options et previent le formulaire', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.toggle();
    fixture.detectChanges();

    const options =
      document.querySelectorAll<HTMLButtonElement>('[role="option"]');
    options[0].click();
    options[2].click();
    expect(component.value()).toEqual(['logement', 'santé']);
    expect(onChange).toHaveBeenLastCalledWith(['logement', 'santé']);

    options[0].click();
    expect(component.value()).toEqual(['santé']);
  });

  it('resume la selection puis compte au-dela du maximum', () => {
    component.writeValue(['logement', 'loisirs']);
    expect(component.summary()).toBe('Logement, Loisirs');

    component.writeValue(['logement', 'loisirs', 'santé']);
    expect(component.summary()).toBe('3 sélectionnés');
  });

  it('marque la liste comme multiple et efface tout', () => {
    component.writeValue(['loisirs']);
    component.toggle();
    fixture.detectChanges();

    expect(
      document
        .querySelector('[role="listbox"]')
        ?.getAttribute('aria-multiselectable'),
    ).toBe('true');
    document.querySelector<HTMLButtonElement>('.panel-foot button')!.click();
    expect(component.value()).toEqual([]);
  });

  it('filtre les options avec la recherche', () => {
    fixture.componentRef.setInput('searchable', true);
    component.query.set('sante');

    expect(component.visibleOptions().map((o) => o.value)).toEqual(['santé']);
  });

  it('ne s ouvre pas desactive', () => {
    component.setDisabledState(true);
    component.toggle();

    expect(component.open()).toBe(false);
  });
});
