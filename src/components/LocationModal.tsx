import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Compass,
  Database,
  Loader2,
  MapPin,
  Radio,
  Search,
  X,
} from 'lucide-react';
import {
  CITY_PRESETS,
  type GeocodeResult,
  searchCities,
} from '../services/airQualityService';
import type { CityAirProfile, DataSourceMode } from '../types/aeris';
import { getAqiMeta } from '../utils/aqi';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAir: CityAirProfile;
  preferredMode: DataSourceMode;
  onChangeMode: (mode: DataSourceMode) => void;
  onSelectPreset: (presetId: string) => void;
  onSelectCustomLocation: (loc: {
    city: string;
    region: string;
    country: string;
    latitude: number;
    longitude: number;
  }) => void;
  onUseGeolocation: () => Promise<void>;
  isLoading: boolean;
  locationError: string | null;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  currentAir,
  preferredMode,
  onChangeMode,
  onSelectPreset,
  onSelectCustomLocation,
  onUseGeolocation,
  isLoading,
  locationError,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const found = await searchCities(query);
      setResults(found);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#254334]/35 p-4 backdrop-blur-xs"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
        className="w-full max-w-xl rounded-3xl bg-[#F7F7F1] p-6 sm:p-7 shadow-2xl aeris-border max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
              Location & Data Source
            </span>
            <h2 id="location-modal-title" className="mt-1 font-display text-2xl font-bold text-[#254334]">
              Choose your city
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location modal"
            className="rounded-full bg-white p-2 text-[#79847A] aeris-border hover:text-[#254334]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Data source toggle */}
        <div className="mt-5 rounded-2xl bg-white p-4 aeris-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#254334]">Air quality data mode</p>
              <p className="text-xs text-[#79847A] mt-0.5">
                Live uses Open-Meteo regional air API; Demo uses curated winter smog & clean-air sample profiles.
              </p>
            </div>
            <div className="inline-flex rounded-full bg-[#F7F7F1] p-1 aeris-border">
              <button
                type="button"
                onClick={() => onChangeMode('live')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  preferredMode === 'live'
                    ? 'bg-[#254334] text-white'
                    : 'text-[#79847A] hover:text-[#254334]'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                Live API
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('demo')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  preferredMode === 'demo'
                    ? 'bg-[#254334] text-white'
                    : 'text-[#79847A] hover:text-[#254334]'
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                Demo Data
              </button>
            </div>
          </div>
        </div>

        {/* Geolocation with explicit privacy notice */}
        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl bg-[#E8F1F4]/75 p-4 aeris-border">
          <div className="text-xs text-[#26352C]">
            <p className="font-semibold text-[#254334]">Use my current location</p>
            <p className="text-[#79847A] mt-0.5">
              AERIS only requests browser location when you click this button and never stores coordinates on a server.
            </p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={onUseGeolocation}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#254334] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d3529] disabled:opacity-60 transition-colors"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Compass className="h-3.5 w-3.5" />
            )}
            Use my location
          </button>
        </div>

        {locationError && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-[#F9E9E4] p-3 text-xs text-[#7A3426]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{locationError}</span>
          </div>
        )}

        {/* City Search */}
        <form onSubmit={handleSearch} className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#79847A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any city (e.g., Tokyo, Delhi, Seattle)..."
              className="w-full rounded-2xl bg-white py-2.5 pl-10 pr-4 text-sm text-[#26352C] placeholder:text-[#79847A] aeris-border focus:outline-none focus:ring-2 focus:ring-[#8BAF95]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="rounded-2xl bg-[#254334] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1c3327] disabled:opacity-60"
          >
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>

        {results.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#79847A]">
              Search results
            </p>
            {results.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onSelectCustomLocation({
                    city: r.name,
                    region: r.admin1 || r.country,
                    country: r.country,
                    latitude: r.latitude,
                    longitude: r.longitude,
                  });
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-2xl bg-white px-4 py-2.5 text-left text-sm hover:bg-[#E6F0E5]/60 aeris-border transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-medium text-[#254334]">
                  <MapPin className="h-3.5 w-3.5 text-[#8BAF95]" />
                  {r.name}
                  <span className="text-xs font-normal text-[#79847A]">
                    {[r.admin1, r.country].filter(Boolean).join(', ')}
                  </span>
                </span>
                <span className="text-xs font-semibold text-[#254334]">Select →</span>
              </button>
            ))}
          </div>
        )}

        {/* Quick Preset Cities (great for comparing smog vs clean conditions) */}
        <div className="mt-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A] mb-2.5">
            Featured sample & comparison cities
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CITY_PRESETS.map((preset) => {
              const meta = getAqiMeta(preset.demoProfile.aqi);
              const isSelected = currentAir.city === preset.city;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset.id);
                    onClose();
                  }}
                  className={`flex items-center justify-between rounded-2xl p-3.5 text-left transition-all aeris-border ${
                    isSelected
                      ? 'bg-[#E6F0E5] ring-1 ring-[#254334]'
                      : 'bg-white hover:bg-[#E6F0E5]/45'
                  }`}
                >
                  <div>
                    <p className="font-display text-sm font-bold text-[#254334]">{preset.city}</p>
                    <p className="text-xs text-[#79847A]">{preset.country}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums"
                      style={{ backgroundColor: meta.softBgHex, color: meta.badgeTextHex }}
                    >
                      {preferredMode === 'demo' ? `AQI ${preset.demoProfile.aqi}` : meta.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
