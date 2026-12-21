import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ActiveFilters, FilterDraft } from './filter-draft';
import { FilterOptionsComponent } from './filter-options.component';
import { FilterPanelComponent } from './filter-panel.component';
import { FilterSectionComponent } from './filter-section.component';

interface Filters {
  kinds: string[];
  done: boolean;
}

@Component({
  imports: [
    FilterPanelComponent,
    FilterSectionComponent,
    FilterOptionsComponent,
  ],
  template: `
    <ui-filter-panel [draft]="draft">
      <ui-filter-section label="Type" [keys]="['kinds']">
        <ui-filter-options
          [chips]="chips"
          [values]="draft.value().kinds"
          (valuesChange)="draft.set('kinds', $event)"
        />
      </ui-filter-section>
    </ui-filter-panel>
  `,
})
class HostComponent {
  readonly applied = signal<Filters>({ kinds: ['a'], done: true });
  readonly chips = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
  ];
  readonly draft = new FilterDraft<Filters>({
    read: () => this.applied(),
    write: (value) => this.applied.set(value),
    defaults: () => ({ kinds: [], done: false }),
    describe: (value) => [
      ...ActiveFilters.many(value, 'kinds', (kind) => kind.toUpperCase()),
      ...ActiveFilters.flag(value, 'done', 'Faits'),
    ],
  });
}

describe('FilterPanelComponent', () => {
  let fixture: ComponentFixture<FilterPanelComponent>;
  let component: FilterPanelComponent;
  let applied: ReturnType<typeof signal<{ done: boolean; kind: string }>>;
  let draft: FilterDraft<{ done: boolean; kind: string }>;

  async function mount(preview: number | null = null, noun?: string) {
    applied = signal({ done: false, kind: '' });
    draft = new FilterDraft({
      read: () => applied(),
      write: (value) => applied.set(value),
      defaults: () => ({ done: false, kind: '' }),
      describe: (value) => [
        ...ActiveFilters.flag(value, 'done', 'Faits', 'bx-check'),
        ...ActiveFilters.one(value, 'kind', (kind) => kind),
      ],
    });
    await TestBed.configureTestingModule({
      imports: [FilterPanelComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('draft', draft);
    fixture.componentRef.setInput('page', 'Tâches');
    fixture.componentRef.setInput('preview', preview);
    if (noun) {
      fixture.componentRef.setInput('noun', noun);
    }
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  }

  it('ouvre le volet depuis les filtres de la page et les applique', async () => {
    const element = await mount();
    applied.set({ done: true, kind: '' });
    fixture.detectChanges();

    expect(element.querySelector('.filter-count')?.textContent).toBe('1');
    element.querySelector<HTMLButtonElement>('.filter-trigger')!.click();
    fixture.detectChanges();

    expect(component.open()).toBe(true);
    expect(draft.value().done).toBe(true);
    expect(component.applyLabel()).toBe('Appliquer');

    draft.set('kind', 'x');
    component.apply();
    expect(component.open()).toBe(false);
    expect(applied()).toEqual({ done: true, kind: 'x' });
  });

  it('affiche chaque filtre actif en puce qui le retire seul', async () => {
    const element = await mount();
    applied.set({ done: true, kind: 'x' });
    fixture.detectChanges();

    expect(element.querySelector('.filter-count')?.textContent).toBe('2');
    const chips = element.querySelectorAll<HTMLElement>('.active-filter');
    expect([...chips].map((chip) => chip.textContent?.trim())).toEqual([
      'Faits',
      'x',
    ]);
    expect(chips[0].querySelector('.bx-check')).not.toBeNull();
    const remove = chips[0].querySelector<HTMLButtonElement>(
      '.active-filter-remove',
    )!;
    expect(remove.getAttribute('aria-label')).toBe('Retirer le filtre : Faits');

    remove.click();
    fixture.detectChanges();
    expect(applied()).toEqual({ done: false, kind: 'x' });
    expect(element.querySelectorAll('.active-filter')).toHaveLength(1);

    element.querySelector<HTMLButtonElement>('ui-filter-reset button')!.click();
    fixture.detectChanges();
    expect(applied()).toEqual({ done: false, kind: '' });
    expect(element.querySelectorAll('.active-filter')).toHaveLength(0);
  });

  it('annonce le nombre de resultats', async () => {
    await mount(3, 'tâches');
    expect(component.applyLabel()).toBe('Voir 3 tâches');

    fixture.componentRef.setInput('preview', 1);
    expect(component.applyLabel()).toBe('Voir 1 tâche');

    fixture.componentRef.setInput('preview', 0);
    expect(component.applyLabel()).toBe('Aucun résultat');

    fixture.componentRef.setInput('noun', 'personnel');
    fixture.componentRef.setInput('preview', 1);
    expect(component.applyLabel()).toBe('Voir 1 personnel');
  });

  it('ouvre la section d’une puce dans un mini-menu, appliquée aussitôt', async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const panel = host.debugElement.children[0]
      .componentInstance as FilterPanelComponent;

    const chips = element.querySelectorAll<HTMLElement>('.active-filter');
    expect(chips).toHaveLength(2);

    chips[0].querySelector<HTMLButtonElement>('.active-filter-edit')!.click();
    host.detectChanges();
    await host.whenStable();

    const popover = document.querySelector<HTMLElement>('.filter-popover');
    expect(panel.open()).toBe(false);
    expect(popover?.querySelector('ui-filter-section')).not.toBeNull();
    expect(popover?.textContent).toContain('Type');

    const options = popover!.querySelectorAll<HTMLButtonElement>(
      'ui-filter-options button',
    );
    options[1].click();
    host.detectChanges();
    await host.whenStable();
    expect(host.componentInstance.applied()).toEqual({
      kinds: ['a', 'b'],
      done: true,
    });
    // Plusieurs valeurs : la première puis « +1 », la liste complète au
    // survol et pour les lecteurs d'écran.
    const edit = element.querySelector<HTMLElement>('.active-filter-edit')!;
    expect(edit.textContent?.replace(/\s+/g, '')).toBe('A+1');
    expect(edit.getAttribute('aria-label')).toBe('Modifier le filtre : A, B');

    panel.closeEdit();
    host.detectChanges();
    await host.whenStable();
    expect(document.querySelector('.filter-popover')).toBeNull();
    // Sans section qui le règle, la puce ouvre tout le volet.
    element
      .querySelectorAll<HTMLElement>('.active-filter')[1]
      .querySelector<HTMLButtonElement>('.active-filter-edit')!
      .click();
    host.detectChanges();
    expect(panel.open()).toBe(true);
    // La section est revenue dans le volet.
    expect(
      document.querySelector('.filter-sections ui-filter-section'),
    ).not.toBeNull();
  });
});
