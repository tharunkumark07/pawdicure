import React, { useState } from 'react';
import { Bell, BellRing, Check, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PushNotificationBannerProps {
  petName: string;
}

export function PushNotificationBanner({ petName }: PushNotificationBannerProps) {
  const {
    isPushEnabled,
    registerPushNotifications,
    triggerTestPushNotification,
  } = useApp();

  const [dismissed, setDismissed] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [testSent, setTestSent] = useState(false);

  const handleEnablePush = async () => {
    setIsRequesting(true);
    const success = await registerPushNotifications();
    setIsRequesting(false);
    if (success) {
      setTestSent(true);
      setTimeout(() => setTestSent(false), 4000);
    }
  };

  const handleSendSampleAlert = async () => {
    setTestSent(true);
    await triggerTestPushNotification();
    setTimeout(() => setTestSent(false), 3500);
  };

  if (dismissed || isPushEnabled) {
    return null;
  }

  return (
    <div className="mx-3 sm:mx-4 mt-2 mb-1 p-3.5 rounded-3xl bg-[var(--card-bg)]/90 backdrop-blur-md border border-[var(--card-border)] shadow-xs flex items-center justify-between gap-3 animate-in fade-in duration-200">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shadow-2xs shrink-0">
          <Bell className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h4 className="font-heading font-black text-xs text-[var(--text)] truncate">
            Enable Push Notifications
          </h4>
          <p className="text-[11px] text-[var(--text-muted)] truncate font-medium">
            Instant care alerts for {petName}'s meals, meds &amp; vaccines
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="px-2.5 py-1.5 text-[var(--text-muted)] hover:text-[var(--text)] text-xs font-bold transition rounded-xl hover:bg-[var(--primary)]/5"
        >
          Later
        </button>
        <button
          type="button"
          disabled={isRequesting}
          onClick={handleEnablePush}
          className="px-3.5 py-1.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-xs font-bold shadow-xs hover:scale-102 active:scale-98 transition cursor-pointer"
        >
          {isRequesting ? 'Enabling...' : 'Enable'}
        </button>
      </div>
    </div>
  );
}
