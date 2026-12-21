export type LanguageCode = 'es' | 'en' | 'it' | 'fr' | 'pt';

export type Side = 'home' | 'away';

export type CourtStatus = 'idle' | 'ready' | 'live' | 'paused' | 'finished';

export type AlertType = 'one_minute' | 'time_up' | 'winner';

export interface UndoEntry {
  puntosA: number;
  puntosB: number;
  timestamp: number;
}

export interface CourtState {
  id: number;
  homeCode: string;
  awayCode: string;
  homeLabel?: string;
  awayLabel?: string;
  homeScore: number;
  awayScore: number;
  targetScore: number;
  durationSec: number;
  remainingSec: number;
  timerRunning: boolean;
  timerEndsAt: number | null;
  oneMinuteAlertTriggered: boolean;
  zeroAlertTriggered: boolean;
  status: CourtStatus;
  pin: string;
  winner: Side | null;
  lastScorer: Side | null;
  lastScoreSource: 'desk' | 'mobile' | null;
  updatedAt: number;
  undoStack?: UndoEntry[];
}

export interface CourtsSnapshotPayload {
  serverTime: number;
  courts: CourtState[];
}

export interface CourtAlertPayload {
  courtId: number;
  type: AlertType;
  winner?: Side;
  timestamp: number;
}

export type ViewMode = 'screen' | 'desks' | 'mosaic' | 'mobile' | 'control';
