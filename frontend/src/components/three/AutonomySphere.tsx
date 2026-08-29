import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface AutonomySphereProps {
  autonomyScore: number; // 0 to 100
  riskState?: string;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

// ── Realistic 3D Quantum Cyber Shield Core ─────────────────────────────────────
function QuantumCyberCoreMesh({ autonomyScore, interactive = true }: { autonomyScore: number; interactive?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const nodesGroupRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  // Dynamic Theme Color Mapping matching the User's Uploaded Palette
  const stateColors = useMemo(() => {
    if (autonomyScore >= 75) {
      return {
        primary: new THREE.Color(0x22C55E),   // Vibrant Emerald (#22C55E)
        secondary: new THREE.Color(0xBAE6FD), // Ice Blue (#BAE6FD)
        accent: new THREE.Color(0x0E7490),    // Ocean Teal (#0E7490)
      };
    } else if (autonomyScore >= 40) {
      return {
        primary: new THREE.Color(0xEAB308),   // Warm Institutional Amber
        secondary: new THREE.Color(0xBAE6FD), // Ice Blue
        accent: new THREE.Color(0x0E7490),    // Ocean Teal
      };
    } else {
      return {
        primary: new THREE.Color(0xEF4444),   // Crimson Alert (#EF4444)
        secondary: new THREE.Color(0xFCA5A5), // Muted Red
        accent: new THREE.Color(0x7F1D1D),    // Deep Red
      };
    }
  }, [autonomyScore]);

  // Particle positions for glowing quantum cloud
  const [particlePositions, particleColors] = useMemo(() => {
    const count = 120;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const pColor = stateColors.secondary;

    for (let i = 0; i < count; i++) {
      const radius = 2.2 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      colors[i * 3] = pColor.r;
      colors[i * 3 + 1] = pColor.g;
      colors[i * 3 + 2] = pColor.b;
    }
    return [positions, colors];
  }, [stateColors]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (!groupRef.current) return;

    // 1. Gyroscopic concentric rings rotation
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.8;
      ring1Ref.current.rotation.y += delta * 0.4;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y += delta * 0.6;
      ring2Ref.current.rotation.z += delta * 0.5;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += delta * 0.9;
      ring3Ref.current.rotation.x += delta * 0.3;
    }

    // 2. Central Quantum Polyhedron Core levitation & breathing pulse
    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y -= delta * 1.2;
      coreMeshRef.current.rotation.x += delta * 0.7;

      const pulse = 1 + Math.sin(time * 2.5) * 0.05;
      coreMeshRef.current.scale.set(pulse, pulse, pulse);
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y += delta * 2.0;
      const innerPulse = 0.8 + Math.cos(time * 3.0) * 0.08;
      innerCoreRef.current.scale.set(innerPulse, innerPulse, innerPulse);
    }

    // 3. Orbiting Data Satellite Nodes
    if (nodesGroupRef.current) {
      nodesGroupRef.current.rotation.y += delta * 0.7;
      nodesGroupRef.current.rotation.x = Math.sin(time * 0.8) * 0.3;
    }

    // 4. Subtle Quantum Particle cloud drifting
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.15;
      particlesRef.current.rotation.x -= delta * 0.08;
    }

    // 5. Interactive Smooth Mouse Parallax
    if (interactive) {
      groupRef.current.rotation.y += (pointer.x * 0.6 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (-pointer.y * 0.6 - groupRef.current.rotation.x) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {/* ── Outer Gyroscopic Ring 1 (Torus) ── */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.8, 0.03, 16, 100]} />
        <meshStandardMaterial
          color={stateColors.secondary}
          emissive={stateColors.accent}
          emissiveIntensity={0.6}
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>

      {/* ── Middle Gimbal Ring 2 (Torus with Wireframe Nodes) ── */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.5, 0.025, 16, 80]} />
        <meshStandardMaterial
          color={stateColors.primary}
          emissive={stateColors.primary}
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      {/* ── Inner Gyro Ring 3 (Torus) ── */}
      <mesh ref={ring3Ref}>
        <torusGeometry args={[1.2, 0.02, 16, 60]} />
        <meshStandardMaterial
          color={stateColors.secondary}
          roughness={0.2}
          metalness={0.95}
        />
      </mesh>

      {/* ── Central Quantum Octahedron Shield Core ── */}
      <mesh ref={coreMeshRef}>
        <octahedronGeometry args={[0.7, 0]} />
        <meshPhongMaterial
          color={stateColors.primary}
          emissive={stateColors.primary}
          emissiveIntensity={0.4}
          shininess={90}
          transparent={true}
          opacity={0.88}
          wireframe={false}
        />
      </mesh>

      {/* ── Inner Glowing Hologram Diamond ── */}
      <mesh ref={innerCoreRef}>
        <octahedronGeometry args={[0.45, 0]} />
        <meshBasicMaterial
          color={stateColors.secondary}
          wireframe={true}
          transparent={true}
          opacity={0.75}
        />
      </mesh>

      {/* ── Orbiting Satellite Data Nodes ── */}
      <group ref={nodesGroupRef}>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 1.55, Math.sin(angle) * 0.4, Math.sin(angle) * 1.55]}
          >
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshStandardMaterial
              color={stateColors.secondary}
              emissive={stateColors.secondary}
              emissiveIntensity={0.9}
            />
          </mesh>
        ))}
      </group>

      {/* ── Quantum Particle Swarm Field ── */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[particleColors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          vertexColors={true}
          transparent={true}
          opacity={0.65}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export function AutonomySphere({
  autonomyScore,
  riskState = 'normal',
  size = 'md',
  interactive = true,
}: AutonomySphereProps) {
  const [hasWebGL, setHasWebGL] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
  }, []);

  const heightClass = size === 'sm' ? 'h-36' : size === 'lg' ? 'h-72' : 'h-52';

  if (!hasWebGL || prefersReducedMotion) {
    return (
      <div className={`relative flex items-center justify-center ${heightClass} w-full bg-[#082F49]/80 rounded border border-[#0E7490]/40 backdrop-blur-md`}>
        <div className="text-center">
          <div
            className="w-20 h-20 mx-auto rounded-full flex items-center justify-center border-2 mb-2 shadow-lg"
            style={{
              borderColor: autonomyScore >= 75 ? '#22C55E' : autonomyScore >= 40 ? '#EAB308' : '#EF4444',
              backgroundColor: autonomyScore >= 75 ? 'rgba(34,197,94,0.15)' : autonomyScore >= 40 ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)',
            }}
          >
            <span className="text-xl font-mono font-bold text-[#F0FDFF]">{autonomyScore}%</span>
          </div>
          <p className="text-[10px] text-[#BAE6FD] uppercase tracking-wider font-mono">2D QUANTUM GAUGE</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${heightClass} w-full bg-transparent overflow-hidden`}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 55 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} color="#BAE6FD" />
        <pointLight position={[-5, -5, -3]} intensity={1} color="#22C55E" />
        <pointLight position={[0, 4, 3]} intensity={0.8} color="#0E7490" />
        <QuantumCyberCoreMesh autonomyScore={autonomyScore} interactive={interactive} />
      </Canvas>
    </div>
  );
}
