import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, of, shareReplay } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { UI_WORLD_MAP_URL } from '@brice150/socle-ui';

export interface CountryShape {
  d: string;
  b: [number, number, number, number];
}

/** Formes des pays de la carte du monde, chargées une seule fois. */
@Injectable({ providedIn: 'root' })
export class WorldMapService {
  private http = inject(HttpClient);
  private url = inject(UI_WORLD_MAP_URL);
  private shapes$?: Observable<Record<string, CountryShape>>;

  /** État du chargement des formes : la carte affiche un message tant
   * qu'elles ne sont pas prêtes, ou si elles n'ont pas pu être lues. */
  readonly status = signal<'loading' | 'ready' | 'error'>('loading');

  getShapes(): Observable<Record<string, CountryShape>> {
    this.shapes$ ??= this.http.get<Record<string, CountryShape>>(this.url).pipe(
      tap(() => this.status.set('ready')),
      catchError(() => {
        this.status.set('error');
        return of({});
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    return this.shapes$;
  }

  getShape(numericCode: string): Observable<CountryShape | null> {
    return this.getShapes().pipe(map((shapes) => shapes[numericCode] ?? null));
  }
}
