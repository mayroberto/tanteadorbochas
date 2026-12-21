import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Check,
  Copy,
  KeyRound,
  Minus,
  Monitor,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Trophy,
  Undo2,
} from 'lucide-react';
import type { CourtState, LanguageCode, Side } from '../../shared/types.ts';
import { getCountryName } from '../data/countries.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { computeRemainingSec, formatClock } from '../utils/format.ts';
import { CountryAutocomplete } from './CountryAutocomplete.tsx';
import { CountryFlag } from './CountryFlag.tsx';
import { QrCodeCard } from './QrCodeCard.tsx';
import { ResetConfirmModal } from './ResetConfirmModal.tsx';

interface ControlDeskProps {
  courts: CourtState[];
  selectedCourtId: number;
  lang: LanguageCode;
  clockOffsetMs: number;
  nowMs: number;
  onSelectCourt: (courtId: number) => void;
  onOpenBigScreen: (courtId: number) => void;
  onOpenQuickControl: (courtId: number) => void;
  onOpenMobile: (courtId: number) => void;
  onUpdateTeams: (courtId: number, patch: { homeCode?: string; awayCode?: string }) => Promise<void>;
  onSwapSides: (courtId: number) => Promise<void>;
  onScoreChange: (courtId: number, side: Side, delta: number) => Promise<void>;
  onUndo: (courtId: number) => Promise<void>;
  onTimerAction: (
    courtId: number,
    action: 'start' | 'pause' | 'reset' | 'set' | 'test_alert',
    payload?: { durationSec?: number; remainingSec?: number }
  ) => Promise<void>;
  onPrepareMatch: (courtId: number) => Promise<void>;
  onRegeneratePin: (courtId: number) => Promise<void>;
  onResetCourt: (courtId: number) => Promise<void>;
}

const PRESET_MINUTES = [30, 45, 60, 75, 90];

export function ControlDesk({
  courts,
  selectedCourtId,
  lang,
  clockOffsetMs,
  nowMs,
  onSelectCourt,
  onOpenBigScreen,
  onOpenQuickControl,
  onOpenMobile,
  onUpdateTeams,
  onSwapSides,
  onScoreChange,
  onUndo,
  onTimerAction,
  onPrepareMatch,
  onRegeneratePin,
  onResetCourt,
}: ControlDeskProps) {
  const t = TRANSLATIONS[lang];
  const court = courts.find((c) => c.id === selectedCourtId) ?? courts[0];
  const [customMinutes, setCustomMinutes] = useState<string>(
    String(Math.round(court.durationSec / 60))
  );
  const [copied, setCopied] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setCustomMinutes(String(Math.round(court.durationSec / 60)));
  }, [court.id, court.durationSec]);

  const remainingSec = computeRemainingSec(court, clockOffsetMs, nowMs);
  const isLastMinute = court.timerRunning && remainingSec > 0 && remainingSec <= 60;
  const homeName = court.homeCode
    ? getCountryName(court.homeCode, lang)
    : court.homeLabel || t.noCountrySelected;
  const awayName = court.awayCode
    ? getCountryName(court.awayCode, lang)
    : court.awayLabel || t.noCountrySelected;

  const canUndo = (court.undoStack?.length ?? 0) > 0;

  const controlUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?modo=control&cancha=${court.id}`
      : `/?modo=control&cancha=${court.id}`;

  const handleApplyMinutes = async () => {
    const mins = Number(customMinutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 240) return;
    await onTimerAction(court.id, 'reset', { durationSec: Math.round(mins) * 60 });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(controlUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted iframe
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Independent 8-court control desk selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {courts.map((c) => {
            const active = c.id === court.id;
            const cRem = computeRemainingSec(c, clockOffsetMs, nowMs);
            const cWarn = c.timerRunning && cRem > 0 && cRem <= 60;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCourt(c.id)}
                className={`text-left px-3 py-2.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-[#10223b] border-sky-400 text-white'
                    : 'bg-[#091322] border-white/10 text-slate-300 hover:border-white/25 hover:bg-[#0d1a2d]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-lg font-bold tracking-wide leading-none">
                    {t.courtShort} {c.id}
                  </span>
                  <span className="text-[10px] font-mono-tabular text-slate-400">
                    {formatClock(cRem)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className="font-mono-tabular font-bold text-white">
                    {c.homeScore}–{c.awayScore}
                  </span>
                  <span
                    className={`truncate ${
                      cWarn
                        ? 'text-amber-300 font-medium'
                        : c.status === 'live'
                          ? 'text-sky-300'
                          : 'text-slate-500'
                    }`}
                  >
                    {t.statusLabels[c.status]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Court Control Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <div className="text-xs font-medium text-sky-300 tracking-widest uppercase">
              {t.eventTitle} · {t.targetPrefix}: 15 {t.pointsUnit}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-wide leading-none mt-1">
              {t.courtLabel} {court.id}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onPrepareMatch(court.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-4 h-4" />
              <span>{t.prepareAndGeneratePin}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenBigScreen(court.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#0d1c30] border border-white/15 text-white hover:border-sky-400/50 transition-colors whitespace-nowrap shrink-0"
            >
              <Monitor className="w-4 h-4 text-sky-300" />
              <span>{t.openTvMode}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#091322] border border-white/15 text-slate-300 hover:text-white hover:border-rose-400/40 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.resetCourt}</span>
            </button>
          </div>
        </div>

        {/* Main 2-column control workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT 8 COLS: Teams + Score + Timer */}
          <div className="lg:col-span-8 space-y-6">
            {/* Teams & Flags selector */}
            <section className="bg-[#091322] border border-white/10 rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  {t.teamsSection}
                </h2>
                <button
                  type="button"
                  onClick={() => onSwapSides(court.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0e1d33] border border-white/15 text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-sky-300" />
                  <span>{t.swapSides}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <CountryAutocomplete
                  label={t.home}
                  value={court.homeCode}
                  lang={lang}
                  onChange={(code) => onUpdateTeams(court.id, { homeCode: code })}
                />
                <CountryAutocomplete
                  label={t.away}
                  value={court.awayCode}
                  lang={lang}
                  onChange={(code) => onUpdateTeams(court.id, { awayCode: code })}
                />
              </div>
            </section>

            {/* Live Scoring Controls */}
            <section className="bg-[#091322] border border-white/10 rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                    {t.scoreSection}
                  </h2>
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={() => onUndo(court.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#102037] border border-white/15 text-slate-200 hover:border-sky-400/50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                  >
                    <Undo2 className="w-3.5 h-3.5 text-sky-300" />
                    <span>{t.undo}</span>
                  </button>
                </div>
                <span className="text-xs text-slate-400">
                  {t.targetPrefix}: 15 {t.pointsUnit}
                  {court.lastScoreSource && (
                    <>
                      {' '}
                      ·{' '}
                      {court.lastScoreSource === 'mobile'
                        ? t.lastUpdateMobile
                        : t.lastUpdateDesk}
                    </>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* HOME score control */}
                <div
                  className={`rounded-xl p-5 border flex flex-col items-center text-center ${
                    court.winner === 'home'
                      ? 'bg-[#121f30] border-[#f0c24b]/60'
                      : 'bg-[#060e1a] border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-sky-300 uppercase">
                    <span>{t.home}</span>
                    {court.winner === 'home' && <Trophy className="w-3.5 h-3.5 text-[#f0c24b]" />}
                  </div>

                  <div
                    className={`score-num text-8xl font-extrabold my-3 ${
                      court.winner === 'home' ? 'text-[#f0c24b]' : 'text-white'
                    }`}
                  >
                    {court.homeScore}
                  </div>

                  <div className="flex items-center gap-2.5 mb-5 max-w-full">
                    <CountryFlag
                      code={court.homeCode}
                      alt={homeName}
                      className="w-8 h-6 rounded-sm shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-200 truncate">{homeName}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 w-full">
                    <button
                      type="button"
                      disabled={court.homeScore <= 0}
                      onClick={() => onScoreChange(court.id, 'home', -1)}
                      aria-label={`${t.home} ${t.removePoint}`}
                      className="h-14 rounded-lg bg-[#102037] border border-white/10 text-slate-200 hover:bg-[#172c4a] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      disabled={court.homeScore >= 15}
                      onClick={() => onScoreChange(court.id, 'home', 1)}
                      className="col-span-2 h-14 rounded-lg bg-sky-500 text-slate-950 font-bold text-lg hover:bg-sky-400 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      <span>{t.addPoint}</span>
                    </button>
                  </div>
                </div>

                {/* AWAY score control */}
                <div
                  className={`rounded-xl p-5 border flex flex-col items-center text-center ${
                    court.winner === 'away'
                      ? 'bg-[#121f30] border-[#f0c24b]/60'
                      : 'bg-[#060e1a] border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-sky-300 uppercase">
                    <span>{t.away}</span>
                    {court.winner === 'away' && <Trophy className="w-3.5 h-3.5 text-[#f0c24b]" />}
                  </div>

                  <div
                    className={`score-num text-8xl font-extrabold my-3 ${
                      court.winner === 'away' ? 'text-[#f0c24b]' : 'text-white'
                    }`}
                  >
                    {court.awayScore}
                  </div>

                  <div className="flex items-center gap-2.5 mb-5 max-w-full">
                    <CountryFlag
                      code={court.awayCode}
                      alt={awayName}
                      className="w-8 h-6 rounded-sm shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-200 truncate">{awayName}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 w-full">
                    <button
                      type="button"
                      disabled={court.awayScore <= 0}
                      onClick={() => onScoreChange(court.id, 'away', -1)}
                      aria-label={`${t.away} ${t.removePoint}`}
                      className="h-14 rounded-lg bg-[#102037] border border-white/10 text-slate-200 hover:bg-[#172c4a] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      disabled={court.awayScore >= 15}
                      onClick={() => onScoreChange(court.id, 'away', 1)}
                      className="col-span-2 h-14 rounded-lg bg-sky-500 text-slate-950 font-bold text-lg hover:bg-sky-400 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      <span>{t.addPoint}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT 4 COLS: Timer + Mobile PIN/QR */}
          <div className="lg:col-span-4 space-y-6">
            {/* Countdown Timer Desk */}
            <section className="bg-[#091322] border border-white/10 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  {t.timerSection}
                </h2>
                <button
                  type="button"
                  onClick={() => onTimerAction(court.id, 'test_alert')}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-300 transition-colors"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{t.testAlert}</span>
                </button>
              </div>

              <div className="bg-[#060e1a] border border-white/10 rounded-xl py-5 px-4 text-center mb-4">
                <div className="text-xs tracking-widest text-sky-300 font-semibold uppercase">
                  {t.courtLabel} {court.id}
                </div>
                <div
                  className={`font-display text-6xl font-bold tabular-nums leading-none mt-1.5 ${
                    isLastMinute
                      ? 'text-amber-300 animate-timer-warn'
                      : remainingSec <= 0
                        ? 'text-rose-400'
                        : 'text-white'
                  }`}
                >
                  {formatClock(remainingSec)}
                </div>
                {isLastMinute && (
                  <div className="mt-2 text-xs font-semibold text-amber-300">
                    {t.oneMinuteWarning}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-4">
                {court.timerRunning ? (
                  <button
                    type="button"
                    onClick={() => onTimerAction(court.id, 'pause')}
                    className="h-12 rounded-lg bg-amber-400 text-slate-950 font-semibold text-sm hover:bg-amber-300 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Pause className="w-4 h-4" />
                    <span>{t.pause}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTimerAction(court.id, 'start')}
                    className="h-12 rounded-lg bg-emerald-400 text-slate-950 font-semibold text-sm hover:bg-emerald-300 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    <span>{t.start}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onTimerAction(court.id, 'reset')}
                  className="h-12 rounded-lg bg-[#102037] border border-white/10 text-slate-200 font-medium text-sm hover:bg-[#172c4a] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.resetTimer}</span>
                </button>
              </div>

              {/* Duration presets */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {PRESET_MINUTES.map((mins) => {
                  const active = Math.round(court.durationSec / 60) === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() =>
                        onTimerAction(court.id, 'reset', { durationSec: mins * 60 })
                      }
                      className={`px-3 py-1.5 rounded-md text-xs font-mono-tabular border transition-colors ${
                        active
                          ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                          : 'bg-[#060e1a] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {mins}m
                    </button>
                  );
                })}
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="custom-minutes"
                    className="block text-xs text-slate-400 mb-1.5"
                  >
                    {t.durationMinutes}
                  </label>
                  <input
                    id="custom-minutes"
                    type="number"
                    min={1}
                    max={240}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#060e1a] border border-white/15 text-sm font-mono-tabular text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyMinutes}
                  className="h-10 px-4 rounded-lg bg-[#102037] border border-white/15 text-sm font-medium text-white hover:border-sky-400/50 transition-colors"
                >
                  {t.applyTime}
                </button>
              </div>
            </section>

            {/* Mobile PIN & QR Access */}
            <section className="bg-[#091322] border border-white/10 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  {t.mobileAccessSection}
                </h2>
                <button
                  type="button"
                  onClick={() => onRegeneratePin(court.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.regeneratePin}</span>
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">{t.pinInstructions}</p>

              <div className="flex items-center gap-4 bg-[#060e1a] border border-white/10 rounded-xl p-4 mb-4">
                <QrCodeCard url={controlUrl} alt={`QR ${t.courtShort} ${court.id}`} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-400">{t.mobilePinLabel}</div>
                  <div className="font-mono-tabular text-4xl font-bold tracking-[0.2em] text-[#f0c24b] mt-1">
                    {court.pin}
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    {t.courtLabel} {court.id}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="h-11 rounded-lg bg-[#102037] border border-white/10 text-xs font-medium text-slate-200 hover:bg-[#172c4a] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>{t.linkCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t.copyLink}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenQuickControl(court.id)}
                  className="h-11 rounded-lg bg-sky-500/20 border border-sky-400/40 text-xs font-medium text-sky-200 hover:bg-sky-500/30 inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{t.openControlMode}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenMobile(court.id)}
                className="mt-2.5 w-full h-10 rounded-lg bg-[#060e1a] border border-white/10 text-xs font-medium text-slate-300 hover:text-white hover:border-white/25 inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5 text-sky-300" />
                <span>{t.openMobileLink} (PIN)</span>
              </button>
            </section>
          </div>
        </div>
      </div>

      <ResetConfirmModal
        open={confirmResetOpen}
        courtId={court.id}
        lang={lang}
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setConfirmResetOpen(false);
          void onResetCourt(court.id);
        }}
      />
    </div>
  );
}
