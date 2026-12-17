import { Bell, Flame, ShieldAlert, Check, X } from 'lucide-react';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: 'home' | 'feed' | 'health' | 'bond' | 'rewards') => void;
}

export function NotificationsModal({
  isOpen,
  onClose,
  onNavigate,
}: NotificationsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-[var(--card-bg)] backdrop-blur-xl rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[var(--card-border)] z-10 max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-heading font-black text-base text-[var(--text)]">
              Notifications &amp; Alerts
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--background-alt)] hover:bg-[var(--primary)]/10 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {/* Notification 1 */}
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex items-start gap-3">
            <span className="p-2 rounded-xl bg-amber-500 text-white shadow-2xs shrink-0 mt-0.5">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <div className="flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-[var(--text)]">
                  DHPP Booster Due Soon
                </span>
                <span className="text-[10px] text-[var(--text-muted)] opacity-70">2h ago</span>
              </div>
              <p className="text-[var(--text-muted)] mt-1 leading-relaxed font-medium">
                Vaccine booster recommended within the next 14 days at clinic.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('health');
                }}
                className="mt-2.5 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-[11px] shadow-2xs transition cursor-pointer"
              >
                Schedule Visit
              </button>
            </div>
          </div>

          {/* Notification 2 */}
          <div className="p-3.5 bg-[var(--card-bg)]/80 backdrop-blur-sm border border-[var(--card-border)] rounded-2xl flex items-start gap-3 shadow-xs">
            <span className="p-2 rounded-xl bg-[var(--primary)] text-white shadow-2xs shrink-0 mt-0.5">
              <Flame className="w-4 h-4 fill-white" />
            </span>
            <div className="flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-black text-[var(--text)]">
                  Streak Bonus Unlocked! 🔥
                </span>
                <span className="text-[10px] text-[var(--text-muted)] opacity-70">Yesterday</span>
              </div>
              <p className="text-[var(--text-muted)] mt-1 leading-relaxed font-medium">
                Continuous days of balanced care reached! Paw Points multiplier active.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
