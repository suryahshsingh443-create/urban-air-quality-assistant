import React, { useEffect } from 'react';
import { BellRing, CheckCheck, Clock, Sparkles, TrendingDown, X } from 'lucide-react';
import type { NotificationItem, NotificationPreference } from '../types/aeris';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  prefs: NotificationPreference;
  onTogglePref: (key: keyof NotificationPreference) => void;
  onMarkAllRead: () => void;
}

const PREF_LABELS: Array<{ key: keyof NotificationPreference; label: string }> = [
  { key: 'worseningAlerts', label: 'Air quality worsening alerts' },
  { key: 'cleanWindowAlerts', label: 'Cleaner outdoor window notices' },
  { key: 'routineAdjustments', label: 'Routine adjustment suggestions' },
  { key: 'preLeaveCheck', label: 'Pre-departure air check reminder' },
  { key: 'weeklySummary', label: 'Weekly lifestyle summary' },
];

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  prefs,
  onTogglePref,
  onMarkAllRead,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-[#254334]/25 backdrop-blur-xs"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Environmental alerts and notification settings"
        className="flex h-full w-full max-w-md flex-col bg-[#F7F7F1] p-6 shadow-2xl border-l border-[#26352C]/10 overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
              Smart Alerts
            </span>
            <h2 className="font-display text-xl font-bold text-[#254334]">
              Quiet environmental updates
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="rounded-full bg-white p-2 text-[#79847A] aeris-border hover:text-[#254334]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-[#79847A]">
            Only meaningful shifts—never noisy alarms.
          </p>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#254334] hover:underline"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl p-4 aeris-border transition-colors ${
                n.read ? 'bg-white/70' : 'bg-white ring-1 ring-[#8BAF95]/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#254334]">
                  {n.type === 'window' ? (
                    <TrendingDown className="h-3.5 w-3.5 text-[#8BAF95]" />
                  ) : n.type === 'routine' ? (
                    <Clock className="h-3.5 w-3.5 text-[#254334]" />
                  ) : (
                    <BellRing className="h-3.5 w-3.5 text-[#D98978]" />
                  )}
                  {n.title}
                </span>
                <span className="text-[11px] text-[#79847A]">{n.timeLabel}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#26352C]">{n.message}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 rounded-2xl bg-white p-4 aeris-border">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#79847A] mb-3">
            <Sparkles className="h-3.5 w-3.5 text-[#8BAF95]" />
            Alert preferences
          </div>
          <div className="space-y-3">
            {PREF_LABELS.map((item) => {
              const enabled = prefs[item.key];
              return (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium text-[#26352C]"
                >
                  <span>{item.label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onTogglePref(item.key)}
                    className={`relative h-5 w-9 rounded-full transition-colors ${
                      enabled ? 'bg-[#254334]' : 'bg-[#D6DCD4]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                        enabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
