import React from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCircle2, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ToastContainer() {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-2 w-full max-w-[92%] sm:max-w-md px-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success' || !toast.type;
          const isWarning = toast.type === 'warning';
          const isError = toast.type === 'error';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.94, transition: { duration: 0.16 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-[0_12px_32px_rgba(var(--primary-rgb),0.16)] backdrop-blur-xl border ${
                isSuccess
                  ? 'bg-[var(--card-bg)] text-[var(--text)] border-[var(--primary)]/30'
                  : isWarning
                  ? 'bg-amber-50/95 text-amber-900 border-amber-200/90 shadow-amber-900/10'
                  : isError
                  ? 'bg-rose-50/95 text-rose-900 border-rose-200/90 shadow-rose-900/10'
                  : 'bg-[var(--card-bg)] text-[var(--text)] border-[var(--primary)]/30'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs shrink-0 ${
                    isError
                      ? 'bg-rose-100 text-rose-600'
                      : isWarning
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-[var(--primary-light)] text-[var(--primary)]'
                  }`}
                >
                  {toast.icon ? (
                    <span className="text-sm shrink-0">{toast.icon}</span>
                  ) : isSuccess ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--primary)]" />
                  ) : isWarning ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  ) : isError ? (
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                  ) : (
                    <Info className="w-4 h-4 text-[var(--primary)]" />
                  )}
                </div>
                <span className="text-xs font-bold leading-snug truncate max-w-[240px] sm:max-w-[320px]">
                  {toast.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--primary)]/10 transition shrink-0 active:scale-90 cursor-pointer"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
