import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of, shareReplay } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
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

  getShapes(): Observable<Record<string, CountryShape>> {
    this.shapes$ ??= this.http.get<Record<string, CountryShape>>(this.url).pipe(
      catchError(() => of({})),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    return this.shapes$;
  }

  getShape(numericCode: string): Observable<CountryShape | null> {
    return this.getShapes().pipe(map((shapes) => shapes[numericCode] ?? null));
  }
}
