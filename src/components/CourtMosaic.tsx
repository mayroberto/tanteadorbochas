import { AlertTriangle, Trophy } from 'lucide-react';
import type { CourtState, LanguageCode } from '../../shared/types.ts';
import { getCountryName } from '../data/countries.ts';
import { TRANSLATIONS } from '../data/i18n.ts';
import { computeRemainingSec, formatClock } from '../utils/format.ts';
import { CountryFlag } from './CountryFlag.tsx';

interface CourtMosaicProps {
  courts: CourtState[];
  lang: LanguageCode;
  clockOffsetMs: number;
  nowMs: number;
  onSelectCourt: (courtId: number) => void;
}

export function CourtMosaic({
  courts,
  lang,
  clockOffsetMs,
  nowMs,
  onSelectCourt,
}: CourtMosaicProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full px-4 sm:px-6 lg:px-8 py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[#060d18]"
      >
        <img
          src="/src/assets/images/stadium_bochas_backdrop_1797855657678.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060d18]/90 via-[#060d18]/80 to-[#060d18]/95" />
      </div>

      <div className="max-w-[1600px] mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <img
              src="/src/assets/images/mundial_bochas_logo_1797855658674.jpg"
              alt={t.eventTitle}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-lg object-cover ring-1 ring-white/15 shrink-0"
            />
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white leading-tight">
                {t.eventTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                {t.allCourtsOverview} · {t.targetPrefix}: 15 {t.pointsUnit}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {courts.map((court) => {
            const rem = computeRemainingSec(court, clockOffsetMs, nowMs);
            const isLastMinute = court.timerRunning && rem > 0 && rem <= 60;
            const isTimeUp = rem <= 0;
            const homeName = court.homeCode
              ? getCountryName(court.homeCode, lang)
              : court.homeLabel || t.noCountrySelected;
            const awayName = court.awayCode
              ? getCountryName(court.awayCode, lang)
              : court.awayLabel || t.noCountrySelected;

            return (
              <button
                key={court.id}
                type="button"
                onClick={() => onSelectCourt(court.id)}
                className={`group text-left bg-[#091322]/90 hover:bg-[#0e1d33] border transition-colors rounded-xl p-4 sm:p-5 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isLastMinute
                    ? 'border-amber-400/70'
                    : court.winner
                      ? 'border-[#f0c24b]/60'
                      : 'border-white/10 hover:border-sky-400/40'
                }`}
              >
                {/* Center Court Number right above Clock */}
                <div className="flex flex-col items-center text-center pb-3 mb-4 border-b border-white/10">
                  <span className="font-display text-xl font-bold tracking-widest text-sky-300 uppercase leading-none">
                    {t.courtLabel} {court.id}
                  </span>
                  <span
                    className={`font-display text-4xl font-bold tabular-nums leading-none mt-1.5 ${
                      isLastMinute
                        ? 'text-amber-300 animate-timer-warn'
                        : isTimeUp
                          ? 'text-rose-400'
                          : 'text-white'
                    }`}
                  >
                    {formatClock(rem)}
                  </span>
                  <div className="mt-1.5 text-xs text-slate-400 flex items-center gap-1.5">
                    {isLastMinute ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                        <span className="text-amber-300 font-medium">{t.oneMinuteWarning}</span>
                      </>
                    ) : isTimeUp ? (
                      <span className="text-rose-400 font-medium">{t.timeFinished}</span>
                    ) : (
                      <span>
                        {t.statusLabels[court.status]} · {t.targetPrefix} 15
                      </span>
                    )}
                  </div>
                </div>

                {/* Scores strictly larger than country names and flags */}
                <div className="grid grid-cols-2 gap-3 items-start">
                  <div className="flex flex-col items-center text-center min-w-0">
                    <span className="text-[11px] font-medium tracking-widest text-slate-400 flex items-center gap-1">
                      {t.home}
                      {court.winner === 'home' && (
                        <Trophy className="w-3 h-3 text-[#f0c24b]" />
                      )}
                    </span>
                    <span
                      className={`score-num text-7xl font-bold mt-1 ${
                        court.winner === 'home' ? 'text-[#f0c24b]' : 'text-white'
                      }`}
                    >
                      {court.homeScore}
                    </span>
                    <div className="flex items-center gap-2 mt-2.5 max-w-full">
                      <CountryFlag
                        code={court.homeCode}
                        alt={homeName}
                        className="w-7 h-5 rounded-[3px] shrink-0"
                      />
                      <span className="text-sm font-medium text-slate-200 truncate">
                        {homeName}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center text-center min-w-0 border-l border-white/10 pl-3">
                    <span className="text-[11px] font-medium tracking-widest text-slate-400 flex items-center gap-1">
                      {t.away}
                      {court.winner === 'away' && (
                        <Trophy className="w-3 h-3 text-[#f0c24b]" />
                      )}
                    </span>
                    <span
                      className={`score-num text-7xl font-bold mt-1 ${
                        court.winner === 'away' ? 'text-[#f0c24b]' : 'text-white'
                      }`}
                    >
                      {court.awayScore}
                    </span>
                    <div className="flex items-center gap-2 mt-2.5 max-w-full">
                      <CountryFlag
                        code={court.awayCode}
                        alt={awayName}
                        className="w-7 h-5 rounded-[3px] shrink-0"
                      />
                      <span className="text-sm font-medium text-slate-200 truncate">
                        {awayName}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
