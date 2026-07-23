import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { HiOutlineClock, HiOutlineInbox } from "react-icons/hi2";
import type { SpinRecord } from "../types";

interface HistoryTableProps {
  records: SpinRecord[];
}

export function HistoryTable({ records }: HistoryTableProps) {
  return (
    <motion.section
      className="history-panel"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
    >
      <div className="history-title">
        <HiOutlineClock />
        <h3>Histórico de Premiações</h3>
      </div>

      {records.length === 0 ? (
        <div className="history-empty">
          <HiOutlineInbox />
          <p>Nenhuma premiação registrada ainda.</p>
        </div>
      ) : (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Consultor</th>
                <th>Prêmio</th>
                <th>Data / Hora</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record, index) => (
                <tr key={record.id}>
                  <td>{records.length - index}</td>
                  <td>{record.consultantName}</td>
                  <td>
                    <span className="prize-chip">
                      {record.prizeEmoji} {record.prize}
                    </span>
                  </td>
                  <td>
                    {format(record.createdAt, "dd/MM/yyyy HH:mm:ss", {
                      locale: ptBR,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.section>
  );
}
