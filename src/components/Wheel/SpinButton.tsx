import { motion } from "framer-motion";

interface SpinButtonProps {
  onClick: () => void;
  disabled: boolean;
  isSpinning: boolean;
}

export function SpinButton({ onClick, disabled, isSpinning }: SpinButtonProps) {
  return (
    <button
      type="button"
      className="spin-button-wrapper"
      onClick={onClick}
      disabled={disabled}
      aria-label="Girar roleta"
    >
      <motion.div
        className="spin-button"
        animate={isSpinning ? { scale: 0.92 } : { scale: 1 }}
        whileTap={{ scale: 0.85 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        {/* Anel externo brilhante */}
        <div className="spin-button-ring" />
        
        {/* Conteúdo interno */}
        <div className="spin-button-inner">
          <motion.div
            className="spin-button-glow"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="spin-button-text">
            {isSpinning ? "GIRANDO..." : "GIRAR"}
          </span>
        </div>
      </motion.div>
    </button>
  );
}