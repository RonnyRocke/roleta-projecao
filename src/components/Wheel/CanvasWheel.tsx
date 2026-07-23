import { useEffect, useRef } from "react";
import { renderWheel } from "../../utils/canvasWheelRenderer";

interface CanvasWheelProps {
  rotation: number;
  scale?: number;
}

export function CanvasWheel({ rotation, scale = 1 }: CanvasWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas size (DPI aware) - reduzido para não cortar na TV
    const dpr = window.devicePixelRatio || 1;
    const displayWidth = Math.min(500, window.innerWidth * 0.75);
    const displayHeight = displayWidth;

    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
      renderWheel({
        canvas,
        rotation,
        scale,
      });
    }
  }, [rotation, scale]);

  return (
    <div className="canvas-wheel-wrapper">
      <canvas
        ref={canvasRef}
        className="canvas-wheel"
        aria-hidden="true"
      />
    </div>
  );
}