/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { PolarizationState } from '../../types';

interface TelemetryHUDProps {
  state: PolarizationState;
}

export default function TelemetryHUD({ state }: TelemetryHUDProps) {
  const [instantField, setInstantField] = useState({ ex: 0, ey: 0 });

  useEffect(() => {
    let animationId: number;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000;
      const t = elapsed * 3; // Sync with visual speed

      // Calculate instantaneous values: E(t) = E0 * cos(t + phase)
      const curEx = state.ex * Math.cos(t + state.phaseX);
      const curEy = state.ey * Math.cos(t + state.phaseY);

      setInstantField({ ex: curEx, ey: curEy });
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [state]);

  return (
    <div className="bg-black/60 backdrop-blur-md border border-white/10 p-3 rounded-xl shadow-2xl min-w-[200px]">
      <div className="flex justify-between items-center mb-2">
        <p className="text-[8px] text-gray-500 font-black uppercase tracking-[0.2em]">Real-Time Telemetry</p>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[8px] text-red-500 font-bold uppercase tracking-widest">Live</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-mono text-red-500 font-bold leading-none">
              {instantField.ex.toFixed(3)}
            </span>
          </div>
          <span className="text-[8px] text-gray-600 font-mono uppercase tracking-tighter mt-1">Ex Component (V/m)</span>
          <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
             <div 
               className="h-full bg-red-500 transition-all duration-75" 
               style={{ width: `${Math.abs(instantField.ex / 2.5) * 100}%`, opacity: 0.6 }} 
             />
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="text-sm font-mono text-red-300 font-bold leading-none">
              {instantField.ey.toFixed(3)}
            </span>
          </div>
          <span className="text-[8px] text-gray-600 font-mono uppercase tracking-tighter mt-1">Ey Component (V/m)</span>
          <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
             <div 
               className="h-full bg-red-300 transition-all duration-75" 
               style={{ width: `${Math.abs(instantField.ey / 2.5) * 100}%`, opacity: 0.6 }} 
             />
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-white/5 flex justify-between items-center">
         <span className="text-[7px] text-gray-700 font-mono uppercase tracking-widest">Sim Sampling Rate: 60Hz</span>
         <span className="text-[7px] text-gray-700 font-mono uppercase tracking-widest">Lat: 2ms</span>
      </div>
    </div>
  );
}
