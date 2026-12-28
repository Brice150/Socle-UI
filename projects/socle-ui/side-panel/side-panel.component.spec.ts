import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { Observable, of } from 'rxjs';
import type { Mock } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { UI_CONFIRM } from '@brice150/socle-ui';
import {
  dirtyUnsavedChanges,
  hasUnsavedChanges,
  LayerUtility,
} from '@brice150/socle-ui/utils';
import { SidePanelComponent } from './side-panel.component';

describe('SidePanelComponent', () => {
  let component: SidePanelComponent;
  let fixture: ComponentFixture<SidePanelComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SidePanelComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Loyer appartement');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not focus a field on open, unless asked', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        '.panel > .focus-anchor[cdkFocusInitial]',
      ),
    ).toBeTruthy();

    fixture.componentRef.setInput('autoFocus', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.focus-anchor')).toBeNull();
  });

  it('should render nothing while closed', () => {
    expect(fixture.nativeElement.querySelector('.panel')).toBeFalsy();
  });

  it('should render the header once opened', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('subtitle', 'Logement · le 8');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.panel-title').textContent,
    ).toContain('Loyer appartement');
    expect(
      fixture.nativeElement.querySelector('.ui-meta').textContent,
    ).toContain('Logement');
  });

  it('should stack above an overlay opened before it', () => {
    const before = LayerUtility.next();
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const backdrop = fixture.nativeElement.querySelector('.backdrop');
    const panel = fixture.nativeElement.querySelector('.panel');

    expect(Number(backdrop.style.zIndex)).toBeGreaterThan(before);
    expect(Number(panel.style.zIndex)).toBe(Number(backdrop.style.zIndex) + 1);
  });

  it('should close on the backdrop', () => {
    const closed = vi.fn();
    component.closed.subscribe(closed);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.backdrop').click();
    fixture.detectChanges();

    expect(component.open()).toBe(false);
    expect(closed).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.panel')).toBeFalsy();
  });
});

@Component({
  imports: [SidePanelComponent, ReactiveFormsModule],
  template: `
    <ui-side-panel title="Nouvelle mesure" [(open)]="open">
      <form [formGroup]="form">
        <input formControlName="weight" />
      </form>
    </ui-side-panel>
  `,
})
class PanelHostComponent {
  readonly open = signal(true);
  readonly form = new FormGroup({ weight: new FormControl('') });
}

describe('SidePanelComponent : saisie en cours', () => {
  let fixture: ComponentFixture<PanelHostComponent>;
  let answer: boolean;
  let confirm: Mock<(data?: string[]) => Observable<boolean>>;

  const backdrop = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('.backdrop');

  beforeEach(async () => {
    answer = false;
    confirm = vi.fn<(data?: string[]) => Observable<boolean>>(() => of(answer));
    await configureTestBed({
      imports: [PanelHostComponent],
      providers: [
        {
          provide: UI_CONFIRM,
          useValue: (action: string, detail: string) =>
            confirm([action, detail]),
        },
      ],
    });
    fixture = TestBed.createComponent(PanelHostComponent);
    fixture.detectChanges();
  });

  it('repart d un formulaire intact a chaque ouverture', () => {
    const host = fixture.componentInstance;
    host.form.controls.weight.markAsDirty();
    host.open.set(false);
    fixture.detectChanges();

    host.open.set(true);
    fixture.detectChanges();
    backdrop().click();

    expect(confirm).not.toHaveBeenCalled();
    expect(host.open()).toBe(false);
  });

  it('ferme directement un formulaire intact', () => {
    backdrop().click();

    expect(confirm).not.toHaveBeenCalled();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('demande confirmation avant de perdre une saisie', () => {
    fixture.componentInstance.form.controls.weight.markAsDirty();

    backdrop().click();

    expect(confirm).toHaveBeenCalledWith([
      'fermer sans enregistrer',
      'Les modifications en cours seront perdues.',
    ]);
    expect(fixture.componentInstance.open()).toBe(true);
  });

  it('ferme une fois l abandon confirme, y compris avec Echap', () => {
    answer = true;
    fixture.componentInstance.form.controls.weight.markAsDirty();

    fixture.nativeElement
      .querySelector('.panel')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(confirm).toHaveBeenCalled();
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('retient la fermeture de l onglet seulement avec une saisie en cours', () => {
    const unload = (): Event => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event;
    };

    expect(unload().defaultPrevented).toBe(false);

    fixture.componentInstance.form.controls.weight.markAsDirty();

    expect(unload().defaultPrevented).toBe(true);
  });

  it('ferme le panneau quand on quitte la page en abandonnant la saisie', () => {
    fixture.componentInstance.form.controls.weight.markAsDirty();

    expect(hasUnsavedChanges()).toBe(true);

    // Ce que fait la garde de route de l'application une fois l'abandon confirmé.
    dirtyUnsavedChanges().forEach((entry) => entry.discard());

    expect(fixture.componentInstance.open()).toBe(false);
    expect(hasUnsavedChanges()).toBe(false);

    fixture.destroy();

    expect(hasUnsavedChanges()).toBe(false);
  });
});

@Component({
  imports: [SidePanelComponent, FormField],
  template: `
    <ui-side-panel title="Nouvelle mesure" [(open)]="open">
      <input [formField]="form.weight" />
    </ui-side-panel>
  `,
})
class SignalPanelHostComponent {
  readonly open = signal(true);
  readonly form = form(signal({ weight: '' }));
}

describe('SidePanelComponent : Signal Forms', () => {
  it('demande confirmation, puis repart intact à la réouverture', async () => {
    const confirm = vi.fn(() => of(false));
    await configureTestBed({
      imports: [SignalPanelHostComponent],
      providers: [{ provide: UI_CONFIRM, useValue: confirm }],
    });
    const fixture = TestBed.createComponent(SignalPanelHostComponent);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    const backdrop = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('.backdrop');

    host.form.weight().markAsDirty();
    backdrop().click();
    expect(confirm).toHaveBeenCalled();

    host.open.set(false);
    fixture.detectChanges();
    host.open.set(true);
    fixture.detectChanges();

    expect(host.form.weight().dirty()).toBe(false);
  });
});
