import React from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';

interface InstallAppBannerProps {
  showBanner: boolean;
  showGuide: boolean;
  isIos: boolean;
  hasNativePrompt: boolean;
  onInstall: () => void;
  onDismissBanner: () => void;
  onCloseGuide: () => void;
}

export const InstallAppBanner: React.FC<InstallAppBannerProps> = ({
  showBanner,
  showGuide,
  isIos,
  hasNativePrompt,
  onInstall,
  onDismissBanner,
  onCloseGuide,
}) => {
  return (
    <>
      {showBanner && (
        <div className="lg:hidden mx-3 mt-3 mb-1 rounded-2xl bg-[#1C1C1C] text-white px-3.5 py-3 shadow-lg border border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl brand-gradient flex items-center justify-center shrink-0 shadow-sm">
              <Smartphone className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold truncate">Install Ride Bhai Admin</p>
              <p className="text-[10px] text-white/70 truncate">Open as a full-screen app on your phone</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onInstall}
              className="px-3 py-1.5 rounded-xl bg-[#F15A24] text-white text-[11px] font-extrabold flex items-center gap-1 active-press"
            >
              <Download className="w-3.5 h-3.5" />
              Install
            </button>
            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss install banner"
              className="p-1.5 rounded-lg text-white/60 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[#EBE5D8] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/icon-192.png"
                  alt="Ride Bhai Admin"
                  className="w-12 h-12 rounded-2xl border border-[#EBE5D8]"
                />
                <div>
                  <h3 className="text-base font-extrabold text-[#1C1C1C]">Install Ride Bhai Admin</h3>
                  <p className="text-xs text-[#6B6B6B]">Add to your home screen for 1-tap access</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseGuide}
                className="p-1.5 rounded-xl bg-[#FAF6EE] text-[#6B6B6B]"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="space-y-2.5 text-xs text-[#1C1C1C] bg-[#FAF6EE] rounded-2xl p-4 border border-[#EBE5D8]">
                <li className="flex items-center gap-2.5 font-semibold">
                  <span className="w-5 h-5 rounded-full bg-[#F15A24] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">1</span>
                  <span>Tap the <Share className="inline w-3.5 h-3.5 text-[#F15A24] mx-0.5" /> <strong>Share</strong> button in Safari.</span>
                </li>
                <li className="flex items-center gap-2.5 font-semibold">
                  <span className="w-5 h-5 rounded-full bg-[#F15A24] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">2</span>
                  <span>Scroll and tap <PlusSquare className="inline w-3.5 h-3.5 text-[#F15A24] mx-0.5" /> <strong>Add to Home Screen</strong>.</span>
                </li>
                <li className="flex items-center gap-2.5 font-semibold">
                  <span className="w-5 h-5 rounded-full bg-[#F15A24] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">3</span>
                  <span>Tap <strong>Add</strong> — launch Ride Bhai Admin like a native app!</span>
                </li>
              </ol>
            ) : (
              <div className="space-y-2.5 text-xs text-[#1C1C1C] bg-[#FAF6EE] rounded-2xl p-4 border border-[#EBE5D8]">
                <p className="font-semibold">
                  {hasNativePrompt
                    ? 'Click Install in the browser prompt to add Ride Bhai Admin to your device.'
                    : 'Open your browser menu (⋮) and tap "Install app" or "Add to Home screen" to install Ride Bhai Admin.'}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={onCloseGuide}
              className="mt-4 w-full py-3 rounded-2xl brand-gradient text-white text-xs font-extrabold active-press"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
