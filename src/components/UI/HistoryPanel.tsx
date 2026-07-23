import { motion } from "framer-motion";
import { formatDistanceToNow, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { SpinRecord } from "../../types";

interface HistoryPanelProps {
  records: SpinRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryPanel({ records, onDeleteRecord, onClearAll }: HistoryPanelProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 },
  };

  return (
    <motion.div
      className="history-panel glass-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="history-header">
        <h2 className="history-title">📋 Histórico de Premiações</h2>
        {records.length > 0 && (
          <button className="history-clear-all-btn" onClick={onClearAll} title="Limpar todo o histórico">
            🗑️ Limpar Tudo
          </button>
        )}
      </div>

      {records.length === 0 ? (
        <div className="history-empty">
          <p>Nenhuma premiação ainda. Comece a girar a roleta!</p>
        </div>
      ) : (
        <motion.div
          className="history-list"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {records.map((record, index) => (
            <motion.div
              key={record.id}
              className="history-item"
              variants={item}
              layout
            >
              <div className="history-item-number">#{index + 1}</div>
              <div className="history-item-content">
                <div className="history-item-consultant">{record.consultantName}</div>
                <div className="history-item-prize">
                  <span className="prize-emoji">{record.prizeEmoji}</span>
                  <span>{record.prize}</span>
                </div>
              </div>
              <div className="history-item-time">
                <div className="history-date-relative">
                  {formatDistanceToNow(record.createdAt, {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </div>
                <div className="history-date-full">
                  {format(record.createdAt, "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </div>
              </div>
              <button
                className="history-delete-btn"
                onClick={() => onDeleteRecord(record.id)}
                title="Excluir registro"
              >
                ✕
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}