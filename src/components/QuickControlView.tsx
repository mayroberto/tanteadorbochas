import { useState } from 'react';
import {
  AlertTriangle,
  Minus,
  Monitor,
  Plus,
  RotateCcw,
  Trophy,
  Undo2,
} from 'lucide-react';
import type { CourtState, LanguageCode, Side } from '../../shared/types.ts';
import { getCountryName } from '../data/countries.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { playScoreTick } from '../utils/audio.ts';
import { computeRemainingSec, formatClock } from '../utils/format.ts';
import { CountryFlag } from './CountryFlag.tsx';
import { ResetConfirmModal } from './ResetConfirmModal.tsx';

interface QuickControlViewProps {
  courts: CourtState[];
  court: CourtState;
  lang: LanguageCode;
  clockOffsetMs: number;
  nowMs: number;
  audioEnabled: boolean;
  onSelectCourt: (courtId: number) => void;
  onOpenTvMode: (courtId: number) => void;
  onScoreChange: (courtId: number, side: Side, delta: number, source: 'desk' | 'mobile') => Promise<void>;
  onUndo: (courtId: number) => Promise<void>;
  onReset: (courtId: number) => Promise<void>;
}

export function QuickControlView({
  courts,
  court,
  lang,
  clockOffsetMs,
  nowMs,
  audioEnabled,
  onSelectCourt,
  onOpenTvMode,
  onScoreChange,
  onUndo,
  onReset,
}: QuickControlViewProps) {
  const t = TRANSLATIONS[lang];
  const [confirmOpen, setConfirmOpen] = useState(false);

  const rem = computeRemainingSec(court, clockOffsetMs, nowMs);
  const isLastMinute = court.timerRunning && rem > 0 && rem <= 60;
  const isTimeUp = rem <= 0;

  const homeName = court.homeCode
    ? getCountryName(court.homeCode, lang)
    : court.homeLabel || t.noCountrySelected;
  const awayName = court.awayCode
    ? getCountryName(court.awayCode, lang)
    : court.awayLabel || t.noCountrySelected;

  const canUndo = (court.undoStack?.length ?? 0) > 0;

  const handleScore = async (side: Side, delta: number) => {
    if (audioEnabled) playScoreTick();
    await onScoreChange(court.id, side, delta, 'mobile');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full px-4 sm:px-6 py-5 flex flex-col">
      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col gap-5">
        {/* Top court header with court number above clock */}
        <div className="bg-[#091322] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/src/assets/images/mundial_bochas_logo_1797855658674.jpg"
              alt={t.eventTitle}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-lg object-cover ring-1 ring-white/15 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold tracking-widest text-sky-300 uppercase">
                {t.controlTitle}
              </div>
              <select
                aria-label={t.courtLabel}
                value={court.id}
                onChange={(e) => onSelectCourt(Number(e.target.value))}
                className="mt-0.5 bg-transparent font-display text-2xl font-bold text-white focus:outline-none cursor-pointer"
              >
                {courts.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#091322] text-white">
                    {t.courtLabel} {c.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-center">
            <div className="font-display text-2xl sm:text-3xl font-bold tracking-widest text-sky-300 uppercase leading-none">
              {t.courtLabel} {court.id}
            </div>
            <div
              className={`font-display text-4xl sm:text-5xl font-bold tabular-nums leading-none mt-1 ${
                isLastMinute
                  ? 'text-amber-300 animate-timer-warn'
                  : isTimeUp
                    ? 'text-rose-400'
                    : 'text-white'
              }`}
            >
              {formatClock(rem)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenTvMode(court.id)}
            className="min-h-[44px] px-4 rounded-xl bg-[#102037] border border-white/15 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Monitor className="w-4 h-4 text-sky-300" />
            <span>{t.openTvMode}</span>
          </button>
        </div>

        {isLastMinute && (
          <div className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-sm font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t.oneMinuteWarning}</span>
          </div>
        )}

        {/* Giant +1 / -1 pads for Equipo A & Equipo B */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {/* Equipo A (Local) */}
          <section
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between ${
              court.winner === 'home'
                ? 'bg-[#121f30] border-[#f0c24b]/60'
                : 'bg-[#091322] border-white/10'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <CountryFlag
                code={court.homeCode}
                alt={homeName}
                className="w-12 h-8 rounded shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-widest text-sky-300 uppercase flex items-center gap-1.5">
                  <span>{t.home}</span>
                  {court.winner === 'home' && <Trophy className="w-3.5 h-3.5 text-[#f0c24b]" />}
                </div>
                <div className="font-display text-3xl font-bold text-white truncate">
                  {homeName}
                </div>
              </div>
            </div>

            <div className="text-center my-6">
              <span
                className={`score-num text-[8rem] sm:text-[10rem] font-extrabold ${
                  court.winner === 'home' ? 'text-[#f0c24b]' : 'text-white'
                }`}
              >
                {court.homeScore}
              </span>
              <div className="text-xs text-slate-400 mt-1">
                {t.targetPrefix}: 15 {t.pointsUnit}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                disabled={court.homeScore <= 0}
                onClick={() => handleScore('home', -1)}
                aria-label={`${homeName} -1`}
                className="min-h-[76px] rounded-xl bg-[#102037] border border-white/15 text-white text-xl font-bold hover:bg-[#172c4a] active:scale-[0.98] disabled:opacity-35 flex items-center justify-center gap-1 transition-all"
              >
                <Minus className="w-6 h-6" />
                <span>1</span>
              </button>
              <button
                type="button"
                disabled={court.homeScore >= 15}
                onClick={() => handleScore('home', 1)}
                aria-label={`${homeName} +1`}
                className="col-span-2 min-h-[76px] rounded-xl bg-sky-500 text-slate-950 font-extrabold text-2xl hover:bg-sky-400 active:scale-[0.98] disabled:opacity-35 flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-7 h-7" />
                <span>1</span>
              </button>
            </div>
          </section>

          {/* Equipo B (Visitante) */}
          <section
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between ${
              court.winner === 'away'
                ? 'bg-[#121f30] border-[#f0c24b]/60'
                : 'bg-[#091322] border-white/10'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <CountryFlag
                code={court.awayCode}
                alt={awayName}
                className="w-12 h-8 rounded shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-widest text-sky-300 uppercase flex items-center gap-1.5">
                  <span>{t.away}</span>
                  {court.winner === 'away' && <Trophy className="w-3.5 h-3.5 text-[#f0c24b]" />}
                </div>
                <div className="font-display text-3xl font-bold text-white truncate">
                  {awayName}
                </div>
              </div>
            </div>

            <div className="text-center my-6">
              <span
                className={`score-num text-[8rem] sm:text-[10rem] font-extrabold ${
                  court.winner === 'away' ? 'text-[#f0c24b]' : 'text-white'
                }`}
              >
                {court.awayScore}
              </span>
              <div className="text-xs text-slate-400 mt-1">
                {t.targetPrefix}: 15 {t.pointsUnit}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                disabled={court.awayScore <= 0}
                onClick={() => handleScore('away', -1)}
                aria-label={`${awayName} -1`}
                className="min-h-[76px] rounded-xl bg-[#102037] border border-white/15 text-white text-xl font-bold hover:bg-[#172c4a] active:scale-[0.98] disabled:opacity-35 flex items-center justify-center gap-1 transition-all"
              >
                <Minus className="w-6 h-6" />
                <span>1</span>
              </button>
              <button
                type="button"
                disabled={court.awayScore >= 15}
                onClick={() => handleScore('away', 1)}
                aria-label={`${awayName} +1`}
                className="col-span-2 min-h-[76px] rounded-xl bg-sky-500 text-slate-950 font-extrabold text-2xl hover:bg-sky-400 active:scale-[0.98] disabled:opacity-35 flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-7 h-7" />
                <span>1</span>
              </button>
            </div>
          </section>
        </div>

        {/* Giant Undo & Reset Action Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => onUndo(court.id)}
            className="min-h-[64px] rounded-2xl bg-[#0d1c30] border border-white/15 text-white font-semibold text-lg hover:bg-[#152c4a] disabled:opacity-35 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2.5 transition-colors"
          >
            <Undo2 className="w-5 h-5 text-sky-300" />
            <span>{t.undo}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="min-h-[64px] rounded-2xl bg-rose-500/15 border border-rose-400/40 text-rose-200 font-semibold text-lg hover:bg-rose-500/25 inline-flex items-center justify-center gap-2.5 transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
            <span>{t.reset}</span>
          </button>
        </div>
      </div>

      <ResetConfirmModal
        open={confirmOpen}
        courtId={court.id}
        lang={lang}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          void onReset(court.id);
        }}
      />
    </div>
  );
}
