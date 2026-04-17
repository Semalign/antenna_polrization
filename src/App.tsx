/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Info, Gauge, Radio, Waves } from 'lucide-react';
import { motion } from 'motion/react';

import { INITIAL_STATE, PolarizationState } from './types';
import FieldView3D from './components/Visualizers/FieldView3D';
import SimulationControls from './components/Controls/SimulationControls';
import PolarizationEllipse from './components/Visualizers/PolarizationEllipse';
import ResultsPanel from './components/Info/ResultsPanel';
import WavePlot from './components/Visualizers/WavePlot';
import TelemetryHUD from './components/Info/TelemetryHUD';
import AntennaPresets from './components/Controls/AntennaPresets';
import PLFDetails from './components/Info/PLFDetails';
import { calculatePLF } from './lib/physics';

export default function App() {
  const [state, setState] = useState<PolarizationState>(INITIAL_STATE);
  const { plf } = calculatePLF(state);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-red-500/30 overflow-y-auto overflow-x-hidden flex flex-col">
      {/* Immersive Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-blue-900/10 rounded-full blur-[100px]" />
        <div className="absolute top-[30%] right-[10%] w-[20%] h-[20%] bg-amber-900/10 rounded-full blur-[80px]" />
      </div>

      {/* Header */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-xl z-50">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border border-red-500/50 rounded flex items-center justify-center bg-red-500/10">
              <Waves className="text-red-500" size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-[0.2em] uppercase leading-none">EM Polarization Lab</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[9px] text-gray-500 font-mono tracking-widest uppercase">System Active • High Fidelity Mode</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-end">
               <span className="text-[9px] text-gray-500 font-mono uppercase tracking-widest">Frequency</span>
               <span className="text-xs font-mono text-white">1.0 GHz</span>
             </div>
             <div className="w-px h-6 bg-white/10" />
             <div className="flex flex-col items-end">
               <span className="text-[9px] text-gray-500 font-mono uppercase tracking-widest">Medium</span>
               <span className="text-xs font-mono text-white">Free Space</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-6 flex flex-col gap-6 z-10 relative">
        
        {/* Horizontal Control Center */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full"
        >
          <SimulationControls state={state} setState={setState} />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
          {/* Main Visualization Deck */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-8 flex flex-col gap-6 h-full"
          >
            <div className="flex-grow min-h-[400px] bg-black/80 border border-white/5 rounded-3xl overflow-hidden relative group shadow-2xl ring-1 ring-white/10 flex flex-row">
              {/* Left sidebar presets */}
              <AntennaPresets state={state} setState={setState} />

              <div className="relative flex-grow h-full min-h-[400px]">
                <div className="absolute inset-0 z-10">
                  <Canvas camera={{ position: [10, 8, 15], fov: 40 }}>
                    <color attach="background" args={['#050505']} />
                    <FieldView3D state={state} />
                  </Canvas>
                </div>
                
                {/* HUD */}
                <div className="absolute top-6 left-6 pointer-events-none z-20">
                   <TelemetryHUD state={state} />
                </div>

                <div className="absolute bottom-6 right-6 pointer-events-none text-right z-20">
                   <p className="text-[9px] text-white/20 font-mono uppercase tracking-[0.3em]">Precision Polarization Lab</p>
                </div>
              </div>
            </div>

            <ResultsPanel state={state} />
            <PLFDetails state={state} plf={plf} />
          </motion.div>

          {/* Side Analysis Column */}
          <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             className="lg:col-span-4 flex flex-col gap-6"
          >
            <div className="bg-black/60 border border-white/5 rounded-2xl p-5 shadow-2xl flex flex-col gap-4">
               <div className="flex items-center justify-between">
                  <h3 className="text-gray-400 font-mono text-[10px] tracking-[0.2em] uppercase flex items-center gap-2">
                    <Gauge size={14} className="text-red-500" /> Phase Domain
                  </h3>
               </div>
               <div className="aspect-square flex items-center justify-center p-2 bg-black/40 rounded-xl border border-white/5">
                  <PolarizationEllipse state={state} />
               </div>
               <WavePlot state={state} />
            </div>

            <div className="bg-white/[0.02] border border-white/5 p-5 rounded-2xl">
               <h4 className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mb-3">Quick Tutorial</h4>
               <p className="text-[11px] text-gray-400 leading-relaxed italic">
                 Observe how phase shift Δφ transforms the Red trace from a Line into a Circle.
                 Rotate the Antenna Probe to maximize the Match Factor (PLF).
                 Check the <span className="text-emerald-500 font-bold">Vector Calculus</span> section below for the live mathematical proof.
               </p>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
