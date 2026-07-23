import { motion } from "framer-motion";

interface InputPanelProps {
  consultantName: string;
  onNameChange: (name: string) => void;
  onSubmit: () => void;
  error?: string;
  isSpinning: boolean;
}

export function InputPanel({
  consultantName,
  onNameChange,
  onSubmit,
  error,
  isSpinning,
}: InputPanelProps) {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isSpinning) {
      onSubmit();
    }
  };

  return (
    <motion.div
      className="input-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="input-panel-content">
        <label htmlFor="consultor-input" className="input-label">
          <span className="input-label-icon">👤</span>
          <span>Nome do Consultor</span>
        </label>

        <div className="input-field-wrapper">
          <input
            id="consultor-input"
            type="text"
            className={`input-field ${error ? "error" : ""}`}
            placeholder="Digite o nome..."
            value={consultantName}
            onChange={(e) => onNameChange(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isSpinning}
            autoFocus
          />
          <div className="input-field-glow" />
        </div>

        {error && (
          <motion.div
            className="input-error"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            ⚠️ {error}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}