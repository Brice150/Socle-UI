import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { VersionBump, versionBump } from '@brice150/socle-ui/utils';

/** Nature d'un changement, telle que l'utilisateur la lit. */
export type ReleaseChangeType = 'feature' | 'improvement' | 'fix';

export interface ReleaseChange {
  type: ReleaseChangeType;
  text: string;
}

/** Une version publiée : numéro semver, date (AAAA-MM-JJ) et changements. */
export interface Release {
  version: string;
  date: string;
  summary?: string;
  changes: ReleaseChange[];
}

interface ReleaseGroup {
  type: ReleaseChangeType;
  label: string;
  icon: string;
  changes: ReleaseChange[];
}

interface ReleaseView extends Release {
  anchor: string;
  dateLabel: string;
  bump: VersionBump | null;
  groups: ReleaseGroup[];
}

const GROUPS: Omit<ReleaseGroup, 'changes'>[] = [
  { type: 'feature', label: 'Nouveautés', icon: 'bxs-star' },
  { type: 'improvement', label: 'Améliorations', icon: 'bxs-magic-wand' },
  { type: 'fix', label: 'Corrections', icon: 'bxs-wrench' },
];

const BUMP_LABELS: Record<VersionBump, string> = {
  major: 'Version majeure',
  minor: 'Version mineure',
  patch: 'Correctif',
};

const DATE_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });

/** Ancre d'une version dans la page : `#v1-2-0`. */
export function releaseAnchor(version: string): string {
  return `v${version.replace(/\./g, '-')}`;
}

/**
 * Liste des versions, de la plus récente à la plus ancienne, chacune avec ses
 * changements regroupés par nature. Chaque version porte une ancre
 * (`releaseAnchor`) pour qu'un lien mène directement à elle.
 */
@Component({
  selector: 'ui-release-notes',
  imports: [],
  templateUrl: './release-notes.component.html',
  styleUrl: './release-notes.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReleaseNotesComponent {
  readonly releases = input.required<Release[]>();
  /** Version en service, signalée dans la liste. */
  readonly current = input<string>();
  /** Texte affiché quand aucune version n'est publiée. */
  readonly emptyText = input('Aucune note de version pour le moment');

  readonly bumpLabels = BUMP_LABELS;

  readonly views = computed<ReleaseView[]>(() => {
    const releases = this.releases();

    return releases.map((release, index) => ({
      ...release,
      anchor: releaseAnchor(release.version),
      dateLabel: DATE_FORMAT.format(new Date(`${release.date}T12:00:00`)),
      bump: versionBump(releases[index + 1]?.version, release.version),
      groups: GROUPS.map((group) => ({
        ...group,
        changes: release.changes.filter((change) => change.type === group.type),
      })).filter((group) => group.changes.length),
    }));
  });
}
