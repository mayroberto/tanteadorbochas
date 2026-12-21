import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Smartphone,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CourtState, LanguageCode } from '../../shared/types.ts';
import { getCountryName } from '../data/countries.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { computeRemainingSec, formatClock } from '../utils/format.ts';
import { CountryFlag } from './CountryFlag.tsx';
import { QrCodeCard } from './QrCodeCard.tsx';

interface ScoreboardScreenProps {
  courts: CourtState[];
  court: CourtState;
  lang: LanguageCode;
  clockOffsetMs: number;
  nowMs: number;
  audioEnabled: boolean;
  isFullscreen: boolean;
  isTvMode?: boolean;
  onToggleAudio: () => void;
  onToggleFullscreen: () => void;
  onSelectCourt: (courtId: number) => void;
  onOpenDesk: (courtId: number) => void;
  onOpenMobile: (courtId: number) => void;
}

export function ScoreboardScreen({
  courts,
  court,
  lang,
  clockOffsetMs,
  nowMs,
  audioEnabled,
  isFullscreen,
  isTvMode = false,
  onToggleAudio,
  onToggleFullscreen,
  onSelectCourt,
  onOpenDesk,
  onOpenMobile,
}: ScoreboardScreenProps) {
  const t = TRANSLATIONS[lang];
  const [showQrModal, setShowQrModal] = useState(false);

  const remainingSec = computeRemainingSec(court, clockOffsetMs, nowMs);
  const isLastMinute = court.timerRunning && remainingSec > 0 && remainingSec <= 60;
  const isTimeUp = remainingSec <= 0;

  const homeName = court.homeCode
    ? getCountryName(court.homeCode, lang)
    : court.homeLabel || t.noCountrySelected;
  const awayName = court.awayCode
    ? getCountryName(court.awayCode, lang)
    : court.awayLabel || t.noCountrySelected;

  const controlUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?modo=control&cancha=${court.id}`
      : `/?modo=control&cancha=${court.id}`;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showQrModal) setShowQrModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showQrModal]);

  return (
    <section
      className={`relative w-full overflow-hidden flex flex-col justify-between ${
        isFullscreen ? 'min-h-screen' : 'min-h-[calc(100vh-4rem)]'
      }`}
    >
      {/* Stadium backdrop with measured high-contrast scrim */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#060d18]">
        <img
          src="/src/assets/images/stadium_bochas_backdrop_1797855657678.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060d18]/90 via-[#060d18]/65 to-[#060d18]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.09)_0%,rgba(6,13,24,0.4)_55%,rgba(6,13,24,0.92)_100%)]" />
      </div>

      {/* Top Official Championship Lockup */}
      <div className="w-full max-w-[1680px] mx-auto px-6 lg:px-10 pt-6 lg:pt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 lg:gap-5">
          <div className="relative w-14 h-14 lg:w-20 lg:h-20 rounded-xl overflow-hidden bg-[#08111f] ring-1 ring-white/15 shadow-2xl shrink-0">
            <img
              src="/src/assets/images/mundial_bochas_logo_1797855658674.jpg"
              alt={t.eventTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-105"
            />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-5xl font-bold tracking-wide text-white uppercase leading-none">
              {t.eventTitle}
            </h1>
            <div className="mt-1.5 flex items-center gap-2.5 text-xs sm:text-sm lg:text-base text-slate-300 font-medium">
              <span className="text-sky-300">{t.eventLocation}</span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span>
                {t.targetPrefix}: 15 {t.pointsUnit}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span>{t.statusLabels[court.status]}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAudio}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              audioEnabled
                ? 'bg-sky-500/15 border-sky-400/40 text-sky-200 hover:bg-sky-500/25'
                : 'bg-[#0b1729]/85 border-amber-400/40 text-amber-200 hover:bg-amber-500/15'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{audioEnabled ? t.soundOn : t.soundOff}</span>
          </button>

          {!isTvMode && (
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0b1729]/85 border border-white/15 text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Smartphone className="w-4 h-4 text-sky-300" />
              <span className="font-mono-tabular">PIN {court.pin}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0b1729]/85 border border-white/15 text-slate-200 hover:border-white/35 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? t.exitFullscreen : t.fullscreen}
            </span>
          </button>
        </div>
      </div>

      {/* Main Broadcast Scoreboard Arena */}
      <div className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-[1fr_minmax(280px,360px)_1fr] gap-8 lg:gap-6 items-center">
          {/* LEFT: HOME (LOCAL) */}
          <div
            className={`relative flex flex-col items-center text-center px-4 sm:px-6 py-7 lg:py-10 rounded-2xl border backdrop-blur-sm transition-colors ${
              court.winner === 'home'
                ? 'bg-[#121f30]/85 border-[#f0c24b]/60'
                : 'bg-[#081220]/70 border-white/10'
            }`}
          >
            <div className="flex items-center justify-center gap-2 min-h-[28px]">
              <span className="font-display text-xl lg:text-2xl font-bold tracking-[0.22em] text-sky-300 uppercase">
                {t.home}
              </span>
              {court.winner === 'home' && (
                <span className="inline-flex items-center gap-1.5 text-xs lg:text-sm font-semibold text-[#f0c24b]">
                  <Trophy className="w-4 h-4" />
                  {t.matchWinner}
                </span>
              )}
            </div>

            {/* Score MUST be visually larger than country name and flag */}
            <div
              className={`score-num text-[clamp(8.5rem,21vw,21rem)] font-extrabold my-2 lg:my-4 select-none ${
                court.winner === 'home' ? 'text-[#f0c24b]' : 'text-white'
              }`}
              style={{ textShadow: '0 10px 40px rgba(0,0,0,0.6)' }}
            >
              {court.homeScore}
            </div>

            <div className="flex flex-col items-center gap-3 lg:gap-4 mt-2 w-full max-w-md">
              <CountryFlag
                code={court.homeCode}
                alt={homeName}
                className="w-24 h-16 sm:w-28 sm:h-[72px] lg:w-36 lg:h-24 rounded-md"
              />
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide text-slate-50 leading-tight max-w-full truncate px-2">
                {homeName}
              </h2>
            </div>
          </div>

          {/* CENTER: COURT NUMBER PROMINENTLY RIGHT ABOVE OFFICIAL CLOCK */}
          <div className="flex flex-col items-center text-center order-first lg:order-none px-4 py-6 lg:py-8 rounded-2xl bg-[#07101d]/85 border border-sky-400/25 backdrop-blur-md">
            <div className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[0.14em] text-sky-300 uppercase leading-none">
              {t.courtLabel} {court.id}
            </div>

            <div className="w-20 h-px bg-white/15 my-4 lg:my-5" aria-hidden="true" />

            <div className="text-xs sm:text-sm font-medium tracking-[0.18em] text-slate-400 uppercase mb-1.5">
              {t.officialClock}
            </div>

            <div
              className={`font-display text-[clamp(4.25rem,8vw,7rem)] font-bold tabular-nums leading-none tracking-tight ${
                isLastMinute
                  ? 'text-amber-300 animate-timer-warn'
                  : isTimeUp
                    ? 'text-rose-400'
                    : 'text-white'
              }`}
              style={{ textShadow: '0 6px 28px rgba(0,0,0,0.6)' }}
            >
              {formatClock(remainingSec)}
            </div>

            <div className="mt-4 min-h-[28px] flex items-center justify-center">
              {isLastMinute ? (
                <div className="inline-flex items-center gap-2 text-amber-300 font-semibold text-sm lg:text-base tracking-wide">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{t.oneMinuteWarning}</span>
                </div>
              ) : isTimeUp ? (
                <div className="text-rose-400 font-semibold text-sm lg:text-base tracking-wide">
                  {t.timeFinished}
                </div>
              ) : (
                <div className="text-sm lg:text-base text-slate-300 font-medium">
                  {t.targetPrefix}: <span className="text-white font-bold">15</span> {t.pointsUnit}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: AWAY (VISITANTE) */}
          <div
            className={`relative flex flex-col items-center text-center px-4 sm:px-6 py-7 lg:py-10 rounded-2xl border backdrop-blur-sm transition-colors ${
              court.winner === 'away'
                ? 'bg-[#121f30]/85 border-[#f0c24b]/60'
                : 'bg-[#081220]/70 border-white/10'
            }`}
          >
            <div className="flex items-center justify-center gap-2 min-h-[28px]">
              <span className="font-display text-xl lg:text-2xl font-bold tracking-[0.22em] text-sky-300 uppercase">
                {t.away}
              </span>
              {court.winner === 'away' && (
                <span className="inline-flex items-center gap-1.5 text-xs lg:text-sm font-semibold text-[#f0c24b]">
                  <Trophy className="w-4 h-4" />
                  {t.matchWinner}
                </span>
              )}
            </div>

            <div
              className={`score-num text-[clamp(8.5rem,21vw,21rem)] font-extrabold my-2 lg:my-4 select-none ${
                court.winner === 'away' ? 'text-[#f0c24b]' : 'text-white'
              }`}
              style={{ textShadow: '0 10px 40px rgba(0,0,0,0.6)' }}
            >
              {court.awayScore}
            </div>

            <div className="flex flex-col items-center gap-3 lg:gap-4 mt-2 w-full max-w-md">
              <CountryFlag
                code={court.awayCode}
                alt={awayName}
                className="w-24 h-16 sm:w-28 sm:h-[72px] lg:w-36 lg:h-24 rounded-md"
              />
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide text-slate-50 leading-tight max-w-full truncate px-2">
                {awayName}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Broadcast Strip / Read-Only TV Footer with small QR */}
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
          {isTvMode ? (
            <div className="text-xs sm:text-sm text-slate-400 font-medium">
              {t.courtLabel} {court.id} · {t.targetPrefix}: 15 {t.pointsUnit} · {t.statusLabels[court.status]}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {courts.map((c) => {
                const active = c.id === court.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCourt(c.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 border ${
                      active
                        ? 'bg-sky-500/20 border-sky-400/60 text-white'
                        : 'bg-[#091322]/80 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {t.courtShort} {c.id}
                    <span className="ml-2 text-slate-300">
                      {c.homeScore}–{c.awayScore}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-3 ml-auto">
            {isTvMode ? (
              <div className="flex items-center gap-3 bg-[#091322]/85 border border-white/10 rounded-xl px-3 py-2">
                <div className="text-right">
                  <div className="text-[11px] font-medium text-sky-300 leading-tight">
                    {t.courtShort} {court.id}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    {t.scanToControl}
                  </div>
                </div>
                <QrCodeCard
                  url={controlUrl}
                  alt={`QR ${t.courtShort} ${court.id}`}
                  sizeClassName="w-16 h-16"
                />
              </div>
            ) : (
              !isFullscreen && (
                <button
                  type="button"
                  onClick={() => onOpenDesk(court.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#0d1c30] border border-white/15 text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-sky-300" />
                  <span>
                    {t.navDesks} · {t.courtShort} {court.id}
                  </span>
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Quick QR + PIN Overlay */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${t.courtLabel} ${court.id} - ${t.mobilePinLabel}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#0b1627] border border-white/15 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <div className="text-xs font-medium text-sky-300 tracking-widest uppercase">
                  {t.courtLabel} {court.id}
                </div>
                <h3 className="font-display text-3xl font-bold text-white leading-tight mt-0.5">
                  {t.mobileAccessSection}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                aria-label={t.exitFullscreen}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-5 bg-[#060e1a] border border-white/10 rounded-xl p-4">
              <QrCodeCard url={controlUrl} alt={`QR ${t.courtShort} ${court.id}`} />
              <div className="min-w-0">
                <div className="text-xs text-slate-400">{t.mobilePinLabel}</div>
                <div className="font-mono-tabular text-4xl font-bold tracking-[0.22em] text-[#f0c24b] mt-1">
                  {court.pin}
                </div>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{t.scanQrHint}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowQrModal(false);
                  onOpenMobile(court.id);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                <span>{t.openMobileLink}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
