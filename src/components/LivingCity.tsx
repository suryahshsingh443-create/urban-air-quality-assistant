import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Car, Home, Info, Trees, Wind } from 'lucide-react';
import type { CityAirProfile } from '../types/aeris';
import { getAqiMeta, getAqiSeverity } from '../utils/aqi';

interface LivingCityProps {
  air: CityAirProfile;
}

type CityZoneId = 'arterial' | 'park' | 'neighborhood' | 'home';

interface ZoneMeta {
  id: CityZoneId;
  label: string;
  tag: string;
  icon: React.FC<{ className?: string }>;
  summary: (air: CityAirProfile) => string;
  guidance: (air: CityAirProfile) => string;
  contextNote: string;
}

const CITY_ZONES: ZoneMeta[] = [
  {
    id: 'arterial',
    label: 'Main Traffic Road',
    tag: 'Roadside Corridor',
    icon: Car,
    summary: (air) =>
      `Even when ${air.city} reads AQI ${air.aqi} citywide, direct tailpipe plumes and brake dust stay most concentrated beside multi-lane traffic.`,
    guidance: (air) =>
      getAqiSeverity(air.aqi) === 'good'
        ? 'Conditions are clear today; still step back a couple meters from idling buses while waiting at crossings.'
        : 'Keep car air on recirculate in slow traffic, or shift walking/cycling one or two quiet blocks away from this corridor.',
    contextNote: 'General urban dispersion principle — no street-level sensor installed here.',
  },
  {
    id: 'park',
    label: 'Greenbelt & Trees',
    tag: 'Calmer Micro-Route',
    icon: Trees,
    summary: (air) =>
      `Tree-lined lanes and parks set back from highways do not eliminate regional haze (AQI ${air.aqi}), but they avoid direct tailpipe exhaust spikes.`,
    guidance: (air) =>
      getAqiSeverity(air.aqi) === 'good' || getAqiSeverity(air.aqi) === 'moderate'
        ? 'Ideal spot for relaxed walks, kids’ outdoor play, and calmer active commutes today.'
        : 'Better than busy avenues for brief errands, though strenuous running should still move indoors or wait for a cleaner hour.',
    contextNote: 'Trees help buffer roadside gusts, though regional PM2.5 still drifts across neighborhoods.',
  },
  {
    id: 'neighborhood',
    label: 'Schools & Civic Block',
    tag: 'Community Zone',
    icon: Building2,
    summary: (air) =>
      `Shared community spaces around schools and shops reflect ${air.city}’s regional background (${air.pm25} µg/m³ PM2.5) plus drop-off traffic.`,
    guidance: (air) =>
      getAqiSeverity(air.aqi) === 'good'
        ? 'Great day for outdoor school sports and walking drop-offs.'
        : 'Park two blocks away instead of idling at the gate, and keep vigorous outdoor drills lighter during hazy hours.',
    contextNote: 'Based on regional city data; localized gate traffic varies by hour.',
  },
  {
    id: 'home',
    label: 'Home & Indoor Refuge',
    tag: 'Protected Space',
    icon: Home,
    summary: (air) =>
      `Your indoor space can feel noticeably fresher than AQI ${air.aqi} outside when cooking fumes, incense, and street drafts are managed.`,
    guidance: (air) =>
      getAqiSeverity(air.aqi) === 'good'
        ? 'Open opposite windows for 15–20 minutes to refresh indoor rooms with clean outdoor air.'
        : 'Keep street-facing windows closed during peak haze, switch on outdoor-venting kitchen exhaust, and damp-dust surfaces.',
    contextNote: 'Indoor air depends heavily on cooking, ventilation, and indoor combustion habits.',
  },
];

export const LivingCity: React.FC<LivingCityProps> = ({ air }) => {
  const [selectedZone, setSelectedZone] = useState<CityZoneId>('park');
  const [showAirflowOverlay, setShowAirflowOverlay] = useState(true);

  const meta = getAqiMeta(air.aqi);
  const sev = getAqiSeverity(air.aqi);
  const zone = CITY_ZONES.find((z) => z.id === selectedZone) || CITY_ZONES[1];
  const ZoneIcon = zone.icon;

  // Haze opacity subtly scales with regional AQI (never overwhelming, always warm light theme)
  const hazeOpacity =
    sev === 'good'
      ? 0.08
      : sev === 'moderate'
      ? 0.16
      : sev === 'sensitive'
      ? 0.28
      : sev === 'unhealthy'
      ? 0.38
      : 0.48;

  const particleCount =
    sev === 'good' ? 8 : sev === 'moderate' ? 14 : sev === 'sensitive' ? 22 : 30;

  return (
    <section aria-labelledby="living-city-heading" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <Building2 className="h-3.5 w-3.5 text-[#8BAF95]" />
            The Living City
          </span>
          <h2
            id="living-city-heading"
            className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#254334]"
          >
            How {air.city}’s air moves around you
          </h2>
          <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
            Click any district in this miniature isometric city to see how citywide conditions (AQI {air.aqi}) translate across roads, parks, schools, and home.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAirflowOverlay((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors aeris-border ${
              showAirflowOverlay
                ? 'bg-[#254334] text-white'
                : 'bg-white text-[#26352C] hover:bg-[#E6F0E5]'
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            {showAirflowOverlay ? 'Particles & dispersion: On' : 'Particles & dispersion: Off'}
          </button>
          <span className="rounded-full bg-white px-3 py-2 text-xs font-medium text-[#79847A] aeris-border">
            {air.dataMode === 'demo' ? 'Demo city data' : 'Live regional AQI'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Isometric Miniature City SVG */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-white p-4 sm:p-6 aeris-border aeris-card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#79847A]">
            <span>Tap a neighborhood block to inspect guidance</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#254334]">
              <Wind className="h-3.5 w-3.5 text-[#8BAF95]" />
              {typeof air.windKmh === 'number' ? `Wind ${air.windKmh} km/h` : 'Wind reading unavailable'}
            </span>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-[#F7F7F1] aeris-border">
            <svg
              viewBox="0 0 640 380"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Interactive isometric miniature city showing road traffic, leafy park, school block, and residential home"
            >
              <defs>
                <linearGradient id="isoSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E8F1F4" />
                  <stop offset="65%" stopColor="#F7F7F1" />
                  <stop offset="100%" stopColor={meta.softBgHex} />
                </linearGradient>
                <linearGradient id="hazeVeil" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor={meta.ringColor} stopOpacity={hazeOpacity} />
                  <stop offset="100%" stopColor={meta.ringColor} stopOpacity="0" />
                </linearGradient>
              </defs>

              <rect width="640" height="380" fill="url(#isoSky)" />

              {/* Isometric City Base Diamond Platform */}
              <polygon
                points="320,86 585,205 320,332 55,205"
                fill="#EFEFE6"
                stroke="#254334"
                strokeOpacity="0.12"
                strokeWidth="1.5"
              />
              {/* Base slab thickness */}
              <polygon points="55,205 320,332 320,348 55,221" fill="#DDE2D8" />
              <polygon points="585,205 320,332 320,348 585,221" fill="#CFD7CA" />

              {/* ZONE 1: GREENBELT & PARK (Top/Center-Left quadrant) */}
              <g
                onClick={() => setSelectedZone('park')}
                className="cursor-pointer group"
                tabIndex={0}
                role="button"
                aria-label="Select Greenbelt and Trees district"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedZone('park');
                }}
              >
                <polygon
                  points="320,104 438,158 320,214 202,158"
                  fill={selectedZone === 'park' ? '#D5E5AD' : '#E6F0E5'}
                  stroke={selectedZone === 'park' ? '#254334' : '#8BAF95'}
                  strokeWidth={selectedZone === 'park' ? '2.5' : '1.2'}
                  className="transition-colors"
                />
                {/* Winding park path */}
                <path
                  d="M 245 158 Q 315 140 388 164"
                  fill="none"
                  stroke="#F7F7F1"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {/* Isometric Trees */}
                {[
                  { x: 268, y: 142, s: 1 },
                  { x: 312, y: 126, s: 1.15 },
                  { x: 356, y: 145, s: 0.95 },
                  { x: 295, y: 174, s: 1.05 },
                  { x: 344, y: 180, s: 0.9 },
                ].map((t, idx) => (
                  <g key={idx} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
                    <rect x="-2" y="2" width="4" height="10" rx="1" fill="#79847A" />
                    <ellipse cx="0" cy="-4" rx="11" ry="9" fill="#8BAF95" />
                    <ellipse cx="-2" cy="-7" rx="8" ry="6" fill="#254334" fillOpacity="0.22" />
                  </g>
                ))}
              </g>

              {/* ZONE 2: MAIN TRAFFIC ROAD (Front-left diagonal corridor) */}
              <g
                onClick={() => setSelectedZone('arterial')}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label="Select Main Traffic Road district"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedZone('arterial');
                }}
              >
                <polygon
                  points="100,202 320,308 355,290 135,184"
                  fill={selectedZone === 'arterial' ? '#D98978' : '#C9CDC5'}
                  fillOpacity={selectedZone === 'arterial' ? 0.45 : 0.9}
                  stroke={selectedZone === 'arterial' ? '#7A3426' : '#79847A'}
                  strokeWidth={selectedZone === 'arterial' ? '2.5' : '1'}
                />
                {/* Dashed road centerline */}
                <line
                  x1="126"
                  y1="196"
                  x2="332"
                  y2="296"
                  stroke="#F7F7F1"
                  strokeWidth="2"
                  strokeDasharray="7 7"
                />
                {/* Minimal isometric vehicles */}
                <g transform="translate(178, 212)">
                  <polygon points="0,4 16,-4 24,0 8,8" fill="#254334" />
                  <polygon points="0,4 8,8 8,13 0,9" fill="#1C3327" />
                  <polygon points="8,8 24,0 24,5 8,13" fill="#79847A" />
                </g>
                <g transform="translate(245, 245)">
                  <polygon points="0,4 18,-5 27,0 9,9" fill="#D98978" />
                  <polygon points="0,4 9,9 9,14 0,9" fill="#B56656" />
                  <polygon points="9,9 27,0 27,5 9,14" fill="#E9C98A" />
                </g>
              </g>

              {/* ZONE 3: SCHOOLS & CIVIC BLOCK (Right quadrant) */}
              <g
                onClick={() => setSelectedZone('neighborhood')}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label="Select Schools and Civic Block district"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedZone('neighborhood');
                }}
              >
                <polygon
                  points="448,162 558,212 448,266 338,212"
                  fill={selectedZone === 'neighborhood' ? '#E8F1F4' : '#F4F5EE'}
                  stroke={selectedZone === 'neighborhood' ? '#254334' : '#8BAF95'}
                  strokeWidth={selectedZone === 'neighborhood' ? '2.5' : '1'}
                />
                {/* Tall Civic / Office Prism */}
                <g transform="translate(450, 165)">
                  <polygon points="0,-42 30,-28 0,-14 -30,-28" fill="#FFFFFF" stroke="#254334" strokeOpacity="0.2" />
                  <polygon points="-30,-28 0,-14 0,36 -30,22" fill="#E8F1F4" stroke="#254334" strokeOpacity="0.16" />
                  <polygon points="0,-14 30,-28 30,22 0,36" fill="#D3E1E6" stroke="#254334" strokeOpacity="0.16" />
                  {/* Clean architectural window slits */}
                  <line x1="-22" y1="-12" x2="-6" y2="-4" stroke="#8BAF95" strokeWidth="2.2" />
                  <line x1="-22" y1="0" x2="-6" y2="8" stroke="#8BAF95" strokeWidth="2.2" />
                  <line x1="-22" y1="12" x2="-6" y2="20" stroke="#8BAF95" strokeWidth="2.2" />
                </g>
                {/* Low School Building */}
                <g transform="translate(392, 208)">
                  <polygon points="0,-16 24,-5 0,6 -24,-5" fill="#E9C98A" />
                  <polygon points="-24,-5 0,6 0,24 -24,13" fill="#FFFFFF" stroke="#254334" strokeOpacity="0.18" />
                  <polygon points="0,6 24,-5 24,13 0,24" fill="#ECECE2" stroke="#254334" strokeOpacity="0.18" />
                </g>
              </g>

              {/* ZONE 4: HOME & INDOOR REFUGE (Left quadrant) */}
              <g
                onClick={() => setSelectedZone('home')}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label="Select Home and Indoor Refuge district"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelectedZone('home');
                }}
              >
                <polygon
                  points="182,150 282,196 182,244 82,196"
                  fill={selectedZone === 'home' ? '#E6F0E5' : '#F4F5EE'}
                  stroke={selectedZone === 'home' ? '#254334' : '#8BAF95'}
                  strokeWidth={selectedZone === 'home' ? '2.5' : '1'}
                />
                {/* Cozy Home Prism with pitched roof */}
                <g transform="translate(182, 174)">
                  <polygon points="-28,0 0,14 0,36 -28,22" fill="#FFFFFF" stroke="#254334" strokeOpacity="0.2" />
                  <polygon points="0,14 28,0 28,22 0,36" fill="#E6F0E5" stroke="#254334" strokeOpacity="0.2" />
                  {/* Roof */}
                  <polygon points="0,-20 32,-1 0,14 -32,-1" fill="#254334" />
                  {/* Warm window */}
                  <polygon points="-18,12 -8,17 -8,25 -18,20" fill="#E9C98A" />
                </g>
              </g>

              {/* Subtle regional haze veil over street level */}
              {showAirflowOverlay && <rect width="640" height="380" fill="url(#hazeVeil)" pointerEvents="none" />}

              {/* Lightweight drifting atmospheric particles */}
              {showAirflowOverlay &&
                Array.from({ length: particleCount }).map((_, idx) => {
                  const cx = 75 + ((idx * 53) % 490);
                  const cy = 65 + ((idx * 37) % 210);
                  const r = 1.6 + (idx % 3) * 0.9;
                  return (
                    <motion.circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={meta.accentHex}
                      fillOpacity={0.42}
                      pointerEvents="none"
                      animate={{
                        x: [0, 14, 0],
                        y: [0, -6, 0],
                      }}
                      transition={{
                        duration: 4 + (idx % 4),
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: (idx % 5) * 0.4,
                      }}
                    />
                  );
                })}

              {/* District Labels */}
              <g pointerEvents="none" fontSize="10.5" fontWeight="700" fill="#254334">
                <text x="285" y="102">Park & Lanes</text>
                <text x="148" y="156">Home Refuge</text>
                <text x="430" y="114">Civic & School</text>
                <text x="172" y="286">Main Traffic Road</text>
              </g>
            </svg>
          </div>

          {/* Quick District Selector Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {CITY_ZONES.map((z) => {
              const active = z.id === selectedZone;
              const Icon = z.icon;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZone(z.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all aeris-border ${
                    active
                      ? 'bg-[#254334] text-white'
                      : 'bg-[#F7F7F1] text-[#26352C] hover:bg-[#E6F0E5]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {z.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Contextual Zone Intelligence Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F0E5] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#254334]">
                <ZoneIcon className="h-3.5 w-3.5" />
                {zone.tag}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums"
                style={{ backgroundColor: meta.softBgHex, color: meta.badgeTextHex }}
              >
                City AQI {air.aqi}
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-[#254334]">{zone.label}</h3>
              <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#26352C]">
                {zone.summary(air)}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F7F7F1] p-4 aeris-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8BAF95]">
                Practical action here
              </span>
              <p className="mt-1.5 text-sm leading-relaxed text-[#254334]">
                {zone.guidance(air)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-2xl bg-[#E8F1F4]/70 p-3.5 text-xs leading-relaxed text-[#79847A]">
            <Info className="h-4 w-4 shrink-0 text-[#254334] mt-0.5" />
            <span>
              <strong className="text-[#254334]">Honest representation:</strong> {zone.contextNote}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
