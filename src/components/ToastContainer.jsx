import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  RotateCcw,
  X,
} from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isLimit = toast.type === 'limit-exceeded';
        const isSuccess = toast.type === 'success';
        const isUndo = toast.type === 'undo';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl p-3.5 shadow-md border flex items-start gap-3 transition-all ${
              isLimit
                ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                : isSuccess
                ? 'bg-[#FFFFFF] dark:bg-[#1C1B19] text-[#18181B] dark:text-[#F5F3EE] border-[#E6E4DD] dark:border-[#2E2D2A]'
                : 'bg-[#18181B] text-[#FAF9F6] border-[#2E2D2A]'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {isLimit && <AlertTriangle className="w-5 h-5 text-[#B91C1C]" />}
              {isSuccess && (
                <CheckCircle2 className="w-5 h-5 text-[#1B4332] dark:text-[#A7F3D0]" />
              )}
              {(isUndo || toast.type === 'info') && (
                <Info className="w-5 h-5 text-[#D1FAE5]" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-bold leading-snug">
                {toast.title}
              </p>
              {toast.message && (
                <p
                  className={`text-xs mt-0.5 leading-snug ${
                    isLimit
                      ? 'text-[#991B1B]'
                      : isSuccess
                      ? 'text-[#57534E] dark:text-[#A8A29E]'
                      : 'text-[#D6D3CB]'
                  }`}
                >
                  {toast.message}
                </p>
              )}
              {isUndo && toast.onUndo && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onUndo();
                    onDismiss(toast.id);
                  }}
                  className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Undo
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className={`p-1 rounded-md transition-colors shrink-0 ${
                isLimit
                  ? 'text-[#B91C1C] hover:bg-[#FECACA]/50'
                  : isSuccess
                  ? 'text-[#57534E] hover:bg-[#F5F3EE] dark:hover:bg-[#262522]'
                  : 'text-[#A8A29E] hover:bg-white/10'
              }`}
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
