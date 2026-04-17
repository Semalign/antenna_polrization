/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Zap, Activity, Radio } from 'lucide-react';
import { PolarizationState, PHYS_CONSTANTS } from '../../types';

interface ResultsPanelProps {
  state: PolarizationState;
}

export default function ResultsPanel({ state }: ResultsPanelProps) {
  const { ex, ey, phaseX, phaseY, receiverAngle } = state;

  // Calculate incident power density (S_avg = |E|^2 / (2 * eta))
  const totalE2 = (ex * ex + ey * ey);
  const powerDensity = totalE2 / (2 * PHYS_CONSTANTS.ETA); // Watts/m^2

  const alphaRad = (receiverAngle * Math.PI) / 180;
  
  const magE = Math.sqrt(totalE2) || 1e-9;
  
  const reE = (ex * Math.cos(phaseX) * Math.cos(alphaRad) + ey * Math.cos(phaseY) * Math.sin(alphaRad));
  const imE = (ex * Math.sin(phaseX) * Math.cos(alphaRad) + ey * Math.sin(phaseY) * Math.sin(alphaRad));
  const eRecMag2 = reE * reE + imE * imE;
  
  const plf = eRecMag2 / (magE * magE);
  const plfDb = 10 * Math.log10(plf || 1e-12);

  const effectiveAperture = 1.0; 
  const receivedPower = powerDensity * effectiveAperture * plf;
  const receivedPowerDbm = 10 * Math.log10(receivedPower * 1000 || 1e-12);

  // Interpretation Logic
  let interpretation = "";
  const deltaPhase = (phaseY - phaseX) % (2 * Math.PI);
  const isCircular = Math.abs(ex - ey) < 0.01 && Math.abs(Math.abs(deltaPhase) - Math.PI / 2) < 0.05;

  if (plf > 0.98) {
    interpretation = "Optimal Configuration: Polarization states are perfectly matched. Antenna captures maximum incident energy density.";
  } else if (plf < 0.02) {
    interpretation = "Polarization Orthogonality: The receiving probe is orthogonal to the wave front. Zero power transfer (Theoretical Infinity Loss).";
  } else if (isCircular) {
    const hand = deltaPhase > 0 ? "RHCP" : "LHCP";
    interpretation = `Circular State (${hand}): The E-field vector rotates. A simple linear probe is limited to exactly 50% (-3dB) reception efficiency.`;
  } else if (ex > 0 && ey > 0 && Math.abs(deltaPhase) > 0.1) {
    interpretation = "Elliptical Dynamics: The resultant field vector rotates with varying magnitude. Reception efficiency is orientation-dependent.";
  } else {
    interpretation = "Linear Mismatch: Geometric misalignment reduces the effective aperture available for reception.";
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Metric 1 */}
        <div className="bg-black/60 border border-white/5 p-4 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-20 transition-opacity">
            <Radio size={32} className="text-white" />
          </div>
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em] mb-2">INCIDENT INTENSITY</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-mono text-white tracking-widest">{powerDensity.toFixed(4)}</span>
            <span className="text-[10px] text-gray-500 font-mono uppercase">W/m²</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-black/60 border border-white/5 p-4 rounded-2xl relative overflow-hidden group">
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em] mb-2">MATCH FACTOR (PLF)</p>
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-2xl font-mono text-white tracking-widest">{plf.toFixed(3)}</span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 ${plf > 0.5 ? 'text-emerald-400' : 'text-red-400'}`}>
              {plfDb.toFixed(1)} dB
            </span>
          </div>
          <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${plf * 100}%` }}
               className={`h-full ${plf > 0.8 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : plf > 0.3 ? 'bg-amber-500' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`}
            />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-black/60 border border-white/5 p-4 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-20 transition-opacity">
            <Zap size={32} className="text-amber-500" />
          </div>
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em] mb-2">RECEIVED SIGNAL</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-mono text-amber-500 tracking-widest">{receivedPowerDbm.toFixed(1)}</span>
            <span className="text-[10px] text-amber-500 font-mono font-bold">dBm</span>
          </div>
          <p className="text-[9px] text-gray-600 font-mono italic mt-1">{receivedPower.toPrecision(3)} Watts Active</p>
        </div>

      </div>

      <div className="bg-black/80 border border-white/5 p-5 rounded-2xl ring-1 ring-white/5">
        <div className="flex items-center gap-3 mb-3">
          <Activity size={14} className="text-emerald-500" />
          <h4 className="text-[10px] text-gray-400 uppercase font-black tracking-[0.2em]">Engineering Interpretation</h4>
        </div>
        <p className="text-[13px] text-gray-400 font-sans leading-relaxed">
          {interpretation}
        </p>
      </div>
    </div>
  );
}
