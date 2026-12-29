import { Location } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

export interface SettingsSection {
  key: string;
  title: string;
  icon: string;
  /** Titre du groupe dans la liste sur téléphone ; les rubriques d'un même
      groupe doivent se suivre. */
  group?: string;
  /** Compteur neutre : un nombre, ou une part comme « 8/10 ». */
  count?: number | string;
  /** Compteur rouge : ce qui attend une action. */
  alert?: number;
}

interface SettingsGroup {
  title: string;
  sections: SettingsSection[];
}

/** En dessous, la liste des rubriques et la rubrique ouverte se succèdent. */
const MOBILE_QUERY = '(max-width: 900px)';
/** Marque l'entrée d'historique ouverte depuis la liste. */
const FROM_LIST = 'uiSettingsFromList';

/**
 * Page de réglages. Sur grand écran, le menu des rubriques à gauche et la
 * rubrique ouverte à droite ; sur téléphone, toutes les rubriques en liste,
 * puis la rubrique choisie seule avec un bouton de retour. La rubrique vit
 * dans l'URL (`?<param>=clé`).
 *
 * L'application projette le contenu de la rubrique ouverte (`current()`), et
 * peut marquer `uiSettingsIntro` et `uiSettingsFooter` ce qui entoure le menu,
 * masqué quand une rubrique est ouverte sur téléphone.
 */
@Component({
  selector: 'ui-settings-layout',
  templateUrl: './settings-layout.component.html',
  styleUrl: './settings-layout.component.css',
  host: { '[class.is-mobile]': 'mobile()' },
})
export class SettingsLayoutComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly sections = input<SettingsSection[]>([]);
  /** Nom du paramètre d'URL qui porte la rubrique. */
  readonly param = input('section');
  readonly menuLabel = input('Rubriques des paramètres');
  readonly backLabel = input('Paramètres');

  private readonly title = viewChild<ElementRef<HTMLElement>>('title');
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly mobile = signal(false);

  /** La rubrique affichée ; aucune sur la liste d'un téléphone. */
  readonly current = computed<SettingsSection | undefined>(() => {
    const requested = this.params().get(this.param());
    const found = this.sections().find((section) => section.key === requested);

    return found ?? (this.mobile() ? undefined : this.sections()[0]);
  });
  /** Une rubrique occupe seule l'écran d'un téléphone. */
  readonly detail = computed(() => this.mobile() && !!this.current());

  readonly groups = computed<SettingsGroup[]>(() => {
    const groups: SettingsGroup[] = [];

    for (const section of this.sections()) {
      const title = this.mobile() ? (section.group ?? '') : '';
      const last = groups.at(-1);
      if (last && last.title === title) {
        last.sections.push(section);
      } else {
        groups.push({ title, sections: [section] });
      }
    }

    return groups;
  });

  constructor() {
    const media =
      typeof matchMedia === 'function' ? matchMedia(MOBILE_QUERY) : null;
    if (media) {
      this.mobile.set(media.matches);
      const update = () => this.mobile.set(media.matches);
      media.addEventListener('change', update);
      inject(DestroyRef).onDestroy(() =>
        media.removeEventListener('change', update),
      );
    }
  }

  /**
   * Depuis la liste d'un téléphone, ajoute une entrée d'historique pour que le
   * retour du navigateur y revienne ; ailleurs, remplace l'adresse.
   */
  open(key: string): void {
    const fromList = this.mobile() && !this.detail();

    void this.router
      .navigate([], {
        relativeTo: this.route,
        queryParams: { [this.param()]: key },
        queryParamsHandling: 'merge',
        replaceUrl: !fromList,
        ...(fromList ? { state: { [FROM_LIST]: true } } : {}),
      })
      .then(() => this.showTop());
  }

  /** Revient à la liste des rubriques. */
  back(): void {
    const state = this.location.getState() as Record<string, unknown> | null;

    if (state?.[FROM_LIST]) {
      this.location.back();
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [this.param()]: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private showTop(): void {
    if (!this.mobile()) {
      return;
    }

    afterNextRender(
      () => {
        this.host.nativeElement.scrollIntoView?.({ block: 'start' });
        this.title()?.nativeElement.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }
}
