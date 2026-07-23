import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineXMark, HiOutlineTrophy } from "react-icons/hi2";

interface PrizeModalProps {
  isOpen: boolean;
  consultantName: string;
  prize: string;
  onClose: () => void;
}

export function PrizeModal({
  isOpen,
  consultantName,
  prize,
  onClose,
}: PrizeModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-content glass-panel"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="prize-modal-title"
          >
            <button className="modal-close" onClick={onClose} aria-label="Fechar">
              <HiOutlineXMark />
            </button>

            <div className="modal-icon">
              <HiOutlineTrophy />
            </div>

            <h2 id="prize-modal-title">Parabéns!</h2>
            <p className="modal-subtitle">
              <strong>{consultantName}</strong> ganhou:
            </p>

            <div className="modal-prize">{prize}</div>

            <button className="modal-action" onClick={onClose}>
              Continuar
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
