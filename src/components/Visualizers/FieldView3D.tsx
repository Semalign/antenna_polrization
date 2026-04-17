/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { PolarizationState } from '../../types';

interface FieldView3DProps {
  state: PolarizationState;
}

export default function FieldView3D({ state }: FieldView3DProps) {
  const eArrowsRef = useRef<THREE.Group>(null);
  const hArrowsRef = useRef<THREE.Group>(null);
  const pathRef = useRef<THREE.Line>(null);

  const numSamples = 60; // Increased resolution
  const zMax = 10;
  const dz = zMax / numSamples;

  // Stable Arrow Helpers to prevent re-creation stalls
  const eArrows = useMemo(() => 
    Array.from({ length: numSamples }).map(() => 
      new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 1, 0xef4444, 0.2, 0.05)
    ), [numSamples]);

  const hArrows = useMemo(() => 
    Array.from({ length: numSamples }).map(() => 
      new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 1, 0x3b82f6, 0.2, 0.05)
    ), [numSamples]);

  // Use a visualization-friendly wave number k_vis instead of the 1GHz physical value
  // 1GHz physical k is ~20.94, which causes aliasing over 10 meters with 40 samples.
  // We'll target ~2.5 wavelengths across the 10m range.
  const kVis = (2.5 * 2 * Math.PI) / 10;

  // Create geometry for arrows and path
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= numSamples * 4; i++) {
      pts.push(new THREE.Vector3(0, 0, (i * zMax) / (numSamples * 4)));
    }
    return pts;
  }, [numSamples, zMax]);

  const lineGeometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
  const lineObject = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
    return new THREE.Line(lineGeometry, mat);
  }, [lineGeometry]);

  const antennaRef = useRef<THREE.Mesh>(null);
  const wavefrontRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 3; // Slightly faster time
    const { ex, ey, phaseX, phaseY } = state;

    // Pulse the wavefront plane
    if (wavefrontRef.current) {
      const wavefrontZ = (t % 1) * zMax;
      wavefrontRef.current.position.set(0, 0, wavefrontZ);
      (wavefrontRef.current.material as THREE.MeshBasicMaterial).opacity = 0.1 * (1 - (t % 1));
    }

    if (eArrowsRef.current) {
      eArrowsRef.current.children.forEach((arrow, i) => {
        const z = i * dz;
        const phaseShift = -kVis * z; // Propagation factor
        const valX = ex * Math.cos(t + phaseShift + phaseX);
        const valY = ey * Math.cos(t + phaseShift + phaseY);
        
        arrow.position.set(0, 0, z);
        const dir = new THREE.Vector3(valX, valY, 0);
        const len = dir.length();
        if (len > 0.01) {
          (arrow as THREE.ArrowHelper).setDirection(dir.normalize());
          (arrow as THREE.ArrowHelper).setLength(len, 0.2, 0.05);
          arrow.visible = true;
        } else {
          arrow.visible = false;
        }
      });
    }

    if (hArrowsRef.current) {
      hArrowsRef.current.children.forEach((arrow, i) => {
        const z = i * dz;
        const phaseShift = -kVis * z;
        const valEx = ex * Math.cos(t + phaseShift + phaseX);
        const valEy = ey * Math.cos(t + phaseShift + phaseY);
        
        // H = z^ x E (for plane wave in free space) -> (Hx, Hy) = (-Ey, Ex)
        const hX = -valEy;
        const hY = valEx;
        
        arrow.position.set(0, 0, z);
        const dir = new THREE.Vector3(hX, hY, 0);
        const len = dir.length();
        if (len > 0.01) {
          (arrow as THREE.ArrowHelper).setDirection(dir.normalize());
          (arrow as THREE.ArrowHelper).setLength(len, 0.2, 0.05);
          arrow.visible = true;
        } else {
          arrow.visible = false;
        }
      });
    }

    if (pathRef.current) {
      const positions = pathRef.current.geometry.attributes.position.array as Float32Array;
      const count = numSamples * 4;
      for (let i = 0; i <= count; i++) {
        const z = (i * zMax) / count;
        const phaseShift = -kVis * z;
        const x = ex * Math.cos(t + phaseShift + phaseX);
        const y = ey * Math.cos(t + phaseShift + phaseY);
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
      }
      pathRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // Dynamic Antenna Glow
    if (antennaRef.current) {
      const alphaRad = (state.receiverAngle * Math.PI) / 180;
      const reERec = (state.ex * Math.cos(state.phaseX) * Math.cos(alphaRad) + state.ey * Math.cos(state.phaseY) * Math.sin(alphaRad));
      const imERec = (state.ex * Math.sin(state.phaseX) * Math.cos(alphaRad) + state.ey * Math.sin(state.phaseY) * Math.sin(alphaRad));
      const instantPower = (reERec * reERec + imERec * imERec);
      (antennaRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + instantPower * 2;
    }
  });

  return (
    <>
      <OrbitControls makeDefault enableDamping dampingFactor={0.05} />
      <ambientLight intensity={0.6} />
      <spotLight position={[10, 10, 10]} angle={0.3} penumbra={1} intensity={1.5} castShadow />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#3b82f6" />
      <directionalLight position={[0, 10, 0]} intensity={0.5} />
      
      <Grid infiniteGrid fadeDistance={40} cellColor="#333" sectionColor="#444" position={[0, -2.5, 5]} rotation={[0, 0, 0]} />

      {/* Source Transducer (Emitter) */}
      <group position={[0, 0, 0]}>
         <mesh>
           <boxGeometry args={[1, 1, 0.2]} />
           <meshStandardMaterial color="#1f2937" metalness={0.8} roughness={0.2} />
         </mesh>
         <mesh position={[0, 0, 0.1]}>
           <torusGeometry args={[0.3, 0.05, 16, 32]} />
           <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1} />
         </mesh>
      </group>

      {/* Propagation Axis */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 5]}>
        <cylinderGeometry args={[0.01, 0.01, 10.5, 8]} />
        <meshStandardMaterial color="#333" transparent opacity={0.5} />
      </mesh>

      {/* Propagation Particles */}
      <group>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[0, 0, (i * 1.5) % 10]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} transparent opacity={0.2} />
          </mesh>
        ))}
      </group>

      {/* Sliding Wavefront Indicator */}
      <mesh ref={wavefrontRef} rotation={[0, 0, 0]}>
        <planeGeometry args={[4, 4]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.05} side={THREE.DoubleSide} />
      </mesh>

      {/* Receiver Antenna visualization */}
      <group position={[0, 0, 10]}>
        <mesh ref={antennaRef} rotation={[0, 0, (state.receiverAngle * Math.PI) / 180]}>
          <boxGeometry args={[3, 0.08, 0.08]} />
          <meshStandardMaterial 
            color="#fbbf24" 
            emissive="#fbbf24" 
            emissiveIntensity={0.5} 
          />
        </mesh>
      </group>

      {/* E-Field Arrows (Red) */}
      <group ref={eArrowsRef}>
        {eArrows.map((arrow, i) => (
          <primitive key={`e-${i}`} object={arrow} />
        ))}
      </group>

      {/* H-Field Arrows (Blue) */}
      <group ref={hArrowsRef}>
        {hArrows.map((arrow, i) => (
          <primitive key={`h-${i}`} object={arrow} />
        ))}
      </group>

      {/* Polarization Trace */}
      <primitive object={lineObject} ref={pathRef} />

      {/* Legend */}
      <group position={[-2, 1.5, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.2, 0.05, 0.05]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <Text position={[0.4, 0, 0]} fontSize={0.12} color="white">E-Field</Text>
        
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.2, 0.05, 0.05]} />
          <meshStandardMaterial color="#3b82f6" />
        </mesh>
        <Text position={[0.4, -0.2, 0]} fontSize={0.12} color="white">H-Field</Text>
      </group>
    </>
  );
}
