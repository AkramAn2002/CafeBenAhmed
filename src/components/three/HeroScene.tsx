"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

type Props = { primary: string; accent: string; reducedMotion?: boolean };

function Cup({ primary, accent, reducedMotion }: Props) {
  const group = useRef<THREE.Group>(null);

  // Profil du gobelet, tourné autour de l'axe Y (LatheGeometry).
  const cupGeometry = useMemo(() => {
    const pts = [
      [0, 0],
      [0.62, 0],
      [0.68, 0.06],
      [0.78, 0.5],
      [0.9, 1.15],
      [0.95, 1.3],
      [0.88, 1.3],
      [0.83, 1.2],
      [0.72, 0.55],
      [0.6, 0.1],
      [0, 0.1],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    if (!reducedMotion) {
      group.current.rotation.y += delta * 0.25;
      group.current.position.y = Math.sin(t * 0.9) * 0.08;
    }
    // Léger suivi du pointeur (parallaxe).
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.25, 0.05);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -state.pointer.x * 0.15, 0.05);
  });

  return (
    <group ref={group} position={[0, -0.55, 0]}>
      <mesh geometry={cupGeometry} castShadow>
        <meshStandardMaterial color="#f7f1ea" roughness={0.25} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* Bande de couleur de la marque */}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.835, 0.765, 0.22, 64, 1, true]} />
        <meshStandardMaterial color={accent} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* Café */}
      <mesh position={[0, 1.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.83, 64]} />
        <meshStandardMaterial color={primary} roughness={0.15} />
      </mesh>
      {/* Anse */}
      <mesh position={[0.92, 0.72, 0]} rotation={[0, 0, -0.2]}>
        <torusGeometry args={[0.28, 0.07, 16, 48, Math.PI * 1.3]} />
        <meshStandardMaterial color="#f7f1ea" roughness={0.25} />
      </mesh>
      {/* Soucoupe */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[1.45, 1.2, 0.1, 64]} />
        <meshStandardMaterial color="#efe6db" roughness={0.35} />
      </mesh>
      <Steam reducedMotion={reducedMotion} />
    </group>
  );
}

function Steam({ reducedMotion }: { reducedMotion?: boolean }) {
  const puffs = useRef<THREE.Mesh[]>([]);
  const seeds = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ x: (i % 3) * 0.28 - 0.28, offset: i / 9 })), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const p = reducedMotion ? seeds[i].offset : (t * 0.22 + seeds[i].offset) % 1;
      m.position.set(seeds[i].x + Math.sin(t + i) * 0.08, 1.35 + p * 1.6, 0);
      m.scale.setScalar(0.12 + p * 0.28);
      (m.material as THREE.MeshStandardMaterial).opacity = 0.35 * (1 - p);
    });
  });
  return (
    <>
      {seeds.map((_, i) => (
        <mesh key={i} ref={(el) => { if (el) puffs.current[i] = el; }}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

function Beans({ primary, reducedMotion }: { primary: string; reducedMotion?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const beans = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const r = 2.1 + (i % 3) * 0.35;
        return { pos: [Math.cos(a) * r, Math.sin(i * 1.7) * 1.1, Math.sin(a) * r - 0.6] as [number, number, number], rot: i };
      }),
    [],
  );
  useFrame((_, delta) => {
    if (ref.current && !reducedMotion) ref.current.rotation.y -= delta * 0.08;
  });
  return (
    <group ref={ref}>
      {beans.map((b, i) => (
        <mesh key={i} position={b.pos} rotation={[b.rot, b.rot * 0.5, 0]} scale={[0.14, 0.1, 0.2]}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial color={primary} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export default function HeroScene(props: Props) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.2, 5.2], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      aria-label="Illustration 3D animée"
      role="img"
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow />
      <pointLight position={[-3, 2, 2]} intensity={6} color={props.accent} />
      <Cup {...props} />
      <Beans primary={props.primary} reducedMotion={props.reducedMotion} />
    </Canvas>
  );
}
