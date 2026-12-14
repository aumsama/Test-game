/** Round half up to whole baht (file 03 posting convention). */
export function roundHalfUp(value: number): number {
  return Math.floor(Number(value) + 0.5);
}

/**
 * Actor-owned rate reduction: baseRate × (1 − traitPoints × traitPowerPerPoint), floored at 0.
 * File 01 First Slice execution rules.
 */
export function actorReducedRate(baseRate: number, traitPoints: number, traitPowerPerPoint: number): number {
  return Math.max(0, baseRate * (1 - traitPoints * traitPowerPerPoint));
}
