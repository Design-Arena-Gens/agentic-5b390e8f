"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  AccumulativeShadows,
  Environment,
  Float,
  OrbitControls,
  RandomizedLight
} from "@react-three/drei";
import * as THREE from "three";

type BatteryCoreProps = {
  level: number;
};

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(Math.max(value, min), max);

const BatteryCore = ({ level }: BatteryCoreProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const surface = useMemo(() => new THREE.Vector2(), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshStandardMaterial;
    meshRef.current.scale.y = THREE.MathUtils.damp(
      meshRef.current.scale.y,
      clamp(level, 0.05, 1),
      3,
      delta
    );
    material.color.setStyle(
      level > 0.5 ? "#35f5b1" : level > 0.25 ? "#f5e235" : "#ff3b6b"
    );
  });

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    surface.set(Math.sin(clock.elapsedTime * 0.75), Math.cos(clock.elapsedTime));
    meshRef.current.position.y = THREE.MathUtils.damp(
      meshRef.current.position.y,
      surface.length() * 0.05,
      4,
      0.016
    );
  });

  return (
    <mesh ref={meshRef} position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 1.4, 64, 1, true]} />
      <meshStandardMaterial
        transparent
        opacity={0.9}
        roughness={0.1}
        metalness={0.2}
        emissiveIntensity={0.8}
      />
    </mesh>
  );
};

const BatteryOuterShell = ({ level }: { level: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const highlightRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 0.15;
    if (!highlightRef.current) return;
    highlightRef.current.emissiveIntensity = THREE.MathUtils.damp(
      highlightRef.current.emissiveIntensity,
      0.3 + level * 0.7,
      3,
      delta
    );
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <cylinderGeometry args={[0.36, 0.36, 1.7, 128]} />
        <meshPhysicalMaterial
          color="#11141c"
          roughness={0.05}
          metalness={1}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.2, 64]} />
        <meshStandardMaterial color="#262f3e" metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 32]} />
        <meshStandardMaterial color="#4cdbff" metalness={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[0, -0.95, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.15, 32]} />
        <meshStandardMaterial color="#161c28" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.33, 0.33, 1.64, 128, 1, true]} />
        <meshPhysicalMaterial
          ref={highlightRef}
          color="#1a1d27"
          roughness={0.2}
          metalness={1}
          clearcoat={0.8}
          clearcoatRoughness={0.25}
          transmission={0.25}
          transparent
          opacity={0.95}
        />
      </mesh>
    </group>
  );
};

const Sparks = ({ level }: { level: number }) => {
  const sparks = useMemo(() => {
    const count = 80;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.2;
      positions[i * 3 + 1] = Math.random() * 1.2 - 0.6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return { positions, count };
  }, []);

  const ref = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    const positions = ref.current.geometry.attributes.position.array as Float32Array;
    const material = ref.current.material as THREE.PointsMaterial;
    for (let i = 0; i < sparks.count; i++) {
      const idx = i * 3 + 1;
      positions[idx] += Math.sin(t * (1 + level)) * 0.0015;
      if (positions[idx] > 0.65) {
        positions[idx] = -0.65;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    material.opacity = THREE.MathUtils.damp(
      material.opacity,
      0.1 + level * 0.45,
      3,
      0.016
    );
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={sparks.count}
          array={sparks.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#61fbc5"
        size={0.012}
        sizeAttenuation
        transparent
        opacity={0.12}
      />
    </points>
  );
};

const InnerLiquid = ({ level }: { level: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.MeshPhysicalMaterial;
    material.opacity = THREE.MathUtils.damp(
      material.opacity,
      0.55 + level * 0.35,
      3,
      delta
    );
    meshRef.current.rotation.y += delta * 0.25;
  });

  return (
    <mesh ref={meshRef} position={[0, -0.1, 0]}>
      <cylinderGeometry args={[0.29, 0.29, 1.5, 64, 1, true]} />
      <meshPhysicalMaterial
        color="#102733"
        transparent
        opacity={0.6}
        metalness={0.1}
        roughness={0.2}
        envMapIntensity={2}
      />
    </mesh>
  );
};

const BatteryBase = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.15, 0]}>
    <circleGeometry args={[5, 64]} />
    <meshStandardMaterial color="#0b101d" metalness={0.85} roughness={0.65} />
  </mesh>
);

type BatterySceneProps = {
  level: number;
};

const BatteryScene = ({ level }: BatterySceneProps) => {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 3, 0]} intensity={0.7 + level * 1.2} color="#61fbc5" />
      <Float floatIntensity={0.5} speed={1.2}>
        <BatteryOuterShell level={level} />
        <BatteryCore level={level} />
        <InnerLiquid level={level} />
        <Sparks level={level} />
      </Float>
      <BatteryBase />
      <AccumulativeShadows temporal frames={60} alphaTest={0.75}>
        <RandomizedLight
          amount={4}
          radius={10}
          ambient={0.3}
          position={[5, 4, -5]}
          bias={0.001}
        />
      </AccumulativeShadows>
      <Environment preset="night" />
      <OrbitControls
        makeDefault
        maxPolarAngle={Math.PI / 1.9}
        minPolarAngle={Math.PI / 4}
        enablePan={false}
      />
    </>
  );
};

type BatteryCanvasProps = {
  level: number;
};

export const BatteryCanvas = ({ level }: BatteryCanvasProps) => {
  return (
    <Canvas
      shadows
      camera={{
        position: [3, 2.2, 3.2],
        fov: 45
      }}
    >
      <color attach="background" args={["#0d0f18"]} />
      <Suspense fallback={null}>
        <BatteryScene level={clamp(level)} />
      </Suspense>
    </Canvas>
  );
};
