"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface ServerTowerProps {
  position: [number, number, number];
  height: number;
  width?: number;
  depth?: number;
  primaryColor: string;
  secondaryColor: string;
  phaseOffset?: number;
}

function ServerTower({
  position,
  height,
  width = 0.92,
  depth = 0.92,
  primaryColor,
  secondaryColor,
  phaseOffset = 0,
}: ServerTowerProps) {
  const bladeCount = Math.max(4, Math.floor(height * 3));
  const ledRefs = useRef<THREE.MeshStandardMaterial[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ledRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const pulse = 1.4 + Math.sin(t * 2.6 + idx * 0.65 + phaseOffset) * 0.7;
      mat.emissiveIntensity = pulse;
    });
  });

  return (
    <group position={position}>
      {/* Main dark metallic chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color="#11090c"
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Translucent glass front plate */}
      <mesh position={[0, 0, depth / 2 + 0.02]}>
        <boxGeometry args={[width * 0.9, height * 0.94, 0.03]} />
        <meshPhysicalMaterial
          color="#1e1216"
          transparent
          opacity={0.55}
          roughness={0.08}
          metalness={0.15}
          transmission={0.35}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Glowing vertical edge rails */}
      <mesh position={[-width / 2 + 0.02, 0, depth / 2 + 0.015]}>
        <boxGeometry args={[0.025, height * 0.92, 0.02]} />
        <meshStandardMaterial
          color={primaryColor}
          emissive={primaryColor}
          emissiveIntensity={1.6}
        />
      </mesh>
      <mesh position={[width / 2 - 0.02, 0, depth / 2 + 0.015]}>
        <boxGeometry args={[0.025, height * 0.92, 0.02]} />
        <meshStandardMaterial
          color={secondaryColor}
          emissive={primaryColor}
          emissiveIntensity={1.1}
        />
      </mesh>

      {/* Horizontal server blades + glowing LEDs */}
      {Array.from({ length: bladeCount }).map((_, idx) => {
        const y = -height / 2 + 0.24 + (idx * (height - 0.48)) / Math.max(1, bladeCount - 1);
        return (
          <group key={idx} position={[0, y, depth / 2 + 0.045]}>
            <mesh>
              <boxGeometry args={[width * 0.74, 0.075, 0.02]} />
              <meshStandardMaterial color="#1f161a" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[-width * 0.26, 0, 0.015]}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshStandardMaterial
                ref={(el) => {
                  if (el) ledRefs.current[idx] = el;
                }}
                color={primaryColor}
                emissive={primaryColor}
                emissiveIntensity={1.8}
              />
            </mesh>
            <mesh position={[width * 0.14, 0, 0.015]}>
              <boxGeometry args={[width * 0.28, 0.018, 0.01]} />
              <meshStandardMaterial
                color={primaryColor}
                emissive={primaryColor}
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Base shadow pedestal */}
      <mesh position={[0, -height / 2 - 0.06, 0]}>
        <boxGeometry args={[width * 1.12, 0.08, depth * 1.12]} />
        <meshStandardMaterial color="#0b0406" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

function FuturisticCloud({ primaryColor }: { primaryColor: string }) {
  return (
    <Float speed={1.8} rotationIntensity={0.08} floatIntensity={0.35}>
      <group position={[0, 1.85, 0]}>
        {/* Glass cloud spheres */}
        {[
          [0, 0.12, 0, 0.62],
          [-0.58, -0.05, 0.05, 0.46],
          [0.58, -0.04, -0.05, 0.48],
          [-0.28, 0.28, -0.08, 0.42],
          [0.28, 0.24, 0.08, 0.44],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[r, 28, 28]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.28}
              roughness={0.08}
              metalness={0.1}
              transmission={0.65}
              ior={1.45}
              thickness={0.8}
              clearcoat={1}
            />
          </mesh>
        ))}

        {/* Hyper X glowing emblem inside the cloud */}
        <group position={[0, 0.08, 0.42]} rotation={[0, 0, Math.PI / 4]}>
          <mesh>
            <boxGeometry args={[0.48, 0.085, 0.06]} />
            <meshStandardMaterial
              color={primaryColor}
              emissive={primaryColor}
              emissiveIntensity={2.2}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.48, 0.085, 0.06]} />
            <meshStandardMaterial
              color={primaryColor}
              emissive={primaryColor}
              emissiveIntensity={2.2}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function OrbitingGlassRings({ primaryColor }: { primaryColor: string }) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1.current) {
      ring1.current.rotation.z = t * 0.24;
      ring1.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.08;
    }
    if (ring2.current) {
      ring2.current.rotation.z = -t * 0.18;
      ring2.current.rotation.y = Math.cos(t * 0.35) * 0.12;
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      <mesh ref={ring1} rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[2.35, 0.025, 16, 96]} />
        <meshPhysicalMaterial
          color="#ffffff"
          emissive={primaryColor}
          emissiveIntensity={0.55}
          transparent
          opacity={0.5}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>
      <mesh ref={ring2} rotation={[Math.PI / 2.1, -0.32, 0]}>
        <torusGeometry args={[2.72, 0.018, 16, 96]} />
        <meshPhysicalMaterial
          color={primaryColor}
          emissive={primaryColor}
          emissiveIntensity={0.85}
          transparent
          opacity={0.45}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
}

function ClusterRig({ primaryColor, secondaryColor }: { primaryColor: string; secondaryColor: string }) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame(({ pointer, clock }) => {
    if (!rigRef.current) return;
    const t = clock.getElapsedTime();
    const targetY = pointer.x * 0.25 + Math.sin(t * 0.45) * 0.08;
    const targetX = -pointer.y * 0.12;
    rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetY, 0.05);
    rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetX, 0.05);
  });

  return (
    <group ref={rigRef} position={[0, -0.25, 0]}>
      {/* Three separate server towers */}
      <ServerTower
        position={[-1.35, -0.25, -0.2]}
        height={2.25}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        phaseOffset={0}
      />
      <ServerTower
        position={[0, 0.05, 0.15]}
        height={2.85}
        width={1.06}
        depth={1.04}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        phaseOffset={1.2}
      />
      <ServerTower
        position={[1.35, -0.25, -0.2]}
        height={2.25}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        phaseOffset={2.4}
      />

      <FuturisticCloud primaryColor={primaryColor} />
      <OrbitingGlassRings primaryColor={primaryColor} />
    </group>
  );
}

export function Hero3DScene({
  primaryColor,
  secondaryColor,
}: {
  primaryColor: string;
  secondaryColor: string;
}) {
  const sparklesColor = useMemo(() => primaryColor || "#FF1028", [primaryColor]);

  return (
    <div className="w-full h-full min-h-[380px] sm:min-h-[460px] lg:min-h-[540px]">
      <Canvas
        camera={{ position: [0, 0.65, 6.2], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[3, 4, 4]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-3, 1, 3]} intensity={3.2} color={primaryColor} />
        <pointLight position={[0, -2.5, 2]} intensity={2.4} color={secondaryColor} />
        <spotLight position={[0, 6, 3]} angle={0.55} penumbra={0.8} intensity={2.5} color="#ffffff" />

        <ClusterRig primaryColor={primaryColor} secondaryColor={secondaryColor} />

        <Sparkles
          count={38}
          scale={[6, 4.5, 4]}
          size={2.2}
          speed={0.35}
          opacity={0.55}
          color={sparklesColor}
        />
      </Canvas>
    </div>
  );
}
