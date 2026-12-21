import { useCallback, useEffect, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import type { CourtState, LanguageCode, Side, UndoEntry, ViewMode } from '../shared/types.ts';
import { getCountryName } from './data/countries.ts';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './data/i18n.ts';
import {
  TARGET_SCORE,
  createDefaultCourts,
  ensureRtdbSeeded,
  generateUniqueCourtPin,
  loadCachedCourts,
  subscribeAllCourts,
  subscribeConnectionStatus,
  writeCourtPatch,
} from './firebase.ts';
import {
  playOneMinuteAlert,
  playTimeUpAlert,
  playWinnerAlert,
  unlockAudio,
} from './utils/audio.ts';
import { ControlDesk } from './components/ControlDesk.tsx';
import { CourtMosaic } from './components/CourtMosaic.tsx';
import { MobileController } from './components/MobileController.tsx';
import { QuickControlView } from './components/QuickControlView.tsx';
import { ScoreboardScreen } from './components/ScoreboardScreen.tsx';

function parseInitialRoute(): { view: ViewMode; courtId: number; isTvMode: boolean } {
  if (typeof window === 'undefined') {
    return { view: 'screen', courtId: 1, isTvMode: false };
  }
  const params = new URLSearchParams(window.location.search);
  const modo = params.get('modo')?.toLowerCase();
  const rawView = params.get('view')?.toLowerCase();
  const rawCourt = Number(params.get('cancha') ?? params.get('court'));
  const courtId = Number.isInteger(rawCourt) && rawCourt >= 1 && rawCourt <= 8 ? rawCourt : 1;

  if (modo === 'tv') {
    return { view: 'screen', courtId, isTvMode: true };
  }
  if (modo === 'control') {
    return { view: 'control', courtId, isTvMode: false };
  }

  if (rawView === 'mobile' || rawView === 'movil') {
    return { view: 'mobile', courtId, isTvMode: false };
  }
  if (rawView === 'control') {
    return { view: 'control', courtId, isTvMode: false };
  }
  if (rawView === 'desks' || rawView === 'mesas') {
    return { view: 'desks', courtId, isTvMode: false };
  }
  if (rawView === 'mosaic' || rawView === 'mosaico') {
    return { view: 'mosaic', courtId, isTvMode: false };
  }
  return { view: 'screen', courtId, isTvMode: false };
}

function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'es';
  const stored = window.localStorage.getItem('bochas_lang');
  if (stored === 'es' || stored === 'en' || stored === 'it' || stored === 'fr' || stored === 'pt') {
    return stored;
  }
  return 'es';
}

export default function App() {
  const initialRoute = useRef(parseInitialRoute());
  const [view, setView] = useState<ViewMode>(initialRoute.current.view);
  const [isTvMode, setIsTvMode] = useState<boolean>(initialRoute.current.isTvMode);
  const [selectedCourtId, setSelectedCourtId] = useState<number>(initialRoute.current.courtId);
  const [lang, setLang] = useState<LanguageCode>(getInitialLanguage);

  // Immediately hydrate from localStorage so scores never disappear on offline reload
  const [courts, setCourts] = useState<CourtState[]>(() => loadCachedCourts());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [connected, setConnected] = useState<boolean>(true);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [toastAlert, setToastAlert] = useState<string | null>(null);

  const courtsRef = useRef<CourtState[]>(courts);
  const audioEnabledRef = useRef(audioEnabled);
  const langRef = useRef(lang);
  courtsRef.current = courts;
  audioEnabledRef.current = audioEnabled;
  langRef.current = lang;

  const t = TRANSLATIONS[lang];

  // Keep URL synced with active mode & court
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('view');
    url.searchParams.delete('modo');

    if (isTvMode && view === 'screen') {
      url.searchParams.set('modo', 'tv');
    } else if (view === 'control') {
      url.searchParams.set('modo', 'control');
    } else {
      url.searchParams.set('view', view);
    }
    url.searchParams.set('cancha', String(selectedCourtId));
    window.history.replaceState({}, '', url.toString());
  }, [view, isTvMode, selectedCourtId]);

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem('bochas_lang', lang);
  }, [lang]);

  // Smooth local clock tick (250ms) + 1-minute / 0-second alerts
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setNowMs(now);

      for (const court of courtsRef.current) {
        if (!court.timerRunning || court.timerEndsAt === null) continue;
        const rem = Math.max(0, Math.ceil((court.timerEndsAt - now) / 1000));

        if (rem <= 60 && rem > 0 && !court.oneMinuteAlertTriggered) {
          const activeT = TRANSLATIONS[langRef.current];
          setToastAlert(`${activeT.courtLabel} ${court.id} · ${activeT.oneMinuteWarning}`);
          window.setTimeout(() => setToastAlert(null), 5500);
          if (audioEnabledRef.current) playOneMinuteAlert();

          // Optimistically mark so it only chimes once
          setCourts((prev) =>
            prev.map((c) =>
              c.id === court.id ? { ...c, oneMinuteAlertTriggered: true } : c
            )
          );
          void writeCourtPatch(court.id, { oneMinuteAlertTriggered: true }).catch(() => {});
        }

        if (rem <= 0 && !court.zeroAlertTriggered) {
          const activeT = TRANSLATIONS[langRef.current];
          setToastAlert(`${activeT.courtLabel} ${court.id} · ${activeT.timeFinished}`);
          window.setTimeout(() => setToastAlert(null), 5500);
          if (audioEnabledRef.current) playTimeUpAlert();

          const winner: Side | null =
            court.homeScore > court.awayScore
              ? 'home'
              : court.awayScore > court.homeScore
                ? 'away'
                : court.winner;

          setCourts((prev) =>
            prev.map((c) =>
              c.id === court.id
                ? {
                    ...c,
                    remainingSec: 0,
                    timerRunning: false,
                    timerEndsAt: null,
                    zeroAlertTriggered: true,
                    status: 'finished',
                    winner,
                  }
                : c
            )
          );
          void writeCourtPatch(court.id, {
            remainingSec: 0,
            timerRunning: false,
            timerEndsAt: null,
            zeroAlertTriggered: true,
            status: 'finished',
            winner,
          }).catch(() => {});
        }
      }
    }, 250);
    return () => clearInterval(interval);
  }, []);

  // Track browser fullscreen changes
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastAlert(message);
    window.setTimeout(() => {
      setToastAlert((prev) => (prev === message ? null : prev));
    }, 5500);
  }, []);

  // Real-time Firebase Realtime Database subscription (/canchas/1..8)
  useEffect(() => {
    const defaults = createDefaultCourts();
    let active = true;

    const unsubConn = subscribeConnectionStatus((isOnline) => {
      if (active) setConnected(isOnline);
    });

    // Seed /canchas/1..8 once only if missing in Firebase RTDB
    void ensureRtdbSeeded(defaults).catch(() => {
      // Keep local cache visible while offline or if RTDB rules restrict write
    });

    const unsubCourts = subscribeAllCourts(
      courtsRef.current,
      (nextCourts) => {
        if (!active) return;
        setCourts(nextCourts);
      },
      () => {
        if (active) setConnected(false);
      }
    );

    return () => {
      active = false;
      unsubConn();
      unsubCourts();
    };
  }, []);

  const handleToggleAudio = () => {
    if (!audioEnabled) {
      unlockAudio();
      playOneMinuteAlert();
      setAudioEnabled(true);
    } else {
      setAudioEnabled(false);
    }
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API unavailable in restricted iframe
    }
  };

  // Helper to apply optimistic update immediately + persist to Firebase RTDB
  const mutateCourt = useCallback(
    async (
      courtId: number,
      updater: (current: CourtState) => {
        next: CourtState;
        rtdbPatch: Record<string, unknown>;
        winnerTriggered?: boolean;
      }
    ) => {
      const current = courtsRef.current.find((c) => c.id === courtId);
      if (!current) return;

      const { next, rtdbPatch, winnerTriggered } = updater(current);
      setCourts((prev) => prev.map((c) => (c.id === courtId ? next : c)));

      if (winnerTriggered) {
        const activeT = TRANSLATIONS[langRef.current];
        showToast(`${activeT.courtLabel} ${courtId} · ${activeT.matchWinner}`);
        if (audioEnabledRef.current) playWinnerAlert();
      }

      try {
        await writeCourtPatch(courtId, rtdbPatch);
      } catch {
        setConnected(false);
      }
    },
    [showToast]
  );

  const handleUpdateTeams = useCallback(
    async (courtId: number, patch: { homeCode?: string; awayCode?: string }) => {
      await mutateCourt(courtId, (c) => {
        const homeCode = patch.homeCode !== undefined ? patch.homeCode : c.homeCode;
        const awayCode = patch.awayCode !== undefined ? patch.awayCode : c.awayCode;
        const equipoA = homeCode ? getCountryName(homeCode, 'es') : '';
        const equipoB = awayCode ? getCountryName(awayCode, 'es') : '';
        const status =
          c.status === 'idle' && (homeCode || awayCode) ? 'ready' : c.status;
        const now = Date.now();
        return {
          next: {
            ...c,
            homeCode,
            awayCode,
            homeLabel: undefined,
            awayLabel: undefined,
            status,
            updatedAt: now,
          },
          rtdbPatch: {
            homeCode,
            awayCode,
            equipoA,
            equipoB,
            status,
            ultimoCambio: now,
          },
        };
      });
    },
    [mutateCourt]
  );

  const handleSwapSides = useCallback(
    async (courtId: number) => {
      await mutateCourt(courtId, (c) => {
        const homeCode = c.awayCode;
        const awayCode = c.homeCode;
        const homeLabel = c.awayLabel;
        const awayLabel = c.homeLabel;
        const homeScore = c.awayScore;
        const awayScore = c.homeScore;
        const equipoA = homeCode ? getCountryName(homeCode, 'es') : homeLabel ?? '';
        const equipoB = awayCode ? getCountryName(awayCode, 'es') : awayLabel ?? '';
        const winner: Side | null =
          c.winner === 'home' ? 'away' : c.winner === 'away' ? 'home' : null;
        const lastScorer: Side | null =
          c.lastScorer === 'home' ? 'away' : c.lastScorer === 'away' ? 'home' : null;
        const now = Date.now();
        return {
          next: {
            ...c,
            homeCode,
            awayCode,
            homeLabel,
            awayLabel,
            homeScore,
            awayScore,
            winner,
            lastScorer,
            updatedAt: now,
          },
          rtdbPatch: {
            homeCode,
            awayCode,
            equipoA,
            equipoB,
            puntosA: homeScore,
            puntosB: awayScore,
            winner,
            lastScorer,
            ultimoCambio: now,
          },
        };
      });
    },
    [mutateCourt]
  );

  const handleScoreChange = useCallback(
    async (courtId: number, side: Side, delta: number, source: 'desk' | 'mobile' = 'desk') => {
      await mutateCourt(courtId, (c) => {
        const prevA = c.homeScore;
        const prevB = c.awayScore;
        const nextA =
          side === 'home' ? Math.max(0, Math.min(TARGET_SCORE, prevA + delta)) : prevA;
        const nextB =
          side === 'away' ? Math.max(0, Math.min(TARGET_SCORE, prevB + delta)) : prevB;

        if (nextA === prevA && nextB === prevB) {
          return { next: c, rtdbPatch: {} };
        }

        const now = Date.now();
        const prevStack = c.undoStack ?? [];
        const undoEntry: UndoEntry = { puntosA: prevA, puntosB: prevB, timestamp: now };
        const undoStack = [...prevStack, undoEntry].slice(-20);

        let winner: Side | null = null;
        let status = c.status;
        let timerRunning = c.timerRunning;
        let timerEndsAt = c.timerEndsAt;
        let remainingSec = c.remainingSec;

        if (nextA >= TARGET_SCORE) winner = 'home';
        else if (nextB >= TARGET_SCORE) winner = 'away';

        if (winner) {
          status = 'finished';
          if (timerRunning && timerEndsAt !== null) {
            remainingSec = Math.max(0, Math.ceil((timerEndsAt - now) / 1000));
            timerRunning = false;
            timerEndsAt = null;
          }
        } else if (status === 'finished') {
          status = timerRunning ? 'live' : 'paused';
        } else if (status === 'idle') {
          status = 'ready';
        }

        const winnerTriggered = Boolean(winner && winner !== c.winner);

        return {
          winnerTriggered,
          next: {
            ...c,
            homeScore: nextA,
            awayScore: nextB,
            winner,
            status,
            timerRunning,
            timerEndsAt,
            remainingSec,
            lastScorer: side,
            lastScoreSource: source,
            undoStack,
            updatedAt: now,
          },
          rtdbPatch: {
            puntosA: nextA,
            puntosB: nextB,
            winner,
            status,
            timerRunning,
            timerEndsAt,
            remainingSec,
            lastScorer: side,
            lastScoreSource: source,
            undoStack,
            ultimoCambio: now,
          },
        };
      });
    },
    [mutateCourt]
  );

  const handleUndo = useCallback(
    async (courtId: number) => {
      await mutateCourt(courtId, (c) => {
        const stack = c.undoStack ?? [];
        if (stack.length === 0) return { next: c, rtdbPatch: {} };
        const last = stack[stack.length - 1];
        const nextStack = stack.slice(0, -1);
        const now = Date.now();
        const nextA = Math.max(0, Math.min(TARGET_SCORE, last.puntosA));
        const nextB = Math.max(0, Math.min(TARGET_SCORE, last.puntosB));
        const winner: Side | null =
          nextA >= TARGET_SCORE ? 'home' : nextB >= TARGET_SCORE ? 'away' : null;
        const status = winner ? 'finished' : c.timerRunning ? 'live' : 'paused';

        return {
          next: {
            ...c,
            homeScore: nextA,
            awayScore: nextB,
            winner,
            status,
            undoStack: nextStack,
            updatedAt: now,
          },
          rtdbPatch: {
            puntosA: nextA,
            puntosB: nextB,
            winner,
            status,
            undoStack: nextStack,
            ultimoCambio: now,
          },
        };
      });
    },
    [mutateCourt]
  );

  const handleTimerAction = useCallback(
    async (
      courtId: number,
      action: 'start' | 'pause' | 'reset' | 'set' | 'test_alert',
      payload?: { durationSec?: number; remainingSec?: number }
    ) => {
      if (action === 'test_alert') {
        const activeT = TRANSLATIONS[langRef.current];
        showToast(`${activeT.courtLabel} ${courtId} · ${activeT.oneMinuteWarning}`);
        if (audioEnabledRef.current) playOneMinuteAlert();
        return;
      }

      await mutateCourt(courtId, (c) => {
        const now = Date.now();
        let durationSec = c.durationSec;
        let remainingSec = c.remainingSec;
        let timerRunning = c.timerRunning;
        let timerEndsAt = c.timerEndsAt;
        let oneMinuteAlertTriggered = c.oneMinuteAlertTriggered;
        let zeroAlertTriggered = c.zeroAlertTriggered;
        let status = c.status;

        if (action === 'start') {
          if (remainingSec <= 0) {
            remainingSec = durationSec;
            oneMinuteAlertTriggered = durationSec <= 60;
            zeroAlertTriggered = false;
          }
          timerRunning = true;
          timerEndsAt = now + remainingSec * 1000;
          if (remainingSec > 60) oneMinuteAlertTriggered = false;
          zeroAlertTriggered = false;
          status = 'live';
        } else if (action === 'pause') {
          if (timerRunning && timerEndsAt !== null) {
            remainingSec = Math.max(0, Math.ceil((timerEndsAt - now) / 1000));
          }
          timerRunning = false;
          timerEndsAt = null;
          if (status === 'live') status = 'paused';
        } else if (action === 'reset') {
          durationSec = payload?.durationSec
            ? Math.max(60, Math.min(4 * 60 * 60, Math.round(payload.durationSec)))
            : durationSec;
          remainingSec = durationSec;
          timerRunning = false;
          timerEndsAt = null;
          oneMinuteAlertTriggered = durationSec <= 60;
          zeroAlertTriggered = false;
          if (status !== 'finished') {
            status = c.homeCode || c.awayCode || c.homeLabel || c.awayLabel ? 'ready' : 'idle';
          }
        } else if (action === 'set' && payload?.remainingSec) {
          remainingSec = Math.max(0, Math.round(payload.remainingSec));
          oneMinuteAlertTriggered = remainingSec <= 60;
          zeroAlertTriggered = false;
          if (timerRunning) timerEndsAt = now + remainingSec * 1000;
        }

        return {
          next: {
            ...c,
            durationSec,
            remainingSec,
            timerRunning,
            timerEndsAt,
            oneMinuteAlertTriggered,
            zeroAlertTriggered,
            status,
            updatedAt: now,
          },
          rtdbPatch: {
            durationSec,
            remainingSec,
            timerRunning,
            timerEndsAt,
            oneMinuteAlertTriggered,
            zeroAlertTriggered,
            status,
            ultimoCambio: now,
          },
        };
      });
    },
    [mutateCourt, showToast]
  );

  const handlePrepareMatch = useCallback(
    async (courtId: number) => {
      await mutateCourt(courtId, (c) => {
        const now = Date.now();
        const pin = generateUniqueCourtPin(courtsRef.current, courtId);
        return {
          next: {
            ...c,
            homeScore: 0,
            awayScore: 0,
            winner: null,
            lastScorer: null,
            lastScoreSource: null,
            timerRunning: false,
            timerEndsAt: null,
            remainingSec: c.durationSec,
            oneMinuteAlertTriggered: c.durationSec <= 60,
            zeroAlertTriggered: false,
            status: 'ready',
            pin,
            undoStack: [],
            updatedAt: now,
          },
          rtdbPatch: {
            puntosA: 0,
            puntosB: 0,
            winner: null,
            lastScorer: null,
            lastScoreSource: null,
            timerRunning: false,
            timerEndsAt: null,
            remainingSec: c.durationSec,
            oneMinuteAlertTriggered: c.durationSec <= 60,
            zeroAlertTriggered: false,
            status: 'ready',
            pin,
            undoStack: [],
            ultimoCambio: now,
          },
        };
      });
    },
    [mutateCourt]
  );

  const handleRegeneratePin = useCallback(
    async (courtId: number) => {
      await mutateCourt(courtId, (c) => {
        const now = Date.now();
        const pin = generateUniqueCourtPin(courtsRef.current, courtId);
        return {
          next: { ...c, pin, updatedAt: now },
          rtdbPatch: { pin, ultimoCambio: now },
        };
      });
    },
    [mutateCourt]
  );

  const handleResetCourt = useCallback(
    async (courtId: number, newPin = false) => {
      await mutateCourt(courtId, (c) => {
        const now = Date.now();
        const pin = newPin ? generateUniqueCourtPin(courtsRef.current, courtId) : c.pin;
        const status =
          c.homeCode || c.awayCode || c.homeLabel || c.awayLabel ? 'ready' : 'idle';
        return {
          next: {
            ...c,
            homeScore: 0,
            awayScore: 0,
            winner: null,
            lastScorer: null,
            lastScoreSource: null,
            timerRunning: false,
            timerEndsAt: null,
            remainingSec: c.durationSec,
            oneMinuteAlertTriggered: c.durationSec <= 60,
            zeroAlertTriggered: false,
            status,
            pin,
            undoStack: [],
            updatedAt: now,
          },
          rtdbPatch: {
            puntosA: 0,
            puntosB: 0,
            winner: null,
            lastScorer: null,
            lastScoreSource: null,
            timerRunning: false,
            timerEndsAt: null,
            remainingSec: c.durationSec,
            oneMinuteAlertTriggered: c.durationSec <= 60,
            zeroAlertTriggered: false,
            status,
            pin,
            undoStack: [],
            ultimoCambio: now,
          },
        };
      });
    },
    [mutateCourt]
  );

  const selectedCourt = courts.find((c) => c.id === selectedCourtId) ?? courts[0];

  const navItems: Array<{ id: ViewMode; label: string }> = [
    { id: 'screen', label: t.navScreen },
    { id: 'desks', label: t.navDesks },
    { id: 'mosaic', label: t.navMosaic },
    { id: 'mobile', label: t.navMobile },
  ];

  // Hide chrome in fullscreen OR dedicated read-only TV mode
  const hideHeader = isFullscreen || (isTvMode && view === 'screen');

  return (
    <div className="min-h-screen bg-[#060d18] text-slate-50 flex flex-col">
      {!hideHeader && (
        <header className="sticky top-0 z-30 h-16 bg-[#060d18]/92 backdrop-blur-md border-b border-white/10">
          <div className="h-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() => {
                setIsTvMode(false);
                setView('screen');
              }}
              className="font-display text-xl sm:text-2xl font-bold tracking-wide text-white whitespace-nowrap shrink-0 hover:text-sky-300 transition-colors"
            >
              {t.brandShort}
            </button>

            <nav className="flex items-center gap-4 sm:gap-7 overflow-x-auto">
              {navItems.map((item) => {
                const active = view === item.id && !(item.id === 'screen' && isTvMode);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsTvMode(false);
                      setView(item.id);
                    }}
                    className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active ? 'text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 -bottom-[13px] h-0.5 bg-sky-400"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="shrink-0">
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as LanguageCode)}
                className="h-9 px-2.5 rounded-lg bg-[#0d1a2d] border border-white/15 text-xs font-semibold text-white focus:outline-none focus:border-sky-400 cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>
      )}

      {/* Subtle real-time alert toast when 1 minute remains / time up / winner */}
      {toastAlert && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-display text-xl font-bold tracking-wide shadow-2xl whitespace-nowrap"
        >
          {toastAlert}
        </div>
      )}

      {/* Offline / Reconnecting banner — never erases last known score */}
      {!connected && (
        <div
          role="status"
          aria-live="polite"
          className="bg-amber-500/20 border-b border-amber-400/40 text-amber-200 text-xs sm:text-sm font-medium py-2 px-4 flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{t.reconnecting}</span>
        </div>
      )}

      <main className="flex-1">
        {view === 'screen' ? (
          <ScoreboardScreen
            courts={courts}
            court={selectedCourt}
            lang={lang}
            clockOffsetMs={0}
            nowMs={nowMs}
            audioEnabled={audioEnabled}
            isFullscreen={hideHeader}
            isTvMode={isTvMode}
            onToggleAudio={handleToggleAudio}
            onToggleFullscreen={handleToggleFullscreen}
            onSelectCourt={setSelectedCourtId}
            onOpenDesk={(id) => {
              setSelectedCourtId(id);
              setIsTvMode(false);
              setView('desks');
            }}
            onOpenMobile={(id) => {
              setSelectedCourtId(id);
              setIsTvMode(false);
              setView('mobile');
            }}
          />
        ) : view === 'control' ? (
          <QuickControlView
            courts={courts}
            court={selectedCourt}
            lang={lang}
            clockOffsetMs={0}
            nowMs={nowMs}
            audioEnabled={audioEnabled}
            onSelectCourt={setSelectedCourtId}
            onOpenTvMode={(id) => {
              setSelectedCourtId(id);
              setIsTvMode(true);
              setView('screen');
            }}
            onScoreChange={handleScoreChange}
            onUndo={handleUndo}
            onReset={(id) => handleResetCourt(id, false)}
          />
        ) : view === 'mosaic' ? (
          <CourtMosaic
            courts={courts}
            lang={lang}
            clockOffsetMs={0}
            nowMs={nowMs}
            onSelectCourt={(id) => {
              setSelectedCourtId(id);
              setIsTvMode(false);
              setView('screen');
            }}
          />
        ) : view === 'desks' ? (
          <ControlDesk
            courts={courts}
            selectedCourtId={selectedCourtId}
            lang={lang}
            clockOffsetMs={0}
            nowMs={nowMs}
            onSelectCourt={setSelectedCourtId}
            onOpenBigScreen={(id) => {
              setSelectedCourtId(id);
              setIsTvMode(true);
              setView('screen');
            }}
            onOpenQuickControl={(id) => {
              setSelectedCourtId(id);
              setIsTvMode(false);
              setView('control');
            }}
            onOpenMobile={(id) => {
              setSelectedCourtId(id);
              setIsTvMode(false);
              setView('mobile');
            }}
            onUpdateTeams={handleUpdateTeams}
            onSwapSides={handleSwapSides}
            onScoreChange={(id, side, delta) => handleScoreChange(id, side, delta, 'desk')}
            onUndo={handleUndo}
            onTimerAction={handleTimerAction}
            onPrepareMatch={handlePrepareMatch}
            onRegeneratePin={handleRegeneratePin}
            onResetCourt={(id) => handleResetCourt(id, true)}
          />
        ) : (
          <MobileController
            courts={courts}
            initialCourtId={selectedCourtId}
            lang={lang}
            clockOffsetMs={0}
            nowMs={nowMs}
            audioEnabled={audioEnabled}
            onScoreChange={(id, side, delta) => handleScoreChange(id, side, delta, 'mobile')}
          />
        )}
      </main>
    </div>
  );
}
