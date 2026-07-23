import type { Prize } from "../types";

export const PRIZES: Prize[] = [
  { id: "vale-cafe", label: "☕ Vale-café", color: "#d35400", emoji: "" },
  { id: "aperto-mao", label: "Apertar a mão do Supervisor", color: "#8e44ad", emoji: "" },
  { id: "caixa-bombom", label: "🎁 Caixa de bombom", color: "#e74c3c", emoji: "" },
  { id: "vale-presente-15", label: "💳 Vale-presente de R$ 15", color: "#27ae60", emoji: "" },
  { id: "na-trave", label: "Na trave", color: "#2ecc71", emoji: "" },
  { id: "vale-presente-30", label: "Vale-presente de R$ 30", color: "#3498db", emoji: "" },
  { id: "nao-foi", label: "Não foi dessa vez", color: "#c0392b", emoji: "" },
  { id: "saida-1h", label: "🕐 Saída 1 hora mais cedo", color: "#e67e22", emoji: "" },
  { id: "gire-novamente", label: "Gire novamente", color: "#16a085", emoji: "" },
  { id: "entrada-1h", label: "⏱️ Entrada 1 hora mais tarde", color: "#2980b9", emoji: "" },
  { id: "mcdonalds", label: "McDonald's", color: "#f1c40f", emoji: "" },
  { id: "quase", label: "Quase conseguiu", color: "#9b59b6", emoji: "" },
  { id: "almoco", label: "Almoço", color: "#a0522d", emoji: "" },
  { id: "sundae", label: "Sundae", color: "#1abc9c", emoji: "" },
  { id: "cookies", label: "Cookies", color: "#e84393", emoji: "" },
];

export function getSegmentAngle() {
  return 360 / PRIZES.length;
}

export function getPrizeByLabel(label: string): Prize | undefined {
  return PRIZES.find((prize) => prize.label === label);
}