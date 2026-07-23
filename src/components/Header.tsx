import { motion } from "framer-motion";
import { HiOutlineGift, HiOutlineSparkles, HiOutlineCog } from "react-icons/hi2";

interface HeaderProps {
  onConfigClick?: () => void;
}

export function Header({ onConfigClick }: HeaderProps) {
  return (
    <motion.header
      className="header"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-logo">
            <HiOutlineGift className="header-logo-icon" />
          </div>
          <div className="header-title-group">
            <h1 className="header-title">
              <span className="header-title-main">Roleta de Premiação</span>
              <span className="header-title-badge">PROJEÇÃO</span>
            </h1>
            <p className="header-subtitle">Sistema de Reconhecimento e Incentivos</p>
          </div>
        </div>

        <div className="header-actions">
          {onConfigClick && (
            <button className="header-config-btn" onClick={onConfigClick} title="Personalizar Prêmios">
              <HiOutlineCog />
            </button>
          )}
          <div className="header-status">
            <span className="status-dot" />
            <span className="status-text">AO VIVO</span>
            <HiOutlineSparkles className="status-sparkle" />
          </div>
        </div>
      </div>
    </motion.header>
  );
}
