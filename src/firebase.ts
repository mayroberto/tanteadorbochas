import { initializeApp } from 'firebase/app';
import {
  getDatabase,
  get,
  onValue,
  ref,
  set,
  update,
  type Unsubscribe,
} from 'firebase/database';
import type { CourtState, CourtStatus, Side, UndoEntry } from '../shared/types.ts';
import { findExactCountry, getCountryByCode, getCountryName } from './data/countries.ts';

const firebaseConfig = {
  apiKey: 'AIzaSyD4ORK5_plY2oTlS2r2DTwRzX8MnUNPmJk',
  authDomain: 'torneo-bochas.firebaseapp.com',
  databaseURL: 'https://torneo-bochas-default-rtdb.firebaseio.com',
  projectId: 'torneo-bochas',
  storageBucket: 'torneo-bochas.firebasestorage.app',
  messagingSenderId: '186435746315',
  appId: '1:186435746315:web:537a300de254454cbd250e',
  measurementId: 'G-G93691BFMQ',
};

const app = initializeApp(firebaseConfig);
export const rtdb = getDatabase(app);

export const COURT_COUNT = 8;
export const TARGET_SCORE = 15;
export const DEFAULT_DURATION_SEC = 60 * 60;
const LOCAL_CACHE_KEY = 'bochas_rtdb_courts_cache_v1';

export interface RtdbCourtRecord {
  puntosA: number;
  puntosB: number;
  equipoA: string;
  equipoB: string;
  ultimoCambio: number;
  homeCode?: string;
  awayCode?: string;
  durationSec?: number;
  remainingSec?: number;
  timerRunning?: boolean;
  timerEndsAt?: number | null;
  oneMinuteAlertTriggered?: boolean;
  zeroAlertTriggered?: boolean;
  status?: CourtStatus;
  pin?: string;
  winner?: Side | null;
  lastScorer?: Side | null;
  lastScoreSource?: 'desk' | 'mobile' | null;
  undoStack?: UndoEntry[];
}

function generatePin(existing: Set<string>): string {
  for (let i = 0; i < 500; i += 1) {
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    if (!existing.has(pin)) return pin;
  }
  return String(Math.floor(1000 + Math.random() * 9000));
}

function resolveTeamFields(
  rawEquipo: unknown,
  rawCode: unknown
): { code: string; label?: string } {
  if (typeof rawCode === 'string' && /^[a-z]{2}$/i.test(rawCode.trim())) {
    const normalized = rawCode.trim().toLowerCase();
    if (getCountryByCode(normalized)) {
      return { code: normalized };
    }
  }

  if (typeof rawEquipo === 'string') {
    const text = rawEquipo.trim();
    if (!text) return { code: '' };
    const matched = findExactCountry(text, 'es');
    if (matched) {
      return { code: matched.code };
    }
    return { code: '', label: text };
  }

  return { code: '' };
}

export function createDefaultCourts(): CourtState[] {
  const usedPins = new Set<string>();
  const now = Date.now();
  const seeds: Array<{
    homeCode: string;
    awayCode: string;
    homeScore: number;
    awayScore: number;
    remainingSec: number;
    status: CourtStatus;
  }> = [
    { homeCode: 'ar', awayCode: 'it', homeScore: 7, awayScore: 5, remainingSec: 3420, status: 'paused' },
    { homeCode: 'br', awayCode: 'fr', homeScore: 4, awayScore: 4, remainingSec: 3600, status: 'ready' },
    { homeCode: 'es', awayCode: 'hr', homeScore: 0, awayScore: 0, remainingSec: 3600, status: 'ready' },
    { homeCode: 'cl', awayCode: 'si', homeScore: 0, awayScore: 0, remainingSec: 3600, status: 'ready' },
    { homeCode: 'uy', awayCode: 'ch', homeScore: 0, awayScore: 0, remainingSec: 3600, status: 'ready' },
    { homeCode: '', awayCode: '', homeScore: 0, awayScore: 0, remainingSec: 3600, status: 'idle' },
    { homeCode: '', awayCode: '', homeScore: 0, awayScore: 0, remainingSec: 3600, status: 'idle' },
    { homeCode: '', awayCode: '', homeScore: 0, awayScore: 0, remainingSec: 3600, status: 'idle' },
  ];

  return seeds.map((s, idx) => {
    const pin = generatePin(usedPins);
    usedPins.add(pin);
    return {
      id: idx + 1,
      homeCode: s.homeCode,
      awayCode: s.awayCode,
      homeScore: s.homeScore,
      awayScore: s.awayScore,
      targetScore: TARGET_SCORE,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: s.remainingSec,
      timerRunning: false,
      timerEndsAt: null,
      oneMinuteAlertTriggered: s.remainingSec <= 60,
      zeroAlertTriggered: s.remainingSec <= 0,
      status: s.status,
      pin,
      winner: null,
      lastScorer: null,
      lastScoreSource: null,
      updatedAt: now,
      undoStack: [],
    };
  });
}

export function courtToRtdbRecord(court: CourtState): RtdbCourtRecord {
  const equipoA = court.homeCode
    ? getCountryName(court.homeCode, 'es')
    : court.homeLabel ?? '';
  const equipoB = court.awayCode
    ? getCountryName(court.awayCode, 'es')
    : court.awayLabel ?? '';

  return {
    puntosA: Math.max(0, Math.min(TARGET_SCORE, Math.round(court.homeScore))),
    puntosB: Math.max(0, Math.min(TARGET_SCORE, Math.round(court.awayScore))),
    equipoA,
    equipoB,
    ultimoCambio: court.updatedAt || Date.now(),
    homeCode: court.homeCode,
    awayCode: court.awayCode,
    durationSec: court.durationSec,
    remainingSec: court.remainingSec,
    timerRunning: court.timerRunning,
    timerEndsAt: court.timerEndsAt,
    oneMinuteAlertTriggered: court.oneMinuteAlertTriggered,
    zeroAlertTriggered: court.zeroAlertTriggered,
    status: court.status,
    pin: court.pin,
    winner: court.winner,
    lastScorer: court.lastScorer,
    lastScoreSource: court.lastScoreSource,
    undoStack: (court.undoStack ?? []).slice(-20),
  };
}

export function parseCourtFromRtdb(
  id: number,
  raw: Record<string, unknown> | null | undefined,
  fallback: CourtState
): CourtState {
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const now = Date.now();
  const homeScoreRaw = Number(raw.puntosA);
  const awayScoreRaw = Number(raw.puntosB);
  const homeScore = Number.isFinite(homeScoreRaw)
    ? Math.max(0, Math.min(TARGET_SCORE, Math.round(homeScoreRaw)))
    : fallback.homeScore;
  const awayScore = Number.isFinite(awayScoreRaw)
    ? Math.max(0, Math.min(TARGET_SCORE, Math.round(awayScoreRaw)))
    : fallback.awayScore;

  const hasEquipoA = 'equipoA' in raw || 'homeCode' in raw;
  const hasEquipoB = 'equipoB' in raw || 'awayCode' in raw;
  const homeResolved = hasEquipoA
    ? resolveTeamFields(raw.equipoA, raw.homeCode)
    : { code: fallback.homeCode, label: fallback.homeLabel };
  const awayResolved = hasEquipoB
    ? resolveTeamFields(raw.equipoB, raw.awayCode)
    : { code: fallback.awayCode, label: fallback.awayLabel };

  const durationSec =
    typeof raw.durationSec === 'number' && Number.isFinite(raw.durationSec) && raw.durationSec >= 60
      ? Math.min(4 * 60 * 60, Math.round(raw.durationSec))
      : fallback.durationSec;

  const timerRunning = typeof raw.timerRunning === 'boolean' ? raw.timerRunning : fallback.timerRunning;
  const timerEndsAt =
    typeof raw.timerEndsAt === 'number' && Number.isFinite(raw.timerEndsAt)
      ? raw.timerEndsAt
      : raw.timerEndsAt === null
        ? null
        : fallback.timerEndsAt;

  let remainingSec =
    typeof raw.remainingSec === 'number' && Number.isFinite(raw.remainingSec)
      ? Math.max(0, Math.round(raw.remainingSec))
      : fallback.remainingSec;

  if (timerRunning && timerEndsAt !== null) {
    remainingSec = Math.max(0, Math.ceil((timerEndsAt - now) / 1000));
  }

  const winner: Side | null =
    homeScore >= TARGET_SCORE
      ? 'home'
      : awayScore >= TARGET_SCORE
        ? 'away'
        : raw.winner === 'home' || raw.winner === 'away'
          ? raw.winner
          : null;

  const rawStatus = raw.status;
  const status: CourtStatus = winner
    ? 'finished'
    : timerRunning
      ? 'live'
      : typeof rawStatus === 'string' &&
          ['idle', 'ready', 'live', 'paused', 'finished'].includes(rawStatus)
        ? (rawStatus as CourtStatus)
        : homeResolved.code || awayResolved.code || homeResolved.label || awayResolved.label
          ? 'ready'
          : 'idle';

  const pin =
    typeof raw.pin === 'string' && /^\d{4}$/.test(raw.pin) ? raw.pin : fallback.pin;

  const undoStack: UndoEntry[] = Array.isArray(raw.undoStack)
    ? raw.undoStack
        .filter(
          (entry): entry is UndoEntry =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            typeof (entry as UndoEntry).puntosA === 'number' &&
            typeof (entry as UndoEntry).puntosB === 'number'
        )
        .slice(-20)
    : [];

  return {
    id,
    homeCode: homeResolved.code,
    awayCode: awayResolved.code,
    homeLabel: homeResolved.label,
    awayLabel: awayResolved.label,
    homeScore,
    awayScore,
    targetScore: TARGET_SCORE,
    durationSec,
    remainingSec,
    timerRunning,
    timerEndsAt,
    oneMinuteAlertTriggered:
      typeof raw.oneMinuteAlertTriggered === 'boolean'
        ? raw.oneMinuteAlertTriggered
        : remainingSec <= 60,
    zeroAlertTriggered:
      typeof raw.zeroAlertTriggered === 'boolean' ? raw.zeroAlertTriggered : remainingSec <= 0,
    status,
    pin,
    winner,
    lastScorer: raw.lastScorer === 'home' || raw.lastScorer === 'away' ? raw.lastScorer : null,
    lastScoreSource:
      raw.lastScoreSource === 'desk' || raw.lastScoreSource === 'mobile'
        ? raw.lastScoreSource
        : null,
    updatedAt:
      typeof raw.ultimoCambio === 'number' && Number.isFinite(raw.ultimoCambio)
        ? raw.ultimoCambio
        : fallback.updatedAt,
    undoStack,
  };
}

export function loadCachedCourts(): CourtState[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return createDefaultCourts();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length !== COURT_COUNT) {
      return createDefaultCourts();
    }
    return parsed as CourtState[];
  } catch {
    return createDefaultCourts();
  }
}

export function saveCachedCourts(courts: CourtState[]): void {
  try {
    window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(courts));
  } catch {
    // Ignore storage quota errors
  }
}

export async function ensureRtdbSeeded(defaults: CourtState[]): Promise<void> {
  const canchasRef = ref(rtdb, 'canchas');
  const snapshot = await get(canchasRef);
  if (snapshot.exists()) {
    const val = snapshot.val() as Record<string, unknown>;
    const updates: Record<string, RtdbCourtRecord> = {};
    let needsSeed = false;
    for (const court of defaults) {
      if (!val || !(String(court.id) in val) || !val[String(court.id)]) {
        updates[String(court.id)] = courtToRtdbRecord(court);
        needsSeed = true;
      }
    }
    if (needsSeed) {
      await update(canchasRef, updates);
    }
    return;
  }

  const initialMap: Record<string, RtdbCourtRecord> = {};
  for (const court of defaults) {
    initialMap[String(court.id)] = courtToRtdbRecord(court);
  }
  await set(canchasRef, initialMap);
}

export async function writeCourtPatch(
  courtId: number,
  patch: Partial<RtdbCourtRecord>
): Promise<void> {
  await update(ref(rtdb, `canchas/${courtId}`), {
    ...patch,
    ultimoCambio: patch.ultimoCambio ?? Date.now(),
  });
}

export function subscribeAllCourts(
  fallbackCourts: CourtState[],
  onCourts: (courts: CourtState[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const canchasRef = ref(rtdb, 'canchas');
  return onValue(
    canchasRef,
    (snapshot) => {
      const val = snapshot.val() as Record<string, Record<string, unknown>> | null;
      const next: CourtState[] = [];
      for (let id = 1; id <= COURT_COUNT; id += 1) {
        const fallback = fallbackCourts[id - 1] ?? createDefaultCourts()[id - 1];
        const raw = val ? val[String(id)] : null;
        next.push(parseCourtFromRtdb(id, raw, fallback));
      }
      saveCachedCourts(next);
      onCourts(next);
    },
    (err) => {
      onError(err);
    }
  );
}

export function subscribeConnectionStatus(onChange: (connected: boolean) => void): () => void {
  let rtdbConnected = typeof navigator !== 'undefined' ? navigator.onLine : true;
  let browserOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  const emit = () => {
    onChange(rtdbConnected && browserOnline);
  };

  const connRef = ref(rtdb, '.info/connected');
  const unsubRtdb = onValue(connRef, (snap) => {
    rtdbConnected = Boolean(snap.val());
    emit();
  });

  const handleOnline = () => {
    browserOnline = true;
    emit();
  };
  const handleOffline = () => {
    browserOnline = false;
    emit();
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  return () => {
    unsubRtdb();
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

export function generateUniqueCourtPin(courts: CourtState[], courtId: number): string {
  const otherPins = new Set(courts.filter((c) => c.id !== courtId).map((c) => c.pin));
  return generatePin(otherPins);
}
