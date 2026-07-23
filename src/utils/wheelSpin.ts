import { PRIZES } from "../constants/prizes";

export const SPIN_DURATION = 4.5;
export const SEGMENT_ANGLE = 360 / PRIZES.length;

/** Centro da fatia i (0° = topo, sentido horário) */
export function getSegmentCenter(index: number): number {
  return index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
}

export function pickRandomPrizeIndex(): number {
  return Math.floor(Math.random() * PRIZES.length);
}

/** Índice da fatia alinhada ao ponteiro (topo) após rotação */
export function getPrizeIndexFromRotation(rotation: number): number {
  const normalized = ((360 - (rotation % 360)) + 360) % 360;
  const index = Math.floor(
    (normalized + SEGMENT_ANGLE / 2) / SEGMENT_ANGLE,
  ) % PRIZES.length;
  return index;
}

export function calculateSpinRotation(
  currentRotation: number,
  prizeIndex: number,
): number {
  const segmentCenter = getSegmentCenter(prizeIndex);
  const extraSpins = 5 + Math.floor(Math.random() * 3);
  const currentAlign = (segmentCenter + currentRotation) % 360;
  const offset = currentAlign === 0 ? 360 : 360 - currentAlign;

  return currentRotation + extraSpins * 360 + offset;
}
