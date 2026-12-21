import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Delete,
  KeyRound,
  LogOut,
  Minus,
  Plus,
  Trophy,
} from 'lucide-react';
import type { CourtState, LanguageCode, Side } from '../../shared/types.ts';
import { getCountryName } from '../data/countries.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { playScoreTick } from '../utils/audio.ts';
import { computeRemainingSec, formatClock } from '../utils/format.ts';
import { CountryFlag } from './CountryFlag.tsx';

interface MobileControllerProps {
  courts: CourtState[];
  initialCourtId?: number | null;
  lang: LanguageCode;
  clockOffsetMs: number;
  nowMs: number;
  audioEnabled: boolean;
  onScoreChange: (courtId: number, side: Side, delta: 1 | -1) => Promise<void>;
}

export function MobileController({
  courts,
  initialCourtId = null,
  lang,
  clockOffsetMs,
  nowMs,
  audioEnabled,
  onScoreChange,
}: MobileControllerProps) {
  const t = TRANSLATIONS[lang];
  const [selectedCourtFilter, setSelectedCourtFilter] = useState<string>(
    initialCourtId ? String(initialCourtId) : ''
  );
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [session, setSession] = useState<{ courtId: number; pin: string } | null>(null);

  useEffect(() => {
    if (initialCourtId) {
      setSelectedCourtFilter(String(initialCourtId));
    }
  }, [initialCourtId]);

  const activeCourt = session
    ? courts.find((c) => c.id === session.courtId) ?? null
    : null;

  // If the control desk regenerated the PIN in Firebase RTDB, lock out immediately
  useEffect(() => {
    if (session && activeCourt && activeCourt.pin !== session.pin) {
      setSession(null);
      setPinInput('');
      setErrorMsg(t.invalidPinError);
    }
  }, [session, activeCourt, t.invalidPinError]);

  const verifyPin = (rawPin: string) => {
    if (rawPin.length !== 4) return;
    setErrorMsg('');

    const matched = selectedCourtFilter
      ? courts.find((c) => c.id === Number(selectedCourtFilter) && c.pin === rawPin)
      : courts.find((c) => c.pin === rawPin);

    if (!matched) {
      setErrorMsg(t.invalidPinError);
      setPinInput('');
      return;
    }

    setSession({ courtId: matched.id, pin: rawPin });
    setPinInput('');
  };

  const handleDigit = (digit: string) => {
    if (submitting || pinInput.length >= 4) return;
    setErrorMsg('');
    const next = `${pinInput}${digit}`;
    setPinInput(next);
    if (next.length === 4) {
      verifyPin(next);
    }
  };

  const handleBackspace = () => {
    setErrorMsg('');
    setPinInput((prev) => prev.slice(0, -1));
  };

  const handleScore = async (side: Side, delta: 1 | -1) => {
    if (!session || !activeCourt || submitting) return;
    if (activeCourt.pin !== session.pin) {
      setSession(null);
      setErrorMsg(t.invalidPinError);
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await onScoreChange(session.courtId, side, delta);
      if (audioEnabled) playScoreTick();
    } catch {
      setErrorMsg(t.reconnecting);
    } finally {
      setSubmitting(false);
    }
  };

  // Unlocked live mobile pad
  if (session && activeCourt) {
    const rem = computeRemainingSec(activeCourt, clockOffsetMs, nowMs);
    const isLastMinute = activeCourt.timerRunning && rem > 0 && rem <= 60;
    const isTimeUp = rem <= 0;
    const homeName = activeCourt.homeCode
      ? getCountryName(activeCourt.homeCode, lang)
      : activeCourt.homeLabel || t.noCountrySelected;
    const awayName = activeCourt.awayCode
      ? getCountryName(activeCourt.awayCode, lang)
      : activeCourt.awayLabel || t.noCountrySelected;

    return (
      <div className="min-h-[calc(100vh-4rem)] w-full px-4 py-5 flex flex-col">
        <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col gap-5">
          {/* Header with court number directly above official timer */}
          <div className="bg-[#091322] border border-white/10 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs text-slate-400">{t.mobileLockedNote}</div>
              <div className="font-mono-tabular text-xs text-[#f0c24b] mt-0.5">
                PIN {session.pin}
              </div>
            </div>

            <div className="text-center">
              <div className="font-display text-2xl sm:text-3xl font-bold tracking-widest text-sky-300 uppercase leading-none">
                {t.courtLabel} {activeCourt.id}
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
              onClick={() => {
                setSession(null);
                setPinInput('');
                setErrorMsg('');
              }}
              className="min-h-[44px] px-3 rounded-lg bg-[#102037] border border-white/10 text-xs font-medium text-slate-200 hover:text-white inline-flex items-center gap-1.5 shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{t.changePin}</span>
            </button>
          </div>

          {isLastMinute && (
            <div className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-sm font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t.oneMinuteWarning}</span>
            </div>
          )}

          {errorMsg && (
            <div className="py-2.5 px-4 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-300 text-sm text-center">
              {errorMsg}
            </div>
          )}

          {/* Thumb-friendly giant scoring cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
            <div
              className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between ${
                activeCourt.winner === 'home'
                  ? 'bg-[#121f30] border-[#f0c24b]/60'
                  : 'bg-[#091322] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CountryFlag
                    code={activeCourt.homeCode}
                    alt={homeName}
                    className="w-11 h-8 rounded shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold tracking-widest text-sky-300 uppercase flex items-center gap-1.5">
                      <span>{t.home}</span>
                      {activeCourt.winner === 'home' && (
                        <Trophy className="w-3.5 h-3.5 text-[#f0c24b]" />
                      )}
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold text-white truncate">
                      {homeName}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center my-6">
                <span
                  className={`score-num text-[7.5rem] sm:text-[9rem] font-extrabold ${
                    activeCourt.winner === 'home' ? 'text-[#f0c24b]' : 'text-white'
                  }`}
                >
                  {activeCourt.homeScore}
                </span>
                <div className="text-xs text-slate-400 mt-1">
                  {t.targetPrefix}: 15 {t.pointsUnit}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  disabled={submitting || activeCourt.homeScore <= 0}
                  onClick={() => handleScore('home', -1)}
                  aria-label={`${t.home} ${t.removePoint}`}
                  className="min-h-[68px] rounded-xl bg-[#102037] border border-white/15 text-white hover:bg-[#172c4a] active:scale-[0.98] disabled:opacity-35 flex items-center justify-center transition-all"
                >
                  <Minus className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  disabled={submitting || activeCourt.homeScore >= 15}
                  onClick={() => handleScore('home', 1)}
                  className="col-span-2 min-h-[68px] rounded-xl bg-sky-500 text-slate-950 font-bold text-xl hover:bg-sky-400 active:scale-[0.98] disabled:opacity-35 flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-6 h-6" />
                  <span>{t.addPoint}</span>
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between ${
                activeCourt.winner === 'away'
                  ? 'bg-[#121f30] border-[#f0c24b]/60'
                  : 'bg-[#091322] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CountryFlag
                    code={activeCourt.awayCode}
                    alt={awayName}
                    className="w-11 h-8 rounded shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold tracking-widest text-sky-300 uppercase flex items-center gap-1.5">
                      <span>{t.away}</span>
                      {activeCourt.winner === 'away' && (
                        <Trophy className="w-3.5 h-3.5 text-[#f0c24b]" />
                      )}
                    </div>
                    <div className="font-display text-2xl sm:text-3xl font-bold text-white truncate">
                      {awayName}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center my-6">
                <span
                  className={`score-num text-[7.5rem] sm:text-[9rem] font-extrabold ${
                    activeCourt.winner === 'away' ? 'text-[#f0c24b]' : 'text-white'
                  }`}
                >
                  {activeCourt.awayScore}
                </span>
                <div className="text-xs text-slate-400 mt-1">
                  {t.targetPrefix}: 15 {t.pointsUnit}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  disabled={submitting || activeCourt.awayScore <= 0}
                  onClick={() => handleScore('away', -1)}
                  aria-label={`${t.away} ${t.removePoint}`}
                  className="min-h-[68px] rounded-xl bg-[#102037] border border-white/15 text-white hover:bg-[#172c4a] active:scale-[0.98] disabled:opacity-35 flex items-center justify-center transition-all"
                >
                  <Minus className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  disabled={submitting || activeCourt.awayScore >= 15}
                  onClick={() => handleScore('away', 1)}
                  className="col-span-2 min-h-[68px] rounded-xl bg-sky-500 text-slate-950 font-bold text-xl hover:bg-sky-400 active:scale-[0.98] disabled:opacity-35 flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-6 h-6" />
                  <span>{t.addPoint}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PIN Entry View
  return (
    <div className="min-h-[calc(100vh-4rem)] w-full px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-md bg-[#091322] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/src/assets/images/mundial_bochas_logo_1797855658674.jpg"
            alt={t.eventTitle}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-xl object-cover ring-1 ring-white/15 mb-4"
          />
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-wide">
            {t.enterPinTitle}
          </h1>
          <p className="text-sm text-slate-400 mt-1">{t.enterPinSubtitle}</p>
        </div>

        <div className="mb-5">
          <label htmlFor="mobile-court-select" className="block text-xs text-slate-400 mb-1.5">
            {t.courtOptionalHint}
          </label>
          <select
            id="mobile-court-select"
            value={selectedCourtFilter}
            onChange={(e) => {
              setSelectedCourtFilter(e.target.value);
              setErrorMsg('');
            }}
            className="w-full h-11 px-3 rounded-lg bg-[#060e1a] border border-white/15 text-sm text-white focus:outline-none focus:border-sky-400"
          >
            <option value="">{t.allCourtsOption}</option>
            {courts.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {t.courtShort} {c.id}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          {[0, 1, 2, 3].map((slot) => {
            const ch = pinInput[slot] ?? '';
            return (
              <div
                key={slot}
                className={`h-16 rounded-xl border flex items-center justify-center font-mono-tabular text-3xl font-bold transition-colors ${
                  ch
                    ? 'bg-[#0e1f36] border-sky-400 text-white'
                    : 'bg-[#060e1a] border-white/15 text-slate-600'
                }`}
              >
                {ch || '·'}
              </div>
            );
          })}
        </div>

        {errorMsg && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm text-rose-300 text-center">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={submitting}
              onClick={() => handleDigit(digit)}
              className="h-14 rounded-xl bg-[#0d1c30] border border-white/10 text-white font-mono-tabular text-2xl font-bold hover:bg-[#142947] active:scale-[0.97] transition-all"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            disabled={submitting || pinInput.length === 0}
            onClick={() => {
              setPinInput('');
              setErrorMsg('');
            }}
            className="h-14 rounded-xl bg-[#060e1a] border border-white/10 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
          >
            {t.clear}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDigit('0')}
            className="h-14 rounded-xl bg-[#0d1c30] border border-white/10 text-white font-mono-tabular text-2xl font-bold hover:bg-[#142947] active:scale-[0.97] transition-all"
          >
            0
          </button>
          <button
            type="button"
            disabled={submitting || pinInput.length === 0}
            onClick={handleBackspace}
            aria-label={t.clear}
            className="h-14 rounded-xl bg-[#060e1a] border border-white/10 text-slate-300 hover:text-white disabled:opacity-40 flex items-center justify-center transition-colors"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          disabled={submitting || pinInput.length !== 4}
          onClick={() => verifyPin(pinInput)}
          className="mt-4 w-full h-12 rounded-xl bg-sky-500 text-slate-950 font-semibold text-sm hover:bg-sky-400 disabled:opacity-40 inline-flex items-center justify-center gap-2 transition-colors"
        >
          <KeyRound className="w-4 h-4" />
          <span>{t.enterButton}</span>
        </button>
      </div>
    </div>
  );
}
