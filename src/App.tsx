/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Info, Gauge, Radio, Waves } from 'lucide-react';
import { motion } from 'motion/react';

import { INITIAL_STATE, PolarizationState } from './types';
import FieldView3D from './components/Visualizers/FieldView3D';
import SimulationControls from './components/Controls/SimulationControls';
import PolarizationEllipse from './components/Visualizers/PolarizationEllipse';
import ResultsPanel from './components/Info/ResultsPanel';

export default function App() {
  const [state, setState] = useState<PolarizationState>(INITIAL_STATE);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white font-sans selection:bg-red-500/30">
      {/* Header */}
      <header className="border-b border-[#1c1d21] bg-[#0a0a0b]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/20">
              <Waves className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight uppercase leading-none">Polarization Lab</h1>
              <p className="text-[10px] text-gray-500 font-mono tracking-widest mt-0.5">EM WAVE DYNAMICS & RECEPTION v1.0.4</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 hover:text-white cursor-help flex items-center gap-1 transition-colors">
              <Info size={12} /> Documentation
            </span>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-80px)] overflow-hidden">
        
        {/* Left Column: Controls & Analytics */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3 flex flex-col gap-6 h-full"
        >
          <SimulationControls state={state} setState={setState} />
          
          <div className="bg-[#151619] border border-[#2e3035] rounded-xl p-6 shadow-2xl">
            <h3 className="text-white font-mono text-sm tracking-widest flex items-center gap-2 mb-4">
              <Gauge size={16} /> ANALYTICS
            </h3>
            <PolarizationEllipse state={state} />
          </div>
        </motion.div>

        {/* Center: 3D Visualization */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-6 flex flex-col gap-6 h-full relative"
        >
          <div className="flex-grow bg-[#151619] border border-[#2e3035] rounded-2xl overflow-hidden relative group shadow-inner shadow-black/50">
            <Canvas camera={{ position: [5, 5, 15], fov: 45 }} className="w-full h-full">
              <Suspense fallback={null}>
                <FieldView3D state={state} />
              </Suspense>
            </Canvas>
            
            {/* Overlay Info */}
            <div className="absolute bottom-6 left-6 pointer-events-none flex flex-col gap-1">
               <div className="bg-black/40 backdrop-blur-sm border border-white/5 px-3 py-1.5 rounded-md flex items-center gap-2">
                 <Radio size={12} className="text-red-500 animate-pulse" />
                 <span className="text-[10px] font-mono tracking-tighter text-gray-300">INCIDENT PLANE WAVE: LINEAR (DEFAULT)</span>
               </div>
            </div>

             <div className="absolute top-6 right-6 pointer-events-none">
               <div className="bg-black/60 border border-white/10 p-3 rounded-lg text-right">
                  <p className="text-[10px] text-gray-500 font-mono italic">INTERACTION</p>
                  <p className="text-[9px] text-gray-400 mt-1 uppercase leading-tight">Drag to Rotate<br/>Scroll to Zoom</p>
               </div>
             </div>
          </div>

          <ResultsPanel state={state} />
        </motion.div>

        {/* Right Column: Explanatory Content / Learning */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3 flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar"
        >
          <section className="bg-white/[0.02] border border-white/5 p-6 rounded-xl">
            <h2 className="text-xl font-serif italic mb-4 text-red-100">Understanding Polarization</h2>
            <div className="space-y-4 text-sm text-gray-400 leading-relaxed font-sans">
              <p>
                Polarization describes the orientation of the electric field (E-field) vector as a function of time. In space, it trace out a shape—a line, a circle, or an ellipse.
              </p>
              <div className="bg-red-500/5 border-l-2 border-red-500 p-3 my-2">
                 <p className="text-xs text-white uppercase font-bold tracking-wide">Key Equation</p>
                 <code className="text-[11px] font-mono mt-1 block text-red-200">PLF = |p_w · p_a*|²</code>
              </div>
              <p>
                The <strong>Polarization Loss Factor (PLF)</strong> quantifies power loss due to misalignment between the incident wave and the receiving antenna.
              </p>
            </div>
          </section>

          <section className="bg-white/[0.02] border border-white/5 p-6 rounded-xl">
             <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Laboratory Guide</h3>
             <ul className="space-y-3">
               {[
                 { title: "Linear Mismatch", desc: "Try a 90° angle. Notice the E-field vectors are perpendicular to the amber antenna bar." },
                 { title: "Circular Motion", desc: "Set Ex=1, Ey=1 and Phase=π/2. Obsere the rotating E-field tip." },
                 { title: "Power Density", desc: "Change amplitudes. Notice how the received power scales quadratically with E-magnitude." }
               ].map((item, i) => (
                 <li key={i} className="group cursor-default">
                    <p className="text-[11px] font-bold text-gray-300 group-hover:text-red-400 transition-colors">{item.title}</p>
                    <p className="text-[11px] text-gray-500 leading-normal mt-0.5">{item.desc}</p>
                 </li>
               ))}
             </ul>
          </section>

          <div className="mt-auto pt-6 text-[10px] text-gray-600 font-mono uppercase text-center border-t border-white/5">
            © 2026 Antenna Design Course • Lab Demo C
          </div>
        </motion.div>
      </main>
    </div>
  );
}
