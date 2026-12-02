import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, Sparkles } from "@react-three/drei";
import { AdditiveBlending, BackSide, Color, Group, QuadraticBezierCurve3, Vector3 } from "three";
import { CITIES, HUB, latLonToVec3 } from "./geo";
import { scrollProgress } from "../hooks/useScrollProgress";

const R = 2;
const GOLD = "#e7c27d";
const VIOLET = "#8f5bb0";

/** Points répartis uniformément sur la sphère (spirale de Fibonacci) : la « trame » du globe. */
function DotSphere() {
  const positions = useMemo(() => {
    const n = 2600, arr = new Float32Array(n * 3), golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), t = golden * i;
      arr.set([Math.cos(t) * rad * R, y * R, Math.sin(t) * rad * R], i * 3);
    }
    return arr;
  }, []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color={VIOLET} transparent opacity={0.75} sizeAttenuation />
    </points>
  );
}

/** Halo lumineux autour du globe (effet « atmosphère »). */
function Atmosphere() {
  const uniforms = useMemo(() => ({ uColor: { value: new Color("#b07fd6") } }), []);
  return (
    <mesh scale={1.18}>
      <sphereGeometry args={[R, 64, 64]} />
      <shaderMaterial
        side={BackSide}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 uColor; varying vec3 vN; void main(){ float i = pow(0.72 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(uColor, 1.0) * i; }`}
      />
    </mesh>
  );
}

/** Arc doré entre Paris et une ville, qui se dessine en boucle. */
function Arc({ to, delay }: { to: Vector3; delay: number }) {
  const from = useMemo(() => latLonToVec3(HUB.lat, HUB.lon, R), []);
  const points = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(R + from.distanceTo(to) * 0.45);
    return new QuadraticBezierCurve3(from, mid, to).getPoints(60);
  }, [from, to]);
  const ref = useRef<any>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.material.dashOffset = -((clock.elapsedTime * 0.35 + delay) % 2);
  });
  return <Line ref={ref} points={points} color={GOLD} lineWidth={1.6} dashed dashSize={1} gapSize={1} dashScale={1} transparent opacity={0.9} />;
}

function Marker({ pos, hub }: { pos: Vector3; hub?: boolean }) {
  const ref = useRef<any>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.5 + pos.x * 3) * 0.25);
  });
  return (
    <mesh ref={ref} position={pos}>
      <sphereGeometry args={[hub ? 0.03 : 0.018, 16, 16]} />
      <meshBasicMaterial color={GOLD} />
    </mesh>
  );
}

function World() {
  const spin = useRef<Group>(null);
  const cities = useMemo(() => CITIES.map((c) => latLonToVec3(c.lat, c.lon, R)), []);
  const { size } = useThree();
  // Écran large : globe à droite du texte. Écran étroit (mobile) : globe plus petit, en bas.
  const wide = size.width > size.height * 1.1;
  const place = wide ? { position: [1.9, -0.1, 0] as const, scale: 1 } : { position: [0.4, -1.6, 0] as const, scale: 0.75 };
  useFrame((state, delta) => {
    const p = scrollProgress.current;
    if (spin.current) spin.current.rotation.y += delta * 0.06;
    // La caméra recule et descend doucement au fil du défilement.
    state.camera.position.z += (6 + p * 3 - state.camera.position.z) * 0.05;
    state.camera.position.y += (p * -1.2 - state.camera.position.y) * 0.05;
    state.camera.lookAt(0, 0, 0);
  });
  return (
    // Inclinaison pour présenter l'Europe et l'Afrique face à l'écran au départ.
    <group rotation={[0.45, 0, 0]} position={place.position} scale={place.scale}>
      <group ref={spin} rotation={[0, (-(5 + 90) * Math.PI) / 180, 0]}>
        <mesh>
          <sphereGeometry args={[R * 0.985, 64, 64]} />
          <meshBasicMaterial color="#1d1028" />
        </mesh>
        <DotSphere />
        <Marker pos={latLonToVec3(HUB.lat, HUB.lon, R)} hub />
        {cities.map((c, i) => (
          <group key={i}>
            <Marker pos={c} />
            <Arc to={c} delay={i * 0.37} />
          </group>
        ))}
      </group>
      <Atmosphere />
    </group>
  );
}

export default function Globe() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <World />
      <Sparkles count={90} scale={[14, 9, 6]} size={1.1} speed={0.25} color={GOLD} opacity={0.5} />
    </Canvas>
  );
}
