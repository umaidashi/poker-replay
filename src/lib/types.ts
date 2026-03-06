export interface Card {
  rank: string;
  suit: 's' | 'h' | 'd' | 'c';
}

export interface Player {
  seat: number;
  name: string;
  stack: number;
}

export interface HandAction {
  street: string;
  player?: string;
  action: string;
  amount?: number;
  totalAmount?: number;
  blindType?: string;
  cards?: Card[];
  allIn?: boolean;
}

export interface ParsedHand {
  id: string;
  game: string;
  stakes: string;
  date: string;
  table: string;
  maxSeats: number;
  button: number;
  players: Record<string, Player>;
  hero: string | null;
  heroCards: Card[];
  actions: HandAction[];
  board: Card[];
  allCards: Record<string, Card[]>;
}

export interface StepState {
  pot: number;
  playerStacks: Record<string, number>;
  playerBets: Record<string, number>;
  folded: Record<string, boolean>;
  board: Card[];
  street: string;
  lastAction: Record<string, string>;
  lastActPlayer: string | null;
  log: LogEntry[];
  winners: Record<string, number>;
  showdownRevealed: Record<string, boolean>;
  sbPlayer: string | null;
  bbPlayer: string | null;
}

export interface LogEntry {
  text: string;
  isStreet?: boolean;
}

export type ViewMode = null | 'all-open' | string;
