import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { feature } from 'topojson-client';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'scripts/data/world-countries-110m.json');
const OUTPUT = join(ROOT, 'projects/socle-ui/assets/data/world-map.json');

const EXCLUDED = new Set(['010']);
const PRECISION = 2;

function round(value) {
  return Number(value.toFixed(PRECISION));
}

function projectX(longitude) {
  return round(longitude + 180);
}

function projectY(latitude) {
  return round(90 - latitude);
}

function cutAntimeridian(ring) {
  const parts = [];
  let current = [];

  for (let index = 0; index < ring.length; index++) {
    const [longitude, latitude] = ring[index];

    if (index > 0) {
      const [previousLongitude, previousLatitude] = ring[index - 1];
      const delta = longitude - previousLongitude;

      if (Math.abs(delta) > 180) {
        const shortest = delta > 0 ? delta - 360 : delta + 360;
        const edge = shortest
          ? shortest > 0
            ? 180
            : -180
          : previousLongitude > 0
            ? 180
            : -180;
        const ratio = shortest
          ? Math.min(Math.max((edge - previousLongitude) / shortest, 0), 1)
          : 0;
        const crossing =
          previousLatitude + ratio * (latitude - previousLatitude);

        current.push([edge, crossing]);
        parts.push(current);
        current = [[-edge, crossing]];
      }
    }

    current.push([longitude, latitude]);
  }

  parts.push(current);

  if (parts.length === 1) {
    return parts;
  }

  const [first, ...rest] = parts;
  const last = rest.pop();

  return [[...last, ...first], ...rest];
}

function ringPath(ring) {
  const points = [];
  let previous = null;

  for (const [longitude, latitude] of ring) {
    const point = [projectX(longitude), projectY(latitude)];

    if (previous && point[0] === previous[0] && point[1] === previous[1]) {
      continue;
    }

    points.push(point);
    previous = point;
  }

  if (points.length < 3) {
    return null;
  }

  const [start, ...rest] = points;

  return `M${start[0]} ${start[1]}${rest
    .map((point) => `L${point[0]} ${point[1]}`)
    .join('')}Z`;
}

function ringPaths(ring) {
  return cutAntimeridian(ring).map(ringPath).filter(Boolean).join('');
}

function polygons(geometry) {
  if (geometry.type === 'Polygon') {
    return [geometry.coordinates];
  }

  return geometry.type === 'MultiPolygon' ? geometry.coordinates : [];
}

function bounds(rings) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];

  for (const ring of rings) {
    for (const [longitude, latitude] of ring) {
      const x = projectX(longitude);
      const y = projectY(latitude);

      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
  }

  return box;
}

function mainBounds(polygonList) {
  let widest = null;

  for (const polygon of polygonList) {
    for (const part of cutAntimeridian(polygon[0])) {
      const box = bounds([part]);
      const area = (box[2] - box[0]) * (box[3] - box[1]);

      if (!widest || area > widest.area) {
        widest = { box, area };
      }
    }
  }

  return widest?.box ?? null;
}

function build() {
  const topology = JSON.parse(readFileSync(SOURCE, 'utf8'));
  const countries = feature(topology, topology.objects.countries);
  const shapes = {};

  for (const country of countries.features) {
    const id = country.id;

    if (!id || EXCLUDED.has(id)) {
      continue;
    }

    const polygonList = polygons(country.geometry ?? {});
    const path = polygonList
      .flatMap((polygon) => polygon.map(ringPaths))
      .filter(Boolean)
      .join('');
    const box = mainBounds(polygonList);

    if (!path || !box) {
      continue;
    }

    shapes[id] = { d: path, b: box };
  }

  writeFileSync(OUTPUT, JSON.stringify(shapes));

  const size = (JSON.stringify(shapes).length / 1024).toFixed(0);
  console.log(`${Object.keys(shapes).length} pays écrits (${size} Ko)`);
}

build();
