/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PolarizationState {
  // Electric field components: E = Ex*x^ + Ey*y^
  ex: number; // Amplitude of x-component (V/m)
  ey: number; // Amplitude of y-component (V/m)
  phaseX: number; // Phase of x-component (radians)
  phaseY: number; // Phase of y-component (radians)
  
  // Wave parameters
  frequency: number; // Hz
  omega: number; // Angular frequency (2*PI*f)
  k: number; // Wave number (2*PI/lambda)
  
  // Receiver parameters
  receiverAngle: number; // Orientation of linear receiver antenna (degrees)
}

export const INITIAL_STATE: PolarizationState = {
  ex: 1.0,
  ey: 0.0,
  phaseX: 0,
  phaseY: 0,
  frequency: 1e9, // 1 GHz
  omega: 2 * Math.PI * 1e9,
  k: (2 * Math.PI * 1e9) / 3e8, // k = omega/c
  receiverAngle: 0,
};

export const PHYS_CONSTANTS = {
  C: 3e8, // Speed of light (m/s)
  ETA: 377, // Intrinsic impedance of free space (ohms)
};
