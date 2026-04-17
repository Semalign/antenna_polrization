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

  const numSamples = 40;
  const zMax = 10;
  const dz = zMax / numSamples;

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
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
    return new THREE.Line(lineGeometry, mat);
  }, [lineGeometry]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 2; // Time speed adjustment
    const { ex, ey, phaseX, phaseY, k } = state;

    if (eArrowsRef.current) {
      eArrowsRef.current.children.forEach((arrow, i) => {
        const z = i * dz;
        const phaseShift = -k * (z / 10); // Scale k for visual clarity in the 3D scene
        
        // E-Field
        const valX = ex * Math.cos(t + phaseShift + phaseX);
        const valY = ey * Math.cos(t + phaseShift + phaseY);
        
        arrow.position.set(0, 0, z);
        (arrow as THREE.ArrowHelper).setDirection(new THREE.Vector3(valX, valY, 0).normalize());
        (arrow as THREE.ArrowHelper).setLength(Math.sqrt(valX * valX + valY * valY) || 0.0001, 0.2, 0.05);
      });
    }

    if (hArrowsRef.current) {
      hArrowsRef.current.children.forEach((arrow, i) => {
        const z = i * dz;
        const phaseShift = -k * (z / 10);
        
        // H-Field is perpendicular to E-Field
        // H = (1/eta) * (z^ x E)
        // Hx = -Ey / eta, Hy = Ex / eta
        const valEx = ex * Math.cos(t + phaseShift + phaseX);
        const valEy = ey * Math.cos(t + phaseShift + phaseY);
        
        const hX = -valEy; // Simplified magnitude for visualization
        const hY = valEx;
        
        arrow.position.set(0, 0, z);
        (arrow as THREE.ArrowHelper).setDirection(new THREE.Vector3(hX, hY, 0).normalize());
        (arrow as THREE.ArrowHelper).setLength(Math.sqrt(hX * hX + hY * hY) || 0.0001, 0.2, 0.05);
      });
    }

    // Update the path (trace of the E-field tip)
    if (pathRef.current) {
      const positions = pathRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i <= numSamples * 4; i++) {
        const z = (i * zMax) / (numSamples * 4);
        const phaseShift = -k * (z / 10);
        const x = ex * Math.cos(t + phaseShift + phaseX);
        const y = ey * Math.cos(t + phaseShift + phaseY);
        
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
      }
      pathRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <>
      <OrbitControls makeDefault />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      
      <Grid infiniteGrid fadeDistance={20} cellColor="#444" sectionColor="#666" position={[0, -2, 5]} rotation={[0, 0, 0]} />

      {/* Propagation Axis */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 5]}>
        <cylinderGeometry args={[0.02, 0.02, 10, 8]} />
        <meshStandardMaterial color="#888" />
      </mesh>

      {/* Origin Label */}
      <Text position={[0, 1.5, 0]} fontSize={0.2} color="white">E-Field Source</Text>
      <Text position={[0, 1.5, 10]} fontSize={0.2} color="white">Propagation Direction (+z)</Text>

      {/* Receiver Antenna visualization */}
      <group position={[0, 0, 10]}>
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <mesh rotation={[0, 0, (state.receiverAngle * Math.PI) / 180]}>
            <boxGeometry args={[2.5, 0.05, 0.05]} />
            <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.5} />
          </mesh>
          <Text position={[0, 0.3, 0]} fontSize={0.15} color="#fbbf24">Receiver Antenna</Text>
        </Float>
      </group>

      {/* E-Field Arrows (Red) */}
      <group ref={eArrowsRef}>
        {Array.from({ length: numSamples }).map((_, i) => (
          <primitive
            key={`e-${i}`}
            object={new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 1, 0xef4444)}
          />
        ))}
      </group>

      {/* H-Field Arrows (Blue) */}
      <group ref={hArrowsRef}>
        {Array.from({ length: numSamples }).map((_, i) => (
          <primitive
            key={`h-${i}`}
            object={new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 1, 0x3b82f6)}
          />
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
