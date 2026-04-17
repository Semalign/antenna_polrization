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

  const setPreset = (preset: string) => {
    switch (preset) {
      case 'lin_h':
        setState({ ...INITIAL_STATE, ex: 1, ey: 0, receiverAngle: 0 });
        break;
      case 'lin_v':
        setState({ ...INITIAL_STATE, ex: 0, ey: 1, receiverAngle: 90 });
        break;
      case 'lin_45':
        setState({ ...INITIAL_STATE, ex: 1, ey: 1, phaseX: 0, phaseY: 0, receiverAngle: 45 });
        break;
      case 'rhcp':
        setState({ ...INITIAL_STATE, ex: 1, ey: 1, phaseX: 0, phaseY: Math.PI / 2 });
        break;
      case 'lhcp':
        setState({ ...INITIAL_STATE, ex: 1, ey: 1, phaseX: 0, phaseY: -Math.PI / 2 });
        break;
      case 'elliptical':
        setState({ ...INITIAL_STATE, ex: 1, ey: 0.5, phaseX: 0, phaseY: Math.PI / 4 });
        break;
      case 'cross':
        setState({ ...INITIAL_STATE, ex: 1, ey: 0, receiverAngle: 90 });
        break;
    }
  };

  return (
    <div className="flex bg-[#151619] border border-white/10 rounded-3xl p-4 py-3 shadow-2xl items-center gap-8 overflow-x-auto custom-scrollbar">
      <div className="flex flex-col gap-1 min-w-[120px]">
        <h3 className="text-white font-mono text-[10px] tracking-widest flex items-center gap-2">
          <Package size={14} className="text-red-500" /> LABORATORY
        </h3>
        <button 
          onClick={() => setState(INITIAL_STATE)}
          className="text-gray-500 hover:text-white transition-colors flex items-center gap-1 text-[9px] uppercase font-black tracking-widest"
        >
          <RotateCcw size={10} /> RESET ALL
        </button>
      </div>

      <div className="h-10 w-px bg-white/5" />

      {/* Presets Grouped */}
      <div className="flex gap-6">
        <div className="flex flex-col gap-1.5">
          <label className="text-[8px] text-gray-500 uppercase font-black tracking-[0.2em]">Linear Modes</label>
          <div className="flex gap-2">
            {[
              { id: 'lin_h', label: 'HORIZ' },
              { id: 'lin_v', label: 'VERT' },
              { id: 'cross', label: 'CROSS-POL' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPreset(p.id)}
                className="bg-[#2e3035] hover:bg-red-900/40 border border-white/10 text-white text-[9px] font-bold py-1 px-3 rounded-md transition-all whitespace-nowrap"
              >
                 {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[8px] text-gray-500 uppercase font-black tracking-[0.2em]">Circular / Elliptical</label>
          <div className="flex gap-2">
            {[
              { id: 'rhcp', label: 'RHCP' },
              { id: 'lhcp', label: 'LHCP' },
              { id: 'elliptical', label: 'ELLIPSE' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPreset(p.id)}
                className="bg-[#2e3035] hover:bg-blue-900/40 border border-white/5 text-white text-[9px] font-bold py-1 px-3 rounded-md transition-all"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="h-10 w-px bg-white/5" />

      {/* Magnitude Controls */}
      <div className="flex gap-6">
        <div className="flex flex-col gap-1.5 min-w-[140px]">
          <div className="flex justify-between items-center">
            <label className="text-[8px] text-red-500 uppercase font-black tracking-[0.2em]">Ex Amplitude</label>
            <span className="text-[10px] text-red-500 font-mono">{state.ex.toFixed(2)}</span>
          </div>
          <input 
            type="range" min="0" max="2" step="0.05" value={state.ex}
            onChange={(e) => handleChange('ex', parseFloat(e.target.value))}
            className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-red-500"
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-[140px]">
          <div className="flex justify-between items-center">
            <label className="text-[8px] text-red-300 uppercase font-black tracking-[0.2em]">Ey Amplitude</label>
            <span className="text-[10px] text-red-300 font-mono">{state.ey.toFixed(2)}</span>
          </div>
          <input 
            type="range" min="0" max="2" step="0.05" value={state.ey}
            onChange={(e) => handleChange('ey', parseFloat(e.target.value))}
            className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-red-300"
          />
        </div>
      </div>

      <div className="h-10 w-px bg-white/5" />

      {/* Phase & Receiver */}
      <div className="flex gap-6">
        <div className="flex flex-col gap-1.5 min-w-[140px]">
          <div className="flex justify-between items-center">
            <label className="text-[8px] text-blue-500 uppercase font-black tracking-[0.2em]">Phase Δφ</label>
            <span className="text-[10px] text-blue-500 font-mono">{(state.phaseY - state.phaseX).toFixed(2)} rad</span>
          </div>
          <input 
            type="range" min={-Math.PI} max={Math.PI} step={0.05} value={state.phaseY - state.phaseX}
            onChange={(e) => handleChange('phaseY', state.phaseX + parseFloat(e.target.value))}
            className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-blue-500"
          />
        </div>
        
        <div className="flex flex-col gap-1.5 min-w-[140px]">
          <div className="flex justify-between items-center">
            <label className="text-[8px] text-amber-500 uppercase font-black tracking-[0.2em]">Antenna α</label>
            <span className="text-[10px] text-amber-500 font-mono">{state.receiverAngle.toFixed(0)}°</span>
          </div>
          <input 
            type="range" min="0" max="360" step="1" value={state.receiverAngle}
            onChange={(e) => handleChange('receiverAngle', parseFloat(e.target.value))}
            className="w-full h-1 bg-[#2e3035] rounded-none appearance-none cursor-pointer accent-amber-500"
          />
        </div>
      </div>
    </div>
  );
}
