/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Target, XCircle, Slash } from 'lucide-react';
import { PolarizationState } from '../../types';

interface AntennaPresetsProps {
  state: PolarizationState;
  setState: React.Dispatch<React.SetStateAction<PolarizationState>>;
}

export default function AntennaPresets({ state, setState }: AntennaPresetsProps) {
  const setAntennaPreset = (type: 'co' | 'cross' | 'mismatch') => {
    switch (type) {
      case 'co':
        // Linear Vertical wave, antenna aligned vertical
        setState(prev => ({ ...prev, ex: 0, ey: 1, phaseX: 0, phaseY: 0, receiverAngle: 90 }));
        break;
      case 'cross':
        // Linear Vertical wave, antenna orthogonal (horizontal)
        setState(prev => ({ ...prev, ex: 0, ey: 1, phaseX: 0, phaseY: 0, receiverAngle: 0 }));
        break;
      case 'mismatch':
        // Linear Vertical wave, antenna tilted 10 degrees from vertical (80 or 100 deg)
        setState(prev => ({ ...prev, ex: 0, ey: 1, phaseX: 0, phaseY: 0, receiverAngle: 80 }));
        break;
    }
  };

  return (
    <div className="flex flex-col gap-4 bg-black/40 border-r border-white/5 p-4 h-full min-w-[140px]">
      <div className="flex flex-col gap-1">
        <h3 className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em] mb-4">Link Config</h3>
        
        <div className="flex flex-col gap-3">
          <button
            onClick={() => setAntennaPreset('co')}
            className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all group ${
              state.receiverAngle === 90 && state.ex === 0 && state.ey === 1
                ? 'bg-emerald-500/10 border-emerald-500/50' 
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <Target size={18} className={state.receiverAngle === 90 && state.ex === 0 && state.ey === 1 ? 'text-emerald-500' : 'text-gray-400 group-hover:text-white'} />
            <span className="text-[10px] font-bold uppercase tracking-widest text-center">Co-Polar<br/>Aligned</span>
          </button>

          <button
            onClick={() => setAntennaPreset('cross')}
            className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all group ${
              state.receiverAngle === 0 && state.ex === 0 && state.ey === 1
                ? 'bg-red-500/10 border-red-500/50' 
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <XCircle size={18} className={state.receiverAngle === 0 && state.ex === 0 && state.ey === 1 ? 'text-red-500' : 'text-gray-400 group-hover:text-white'} />
            <span className="text-[10px] font-bold uppercase tracking-widest text-center">90° Cross<br/>Polar</span>
          </button>

          <button
            onClick={() => setAntennaPreset('mismatch')}
            className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all group ${
              state.receiverAngle === 80 && state.ex === 0 && state.ey === 1
                ? 'bg-amber-500/10 border-amber-500/50' 
                : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <Slash size={18} className={state.receiverAngle === 80 && state.ex === 0 && state.ey === 1 ? 'text-amber-500' : 'text-gray-400 group-hover:text-white'} />
            <span className="text-[10px] font-bold uppercase tracking-widest text-center">10° Bias<br/>Mismatch</span>
          </button>
        </div>
      </div>

      <div className="mt-auto border-t border-white/5 pt-4">
        <p className="text-[8px] text-gray-600 font-mono leading-tight uppercase">
          Quick-calibrate the link for standard diagnostic modes.
        </p>
      </div>
    </div>
  );
}
