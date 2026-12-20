/* project_municipi.mjs - Build-time converter: real Milan Municipi + ATM metro data -> inline SVG constants for js/map.js.
 *
 * Inputs (download once, keep under scripts/data/):
 *   scripts/data/ds379_municipi_label.geojson  Comune di Milano open data, dataset ds379 "Territorio: superficie dei Municipi", CC BY 4.0
 *   scripts/data/ds379_municipi_label_4326.json centroids of the same dataset (property key MUNICIPIO), used to check labels
 *   scripts/data/tpl_metropercorsi.geojson     Comune di Milano open data, dataset ds539 "ATM - Percorsi linee metropolitane", CC BY 4.0
 *   scripts/data/tpl_metrofermate.geojson      Comune di Milano open data, dataset ds535 "ATM - Fermate linee metropolitane", CC BY 4.0
 *
 * Usage:
 *   node scripts/project_municipi.mjs            # prints the generated JS block and a summary to stderr
 *   node scripts/project_municipi.mjs --write    # replaces the block between GEO:BEGIN and GEO:END markers in js/map.js
 *
 * Deterministic: no randomness, no network access. Pure Node built-ins only.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "scripts", "data");

const VIEW_W = 1920;
const VIEW_H = 1080;
/* Safe box inside the 16:9 stage: leaves room for HUD, rails and the bottom browser chrome (rule L1). */
const PAD = { left: 120, right: 120, top: 80, bottom: 140 };
const SIMPLIFY_TOLERANCE_M = 28;
const METRO_TOLERANCE_PX = 2.5;
const METRO_CLIP_MARGIN_PX = 26;
const LABEL_MIN_DISTANCE_PX = 84;

/* Local equirectangular projection centered on Milan (Duomo), working in metres. */
const LAT0 = 45.4642;
const LON0 = 9.19;
const KX = 111320 * Math.cos((LAT0 * Math.PI) / 180);
const KY = 110540;

/* ATM route ids (percorso) chosen for M1-M5: the full urban route for each line. */
const METRO_ROUTES = { M1: "100035", M2: "100053", M3: "100081", M4: "100164", M5: "100089" };
const METRO_LINE_NUMBER = { "1": "M1", "2": "M2", "3": "M3", "4": "M4", "5": "M5" };

/* Real quartieri and landmarks used as small place labels (projected with the same transform). */
const PLACE_LABELS = [
  { name: "Duomo", lat: 45.4641, lon: 9.1919 },
  { name: "Cadorna", lat: 45.4685, lon: 9.1765 },
  { name: "Centrale", lat: 45.4859, lon: 9.2043 },
  { name: "Garibaldi", lat: 45.4841, lon: 9.1879 },
  { name: "Navigli", lat: 45.451, lon: 9.174 },
  { name: "San Siro", lat: 45.478, lon: 9.124 },
  { name: "Bovisa", lat: 45.503, lon: 9.161 },
  { name: "Bicocca", lat: 45.514, lon: 9.213 },
  { name: "Lambrate", lat: 45.4846, lon: 9.237 },
  { name: "Corvetto", lat: 45.4405, lon: 9.223 },
  { name: "Lorenteggio", lat: 45.453, lon: 9.118 },
  { name: "Affori", lat: 45.514, lon: 9.167 },
  { name: "Vigentino", lat: 45.428, lon: 9.21 },
  { name: "Niguarda", lat: 45.514, lon: 9.193 },
  { name: "Forlanini", lat: 45.464, lon: 9.268 },
  { name: "Quarto Oggiaro", lat: 45.513, lon: 9.139 }
];

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(DATA, file), "utf8"));
}

function project(lon, lat) {
  return { x: (lon - LON0) * KX, y: (lat - LAT0) * KY };
}

/* Douglas-Peucker on an open polyline in metres. */
function simplify(points, tolerance) {
  if (points.length <= 2) {
    return points.slice();
  }
  const keep = new Array(points.length).fill(false);
  keep[0] = true;
  keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  const tol2 = tolerance * tolerance;
  while (stack.length > 0) {
    const pair = stack.pop();
    const a = points[pair[0]];
    const b = points[pair[1]];
    let maxDist = -1;
    let index = -1;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1e-12;
    for (let i = pair[0] + 1; i < pair[1]; i++) {
      const p = points[i];
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
      const px = a.x + t * dx - p.x;
      const py = a.y + t * dy - p.y;
      const d2 = px * px + py * py;
      if (d2 > maxDist) {
        maxDist = d2;
        index = i;
      }
    }
    if (maxDist > tol2 && index !== -1) {
      keep[index] = true;
      stack.push([pair[0], index], [index, pair[1]]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/* Ring points are SVG objects {x, y}. */
function pointInRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].x;
    const yi = ring[i].y;
    const xj = ring[j].x;
    const yj = ring[j].y;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function distanceToRing(x, y, ring) {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const ax = ring[j].x;
    const ay = ring[j].y;
    const bx = ring[i].x;
    const by = ring[i].y;
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy || 1e-12;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    const px = ax + t * dx - x;
    const py = ay + t * dy - y;
    const d2 = px * px + py * py;
    if (d2 < best) {
      best = d2;
    }
  }
  return Math.sqrt(best);
}

/* Pole of inaccessibility: grid search for the interior point farthest from the boundary. */
function poleOfInaccessibility(ring, bbox, avoid) {
  const cells = 48;
  let best = null;
  const candidates = [];
  for (let gy = 0; gy <= cells; gy++) {
    for (let gx = 0; gx <= cells; gx++) {
      const x = bbox.minX + ((bbox.maxX - bbox.minX) * gx) / cells;
      const y = bbox.minY + ((bbox.maxY - bbox.minY) * gy) / cells;
      if (!pointInRing(x, y, ring)) {
        continue;
      }
      const d = distanceToRing(x, y, ring);
      candidates.push({ x, y, d });
    }
  }
  candidates.sort((a, b) => b.d - a.d);
  for (const c of candidates) {
    const clash = avoid.some((a) => Math.hypot(a.x - c.x, a.y - c.y) < LABEL_MIN_DISTANCE_PX);
    if (!clash) {
      best = c;
      break;
    }
  }
  if (!best && candidates.length > 0) {
    best = candidates[0];
  }
  return best;
}

/* Liang-Barsky segment clip to an axis-aligned rectangle; returns [t0, t1] or null. */
function clipSegment(a, b, rect) {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const tests = [
    [-dx, a.x - rect.minX],
    [dx, rect.maxX - a.x],
    [-dy, a.y - rect.minY],
    [dy, rect.maxY - a.y]
  ];
  for (const [p, q] of tests) {
    if (p === 0) {
      if (q < 0) {
        return null;
      }
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) {
          return null;
        }
        if (r > t0) {
          t0 = r;
        }
      } else {
        if (r < t0) {
          return null;
        }
        if (r < t1) {
          t1 = r;
        }
      }
    }
  }
  return [t0, t1];
}

function clipPolyline(points, rect) {
  const pieces = [];
  let current = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const clipped = clipSegment(a, b, rect);
    if (!clipped) {
      if (current.length > 1) {
        pieces.push(current);
      }
      current = [];
      continue;
    }
    const [t0, t1] = clipped;
    const start = { x: a.x + (b.x - a.x) * t0, y: a.y + (b.y - a.y) * t0 };
    const end = { x: a.x + (b.x - a.x) * t1, y: a.y + (b.y - a.y) * t1 };
    if (current.length === 0) {
      current.push(start);
    } else {
      const last = current[current.length - 1];
      if (Math.hypot(last.x - start.x, last.y - start.y) > 0.5) {
        current.push(start);
      }
    }
    current.push(end);
    if (t1 < 1) {
      if (current.length > 1) {
        pieces.push(current);
      }
      current = [];
    }
  }
  if (current.length > 1) {
    pieces.push(current);
  }
  let best = [];
  let bestLength = -1;
  for (const piece of pieces) {
    let len = 0;
    for (let i = 1; i < piece.length; i++) {
      len += Math.hypot(piece[i].x - piece[i - 1].x, piece[i].y - piece[i - 1].y);
    }
    if (len > bestLength) {
      bestLength = len;
      best = piece;
    }
  }
  return best;
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function fmt(v) {
  const r = round1(v);
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/* ---------- Municipi ---------- */

const municipiGeo = readJson("ds379_municipi_label.geojson");
const labelsGeo = readJson("ds379_municipi_label_4326.json");

const rawRings = {};
for (const feature of municipiGeo.features) {
  const key = feature.properties.MUNICIPIO;
  const id = "M" + key;
  const geom = feature.geometry;
  const polygons = geom.type === "MultiPolygon" ? geom.coordinates : [geom.coordinates];
  const rings = [];
  for (const polygon of polygons) {
    const outer = polygon[0].slice();
    if (outer.length > 1 && outer[0][0] === outer[outer.length - 1][0] && outer[0][1] === outer[outer.length - 1][1]) {
      outer.pop();
    }
    rings.push(outer.map((c) => project(c[0], c[1])));
  }
  rawRings[id] = rings;
}

/* Fit the projected city into the padded box (uniform scale, Y flipped for SVG). */
let minX = Infinity;
let minY = Infinity;
let maxX = -Infinity;
let maxY = -Infinity;
for (const id of Object.keys(rawRings)) {
  for (const ring of rawRings[id]) {
    for (const p of ring) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }
}
const innerW = VIEW_W - PAD.left - PAD.right;
const innerH = VIEW_H - PAD.top - PAD.bottom;
const scale = Math.min(innerW / (maxX - minX), innerH / (maxY - minY));
const drawW = (maxX - minX) * scale;
const drawH = (maxY - minY) * scale;
const offsetX = PAD.left + (innerW - drawW) / 2;
const offsetY = PAD.top + (innerH - drawH) / 2;

function toSvg(p) {
  return { x: offsetX + (p.x - minX) * scale, y: offsetY + (maxY - p.y) * scale };
}
function lonLatToSvg(lon, lat) {
  return toSvg(project(lon, lat));
}

/* ---------- Simplify, emit paths, labels ---------- */

const paths = {};
const labelOrder = ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9"];
const svgRings = {};
const vertexCounts = {};
for (const id of labelOrder) {
  const rings = [];
  let vertices = 0;
  for (const ring of rawRings[id]) {
    const svg = ring.map(toSvg);
    /* Closed ring: simplify with first point repeated at the end. */
    const open = svg.concat([svg[0]]);
    const simple = simplify(open, SIMPLIFY_TOLERANCE_M * scale);
    simple.pop();
    rings.push(simple);
    vertices += simple.length;
  }
  svgRings[id] = rings;
  vertexCounts[id] = vertices;
  paths[id] = rings
    .map((ring) => "M" + ring.map((p) => fmt(p.x) + "," + fmt(p.y)).join(" L") + " Z")
    .join(" ");
}

const placed = [];
const labels = {};
for (const id of labelOrder) {
  const rings = svgRings[id];
  const ring = rings[0];
  const bbox = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const p of ring) {
    bbox.minX = Math.min(bbox.minX, p.x);
    bbox.maxX = Math.max(bbox.maxX, p.x);
    bbox.minY = Math.min(bbox.minY, p.y);
    bbox.maxY = Math.max(bbox.maxY, p.y);
  }
  const pole = poleOfInaccessibility(ring, bbox, placed);
  placed.push(pole);
  labels[id] = [round1(pole.x), round1(pole.y)];
}

/* Cross-check with dataset centroids (informational only). */
const centroidCheck = [];
for (const row of labelsGeo) {
  const id = "M" + row.MUNICIPIO;
  const c = lonLatToSvg(row.LONG_X_4326_CENTROID, row.LAT_Y_4326_CENTROID);
  const l = labels[id];
  centroidCheck.push(id + " pole(" + l[0] + "," + l[1] + ") centroid(" + fmt(c.x) + "," + fmt(c.y) + ") d=" + fmt(Math.hypot(c.x - l[0], c.y - l[1])));
}

/* ---------- Metro lines and stations ---------- */

const routesGeo = readJson("tpl_metropercorsi.geojson");
const stopsGeo = readJson("tpl_metrofermate.geojson");
let geoMinX = Infinity;
let geoMinY = Infinity;
let geoMaxX = -Infinity;
let geoMaxY = -Infinity;
for (const id of labelOrder) {
  for (const ring of svgRings[id]) {
    for (const p of ring) {
      if (p.x < geoMinX) geoMinX = p.x;
      if (p.x > geoMaxX) geoMaxX = p.x;
      if (p.y < geoMinY) geoMinY = p.y;
      if (p.y > geoMaxY) geoMaxY = p.y;
    }
  }
}
const metroRect = {
  minX: geoMinX - METRO_CLIP_MARGIN_PX,
  maxX: geoMaxX + METRO_CLIP_MARGIN_PX,
  minY: geoMinY - METRO_CLIP_MARGIN_PX,
  maxY: geoMaxY + METRO_CLIP_MARGIN_PX
};

const metroById = {};
for (const [lineId, percorso] of Object.entries(METRO_ROUTES)) {
  const feature = routesGeo.features.find((f) => String(f.properties.percorso) === percorso);
  if (!feature) {
    throw new Error("Missing metro route " + percorso + " for " + lineId);
  }
  const points = feature.geometry.coordinates.map((c) => lonLatToSvg(c[0], c[1]));
  const clipped = clipPolyline(points, metroRect);
  const simplified = simplify(clipped, METRO_TOLERANCE_PX);
  metroById[lineId] = {
    id: lineId,
    colorVar: "--m" + lineId.slice(1),
    points: simplified.map((p) => fmt(p.x) + "," + fmt(p.y)).join(" "),
    stations: []
  };
}

let stationsInBox = 0;
for (const feature of stopsGeo.features) {
  const p = lonLatToSvg(feature.geometry.coordinates[0], feature.geometry.coordinates[1]);
  if (p.x < metroRect.minX || p.x > metroRect.maxX || p.y < metroRect.minY || p.y > metroRect.maxY) {
    continue;
  }
  stationsInBox += 1;
  for (const num of String(feature.properties.linee).split(",")) {
    const line = metroById[METRO_LINE_NUMBER[num.trim()]];
    if (line) {
      line.stations.push([round1(p.x), round1(p.y)]);
    }
  }
}

const places = PLACE_LABELS.map((item) => {
  const p = lonLatToSvg(item.lon, item.lat);
  return { name: item.name, x: round1(p.x), y: round1(p.y) };
});

/* ---------- Emit JS block ---------- */

const lines = [];
lines.push("  /* GEO:BEGIN Generated by scripts/project_municipi.mjs from Comune di Milano open data (CC BY 4.0). Do not edit by hand. */");
lines.push("  const ZONE_PATHS = {");
for (const id of labelOrder) {
  lines.push("    " + id + ": \"" + paths[id] + "\"" + (id === labelOrder[labelOrder.length - 1] ? "" : ","));
}
lines.push("  };");
lines.push("");
lines.push("  /* Label anchors: pole of inaccessibility of each simplified polygon, minimum distance " + LABEL_MIN_DISTANCE_PX + " px. */");
lines.push("  const LABEL_POSITIONS = {");
for (const id of labelOrder) {
  lines.push("    " + id + ": [" + labels[id][0] + ", " + labels[id][1] + "]" + (id === labelOrder[labelOrder.length - 1] ? "" : ","));
}
lines.push("  };");
lines.push("");
lines.push("  const PLACE_LABELS = [");
places.forEach((p, i) => {
  lines.push("    { name: \"" + p.name + "\", x: " + p.x + ", y: " + p.y + " }" + (i === places.length - 1 ? "" : ","));
});
lines.push("  ];");
lines.push("");
lines.push("  const METRO_LINES = [");
Object.keys(metroById).forEach((id, i, arr) => {
  const line = metroById[id];
  lines.push("    { id: \"" + line.id + "\", colorVar: \"" + line.colorVar + "\", points: \"" + line.points + "\", stations: [" +
    line.stations.map((s) => "[" + s[0] + ", " + s[1] + "]").join(", ") + "] }" + (i === arr.length - 1 ? "" : ","));
});
lines.push("  ];");
lines.push("");
lines.push("  /* Real landmarks for the Area B/C circles, roads, canal and smog: " + JSON.stringify(places.slice(0, 1)) + ". */");
lines.push("  const GEO_FRAME = { left: " + round1(geoMinX) + ", top: " + round1(geoMinY) + ", right: " + round1(geoMaxX) + ", bottom: " + round1(geoMaxY) + " };");
lines.push("  /* GEO:END */");
const block = lines.join("\n");

if (process.argv.includes("--write")) {
  const file = path.join(ROOT, "js", "map.js");
  const source = fs.readFileSync(file, "utf8");
  const start = source.indexOf("  /* GEO:BEGIN");
  const end = source.indexOf("  /* GEO:END */");
  if (start === -1 || end === -1) {
    throw new Error("Markers GEO:BEGIN / GEO:END not found in js/map.js");
  }
  const next = source.slice(0, start) + block + source.slice(end + "  /* GEO:END */".length);
  fs.writeFileSync(file, next, "utf8");
}

console.log(block);
const summary = {
  features: municipiGeo.features.length,
  vertices: vertexCounts,
  totalVertices: Object.values(vertexCounts).reduce((a, b) => a + b, 0),
  scalePxPerMetre: Math.round(scale * 10000) / 10000,
  cityBounds: { minX: Math.round(minX), minY: Math.round(minY), maxX: Math.round(maxX), maxY: Math.round(maxY) },
  safeBox: { left: PAD.left, top: PAD.top, right: VIEW_W - PAD.right, bottom: VIEW_H - PAD.bottom },
  drawnSize: { width: Math.round(drawW), height: Math.round(drawH), offsetX: Math.round(offsetX), offsetY: Math.round(offsetY) },
  labels,
  centroidCheck,
  metroVertices: Object.fromEntries(Object.entries(metroById).map(([k, v]) => [k, v.points.split(" ").length])),
  metroStations: Object.fromEntries(Object.entries(metroById).map(([k, v]) => [k, v.stations.length])),
  stationsInBox
};
console.error(JSON.stringify(summary, null, 2));
