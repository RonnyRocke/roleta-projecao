import { motion } from "framer-motion";
import { HiOutlineTrophy } from "react-icons/hi2";

interface ResultCardProps {
  consultantName: string;
  prizeLabel: string;
  prizeEmoji: string;
}

export function ResultCard({
  consultantName,
  prizeLabel,
  prizeEmoji,
}: ResultCardProps) {
  return (
    <motion.section
      className="result-card"
      initial={{ opacity: 0, scale: 0.95, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
    >
      <div className="result-card-header">
        <HiOutlineTrophy />
        <span>Parabéns!</span>
      </div>

      <h2 className="result-winner">{consultantName.toUpperCase()}</h2>
      <p className="result-subtitle">Você ganhou</p>

      <div className="result-prize">
        <span className="result-prize-emoji">{prizeEmoji}</span>
        <span className="result-prize-label">{prizeLabel}</span>
      </div>
    </motion.section>
  );
}
