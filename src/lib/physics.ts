/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PolarizationState } from '../types';

export function calculatePLF(state: PolarizationState) {
  const { ex, ey, phaseX, phaseY, receiverAngle } = state;
  const alphaRad = (receiverAngle * Math.PI) / 180;
  
  const totalE2 = (ex * ex + ey * ey);
  const magE2 = totalE2 || 1e-12; // Avoid division by zero
  
  // Projected Real and Imaginary parts onto the antenna axis
  const reE = (ex * Math.cos(phaseX) * Math.cos(alphaRad) + ey * Math.cos(phaseY) * Math.sin(alphaRad));
  const imE = (ex * Math.sin(phaseX) * Math.cos(alphaRad) + ey * Math.sin(phaseY) * Math.sin(alphaRad));
  
  const eRecMag2 = reE * reE + imE * imE;
  const plf = eRecMag2 / magE2;
  
  return {
    plf,
    plfDb: 10 * Math.log10(plf || 1e-12),
    totalE2
  };
}
