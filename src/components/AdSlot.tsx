import React, { useEffect, useRef } from 'react';
import { isToolHiddenFromCrawlers } from '../config/crawlerVisibility';

export type AdSlotPosition = 'top' | 'middle' | 'bottom' | 'sidebar';

interface AdSlotProps {
  position: AdSlotPosition;
  className?: string;
  slotId?: string;
  adClient?: string;
}

declare global {
  interface Window {
    adsbygoogle?: any[];
    ADSENSE_CLIENT_ID?: string;
  }
}

export const AdSlot: React.FC<AdSlotProps> = ({
  position,
  className = '',
  slotId = 'default',
  adClient,
}) => {
  const adRef = useRef<HTMLModElement>(null);
  const isPushed = useRef(false);

  const effectiveClient = 
    adClient || 
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADSENSE_CLIENT_ID) || 
    (typeof window !== 'undefined' ? window.ADSENSE_CLIENT_ID : undefined);

  useEffect(() => {
    if (effectiveClient && !isPushed.current && adRef.current) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        isPushed.current = true;
      } catch (e) {
        // Suppress AdSense duplicate push errors
      }
    }
  }, [effectiveClient]);

  // Dimensions based on Google AdSense IAB standard specifications
  const getContainerStyle = () => {
    switch (position) {
      case 'top':
        return 'min-h-[90px] max-w-4xl mx-auto';
      case 'middle':
        return 'min-h-[140px] max-w-3xl mx-auto';
      case 'bottom':
        return 'min-h-[100px] max-w-4xl mx-auto';
      case 'sidebar':
        return 'min-h-[250px] w-full max-w-[300px] mx-auto';
    }
  };

  const isHiddenToolPage =
    typeof window !== 'undefined' && isToolHiddenFromCrawlers(window.location.pathname);

  if (!effectiveClient || isHiddenToolPage) {
    return null;
  }

  return (
    <aside 
      aria-label="Advertisement"
      className={`my-6 w-full ${getContainerStyle()} ${className}`}
    >
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3 sm:p-4 flex flex-col items-center justify-center text-center transition-all overflow-hidden">
        <div className="flex items-center gap-1.5 mb-2 select-none">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">
            Advertisement
          </span>
        </div>

        <div className="w-full flex items-center justify-center overflow-hidden">
          <ins
            ref={adRef}
            className="adsbygoogle"
            style={{ display: 'block', width: '100%' }}
            data-ad-client={effectiveClient}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      </div>
    </aside>
  );
};
