import React from 'react';
import { BookOpen, Mic, QrCode, Sprout, TrendingUp } from 'lucide-react';
import type { BottomNavTab, LanguageCode } from '../types/vaani';

interface BottomNavProps {
  activeTab: BottomNavTab;
  language: LanguageCode;
  unreadHarvestCount: number;
  onSelectTab: (tab: BottomNavTab) => void;
}

const BOTTOM_TAB_LABELS: Record<LanguageCode, Record<BottomNavTab, string>> = {
  'en-IN': {
    vaani: 'Vaani',
    markets: 'Markets',
    ledger: 'Ledger',
    bill_qr: 'Bill & QR',
    harvest: 'Harvest',
  },
  'kn-IN': {
    vaani: 'ವಾಣಿ',
    markets: 'ಮಾರುಕಟ್ಟೆ',
    ledger: 'ಲೆಡ್ಜರ್',
    bill_qr: 'ಬಿಲ್ & QR',
    harvest: 'ಕೊಯ್ಲು',
  },
  kanglish: {
    vaani: 'Vaani',
    markets: 'Markets',
    ledger: 'Ledger',
    bill_qr: 'Bill & QR',
    harvest: 'Harvest',
  },
  'ta-IN': {
    vaani: 'வாணி',
    markets: 'சந்தை',
    ledger: 'கணக்கு',
    bill_qr: 'பில் & QR',
    harvest: 'அறுவடை',
  },
  'te-IN': {
    vaani: 'వాణి',
    markets: 'మార్కెట్',
    ledger: 'లెడ్జర్',
    bill_qr: 'బిల్ & QR',
    harvest: 'కోత',
  },
  'ml-IN': {
    vaani: 'വാണി',
    markets: 'വിപണി',
    ledger: 'ലെഡ്ജർ',
    bill_qr: 'ബിൽ & QR',
    harvest: 'വിളവെടുപ്പ്',
  },
  'hi-IN': {
    vaani: 'वाणी',
    markets: 'बाज़ार',
    ledger: 'लेजर',
    bill_qr: 'बिल & QR',
    harvest: 'कटाई',
  },
};

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  language,
  unreadHarvestCount,
  onSelectTab,
}) => {
  const labels = BOTTOM_TAB_LABELS[language];

  const items: Array<{ id: BottomNavTab; icon: React.ReactNode; badge?: number }> = [
    { id: 'vaani', icon: <Mic className="h-5 w-5" /> },
    { id: 'markets', icon: <TrendingUp className="h-5 w-5" /> },
    { id: 'ledger', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'bill_qr', icon: <QrCode className="h-5 w-5" /> },
    {
      id: 'harvest',
      icon: <Sprout className="h-5 w-5" />,
      badge: unreadHarvestCount > 0 ? unreadHarvestCount : undefined,
    },
  ];

  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-lg print:hidden"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-5 px-2 py-1.5 sm:max-w-3xl">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="group flex flex-col items-center justify-center gap-0.5 py-1 transition-colors cursor-pointer"
            >
              <span
                className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-all ${
                  isActive
                    ? 'bg-[#0F5132] text-white shadow-xs'
                    : 'text-slate-600 group-hover:bg-emerald-50 group-hover:text-[#0F5132]'
                }`}
              >
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white">
                    {item.badge}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] font-bold ${
                  isActive ? 'text-[#0F5132]' : 'text-slate-600'
                }`}
              >
                {labels[item.id]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
