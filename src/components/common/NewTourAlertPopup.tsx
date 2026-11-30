import React, { useEffect } from 'react';
import { X, MapPin } from 'lucide-react';
import { playTunTun } from '../../lib/sound';
import type { TourAlert } from '../../hooks/useNewTourAlerts';

interface NewTourAlertPopupProps {
  alert: TourAlert;
  onDismiss: () => void;
  onView: () => void;
}

const AUTO_DISMISS_MS = 7000;

export const NewTourAlertPopup: React.FC<NewTourAlertPopupProps> = ({ alert, onDismiss, onView }) => {
  useEffect(() => {
    playTunTun();
    const timer = window.setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alert.id]);

  return (
    <div className="w-full animate-slide-in-right">
      <div className="relative bg-white rounded-3xl shadow-2xl border-2 border-brand-500 overflow-hidden">
        <div className="relative p-4 flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-brand-100 flex items-center justify-center flex-shrink-0 animate-ring-pulse">
            <MapPin className="w-5 h-5 text-brand-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand-600">New tour posted</p>
            <h4 className="text-sm font-black text-[#1C1C1C] mt-0.5 truncate">
              {alert.fromCity} → {alert.toCity}
            </h4>
            <p className="text-[11px] text-[#6B6B6B] mt-0.5 truncate">
              {alert.postedBy ? `by ${alert.postedBy}` : 'by a partner'}
              {alert.postedPhone ? ` · +91 ${alert.postedPhone}` : ''}
            </p>
            <button
              type="button"
              onClick={onView}
              className="mt-2 px-3 py-1.5 rounded-full bg-brand-500 text-white text-[11px] font-extrabold hover:bg-brand-600"
            >
              Open tour
            </button>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="w-7 h-7 rounded-full bg-surface-bg flex items-center justify-center text-[#6B6B6B] shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="h-1 bg-brand-100">
          <div
            className="h-full bg-brand-500 animate-shrink-bar"
            style={{ animationDuration: `${AUTO_DISMISS_MS}ms` }}
          />
        </div>
      </div>
    </div>
  );
};
