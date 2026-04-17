/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { BookOpen, Calculator, Info } from 'lucide-react';
import { PolarizationState } from '../../types';

interface PLFDetailsProps {
  state: PolarizationState;
  plf: number;
}

export default function PLFDetails({ state, plf }: PLFDetailsProps) {
  const { ex, ey, phaseX, phaseY, receiverAngle } = state;
  const alphaRad = (receiverAngle * Math.PI) / 180;
  
  // Convert radians to degrees for display
  const dPhase = ((phaseY - phaseX) * 180 / Math.PI).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* Documentation Section */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-6">
          <BookOpen size={18} className="text-emerald-500" />
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">Theory: Polarization Loss Factor</h3>
        </div>
        
        <div className="space-y-4 text-sm text-gray-400 font-sans leading-relaxed">
          <p>
            The <span className="text-white font-bold">Polarization Loss Factor (PLF)</span> represents the efficiency of power transfer between an incident electromagnetic wave and a receiving antenna based on their polarization states.
          </p>
          
          <div className="bg-black/40 p-4 rounded-xl border border-white/5 font-mono text-center">
             <p className="text-emerald-500 text-lg">PLF = |ρ<sub>w</sub> · ρ<sub>a</sub>|<sup>2</sup></p>
             <p className="text-[10px] text-gray-500 mt-2 uppercase">Normalized Dot Product of Unit Vectors</p>
          </div>

          <ul className="space-y-2 text-[12px]">
            <li className="flex gap-2">
              <span className="text-emerald-500">●</span>
              <span><strong className="text-gray-300">Perfect Match (PLF = 1):</strong> The wave and antenna vectors are identical or co-polarized.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-red-500">●</span>
              <span><strong className="text-gray-300">Orthogonal (PLF = 0):</strong> The wave and antenna vectors are at 90° (cross-polarized). No power is captured.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-amber-500">●</span>
              <span><strong className="text-gray-300">Circular Mismatch (PLF = 0.5):</strong> A linear probe captures exactly half the power of a circularly polarized wave.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Live Calculation Section */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-6">
          <Calculator size={18} className="text-blue-500" />
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">Live Vector Calculus</h3>
        </div>

        <div className="space-y-5">
          <div className="flex flex-col gap-2">
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Wave Vector [E]</span>
            <div className="text-sm font-mono text-gray-300 bg-black/30 p-3 rounded-lg border border-white/5">
              E = ({ex.toFixed(1)})e<sup>j(0°)</sup>â<sub>x</sub> + ({ey.toFixed(1)})e<sup>j({dPhase}°)</sup>â<sub>y</sub>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Antenna Vector [h]</span>
            <div className="text-sm font-mono text-gray-300 bg-black/30 p-3 rounded-lg border border-white/5">
              h = cos({receiverAngle}°)â<sub>x</sub> + sin({receiverAngle}°)â<sub>y</sub>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5">
            <div className="flex items-center justify-between p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
              <div className="flex flex-col">
                <span className="text-[10px] text-emerald-500 uppercase font-black">Resultant PLF</span>
                <span className="text-2xl font-mono text-white tracking-widest">{plf.toFixed(4)}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-500 uppercase block mb-1 font-bold">Signal Loss</span>
                <span className="text-lg font-mono text-red-400">{(10 * Math.log10(plf || 1e-12)).toFixed(2)} dB</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
