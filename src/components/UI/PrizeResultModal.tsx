import { motion, AnimatePresence } from "framer-motion";
import { HiCheckCircle } from "react-icons/hi2";

interface PrizeResultModalProps {
  isOpen: boolean;
  consultantName: string;
  prizeLabel: string;
  prizeEmoji: string;
  onClose: () => void;
}

export function PrizeResultModal({
  isOpen,
  consultantName,
  prizeLabel,
  prizeEmoji,
  onClose,
}: PrizeResultModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.05 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-content glass-panel prize-modal"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.05 }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              className="prize-modal-icon"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.2 }}
            >
              <HiCheckCircle className="checkmark-icon" />
            </motion.div>

            <motion.h2
              className="prize-modal-title"
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.05 }}
            >
              Parabéns!
            </motion.h2>

            <motion.p
              className="prize-modal-consultant"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.05 }}
            >
              {consultantName}
            </motion.p>

            <motion.div
              className="prize-modal-prize"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.05 }}
            >
              <span className="prize-emoji">{prizeEmoji}</span>
              <span className="prize-label">{prizeLabel}</span>
            </motion.div>

            <motion.button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.05 }}
            >
              Continuar
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}