import { Vector3 } from "three";

/** Convertit latitude/longitude en point 3D sur une sphère de rayon r. */
export function latLonToVec3(lat: number, lon: number, r: number): Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/** Villes reliées par les arcs (illustratif : à ajuster selon la présence réelle du HCFCED). */
export const HUB = { name: "Paris", lat: 48.86, lon: 2.35 };
export const CITIES = [
  { name: "Dakar", lat: 14.72, lon: -17.47 },
  { name: "Abidjan", lat: 5.36, lon: -4.01 },
  { name: "Douala", lat: 4.05, lon: 9.7 },
  { name: "Yaoundé", lat: 3.87, lon: 11.52 },
  { name: "Kinshasa", lat: -4.32, lon: 15.31 },
  { name: "Libreville", lat: 0.42, lon: 9.47 },
  { name: "Lomé", lat: 6.13, lon: 1.22 },
  { name: "Bamako", lat: 12.64, lon: -8.0 },
  { name: "Bruxelles", lat: 50.85, lon: 4.35 },
  { name: "Montréal", lat: 45.5, lon: -73.57 },
];
