import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Clock, Color, Group,
  MathUtils, Mesh, MeshBasicMaterial, PerspectiveCamera, Points, PointsMaterial, QuadraticBezierCurve3, RingGeometry,
  Scene, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, Vector3, WebGLRenderer,
} from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { CITIES, HUB, latLonToVec3 } from "./geo";
import landDots from "./landDots.json";
import { scrollProgress } from "../hooks/useScrollProgress";

/*
 * Globe 3D du HCFCED, écrit directement avec Three.js (sans surcouche) :
 * seules les parties de Three.js utilisées sont chargées, ce qui allège fortement le site.
 */

const R = 2;
const GOLD = new Color("#ffb600");
const MAGENTA = new Color("#e0186a");
// Couleurs du logo hcfce : chaque arc prend l'une d'elles.
const LOGO = ["#4f8fe8", "#5aa61c", "#e0186a", "#ffb600"].map((c) => new Color(c));
const INTRO = 2.2; // durée de l'arrivée du globe (secondes)

/** Le « voyage » de la caméra : à chaque avancement du défilement (p) correspond une vue du globe. */
const JOURNEY = [
  { p: 0.0, lat: 22, lon: 12, dist: 7.2, x: 1.9 }, // vue d'ensemble Europe–Afrique
  { p: 0.28, lat: 44, lon: 2, dist: 4.6, x: 1.2 }, // plongée vers Paris
  { p: 0.55, lat: 2, lon: 14, dist: 4.9, x: 1.4 }, // l'Afrique centrale et de l'Ouest
  { p: 0.8, lat: 28, lon: -32, dist: 6.4, x: 1.0 }, // l'Atlantique et la diaspora
  { p: 1.0, lat: 18, lon: 8, dist: 8.2, x: 0 }, // recul final
];

function journeyAt(p: number) {
  let i = 0;
  while (i < JOURNEY.length - 2 && p > JOURNEY[i + 1].p) i++;
  const a = JOURNEY[i], b = JOURNEY[i + 1];
  const t = MathUtils.smoothstep(p, a.p, b.p);
  const mix = (k: "lat" | "lon" | "dist" | "x") => a[k] + (b[k] - a[k]) * t;
  return { lat: mix("lat"), lon: mix("lon"), dist: mix("dist"), x: mix("x") };
}

/** Texture de lueur (dégradé radial) : remplace un effet de post-traitement coûteux. */
function makeGlow() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!, grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.45)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

/** Points sur les terres : bleu pour le monde, jaune pour l'Afrique, magenta pour la France. */
function makeLand(uniforms: { uTime: { value: number }; uPixel: { value: number } }) {
  const n = landDots.length / 3;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
  const world = new Color("#4f8fe8"), africa = new Color("#ffb600"), france = new Color("#ff3d86");
  for (let i = 0; i < n; i++) {
    const type = landDots[i * 3 + 2];
    pos.set(latLonToVec3(landDots[i * 3], landDots[i * 3 + 1], R).toArray(), i * 3);
    const c = type === 2 ? france : type === 1 ? africa : world;
    col.set([c.r, c.g, c.b], i * 3);
    size[i] = type === 2 ? 2.6 : type === 1 ? 1.5 : 1.0;
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(pos, 3));
  geo.setAttribute("color", new BufferAttribute(col, 3));
  geo.setAttribute("size", new BufferAttribute(size, 1));
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      attribute float size; attribute vec3 color; varying vec3 vColor; varying float vFade;
      uniform float uTime; uniform float uPixel;
      void main(){
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * position);
        vFade = smoothstep(-0.15, 0.35, dot(n, normalize(-mv.xyz)));
        float tw = 0.85 + 0.15 * sin(uTime * 1.6 + position.x * 9.0 + position.y * 7.0);
        gl_PointSize = min(size * tw * uPixel * (15.0 / -mv.z), 7.0 * uPixel);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vFade;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = (smoothstep(0.5, 0.0, d) * 0.6 + smoothstep(0.22, 0.1, d)) * vFade;
        gl_FragColor = vec4(vColor * 1.2, a);
      }`,
  });
  return new Points(geo, mat);
}

function makeOcean() {
  return new Mesh(
    new SphereGeometry(R * 0.99, 64, 64),
    new ShaderMaterial({
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.5); gl_FragColor = vec4(vec3(0.02, 0.05, 0.12) + vec3(0.2, 0.4, 0.85) * f, 1.0); }`,
    }),
  );
}

function makeAtmosphere() {
  const m = new Mesh(
    new SphereGeometry(R, 48, 48),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      uniforms: { uColor: { value: new Color("#3a7be0") } },
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uColor; varying vec3 vN; void main(){ float i = pow(0.7 - dot(vN, vec3(0.0,0.0,1.0)), 3.2); gl_FragColor = vec4(uColor, 1.0) * i * 1.6; }`,
    }),
  );
  m.scale.setScalar(1.2);
  return m;
}

/** Ligne épaisse en pointillés animables (Line2 de Three.js). */
function fatLine(points: Vector3[], color: Color, width: number, opacity: number) {
  const geo = new LineGeometry();
  geo.setPositions(points.flatMap((p) => [p.x, p.y, p.z]));
  const mat = new LineMaterial({ color, linewidth: width, transparent: true, opacity, dashed: true, dashScale: 1, dashSize: 0, gapSize: 1, depthWrite: false, blending: AdditiveBlending });
  const l = new Line2(geo, mat);
  l.computeLineDistances();
  return l;
}

type Updater = (t: number) => void;

/** Arc lumineux Paris → ville : il se dessine à l'arrivée, puis une impulsion y circule. */
function makeArc(to: Vector3, delay: number, color: Color, lines: Line2[]): [Group, Updater] {
  const from = latLonToVec3(HUB.lat, HUB.lon, R);
  const mid = from.clone().add(to).multiplyScalar(0.5).normalize().multiplyScalar(R + from.distanceTo(to) * 0.5);
  const pts = new QuadraticBezierCurve3(from, mid, to).getPoints(64);
  const length = pts.reduce((s, p, i) => (i ? s + p.distanceTo(pts[i - 1]) : 0), 0);
  const trail = fatLine(pts, color, 1.2, 0.45);
  const glow = fatLine(pts, color, 6, 0.12);
  const pulse = fatLine(pts, color.clone().multiplyScalar(1.6), 2.4, 1);
  lines.push(trail, glow, pulse);
  const g = new Group();
  g.add(trail, glow, pulse);
  return [
    g,
    (t) => {
      const grow = MathUtils.clamp((t - 0.9 - delay * 0.2) / 1.2, 0, 1) * length;
      trail.material.dashSize = grow;
      trail.material.gapSize = length - grow + 0.0001;
      const off = -(((t * 0.4 + delay) % 1.6) / 1.6) * length * 1.6;
      for (const l of [pulse, glow]) {
        l.material.dashSize = length * 0.12;
        l.material.gapSize = length * 1.5;
        l.material.dashOffset = off;
      }
    },
  ];
}

/** Ville : point lumineux + onde qui s'élargit. */
function makeMarker(pos: Vector3, color: Color, glow: CanvasTexture, hub = false): [Group, Updater] {
  const g = new Group();
  g.position.copy(pos);
  g.lookAt(pos.clone().multiplyScalar(2));
  const halo = new Sprite(new SpriteMaterial({ map: glow, color, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0.9 }));
  halo.scale.setScalar(hub ? 0.32 : 0.2);
  const dot = new Mesh(new CircleGeometry(hub ? 0.03 : 0.02, 20), new MeshBasicMaterial({ color: color.clone().multiplyScalar(1.4) }));
  const ringMat = new MeshBasicMaterial({ color, transparent: true, blending: AdditiveBlending, depthWrite: false });
  const ring = new Mesh(new RingGeometry(hub ? 0.04 : 0.026, hub ? 0.048 : 0.032, 28), ringMat);
  g.add(halo, dot, ring);
  return [
    g,
    (t) => {
      const k = (t * 0.7 + pos.x) % 1;
      ring.scale.setScalar(1 + k * (hub ? 2.2 : 1.8));
      ringMat.opacity = (1 - k) * 0.7;
    },
  ];
}

/** Poussière d'étoiles aux couleurs du logo (un seul appel de dessin). */
function makeStardust(count: number, glow: CanvasTexture) {
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const palette = [GOLD, MAGENTA, new Color("#4f8fe8")];
  for (let i = 0; i < count; i++) {
    pos.set([(Math.random() - 0.5) * 18, (Math.random() - 0.5) * 11, (Math.random() - 0.5) * 8 - 1], i * 3);
    const c = palette[i % 3];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(pos, 3));
  geo.setAttribute("color", new BufferAttribute(col, 3));
  return new Points(geo, new PointsMaterial({ size: 0.06, vertexColors: true, map: glow, transparent: true, opacity: 0.75, depthWrite: false, blending: AdditiveBlending }));
}

export default function Globe() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = ACESFilmicToneMapping; // rendu des couleurs plus doux et lumineux
    el.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.1, 100);
    const glow = makeGlow();
    const uniforms = { uTime: { value: 0 }, uPixel: { value: renderer.getPixelRatio() } };
    const updaters: Updater[] = [];
    const lines: Line2[] = [];

    // Hiérarchie : holder (position/échelle) > tilt (latitude) > spin (longitude) > globe
    const holder = new Group(), tilt = new Group(), spin = new Group();
    holder.add(tilt, makeAtmosphere());
    tilt.add(spin);
    spin.add(makeOcean(), makeLand(uniforms));
    const [hub, hubUpd] = makeMarker(latLonToVec3(HUB.lat, HUB.lon, R + 0.005), MAGENTA, glow, true);
    spin.add(hub);
    updaters.push(hubUpd);
    CITIES.forEach((c, i) => {
      const p = latLonToVec3(c.lat, c.lon, R);
      const [m, mu] = makeMarker(p.clone().multiplyScalar(1.0025), LOGO[i % 4], glow);
      const [a, au] = makeArc(p, i * 0.35, LOGO[i % 4], lines);
      spin.add(m, a);
      updaters.push(mu, au);
    });
    scene.add(holder);

    let wide = true;
    let dust = makeStardust(160, glow);
    scene.add(dust);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      lines.forEach((l) => l.material.resolution.set(w, h));
      const nowWide = w > h * 1.1;
      if (nowWide !== wide) {
        wide = nowWide;
        scene.remove(dust);
        dust.geometry.dispose();
        dust = makeStardust(wide ? 160 : 70, glow);
        scene.add(dust);
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const clock = new Clock();
    const cur = { lat: 22, lon: 12, dist: 14, x: 1.9 };
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const delta = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
      uniforms.uTime.value = t;
      const goal = journeyAt(scrollProgress.current);
      const k = 1 - Math.pow(0.04, delta); // amortissement indépendant du nombre d'images/seconde
      cur.lat += (goal.lat - cur.lat) * k;
      cur.lon += (goal.lon - cur.lon) * k;
      cur.x += ((wide ? goal.x : 0) - cur.x) * k;
      const intro = MathUtils.smootherstep(t, 0, INTRO);
      const dist = (wide ? goal.dist : goal.dist + 2.6) + (1 - intro) * 9;
      cur.dist += (dist - cur.dist) * Math.min(1, k * 1.5);
      tilt.rotation.x = MathUtils.degToRad(cur.lat);
      spin.rotation.y = MathUtils.degToRad(-(cur.lon + Math.sin(t * 0.15) * 4 + 90));
      holder.position.set(cur.x, wide ? 0 : -1.5, 0);
      holder.scale.setScalar(0.6 + 0.4 * intro);
      dust.rotation.y += delta * 0.01;
      camera.position.set(0, 0, cur.dist);
      camera.lookAt(0, 0, 0);
      for (const u of updaters) u(t);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        const mat = m.material as { dispose?: () => void } | undefined;
        mat?.dispose?.();
      });
      glow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="globe-host" aria-hidden="true" />;
}
