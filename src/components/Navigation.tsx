import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarClock,
  ChevronDown,
  Home,
  Leaf,
  MapPin,
  MessageCircleHeart,
  Navigation2,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { CityAirProfile, NavTab } from '../types/aeris';

interface NavigationProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  air: CityAirProfile;
  unreadNotifications: number;
  onOpenLocation: () => void;
  onOpenNotifications: () => void;
  onOpenPreferences: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  mobileLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'today', label: 'Today', mobileLabel: 'Today', icon: Sun },
  { id: 'routine', label: 'My Routine', mobileLabel: 'Routine', icon: CalendarClock },
  { id: 'indoor', label: 'Indoor Air', mobileLabel: 'Indoor', icon: Home },
  { id: 'routes', label: 'Cleaner Routes', mobileLabel: 'Routes', icon: Navigation2 },
  { id: 'impact', label: 'Impact', mobileLabel: 'Impact', icon: Leaf },
  { id: 'ask', label: 'Ask AERIS', mobileLabel: 'Ask', icon: MessageCircleHeart },
];

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  air,
  unreadNotifications,
  onOpenLocation,
  onOpenNotifications,
  onOpenPreferences,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const dateTimeString = now.toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#26352C]/8 bg-[#F7F7F1]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand + Location Switcher */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('today')}
              className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#254334] rounded-xl"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#254334] text-[#F7F7F1] shadow-sm transition-transform group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 14c3.5-5 8-7 16-7-1 8-4.5 12-11.5 12A6.5 6.5 0 0 1 4 14Z" />
                  <path d="M8 15c2.5-1.5 5-3.2 8-6" strokeLinecap="round" />
                </svg>
              </span>
              <span className="flex flex-col text-left">
                <span className="font-display text-base font-extrabold tracking-tight text-[#254334] leading-none">
                  AERIS
                </span>
                <span className="hidden sm:inline text-[10px] font-medium tracking-wide text-[#79847A] mt-0.5">
                  Breathe with awareness
                </span>
              </span>
            </button>

            <div className="h-5 w-px bg-[#26352C]/10 hidden sm:block" />

            <button
              type="button"
              onClick={onOpenLocation}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-[#26352C] aeris-border shadow-2xs hover:bg-[#E6F0E5]/60 transition-colors min-w-0"
              title="Switch city or air data source"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8BAF95]" />
              <span className="truncate max-w-[115px] sm:max-w-[175px]">{air.city}</span>
              <span
                className={`hidden md:inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  air.dataMode === 'demo'
                    ? 'bg-[#F9F0DD] text-[#6E4E16]'
                    : 'bg-[#E6F0E5] text-[#254334]'
                }`}
              >
                {air.dataMode === 'demo' ? 'Demo' : 'Live'}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#79847A]" />
            </button>
          </div>

          {/* Desktop Floating Nav Pills */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 rounded-full bg-white/90 p-1 aeris-border shadow-xs"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#254334] text-[#F7F7F1] shadow-xs'
                      : 'text-[#79847A] hover:text-[#254334] hover:bg-[#F7F7F1]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden xl:inline text-xs text-[#79847A] tabular-nums mr-1">
              {dateTimeString}
            </span>

            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Open notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#26352C] aeris-border hover:bg-[#E6F0E5]/60 transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-[#D98978]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenPreferences}
              aria-label="Profile and preferences"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-[#254334] aeris-border hover:bg-[#E6F0E5]/60 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Preferences</span>
            </button>
          </div>
        </div>

        {/* Tablet Secondary Horizontal Nav */}
        <nav
          aria-label="Tablet navigation"
          className="hidden md:flex lg:hidden items-center justify-center gap-1.5 border-t border-[#26352C]/6 bg-[#F7F7F1]/90 px-4 py-2 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#254334] text-[#F7F7F1]'
                    : 'bg-white text-[#79847A] aeris-border hover:text-[#254334]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-[#26352C]/10 bg-white/95 backdrop-blur-md px-1 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-6 gap-0.5 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 px-1 text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-[#254334] bg-[#E6F0E5]' : 'text-[#79847A]'
                }`}
              >
                <Icon className={`h-4 w-4 mb-0.5 ${isActive ? 'text-[#254334]' : 'text-[#79847A]'}`} />
                <span className="truncate max-w-full">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
