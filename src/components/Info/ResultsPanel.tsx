/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PolarizationState, PHYS_CONSTANTS } from '../../types';

interface ResultsPanelProps {
  state: PolarizationState;
}

export default function ResultsPanel({ state }: ResultsPanelProps) {
  const { ex, ey, phaseX, phaseY, receiverAngle } = state;

  // Calculate incident power density (S_avg = |E|^2 / (2 * eta))
  const totalE2 = (ex * ex + ey * ey);
  const powerDensity = totalE2 / (2 * PHYS_CONSTANTS.ETA); // Watts/m^2

  // Polarization Loss Factor (PLF)
  // Wave unit vector: p_w = (Ex*x + Ey*y) / sqrt(Ex^2 + Ey^2)
  // Receiver unit vector: p_a = cos(alpha)*x + sin(alpha)*y
  const alphaRad = (receiverAngle * Math.PI) / 180;
  
  // Real components of E-field unit vector at t=0, z=0
  // Note: For PLF calculation with complex vectors, it's |p_w * p_a*|^2
  // For simplicity here assuming linear or standard reception:
  const magE = Math.sqrt(totalE2) || 1e-9;
  
  // Projection of complex E vector onto antenna orientation
  // E_received = (E_x * e^jphi_x * cos(alpha) + E_y * e^jphi_y * sin(alpha))
  const reE = (ex * Math.cos(phaseX) * Math.cos(alphaRad) + ey * Math.cos(phaseY) * Math.sin(alphaRad));
  const imE = (ex * Math.sin(phaseX) * Math.cos(alphaRad) + ey * Math.sin(phaseY) * Math.sin(alphaRad));
  const eRecMag2 = reE * reE + imE * imE;
  
  const plf = eRecMag2 / (magE * magE);
  const plfDb = 10 * Math.log10(plf || 1e-12);

  // Received Power (Assume 1m^2 effective aperture for demonstration)
  // P_rec = S_inc * A_eff * PLF
  const effectiveAperture = 1.0; 
  const receivedPower = powerDensity * effectiveAperture * plf;
  const receivedPowerDbm = 10 * Math.log10(receivedPower * 1000 || 1e-12);

  // Interpretation Logic
  let interpretation = "";
  if (plf > 0.98) {
    interpretation = "Perfect Match: The antenna is perfectly aligned with the wave's polarization. Maximum power transfer achieved.";
  } else if (plf < 0.02) {
    interpretation = "Cross-Polar Block: The antenna is orthogonal to the wave. Reception is near-zero (infinite loss).";
  } else if (ex > 0 && ey > 0 && Math.abs(phaseY - phaseX) > 0.1) {
    interpretation = "Elliptical Reception: The linear antenna only picks up one component of the elliptically polarized wave.";
  } else {
    interpretation = "Polarization Mismatch: Relative orientation causes a loss in effective aperture.";
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#151619] border border-[#2e3035] p-3 rounded-lg">
          <label className="text-[10px] text-gray-500 uppercase block mb-1">Incident Power Density</label>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-mono text-white">{powerDensity.toFixed(4)}</span>
            <span className="text-xs text-gray-400">W/m²</span>
          </div>
        </div>
        
        <div className="bg-[#151619] border border-[#2e3035] p-3 rounded-lg">
          <label className="text-[10px] text-gray-500 uppercase block mb-1">Polarization Loss Factor (PLF)</label>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-mono text-white">{plf.toFixed(3)}</span>
            <span className="text-xs text-gray-400">({plfDb.toFixed(1)} dB)</span>
          </div>
        </div>

        <div className="bg-[#151619] border border-[#2e3035] p-3 rounded-lg col-span-2">
          <label className="text-[10px] text-amber-500 uppercase block mb-1">Estimated Received Power (A_eff = 1m²)</label>
          <div className="flex items-baseline gap-4">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-mono text-white">{receivedPower.toFixed(4)}</span>
              <span className="text-xs text-gray-400 font-bold">W</span>
            </div>
            <div className="flex items-baseline gap-1 bg-white/5 px-2 py-0.5 rounded border border-white/5">
              <span className="text-lg font-mono text-amber-400">{receivedPowerDbm.toFixed(1)}</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase">dBm</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#151619] border border-[#2e3035] p-4 rounded-lg">
        <h4 className="text-[11px] text-gray-500 uppercase font-bold mb-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> ENGINEERING INTERPRETATION
        </h4>
        <p className="text-sm text-gray-300 font-sans italic leading-relaxed">
          {interpretation}
        </p>
      </div>
    </div>
  );
}
