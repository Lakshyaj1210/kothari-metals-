/**
 * Build script to generate an accurate projected SVG map of India
 * from Natural Earth 1:10m "Admin 0 – Countries" (India point-of-view).
 *
 * Usage: npm run build:map
 */

import { execFileSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import * as d3Geo from 'd3-geo';
import * as shapefile from 'shapefile';
import * as topojsonClient from 'topojson-client';
import * as topojsonServer from 'topojson-server';
import * as topojsonSimplify from 'topojson-simplify';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const NE_URL = 'https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries_ind.zip';
const CACHE_DIR = path.join(os.tmpdir(), 'ne_india');
const ZIP_PATH = path.join(CACHE_DIR, 'ne_10m_admin_0_countries_ind.zip');
const EXTRACT_DIR = path.join(CACHE_DIR, 'extracted');
const SHP_NAME = 'ne_10m_admin_0_countries_ind.shp';
const DBF_NAME = 'ne_10m_admin_0_countries_ind.dbf';

const WIDTH = 600;
const HEIGHT = 680;
const PAD = 28;

async function ensureShapefile() {
  const envDir = process.env.NE_INDIA_DIR;
  if (envDir && existsSync(path.join(envDir, SHP_NAME))) {
    return envDir;
  }

  const cachedShp = path.join(EXTRACT_DIR, SHP_NAME);
  if (existsSync(cachedShp) && existsSync(path.join(EXTRACT_DIR, DBF_NAME))) {
    return EXTRACT_DIR;
  }

  mkdirSync(EXTRACT_DIR, { recursive: true });

  if (!existsSync(ZIP_PATH)) {
    console.log(`Downloading Natural Earth India POV shapefile from ${NE_URL}...`);
    const res = await fetch(NE_URL);
    if (!res.ok || !res.body) {
      throw new Error(
        `Failed to download Natural Earth dataset (${res.status} ${res.statusText}). ` +
          'Download ne_10m_admin_0_countries_ind.zip manually from ' +
          'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/ and set NE_INDIA_DIR.',
      );
    }
    await pipeline(Readable.fromWeb(res.body), createWriteStream(ZIP_PATH));
  }

  console.log('Extracting shapefile...');
  try {
    execFileSync('tar', ['-xf', ZIP_PATH, '-C', EXTRACT_DIR], { stdio: 'inherit' });
  } catch {
    if (process.platform === 'win32') {
      execFileSync(
        'powershell',
        ['-NoProfile', '-Command', `Expand-Archive -Force '${ZIP_PATH}' '${EXTRACT_DIR}'`],
        { stdio: 'inherit' },
      );
    } else {
      execFileSync('unzip', ['-o', ZIP_PATH, '-d', EXTRACT_DIR], { stdio: 'inherit' });
    }
  }

  if (!existsSync(cachedShp)) {
    throw new Error(`Expected ${cachedShp} after extraction, but file was not found.`);
  }
  return EXTRACT_DIR;
}

async function readIndiaFeature(shpDir) {
  const source = await shapefile.open(path.join(shpDir, SHP_NAME), path.join(shpDir, DBF_NAME));
  let indiaFeature = null;

  while (true) {
    const record = await source.read();
    if (record.done) break;
    const props = record.value?.properties ?? {};
    if (props.ISO_A3 === 'IND' || props.ADM0_A3 === 'IND') {
      indiaFeature = record.value;
      break;
    }
  }

  if (!indiaFeature) {
    throw new Error('Could not find India feature (ISO_A3=IND / ADM0_A3=IND) in shapefile.');
  }

  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLon = Infinity;
  let maxLon = -Infinity;
  const polys =
    indiaFeature.geometry.type === 'Polygon'
      ? [indiaFeature.geometry.coordinates]
      : indiaFeature.geometry.coordinates;

  for (const poly of polys) {
    for (const ring of poly) {
      for (const [lon, lat] of ring) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
    }
  }

  // Verify India POV borders: full J&K/Ladakh reaches ~37°N (de-facto non-POV stops near 35.5°N)
  if (maxLat < 36.8) {
    throw new Error(
      `Extracted India outline max latitude is ${maxLat.toFixed(2)}°N (< 36.8°N). ` +
        'Ensure the Natural Earth India POV (ne_10m_admin_0_countries_ind) file is being used.',
    );
  }
  if (polys.length < 2) {
    throw new Error('Expected MultiPolygon with mainland + Andaman & Nicobar / Lakshadweep islands.');
  }

  console.log(
    `Verified India POV bounds: lat [${minLat.toFixed(2)}, ${maxLat.toFixed(2)}], ` +
      `lon [${minLon.toFixed(2)}, ${maxLon.toFixed(2)}], polygons: ${polys.length}`,
  );
  return indiaFeature;
}

function loadBranches() {
  const branchesPath = path.join(ROOT_DIR, 'src', 'data', 'branches.ts');
  const sourceText = readFileSync(branchesPath, 'utf8');
  const transpiled = ts.transpileModule(sourceText, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

  const dataUrl = `data:text/javascript;base64,${Buffer.from(transpiled, 'utf8').toString('base64')}`;
  return import(dataUrl).then((mod) => mod.branches);
}

function fmt(n) {
  const s = n.toFixed(1);
  return s === '-0.0' || s === '0.0' ? '0' : s.endsWith('.0') ? s.slice(0, -2) : s;
}

function buildRoundedPath(projection, geojson) {
  let parts = [];
  let ringPoints = [];

  const flushRing = () => {
    if (ringPoints.length < 3) {
      ringPoints = [];
      return;
    }
    // Check bounding box so collapsed sub-pixel specks don't add noisy stray dots
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of ringPoints) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (maxX - minX < 0.8 && maxY - minY < 0.8) {
      ringPoints = [];
      return;
    }

    const [sx, sy] = ringPoints[0];
    let d = `M${fmt(sx)},${fmt(sy)}`;
    for (let i = 1; i < ringPoints.length; i++) {
      const [x, y] = ringPoints[i];
      d += `L${fmt(x)},${fmt(y)}`;
    }
    d += 'Z';
    parts.push(d);
    ringPoints = [];
  };

  const ctx = {
    beginPath() {},
    moveTo(x, y) {
      flushRing();
      ringPoints.push([Number(x.toFixed(1)), Number(y.toFixed(1))]);
    },
    lineTo(x, y) {
      const rx = Number(x.toFixed(1));
      const ry = Number(y.toFixed(1));
      const last = ringPoints[ringPoints.length - 1];
      if (!last || last[0] !== rx || last[1] !== ry) {
        ringPoints.push([rx, ry]);
      }
    },
    closePath() {
      flushRing();
    },
  };

  d3Geo.geoPath(projection, ctx)(geojson);
  flushRing();
  return parts.join('');
}

async function main() {
  const shpDir = await ensureShapefile();
  const indiaFeature = await readIndiaFeature(shpDir);
  const branches = await loadBranches();

  const projection = d3Geo
    .geoConicConformal()
    .rotate([-80.5, 0])
    .parallels([12.5, 28.5])
    .fitExtent(
      [
        [PAD, PAD],
        [WIDTH - PAD, HEIGHT - PAD],
      ],
      indiaFeature,
    );

  // Convert to TopoJSON and simplify while preserving coastal detail & islands
  const rawTopology = topojsonServer.topology({ india: indiaFeature }, 1e5);
  const pre = topojsonSimplify.presimplify(rawTopology);
  // Keep points above ~0.00018 steradian-like planar weight threshold (~15% quantile preserves islands cleanly)
  const threshold = topojsonSimplify.quantile(pre, 0.25);
  const simplifiedTopo = topojsonSimplify.simplify(pre, threshold);
  const simplifiedGeo = topojsonClient.feature(simplifiedTopo, simplifiedTopo.objects.india);

  const outlinePath = buildRoundedPath(projection, simplifiedGeo);

  const branchMapCoords = {};
  for (const branch of branches) {
    const projected = projection([branch.lng, branch.lat]);
    if (!projected) {
      throw new Error(`Failed to project branch ${branch.id} (${branch.lat}, ${branch.lng})`);
    }
    branchMapCoords[branch.id] = {
      x: Number(projected[0].toFixed(1)),
      y: Number(projected[1].toFixed(1)),
    };
  }

  const outPath = path.join(ROOT_DIR, 'src', 'data', 'indiaMap.generated.ts');
  const output = `// AUTO-GENERATED by scripts/build-india-map.mjs — do not edit manually.
// Source: Natural Earth 1:10m Admin 0 Countries (India POV: ne_10m_admin_0_countries_ind)
// Projection: Lambert Conformal Conic (d3.geoConicConformal, rotate [-80.5, 0], parallels [12.5, 28.5])

export const INDIA_MAP_VIEWBOX = {
  width: ${WIDTH},
  height: ${HEIGHT},
} as const;

export const INDIA_MAP_SOURCE =
  'Natural Earth 1:10m Admin 0 Countries (India POV)' as const;

export const indiaOutlinePath = ${JSON.stringify(outlinePath)};

export const branchMapCoords: Record<string, { x: number; y: number }> = ${JSON.stringify(
    branchMapCoords,
    null,
    2,
  )};
`;

  writeFileSync(outPath, output, 'utf8');
  const sizeKb = (statSync(outPath).size / 1024).toFixed(2);
  console.log(`Generated ${path.relative(ROOT_DIR, outPath)} (${sizeKb} KB)`);
  console.log('Projected branch coordinates:', branchMapCoords);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
