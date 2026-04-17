/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Package, RotateCcw, AlignCenter, XCircle, MinusCircle } from 'lucide-react';
import { PolarizationState, INITIAL_STATE } from '../../types';

interface SimulationControlsProps {
  state: PolarizationState;
  setState: React.Dispatch<React.SetStateAction<PolarizationState>>;
}

export default function SimulationControls({ state, setState }: SimulationControlsProps) {
  const handleChange = (key: keyof PolarizationState, value: number) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const setPreset = (preset: 'co' | 'cross' | 'mismatch' | 'circular' | 'elliptical') => {
    switch (preset) {
      case 'co':
        setState({ ...INITIAL_STATE, ex: 1, ey: 0, receiverAngle: 0 });
        break;
      case 'cross':
        setState({ ...INITIAL_STATE, ex: 1, ey: 0, receiverAngle: 90 });
        break;
      case 'mismatch':
        setState({ ...INITIAL_STATE, ex: 1, ey: 0, receiverAngle: 10 });
        break;
      case 'circular':
        setState({ ...INITIAL_STATE, ex: 1, ey: 1, phaseX: 0, phaseY: Math.PI / 2 });
        break;
      case 'elliptical':
        setState({ ...INITIAL_STATE, ex: 1, ey: 0.5, phaseX: 0, phaseY: Math.PI / 4 });
        break;
    }
  };

  return (
    <div className="flex flex-col gap-6 bg-[#151619] border border-[#2e3035] rounded-xl p-6 shadow-2xl overflow-y-auto max-h-[calc(100vh-200px)]">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-mono text-sm tracking-widest flex items-center gap-2">
          <Package size={16} /> PARAMETERS
        </h3>
        <button 
          onClick={() => setState(INITIAL_STATE)}
          className="text-gray-500 hover:text-white transition-colors flex items-center gap-1 text-[10px] uppercase font-bold"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Presets */}
        <div className="space-y-2">
          <label className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Presets</label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'co', label: 'Co-Polar', icon: AlignCenter },
              { id: 'cross', label: 'Cross-Polar', icon: XCircle },
              { id: 'mismatch', label: '10° Mismatch', icon: MinusCircle },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPreset(p.id as any)}
                className="bg-[#2e3035] hover:bg-gray-600 text-white text-[10px] py-1.5 px-3 rounded-md transition-all flex items-center gap-1"
              >
                <p.icon size={10} /> {p.label}
              </button>
            ))}
            <button
                onClick={() => setPreset('circular')}
                className="bg-[#2e3035] hover:bg-gray-600 text-white text-[10px] py-1.5 px-3 rounded-md transition-all"
              >
                Circular
            </button>
          </div>
        </div>

        {/* E-Field Controls */}
        <div className="space-y-4 pt-4 border-t border-[#2e3035]">
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] text-gray-400 font-mono italic">Ex Magnitude (V/m)</label>
              <span className="text-[11px] text-white font-mono">{state.ex.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0" max="2" step="0.05" value={state.ex}
              onChange={(e) => handleChange('ex', parseFloat(e.target.value))}
              className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-red-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] text-gray-400 font-mono italic">Ey Magnitude (V/m)</label>
              <span className="text-[11px] text-white font-mono">{state.ey.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="0" max="2" step="0.05" value={state.ey}
              onChange={(e) => handleChange('ey', parseFloat(e.target.value))}
              className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-red-300"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] text-gray-400 font-mono italic">Phase Shift Δφ (rad)</label>
              <span className="text-[11px] text-white font-mono">{(state.phaseY - state.phaseX).toFixed(2)}</span>
            </div>
            <input 
              type="range" min={-Math.PI} max={Math.PI} step={0.05} value={state.phaseY - state.phaseX}
              onChange={(e) => handleChange('phaseY', state.phaseX + parseFloat(e.target.value))}
              className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>

        {/* Receiver Controls */}
        <div className="space-y-4 pt-4 border-t border-[#2e3035]">
           <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[11px] text-amber-400 font-mono italic">Receiver Orientation α (°)</label>
              <span className="text-[11px] text-white font-mono">{state.receiverAngle.toFixed(1)}°</span>
            </div>
            <input 
              type="range" min="0" max="360" step="1" value={state.receiverAngle}
              onChange={(e) => handleChange('receiverAngle', parseFloat(e.target.value))}
              className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-amber-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
