import React, { useMemo, useState } from 'react';
import {
  Bike,
  Bus,
  Car,
  Clock,
  Footprints,
  Info,
  MapPin,
  Navigation2,
  Route,
  Sparkles,
} from 'lucide-react';
import { buildDemoRoutes } from '../data/routesDemo';
import type { CityAirProfile, TravelMode } from '../types/aeris';

interface CleanerRoutesViewProps {
  air: CityAirProfile;
}

const TRAVEL_MODES: Array<{
  id: TravelMode;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'walking', label: 'Walking', icon: Footprints },
  { id: 'cycling', label: 'Cycling', icon: Bike },
  { id: 'public-transport', label: 'Public transport', icon: Bus },
  { id: 'car', label: 'Car', icon: Car },
];

export const CleanerRoutesView: React.FC<CleanerRoutesViewProps> = ({ air }) => {
  const [origin, setOrigin] = useState('Maple Square Home');
  const [destination, setDestination] = useState('Central Station / Office');
  const [mode, setMode] = useState<TravelMode>('cycling');
  const [selectedRouteId, setSelectedRouteId] = useState<'fastest' | 'less-traffic' | 'balanced'>('less-traffic');

  const routes = useMemo(
    () => buildDemoRoutes(origin, destination, mode),
    [origin, destination, mode]
  );

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || routes[1];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <Navigation2 className="h-3.5 w-3.5 text-[#8BAF95]" />
            Exposure-Aware Navigation
          </span>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#254334]">
            Cleaner Routes in {air.city}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#79847A] max-w-2xl">
            Compare routes by traffic proximity and breathing comfort—not just minutes saved.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#F9F0DD] px-3.5 py-1.5 text-xs font-semibold text-[#6E4E16] aeris-border">
          <Info className="h-3.5 w-3.5" />
          Demo route guidance · Live street sensors not connected
        </span>
      </div>

      {/* Controls + Interactive Map Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input + Route Comparison */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-white p-5 sm:p-6 aeris-border aeris-card-shadow space-y-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#79847A] mb-1">
                  Starting location
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8BAF95]" />
                  <input
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full rounded-xl bg-[#F7F7F1] py-2.5 pl-9 pr-3 text-sm text-[#26352C] aeris-border focus:outline-none focus:ring-2 focus:ring-[#8BAF95]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#79847A] mb-1">
                  Destination
                </label>
                <div className="relative">
                  <Route className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#254334]" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl bg-[#F7F7F1] py-2.5 pl-9 pr-3 text-sm text-[#26352C] aeris-border focus:outline-none focus:ring-2 focus:ring-[#8BAF95]"
                  />
                </div>
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#79847A] mb-2">
                Travel method
              </span>
              <div className="grid grid-cols-2 gap-2">
                {TRAVEL_MODES.map((m) => {
                  const Icon = m.icon;
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all aeris-border ${
                        active
                          ? 'bg-[#254334] text-white'
                          : 'bg-[#F7F7F1] text-[#26352C] hover:bg-[#E6F0E5]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Route Comparison Cards */}
          <div className="space-y-3">
            {routes.map((rt) => {
              const active = rt.id === selectedRouteId;
              return (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => setSelectedRouteId(rt.id)}
                  className={`w-full rounded-3xl p-5 text-left transition-all aeris-border ${
                    active
                      ? 'bg-white ring-2 ring-[#254334] aeris-card-shadow'
                      : 'bg-white/80 hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: rt.highlightColor }}
                        />
                        <span className="font-display text-sm font-bold text-[#254334]">
                          {rt.label}
                        </span>
                        {rt.recommended && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F0E5] px-2 py-0.5 text-[10px] font-semibold text-[#254334]">
                            <Sparkles className="h-2.5 w-2.5" />
                            Lower-traffic pick
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#79847A]">{rt.title}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 font-display text-sm font-bold text-[#254334] tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#8BAF95]" />
                        {rt.estimatedMinutes} min
                      </div>
                      <p className="text-[11px] text-[#79847A] tabular-nums">{rt.distanceKm} km</p>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs">
                    <p className="text-[#26352C]">
                      <strong className="font-semibold text-[#254334]">Traffic: </strong>
                      {rt.trafficCharacteristic}
                    </p>
                    <p className="text-[#79847A]">
                      <strong className="font-semibold text-[#26352C]">Exposure note: </strong>
                      {rt.exposureConsideration}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Clean Interactive Corridor Map */}
        <div className="lg:col-span-7 rounded-3xl bg-white p-5 sm:p-7 aeris-border aeris-card-shadow space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
                Interactive Corridor Preview (Demo)
              </span>
              <h2 className="font-display text-xl font-bold text-[#254334]">
                {selectedRoute.label} · {selectedRoute.estimatedMinutes} min ({selectedRoute.distanceKm} km)
              </h2>
            </div>
            <span className="rounded-full bg-[#E8F1F4] px-3 py-1 text-xs font-medium text-[#254334]">
              City background AQI: {air.aqi}
            </span>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-[#F7F7F1] aeris-border">
            <svg
              viewBox="0 0 600 290"
              className="w-full h-auto block"
              role="img"
              aria-label="Interactive demo route comparison map showing park belt, quiet lanes, and heavy traffic corridor"
            >
              {/* Soft greenbelt / park zones */}
              <path
                d="M 70 30 Q 220 12 370 42 T 530 58 L 530 112 Q 370 95 210 105 Q 110 112 70 72 Z"
                fill="#E6F0E5"
              />
              <circle cx="245" cy="72" r="24" fill="#D5E5AD" fillOpacity="0.65" />
              <text x="208" y="42" fontSize="10" fill="#254334" fontWeight="600" opacity="0.75">
                Greenbelt & Quiet Lanes
              </text>

              {/* Street grid subtly drawn */}
              <g stroke="#26352C" strokeOpacity="0.07" strokeWidth="1.2">
                <line x1="0" y1="85" x2="600" y2="85" />
                <line x1="0" y1="150" x2="600" y2="150" />
                <line x1="0" y1="215" x2="600" y2="215" />
                <line x1="130" y1="0" x2="130" y2="290" />
                <line x1="300" y1="0" x2="300" y2="290" />
                <line x1="460" y1="0" x2="460" y2="290" />
              </g>

              {/* High-traffic arterial zone indicator */}
              <path
                d="M 30 225 C 150 212, 260 202, 345 156 C 415 120, 495 95, 575 78"
                fill="none"
                stroke="#D98978"
                strokeOpacity="0.2"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <text x="240" y="216" fontSize="10" fill="#7A3426" fontWeight="600" opacity="0.85">
                Congested Ring Road (demo traffic zone)
              </text>

              {/* All routes rendered interactively */}
              {routes.map((rt) => {
                const isSelected = rt.id === selectedRouteId;
                return (
                  <g
                    key={rt.id}
                    onClick={() => setSelectedRouteId(rt.id)}
                    className="cursor-pointer"
                  >
                    <path
                      d={rt.pathCoords}
                      fill="none"
                      stroke={rt.highlightColor}
                      strokeWidth={isSelected ? 6.5 : 3.5}
                      strokeOpacity={isSelected ? 1 : 0.42}
                      strokeDasharray={rt.id === 'balanced' && !isSelected ? '6 5' : undefined}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Origin & Destination Markers */}
              <g transform="translate(42, 215)">
                <circle r="10" fill="#254334" />
                <circle r="4" fill="#F7F7F1" />
                <text x="14" y="20" fontSize="11" fill="#254334" fontWeight="700">
                  Start: {origin.slice(0, 18) || 'Origin'}
                </text>
              </g>

              <g transform="translate(558, 76)">
                <circle r="10" fill="#8BAF95" stroke="#254334" strokeWidth="2.5" />
                <text x="10" y="-16" textAnchor="end" fontSize="11" fill="#254334" fontWeight="700">
                  Goal: {destination.slice(0, 20) || 'Destination'}
                </text>
              </g>
            </svg>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 border-t border-[#26352C]/8 bg-white/90 px-4 py-2.5 text-[11px] text-[#79847A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#8BAF95]" />
                Route B: Less traffic
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E9C98A]" />
                Route C: Balanced
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D98978]" />
                Route A: Fastest / busier corridor
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F7F7F1] p-4 space-y-2">
            <p className="text-sm font-medium text-[#254334]">{selectedRoute.guidanceNote}</p>
            <p className="text-xs leading-relaxed text-[#79847A]">
              <strong>Honest disclosure:</strong> Live street-by-street pollution sensors are not integrated in this view, so AERIS does not invent route-specific AQI numbers. Instead, it illustrates how stepping off major arterial roads generally lowers direct exhaust exposure—especially when walking or cycling.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
