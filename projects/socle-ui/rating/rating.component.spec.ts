import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { RatingComponent } from './rating.component';

describe('RatingComponent', () => {
  let component: RatingComponent;
  let fixture: ComponentFixture<RatingComponent>;

  function starEvent(offsetRatio: number): MouseEvent {
    return {
      clientX: 100 * offsetRatio,
      currentTarget: {
        getBoundingClientRect: () => ({ left: 0, width: 100 }),
      },
    } as unknown as MouseEvent;
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await configureTestBed();
    fixture = TestBed.createComponent(RatingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('part de cinq etoiles vides', () => {
    expect(component.shapes()).toEqual([
      'empty',
      'empty',
      'empty',
      'empty',
      'empty',
    ]);
  });

  it('decoupe une note en pleines, demie et vides', () => {
    component.writeValue(3.5);
    fixture.detectChanges();

    expect(component.shapes()).toEqual([
      'full',
      'full',
      'full',
      'half',
      'empty',
    ]);
  });

  it('note une demi etoile sur la moitie gauche', () => {
    const changed = vi.fn();
    component.registerOnChange(changed);

    component.pick(starEvent(0.2), 4);

    expect(component.value()).toBe(3.5);
    expect(changed).toHaveBeenCalledWith(3.5);
  });

  it('note une etoile pleine sur la moitie droite', () => {
    component.pick(starEvent(0.8), 4);

    expect(component.value()).toBe(4);
  });

  it('retire la note quand on reclique la meme valeur', () => {
    component.pickWhole(3);
    component.pickWhole(3);

    expect(component.value()).toBe(0);
  });

  it('previsualise la note au survol sans la retenir', () => {
    component.writeValue(2);

    component.hover(starEvent(0.8), 5);

    expect(component.shown()).toBe(5);
    expect(component.value()).toBe(2);

    component.clearHover();

    expect(component.shown()).toBe(2);
  });

  it('efface la note', () => {
    const changed = vi.fn();
    component.registerOnChange(changed);
    component.pickWhole(4);

    component.clear();

    expect(component.value()).toBe(0);
    expect(changed).toHaveBeenLastCalledWith(0);
  });

  it('ne repond a rien en lecture seule', () => {
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    component.writeValue(2);

    component.pick(starEvent(0.8), 5);
    component.hover(starEvent(0.8), 5);
    component.clear();

    expect(component.interactive).toBe(false);
    expect(component.value()).toBe(2);
    expect(component.shown()).toBe(2);
  });

  it('ne repond a rien quand il est desactive', () => {
    component.setDisabledState(true);

    component.pickWhole(4);

    expect(component.value()).toBe(0);
  });

  it('rend des boutons en saisie et des icones en lecture', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('button.star')).toHaveLength(5);

    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();

    expect(element.querySelectorAll('button.star')).toHaveLength(0);
    expect(element.querySelectorAll('i.star')).toHaveLength(5);
  });

  it('nomme chaque etoile', () => {
    expect(component.starLabel(1)).toBe('Noter 1 étoile');
    expect(component.starLabel(3)).toBe('Noter 3 étoiles');
  });

  it('accepte une valeur nulle du formulaire', () => {
    component.writeValue(null);

    expect(component.value()).toBe(0);
  });

  it('previent le formulaire au premier choix', () => {
    const touched = vi.fn();
    component.registerOnTouched(touched);

    component.pickWhole(2);

    expect(touched).toHaveBeenCalled();
  });
});
