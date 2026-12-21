import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import type {
  AlertType,
  CourtState,
  CourtsSnapshotPayload,
  Side,
} from './shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'courts.json');
const COURT_COUNT = 8;
const TARGET_SCORE = 15;
const DEFAULT_DURATION_SEC = 60 * 60; // 60:00
const MIN_DURATION_SEC = 60; // 1 min
const MAX_DURATION_SEC = 4 * 60 * 60; // 4 hours

function generateUniquePin(existing: Set<string>): string {
  for (let i = 0; i < 1000; i += 1) {
    const candidate = String(crypto.randomInt(1000, 10000));
    if (!existing.has(candidate)) {
      return candidate;
    }
  }
  return String(crypto.randomInt(1000, 10000));
}

function createInitialCourts(): CourtState[] {
  const usedPins = new Set<string>();
  const now = Date.now();
  const seeds: Array<{
    homeCode: string;
    awayCode: string;
    homeScore: number;
    awayScore: number;
    durationSec: number;
    remainingSec: number;
    status: CourtState['status'];
  }> = [
    {
      homeCode: 'ar',
      awayCode: 'it',
      homeScore: 7,
      awayScore: 5,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3420,
      status: 'paused',
    },
    {
      homeCode: 'br',
      awayCode: 'fr',
      homeScore: 4,
      awayScore: 4,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3600,
      status: 'ready',
    },
    {
      homeCode: 'es',
      awayCode: 'hr',
      homeScore: 0,
      awayScore: 0,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3600,
      status: 'ready',
    },
    {
      homeCode: 'cl',
      awayCode: 'si',
      homeScore: 0,
      awayScore: 0,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3600,
      status: 'ready',
    },
    {
      homeCode: 'uy',
      awayCode: 'ch',
      homeScore: 0,
      awayScore: 0,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3600,
      status: 'ready',
    },
    {
      homeCode: '',
      awayCode: '',
      homeScore: 0,
      awayScore: 0,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3600,
      status: 'idle',
    },
    {
      homeCode: '',
      awayCode: '',
      homeScore: 0,
      awayScore: 0,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3600,
      status: 'idle',
    },
    {
      homeCode: '',
      awayCode: '',
      homeScore: 0,
      awayScore: 0,
      durationSec: DEFAULT_DURATION_SEC,
      remainingSec: 3600,
      status: 'idle',
    },
  ];

  return seeds.map((seed, index) => {
    const pin = generateUniquePin(usedPins);
    usedPins.add(pin);
    return {
      id: index + 1,
      homeCode: seed.homeCode,
      awayCode: seed.awayCode,
      homeScore: seed.homeScore,
      awayScore: seed.awayScore,
      targetScore: TARGET_SCORE,
      durationSec: seed.durationSec,
      remainingSec: seed.remainingSec,
      timerRunning: false,
      timerEndsAt: null,
      oneMinuteAlertTriggered: seed.remainingSec <= 60,
      zeroAlertTriggered: seed.remainingSec <= 0,
      status: seed.status,
      pin,
      winner: null,
      lastScorer: null,
      lastScoreSource: null,
      updatedAt: now,
    };
  });
}

function normalizeCountryCode(raw: unknown): string | null {
  if (raw === '') return '';
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === '') return '';
  if (!/^[a-z]{2}$/.test(cleaned)) return null;
  return cleaned;
}

function normalizeScore(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return null;
  const intVal = Math.round(raw);
  if (intVal < 0 || intVal > TARGET_SCORE) return null;
  return intVal;
}

function normalizeDuration(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return null;
  const intVal = Math.round(raw);
  if (intVal < MIN_DURATION_SEC || intVal > MAX_DURATION_SEC) return null;
  return intVal;
}

function safePinEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== 4 || b.length !== 4) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

function loadCourts(): CourtState[] {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = createInitialCourts();
      saveCourtsImmediate(initial);
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length !== COURT_COUNT) {
      const initial = createInitialCourts();
      saveCourtsImmediate(initial);
      return initial;
    }
    const now = Date.now();
    const usedPins = new Set<string>();
    return parsed.map((item, idx) => {
      const c = item as Partial<CourtState>;
      const validPin =
        typeof c.pin === 'string' && /^\d{4}$/.test(c.pin) && !usedPins.has(c.pin)
          ? c.pin
          : generateUniquePin(usedPins);
      usedPins.add(validPin);

      const durationSec =
        typeof c.durationSec === 'number' && c.durationSec >= MIN_DURATION_SEC
          ? Math.min(MAX_DURATION_SEC, Math.round(c.durationSec))
          : DEFAULT_DURATION_SEC;

      let timerRunning = Boolean(c.timerRunning);
      let timerEndsAt = typeof c.timerEndsAt === 'number' ? c.timerEndsAt : null;
      let remainingSec =
        typeof c.remainingSec === 'number' && Number.isFinite(c.remainingSec)
          ? Math.max(0, Math.round(c.remainingSec))
          : durationSec;

      if (timerRunning && timerEndsAt !== null) {
        remainingSec = Math.max(0, Math.ceil((timerEndsAt - now) / 1000));
        if (remainingSec <= 0) {
          timerRunning = false;
          timerEndsAt = null;
        }
      } else {
        timerRunning = false;
        timerEndsAt = null;
      }

      const homeScore = Math.max(0, Math.min(TARGET_SCORE, Math.round(Number(c.homeScore) || 0)));
      const awayScore = Math.max(0, Math.min(TARGET_SCORE, Math.round(Number(c.awayScore) || 0)));
      const winner: Side | null =
        homeScore >= TARGET_SCORE ? 'home' : awayScore >= TARGET_SCORE ? 'away' : null;

      return {
        id: idx + 1,
        homeCode: normalizeCountryCode(c.homeCode) ?? '',
        awayCode: normalizeCountryCode(c.awayCode) ?? '',
        homeScore,
        awayScore,
        targetScore: TARGET_SCORE,
        durationSec,
        remainingSec,
        timerRunning,
        timerEndsAt,
        oneMinuteAlertTriggered: Boolean(c.oneMinuteAlertTriggered),
        zeroAlertTriggered: Boolean(c.zeroAlertTriggered),
        status: winner
          ? 'finished'
          : timerRunning
            ? 'live'
            : typeof c.status === 'string' &&
                ['idle', 'ready', 'live', 'paused', 'finished'].includes(c.status)
              ? c.status
              : 'ready',
        pin: validPin,
        winner,
        lastScorer: c.lastScorer === 'home' || c.lastScorer === 'away' ? c.lastScorer : null,
        lastScoreSource:
          c.lastScoreSource === 'desk' || c.lastScoreSource === 'mobile'
            ? c.lastScoreSource
            : null,
        updatedAt: typeof c.updatedAt === 'number' ? c.updatedAt : now,
      };
    });
  } catch {
    const initial = createInitialCourts();
    saveCourtsImmediate(initial);
    return initial;
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function saveCourtsImmediate(data: CourtState[]): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpFile = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (err) {
    console.error('Failed to persist courts state:', err);
  }
}

function scheduleSave(): void {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    saveCourtsImmediate(courts);
  }, 150);
}

const courts: CourtState[] = loadCourts();
const sseClients = new Set<Response>();

function materializeCourt(court: CourtState, now: number): CourtState {
  if (court.timerRunning && court.timerEndsAt !== null) {
    return {
      ...court,
      remainingSec: Math.max(0, Math.ceil((court.timerEndsAt - now) / 1000)),
    };
  }
  return { ...court };
}

function getSnapshot(now = Date.now()): CourtsSnapshotPayload {
  return {
    serverTime: now,
    courts: courts.map((c) => materializeCourt(c, now)),
  };
}

function broadcastEvent(event: string, data: unknown): void {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function broadcastCourt(court: CourtState): void {
  const now = Date.now();
  broadcastEvent('court:updated', {
    serverTime: now,
    court: materializeCourt(court, now),
  });
}

function broadcastAlert(courtId: number, type: AlertType, winner?: Side): void {
  broadcastEvent('court:alert', {
    courtId,
    type,
    winner,
    timestamp: Date.now(),
  });
}

function getCourtById(rawId: string | number): CourtState | null {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1 || id > COURT_COUNT) return null;
  return courts[id - 1] ?? null;
}

function applyScoreChange(
  court: CourtState,
  side: Side,
  nextScoreRaw: number,
  source: 'desk' | 'mobile'
): { winnerTriggered: boolean } {
  const now = Date.now();
  const nextScore = Math.max(0, Math.min(TARGET_SCORE, Math.round(nextScoreRaw)));
  const prevWinner = court.winner;

  if (side === 'home') {
    court.homeScore = nextScore;
  } else {
    court.awayScore = nextScore;
  }

  court.lastScorer = side;
  court.lastScoreSource = source;
  court.updatedAt = now;

  let winnerTriggered = false;
  if (court.homeScore >= TARGET_SCORE) {
    court.winner = 'home';
    court.status = 'finished';
    if (court.timerRunning && court.timerEndsAt !== null) {
      court.remainingSec = Math.max(0, Math.ceil((court.timerEndsAt - now) / 1000));
      court.timerRunning = false;
      court.timerEndsAt = null;
    }
    winnerTriggered = prevWinner !== 'home';
  } else if (court.awayScore >= TARGET_SCORE) {
    court.winner = 'away';
    court.status = 'finished';
    if (court.timerRunning && court.timerEndsAt !== null) {
      court.remainingSec = Math.max(0, Math.ceil((court.timerEndsAt - now) / 1000));
      court.timerRunning = false;
      court.timerEndsAt = null;
    }
    winnerTriggered = prevWinner !== 'away';
  } else {
    court.winner = null;
    if (court.status === 'finished') {
      court.status = court.timerRunning ? 'live' : 'paused';
    } else if (court.status === 'idle' && (court.homeScore > 0 || court.awayScore > 0)) {
      court.status = 'ready';
    }
  }

  return { winnerTriggered };
}

function regenerateCourtPin(court: CourtState): string {
  const otherPins = new Set<string>(courts.filter((c) => c.id !== court.id).map((c) => c.pin));
  const newPin = generateUniquePin(otherPins);
  court.pin = newPin;
  court.updatedAt = Date.now();
  return newPin;
}

// Authoritative server timer watcher for 1-minute and 0-second alerts
const timerWatcher = setInterval(() => {
  const now = Date.now();
  for (const court of courts) {
    if (!court.timerRunning || court.timerEndsAt === null) continue;
    const rem = Math.max(0, Math.ceil((court.timerEndsAt - now) / 1000));
    court.remainingSec = rem;

    if (rem <= 60 && rem > 0 && !court.oneMinuteAlertTriggered) {
      court.oneMinuteAlertTriggered = true;
      court.updatedAt = now;
      scheduleSave();
      broadcastCourt(court);
      broadcastAlert(court.id, 'one_minute');
    }

    if (rem <= 0 && !court.zeroAlertTriggered) {
      court.remainingSec = 0;
      court.timerRunning = false;
      court.timerEndsAt = null;
      court.zeroAlertTriggered = true;
      court.status = 'finished';
      if (!court.winner) {
        if (court.homeScore > court.awayScore) court.winner = 'home';
        else if (court.awayScore > court.homeScore) court.winner = 'away';
      }
      court.updatedAt = now;
      scheduleSave();
      broadcastCourt(court);
      broadcastAlert(court.id, 'time_up', court.winner ?? undefined);
    }
  }
}, 500);

// SSE heartbeat keepalive
const heartbeatTimer = setInterval(() => {
  for (const res of sseClients) {
    try {
      res.write(`:ping ${Date.now()}\n\n`);
    } catch {
      sseClients.delete(res);
    }
  }
}, 20000);

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/events', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    sseClients.add(res);
    res.write(`event: init\ndata: ${JSON.stringify(getSnapshot())}\n\n`);

    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  app.get('/api/courts', (_req: Request, res: Response) => {
    res.json(getSnapshot());
  });

  app.get('/api/courts/:id', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }
    const now = Date.now();
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  app.patch('/api/courts/:id', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    let changed = false;

    if ('homeCode' in body) {
      const code = normalizeCountryCode(body.homeCode);
      if (code === null) {
        res.status(400).json({ error: 'Invalid homeCode' });
        return;
      }
      court.homeCode = code;
      changed = true;
    }

    if ('awayCode' in body) {
      const code = normalizeCountryCode(body.awayCode);
      if (code === null) {
        res.status(400).json({ error: 'Invalid awayCode' });
        return;
      }
      court.awayCode = code;
      changed = true;
    }

    if ('durationSec' in body) {
      const dur = normalizeDuration(body.durationSec);
      if (dur === null) {
        res.status(400).json({ error: 'Invalid durationSec' });
        return;
      }
      court.durationSec = dur;
      if (!court.timerRunning) {
        court.remainingSec = dur;
        court.oneMinuteAlertTriggered = dur <= 60;
        court.zeroAlertTriggered = false;
      }
      changed = true;
    }

    if (changed) {
      if (court.status === 'idle' && (court.homeCode || court.awayCode)) {
        court.status = 'ready';
      }
      court.updatedAt = Date.now();
      scheduleSave();
      broadcastCourt(court);
    }

    const now = Date.now();
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  app.post('/api/courts/:id/swap', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }
    const prevHomeCode = court.homeCode;
    const prevHomeScore = court.homeScore;
    court.homeCode = court.awayCode;
    court.awayCode = prevHomeCode;
    court.homeScore = court.awayScore;
    court.awayScore = prevHomeScore;
    if (court.winner === 'home') court.winner = 'away';
    else if (court.winner === 'away') court.winner = 'home';
    if (court.lastScorer === 'home') court.lastScorer = 'away';
    else if (court.lastScorer === 'away') court.lastScorer = 'home';
    court.updatedAt = Date.now();

    scheduleSave();
    broadcastCourt(court);
    const now = Date.now();
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  app.post('/api/courts/:id/score', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const side = body.side;
    if (side !== 'home' && side !== 'away') {
      res.status(400).json({ error: 'Invalid side' });
      return;
    }

    const current = side === 'home' ? court.homeScore : court.awayScore;
    let nextScore = current;

    if (typeof body.value === 'number') {
      const normalized = normalizeScore(body.value);
      if (normalized === null) {
        res.status(400).json({ error: 'Score out of range (0-15)' });
        return;
      }
      nextScore = normalized;
    } else if (typeof body.delta === 'number' && Number.isFinite(body.delta)) {
      const delta = Math.round(body.delta);
      if (delta < -15 || delta > 15) {
        res.status(400).json({ error: 'Invalid delta' });
        return;
      }
      nextScore = current + delta;
    } else {
      res.status(400).json({ error: 'Missing delta or value' });
      return;
    }

    const { winnerTriggered } = applyScoreChange(court, side, nextScore, 'desk');
    scheduleSave();
    broadcastCourt(court);
    if (winnerTriggered && court.winner) {
      broadcastAlert(court.id, 'winner', court.winner);
    }

    const now = Date.now();
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  app.post('/api/courts/:id/timer', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const action = body.action;
    const now = Date.now();

    if (action === 'start') {
      if (court.remainingSec <= 0) {
        court.remainingSec = court.durationSec;
        court.oneMinuteAlertTriggered = court.durationSec <= 60;
        court.zeroAlertTriggered = false;
      }
      court.timerRunning = true;
      court.timerEndsAt = now + court.remainingSec * 1000;
      if (court.remainingSec > 60) {
        court.oneMinuteAlertTriggered = false;
      }
      court.zeroAlertTriggered = false;
      court.status = 'live';
    } else if (action === 'pause') {
      if (court.timerRunning && court.timerEndsAt !== null) {
        court.remainingSec = Math.max(0, Math.ceil((court.timerEndsAt - now) / 1000));
      }
      court.timerRunning = false;
      court.timerEndsAt = null;
      if (court.status === 'live') {
        court.status = 'paused';
      }
    } else if (action === 'reset') {
      const dur =
        typeof body.durationSec === 'number'
          ? normalizeDuration(body.durationSec)
          : court.durationSec;
      if (dur === null) {
        res.status(400).json({ error: 'Invalid durationSec' });
        return;
      }
      court.durationSec = dur;
      court.remainingSec = dur;
      court.timerRunning = false;
      court.timerEndsAt = null;
      court.oneMinuteAlertTriggered = dur <= 60;
      court.zeroAlertTriggered = false;
      if (court.status !== 'finished') {
        court.status = court.homeCode || court.awayCode ? 'ready' : 'idle';
      }
    } else if (action === 'set') {
      const rem = normalizeDuration(body.remainingSec);
      if (rem === null) {
        res.status(400).json({ error: 'Invalid remainingSec' });
        return;
      }
      court.remainingSec = rem;
      court.oneMinuteAlertTriggered = rem <= 60;
      court.zeroAlertTriggered = false;
      if (court.timerRunning) {
        court.timerEndsAt = now + rem * 1000;
      }
    } else if (action === 'test_alert') {
      broadcastAlert(court.id, 'one_minute');
      res.json({ serverTime: now, court: materializeCourt(court, now) });
      return;
    } else {
      res.status(400).json({ error: 'Invalid timer action' });
      return;
    }

    court.updatedAt = now;
    scheduleSave();
    broadcastCourt(court);
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  app.post('/api/courts/:id/prepare', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    if ('homeCode' in body) {
      const code = normalizeCountryCode(body.homeCode);
      if (code !== null) court.homeCode = code;
    }
    if ('awayCode' in body) {
      const code = normalizeCountryCode(body.awayCode);
      if (code !== null) court.awayCode = code;
    }
    if ('durationSec' in body) {
      const dur = normalizeDuration(body.durationSec);
      if (dur !== null) court.durationSec = dur;
    }

    court.homeScore = 0;
    court.awayScore = 0;
    court.winner = null;
    court.lastScorer = null;
    court.lastScoreSource = null;
    court.timerRunning = false;
    court.timerEndsAt = null;
    court.remainingSec = court.durationSec;
    court.oneMinuteAlertTriggered = court.durationSec <= 60;
    court.zeroAlertTriggered = false;
    court.status = 'ready';
    regenerateCourtPin(court);

    scheduleSave();
    broadcastCourt(court);
    const now = Date.now();
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  app.post('/api/courts/:id/pin', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }
    regenerateCourtPin(court);
    scheduleSave();
    broadcastCourt(court);
    const now = Date.now();
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  app.post('/api/courts/:id/reset', (req: Request, res: Response) => {
    const court = getCourtById(req.params.id);
    if (!court) {
      res.status(404).json({ error: 'Invalid court ID' });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const keepTeams = body.keepTeams !== false;
    const newPin = body.newPin === true;

    if (!keepTeams) {
      court.homeCode = '';
      court.awayCode = '';
    }
    court.homeScore = 0;
    court.awayScore = 0;
    court.winner = null;
    court.lastScorer = null;
    court.lastScoreSource = null;
    court.timerRunning = false;
    court.timerEndsAt = null;
    court.remainingSec = court.durationSec;
    court.oneMinuteAlertTriggered = court.durationSec <= 60;
    court.zeroAlertTriggered = false;
    court.status = court.homeCode || court.awayCode ? 'ready' : 'idle';
    if (newPin) {
      regenerateCourtPin(court);
    }
    court.updatedAt = Date.now();

    scheduleSave();
    broadcastCourt(court);
    const now = Date.now();
    res.json({ serverTime: now, court: materializeCourt(court, now) });
  });

  // Mobile player PIN verification & scoring
  app.post('/api/mobile/verify', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
    if (!/^\d{4}$/.test(pin)) {
      res.status(400).json({ error: 'PIN must be 4 digits' });
      return;
    }

    const courtId =
      body.courtId !== undefined && body.courtId !== null && body.courtId !== ''
        ? Number(body.courtId)
        : null;

    let matched: CourtState | undefined;
    if (courtId !== null) {
      const candidate = getCourtById(courtId);
      if (candidate && safePinEqual(candidate.pin, pin)) {
        matched = candidate;
      }
    } else {
      matched = courts.find((c) => safePinEqual(c.pin, pin));
    }

    if (!matched) {
      res.status(401).json({ error: 'Invalid PIN' });
      return;
    }

    const now = Date.now();
    res.json({
      ok: true,
      serverTime: now,
      court: materializeCourt(matched, now),
    });
  });

  app.post('/api/mobile/score', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
    const court = getCourtById(body.courtId as number);
    const side = body.side;
    const delta = body.delta;

    if (!court || !/^\d{4}$/.test(pin) || !safePinEqual(court.pin, pin)) {
      res.status(401).json({ error: 'Invalid PIN for this court' });
      return;
    }
    if (side !== 'home' && side !== 'away') {
      res.status(400).json({ error: 'Invalid side' });
      return;
    }
    if (delta !== 1 && delta !== -1) {
      res.status(400).json({ error: 'Delta must be 1 or -1' });
      return;
    }

    const current = side === 'home' ? court.homeScore : court.awayScore;
    const { winnerTriggered } = applyScoreChange(court, side, current + delta, 'mobile');
    scheduleSave();
    broadcastCourt(court);
    if (winnerTriggered && court.winner) {
      broadcastAlert(court.id, 'winner', court.winner);
    }

    const now = Date.now();
    res.json({
      ok: true,
      serverTime: now,
      court: materializeCourt(court, now),
    });
  });

  // Frontend serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Campeonato Mundial de Bochas 2027 server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    clearInterval(timerWatcher);
    clearInterval(heartbeatTimer);
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveCourtsImmediate(courts);
    }
    for (const res of sseClients) {
      try {
        res.end();
      } catch {
        // ignore
      }
    }
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
