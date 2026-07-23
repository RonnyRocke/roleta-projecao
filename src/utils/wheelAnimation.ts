import { PRIZES } from "../constants/prizes";

export const SPIN_DURATION = 4.5;

export function getSegmentCenter(index: number): number {
  const segmentAngle = 360 / PRIZES.length;
  return index * segmentAngle + segmentAngle / 2;
}

export function pickRandomPrizeIndex(): number {
  return Math.floor(Math.random() * PRIZES.length);
}

export function getPrizeIndexFromRotation(rotation: number): number {
  // Recalcular ângulo do segmento baseado no número atual de prêmios
  const segmentAngle = 360 / PRIZES.length;
  
  // O topo da roleta está visualmente em 270° (acima do centro)
  // Convertendo para o ângulo no espaço rotacionado
  const angleAtTop = (270 - (rotation % 360) + 360) % 360;
  const index = Math.floor(angleAtTop / segmentAngle) % PRIZES.length;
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

// Easing function para animação suave
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function animateWheelSpin(
  startRotation: number,
  endRotation: number,
  duration: number,
  onUpdate: (rotation: number) => void,
  onComplete: () => void
) {
  const startTime = Date.now();

  const animate = () => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / (duration * 1000), 1);
    const eased = easeOutCubic(progress);
    const currentRotation = startRotation + (endRotation - startRotation) * eased;

    onUpdate(currentRotation);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      onComplete();
    }
  };

  requestAnimationFrame(animate);
}
