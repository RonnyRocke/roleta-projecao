export interface Prize {
  id: string;
  label: string;
  color: string;
  emoji: string;
}

export interface SpinRecord {
  id: string;
  consultantName: string;
  prize: string;
  prizeEmoji: string;
  createdAt: Date;
}
