import type { CourtState } from '../../shared/types.ts';

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  // Classic scoreboard display: show 60:00 up to 99:59, then H:MM:SS
  if (safe <= 5999) {
    const totalMinutes = Math.floor(safe / 60);
    return `${String(totalMinutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function computeRemainingSec(
  court: CourtState,
  clockOffsetMs: number,
  nowMs: number
): number {
  if (!court.timerRunning || court.timerEndsAt === null) {
    return Math.max(0, court.remainingSec);
  }
  const serverNow = nowMs + clockOffsetMs;
  return Math.max(0, Math.ceil((court.timerEndsAt - serverNow) / 1000));
}
