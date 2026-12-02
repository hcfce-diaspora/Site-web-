import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, Sparkles } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { AdditiveBlending, BackSide, Color, Group, MathUtils, QuadraticBezierCurve3, Vector3 } from "three";
import { CITIES, HUB, latLonToVec3 } from "./geo";
import landDots from "./landDots.json";
import { scrollProgress } from "../hooks/useScrollProgress";

const R = 2;
const GOLD = new Color("#ffb600");
// Couleurs du logo hcfce : chaque arc prend l'une d'elles.
const LOGO = ["#4f8fe8", "#5aa61c", "#e0186a", "#ffb600"].map((c) => new Color(c));
const MAGENTA = new Color("#e0186a");
const INTRO = 2.6; // durée de l'entrée cinématographique (secondes)

/**
 * Le « voyage » de la caméra : à chaque avancement du défilement (p, de 0 à 1)
 * correspond un point du globe face à l'écran, une distance et un décalage.
 */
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

/** Points sur les terres : violet pour le monde, or pour l'Afrique, or vif pour la France. */
function LandDots() {
  const { positions, colors, sizes } = useMemo(() => {
    const n = landDots.length / 3;
    const positions = new Float32Array(n * 3), colors = new Float32Array(n * 3), sizes = new Float32Array(n);
    const world = new Color("#4f8fe8"), africa = new Color("#ffb600"), france = new Color("#ff3d86");
    for (let i = 0; i < n; i++) {
      const lat = landDots[i * 3], lon = landDots[i * 3 + 1], type = landDots[i * 3 + 2];
      positions.set(latLonToVec3(lat, lon, R).toArray(), i * 3);
      const c = type === 2 ? france : type === 1 ? africa : world;
      colors.set([c.r, c.g, c.b], i * 3);
      sizes[i] = type === 2 ? 2.6 : type === 1 ? 1.5 : 1.0;
    }
    return { positions, colors, sizes };
  }, []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 } }), []);
  const { gl } = useThree();
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uPixel.value = gl.getPixelRatio();
  });
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        toneMapped={false}
        uniforms={uniforms}
        vertexShader={`
          attribute float size; attribute vec3 color; varying vec3 vColor; varying float vFade;
          uniform float uTime; uniform float uPixel;
          void main(){
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            // Les points de la face cachée s'estompent ; légère pulsation lumineuse.
            vec3 n = normalize(normalMatrix * position);
            vFade = smoothstep(-0.15, 0.35, dot(n, normalize(-mv.xyz)));
            float tw = 0.85 + 0.15 * sin(uTime * 1.6 + position.x * 9.0 + position.y * 7.0);
            gl_PointSize = min(size * tw * uPixel * (15.0 / -mv.z), 7.0 * uPixel);
            gl_Position = projectionMatrix * mv;
          }`}
        fragmentShader={`
          varying vec3 vColor; varying float vFade;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float a = smoothstep(0.5, 0.15, d) * vFade;
            gl_FragColor = vec4(vColor * 1.25, a);
          }`}
      />
    </points>
  );
}

/** Halo lumineux autour du globe. */
function Atmosphere() {
  const uniforms = useMemo(() => ({ uColor: { value: new Color("#3a7be0") } }), []);
  return (
    <mesh scale={1.2}>
      <sphereGeometry args={[R, 64, 64]} />
      <shaderMaterial
        side={BackSide}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 uColor; varying vec3 vN; void main(){ float i = pow(0.7 - dot(vN, vec3(0.0,0.0,1.0)), 3.2); gl_FragColor = vec4(uColor, 1.0) * i * 1.4; }`}
      />
    </mesh>
  );
}

/** Océan : sphère sombre avec un liseré de lumière sur les bords. */
function Ocean() {
  return (
    <mesh>
      <sphereGeometry args={[R * 0.99, 96, 96]} />
      <shaderMaterial
        vertexShader={`varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`}
        fragmentShader={`varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.5); vec3 base = vec3(0.02, 0.05, 0.12); gl_FragColor = vec4(base + vec3(0.2, 0.4, 0.85) * f, 1.0); }`}
      />
    </mesh>
  );
}

/** Arc lumineux entre Paris et une ville : il se dessine pendant l'entrée, puis une impulsion y circule. */
function Arc({ to, delay, color }: { to: Vector3; delay: number; color: Color }) {
  const from = useMemo(() => latLonToVec3(HUB.lat, HUB.lon, R), []);
  const points = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(R + from.distanceTo(to) * 0.5);
    return new QuadraticBezierCurve3(from, mid, to).getPoints(80);
  }, [from, to]);
  const trail = useRef<any>(null);
  const pulse = useRef<any>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (trail.current) {
      // Pendant l'entrée, le tracé « pousse » de Paris vers la ville.
      const grow = MathUtils.clamp((t - 1.2 - delay * 0.25) / 1.4, 0, 1);
      trail.current.material.dashOffset = 0;
      trail.current.material.dashSize = grow;
      trail.current.material.gapSize = 1 - grow + 0.0001;
    }
    if (pulse.current) pulse.current.material.dashOffset = -((t * 0.4 + delay) % 1.6);
  });
  const bright = color.clone().multiplyScalar(2.2);
  return (
    <>
      <Line ref={trail} points={points} color={color} lineWidth={0.8} transparent opacity={0.35} dashed dashScale={1} dashSize={0} gapSize={1} toneMapped={false} />
      <Line ref={pulse} points={points} color={bright} lineWidth={2} transparent opacity={0.95} dashed dashScale={1} dashSize={0.18} gapSize={1.42} toneMapped={false} />
    </>
  );
}

function Marker({ pos, hub, color = GOLD }: { pos: Vector3; hub?: boolean; color?: Color }) {
  const ring = useRef<any>(null);
  const q = useMemo(() => {
    const g = new Group();
    g.position.copy(pos);
    g.lookAt(pos.clone().multiplyScalar(2));
    return g.quaternion.clone();
  }, [pos]);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const k = (clock.elapsedTime * 0.7 + pos.x) % 1;
    ring.current.scale.setScalar(1 + k * (hub ? 2.2 : 1.8));
    ring.current.material.opacity = (1 - k) * 0.6;
  });
  const glow = color.clone().multiplyScalar(hub ? 1.8 : 1.5);
  return (
    <group position={pos} quaternion={q}>
      <mesh>
        <circleGeometry args={[hub ? 0.035 : 0.022, 24]} />
        <meshBasicMaterial color={glow} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[hub ? 0.04 : 0.026, hub ? 0.048 : 0.032, 32]} />
        <meshBasicMaterial color={glow} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

function World({ wide }: { wide: boolean }) {
  const tilt = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const holder = useRef<Group>(null);
  const cities = useMemo(() => CITIES.map((c) => latLonToVec3(c.lat, c.lon, R)), []);
  const cur = useRef({ lat: 22, lon: 12, dist: 14, x: 1.9 });

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const goal = journeyAt(scrollProgress.current);
    const c = cur.current, k = 1 - Math.pow(0.04, delta); // amortissement indépendant du nombre d'images/seconde
    c.lat += (goal.lat - c.lat) * k;
    c.lon += (goal.lon - c.lon) * k;
    c.x += ((wide ? goal.x : 0) - c.x) * k;
    // Entrée : la caméra arrive de loin.
    const intro = MathUtils.smootherstep(t, 0, INTRO);
    const dist = (wide ? goal.dist : goal.dist + 2.6) + (1 - intro) * 9;
    c.dist += (dist - c.dist) * Math.min(1, k * 1.5);

    const sway = Math.sin(t * 0.15) * 4; // léger mouvement permanent
    if (tilt.current) tilt.current.rotation.x = MathUtils.degToRad(c.lat);
    if (spin.current) spin.current.rotation.y = MathUtils.degToRad(-(c.lon + sway + 90));
    if (holder.current) {
      holder.current.position.set(c.x, wide ? 0 : -1.5, 0);
      holder.current.scale.setScalar(0.6 + 0.4 * intro);
    }
    state.camera.position.set(0, 0, c.dist);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={holder}>
      <group ref={tilt}>
        <group ref={spin}>
          <Ocean />
          <LandDots />
          <Marker pos={latLonToVec3(HUB.lat, HUB.lon, R + 0.005)} hub color={MAGENTA} />
          {cities.map((c, i) => (
            <group key={i}>
              <Marker pos={c.clone().multiplyScalar(1.0025)} color={LOGO[i % 4]} />
              <Arc to={c} delay={i * 0.35} color={LOGO[i % 4]} />
            </group>
          ))}
        </group>
      </group>
      <Atmosphere />
    </group>
  );
}

function Scene() {
  const { size } = useThree();
  const wide = size.width > size.height * 1.1;
  const effects = size.width >= 700; // pas d'effets lumineux coûteux sur petit écran
  return (
    <>
      <World wide={wide} />
      <Sparkles count={wide ? 140 : 60} scale={[16, 10, 8]} size={1.2} speed={0.2} color={GOLD} opacity={0.55} />
      {effects && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.62} luminanceSmoothing={0.2} />
          <Vignette eskil={false} offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </>
  );
}

export default function Globe() {
  return (
    <Canvas camera={{ position: [0, 0, 14], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} aria-hidden="true">
      <Scene />
    </Canvas>
  );
}
