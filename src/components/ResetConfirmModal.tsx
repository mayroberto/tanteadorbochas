import { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { LanguageCode } from '../../shared/types.ts';
import { TRANSLATIONS } from '../data/i18n.ts';

interface ResetConfirmModalProps {
  open: boolean;
  courtId: number;
  lang: LanguageCode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ResetConfirmModal({
  open,
  courtId,
  lang,
  onConfirm,
  onCancel,
}: ResetConfirmModalProps) {
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="reset-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-[#0b1627] border border-white/15 rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="text-xs font-semibold tracking-widest text-rose-300 uppercase">
              {t.courtLabel} {courtId}
            </div>
            <h3
              id="reset-confirm-title"
              className="font-display text-3xl font-bold text-white leading-tight mt-0.5"
            >
              {t.confirmResetTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.cancel}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          {t.confirmResetMessage}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-xl bg-[#102037] border border-white/15 text-sm font-medium text-slate-200 hover:bg-[#172c4a] transition-colors"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 rounded-xl bg-rose-500 text-white font-semibold text-sm hover:bg-rose-400 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.confirm}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
