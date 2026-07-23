import { CanvasWheel } from "./CanvasWheel";
import { SpinButton } from "./SpinButton";

interface WheelContainerProps {
  rotation: number;
  isSpinning: boolean;
  onSpin: () => void;
}

export function WheelContainer({ rotation, isSpinning, onSpin }: WheelContainerProps) {
  return (
    <div className="wheel-container">
      <div className="wheel-stage">
        <CanvasWheel rotation={rotation} scale={1} />
        <SpinButton 
          onClick={onSpin} 
          disabled={isSpinning} 
          isSpinning={isSpinning} 
        />
      </div>
    </div>
  );
}