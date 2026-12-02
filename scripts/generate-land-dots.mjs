// Génère les points du globe placés uniquement sur les terres (données libres Natural Earth via world-atlas).
// Usage : node scripts/generate-land-dots.mjs  → écrit src/three/landDots.json
// Type de point : 0 = terre, 1 = Afrique, 2 = France.
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains, geoBounds } from "d3-geo";

const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/countries-50m.json", import.meta.url)));
const countries = feature(topo, topo.objects.countries).features;
const AFRICA = new Set(("012 024 204 072 854 108 120 132 140 148 174 178 180 384 262 818 226 232 748 231 266 270 288 324 624 404 426 430 434 450 454 466 478 480 504 508 516 562 566 646 678 686 690 694 706 710 728 729 834 768 788 800 894 716 732").split(" "));
const FRANCE = "250";
const withBox = countries.map((f) => ({ f, b: geoBounds(f), t: f.id === FRANCE ? 2 : AFRICA.has(f.id) ? 1 : 0 }));

const N = 22000, golden = Math.PI * (3 - Math.sqrt(5)), out = [];
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  let lon = ((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180) / Math.PI);
  for (const { f, b, t } of withBox) {
    const [[x0, y0], [x1, y1]] = b;
    const inLon = x0 <= x1 ? lon >= x0 && lon <= x1 : lon >= x0 || lon <= x1;
    if (lat < y0 || lat > y1 || !inLon) continue;
    if (geoContains(f, [lon, lat])) { out.push(+lat.toFixed(2), +lon.toFixed(2), t); break; }
  }
}
writeFileSync(new URL("../src/three/landDots.json", import.meta.url), JSON.stringify(out));
console.log(`${out.length / 3} points de terre (dont ${out.filter((v, i) => i % 3 === 2 && v === 1).length} en Afrique, ${out.filter((v, i) => i % 3 === 2 && v === 2).length} en France)`);
