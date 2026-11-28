import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Info, Wind } from 'lucide-react';
import type { CityAirProfile } from '../types/aeris';
import { formatReadableTimestamp, getAqiMeta } from '../utils/aqi';

interface AqiGaugeProps {
  air: CityAirProfile;
  expanded: boolean;
  onToggleExpand: () => void;
}

const SCALE_SEGMENTS = [
  { label: 'Good', range: '0–50', color: '#8BAF95', max: 50 },
  { label: 'Moderate', range: '51–100', color: '#C5D993', max: 100 },
  { label: 'Sensitive', range: '101–150', color: '#E9C98A', max: 150 },
  { label: 'Unhealthy', range: '151–200', color: '#D98978', max: 200 },
  { label: 'Very Unhealthy', range: '201+', color: '#C26758', max: 300 },
];

export const AqiGauge: React.FC<AqiGaugeProps> = ({
  air,
  expanded,
  onToggleExpand,
}) => {
  const meta = getAqiMeta(air.aqi);
  const clampedRatio = Math.min(1, Math.max(0.04, air.aqi / 300));
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.78; // 280 deg organic open arc
  const dashOffset = arcLength * (1 - clampedRatio);
  const scalePercent = Math.min(98, Math.max(3, (air.aqi / 250) * 100));

  return (
    <div className="relative rounded-3xl bg-white/92 p-5 sm:p-7 aeris-border aeris-card-shadow backdrop-blur-sm">
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className="w-full text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#254334] rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
              Air Quality Index
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide normal-case ${
                  air.dataMode === 'demo'
                    ? 'bg-[#F9F0DD] text-[#6E4E16]'
                    : 'bg-[#E6F0E5] text-[#254334]'
                }`}
              >
                {air.dataMode === 'demo' ? 'Demo data' : 'Live data'}
              </span>
            </span>
            <p className="mt-1 text-xs text-[#79847A]">
              {formatReadableTimestamp(air.updatedAt, air.isSimulatedTimestamp)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F7F1] px-3 py-1.5 text-xs font-medium text-[#254334] transition-colors group-hover:bg-[#E6F0E5]">
            {expanded ? 'Less detail' : 'Pollutant details'}
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </span>
        </div>

        {/* Circular organic gauge + core figures */}
        <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative flex h-48 w-48 shrink-0 items-center justify-center">
            <svg viewBox="0 0 210 210" className="h-full w-full -rotate-[230deg]">
              {/* Soft organic background ring */}
              <circle
                cx="105"
                cy="105"
                r={radius}
                fill="none"
                stroke="#EFEFE8"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${arcLength} ${circumference}`}
              />
              {/* Active animated arc */}
              <motion.circle
                cx="105"
                cy="105"
                r={radius}
                fill="none"
                stroke={meta.ringColor}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${arcLength} ${circumference}`}
                initial={{ strokeDashoffset: arcLength }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ backgroundColor: meta.softBgHex, color: meta.badgeTextHex }}
              >
                {meta.label}
              </span>
              <span className="mt-1 font-display text-5xl font-extrabold tracking-tight text-[#254334] tabular-nums">
                {air.aqi}
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-[#79847A]">
                US AQI · {air.dominantPollutant}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-4">
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#26352C]">
              {meta.shortInterpretation}
            </p>

            {/* PM2.5 & PM10 quick pills */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F7F7F1] px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-wider text-[#79847A]">PM2.5</div>
                <div className="mt-0.5 font-display text-lg font-bold text-[#254334] tabular-nums">
                  {air.pm25}{' '}
                  <span className="text-xs font-normal text-[#79847A]">µg/m³</span>
                </div>
              </div>
              <div className="rounded-2xl bg-[#F7F7F1] px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-wider text-[#79847A]">PM10</div>
                <div className="mt-0.5 font-display text-lg font-bold text-[#254334] tabular-nums">
                  {air.pm10}{' '}
                  <span className="text-xs font-normal text-[#79847A]">µg/m³</span>
                </div>
              </div>
            </div>

            {/* AQI Scale bar */}
            <div>
              <div className="relative h-2 w-full overflow-hidden rounded-full flex">
                {SCALE_SEGMENTS.map((seg) => (
                  <div
                    key={seg.label}
                    className="h-full flex-1"
                    style={{ backgroundColor: seg.color }}
                  />
                ))}
              </div>
              <div className="relative mt-1 h-3">
                <div
                  className="absolute -top-3.5 -translate-x-1/2 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#254334] shadow-sm transition-all duration-500"
                  style={{ left: `${scalePercent}%` }}
                />
                <div className="flex justify-between text-[10px] text-[#79847A] pt-1">
                  <span>0 Good</span>
                  <span>100 Moderate</span>
                  <span>200+ High</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </button>

      {/* Expanded detailed pollution & hourly curve */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-5 border-t border-[#26352C]/10 pt-5 space-y-4"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-[#F7F7F1] p-3">
              <span className="text-[#79847A]">Dominant</span>
              <p className="mt-0.5 font-semibold text-[#254334]">{air.dominantPollutant}</p>
            </div>
            <div className="rounded-xl bg-[#F7F7F1] p-3">
              <span className="text-[#79847A]">NO₂</span>
              <p className="mt-0.5 font-semibold text-[#254334] tabular-nums">
                {typeof air.no2 === 'number' ? `${air.no2} µg/m³` : 'Unavailable'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F7F1] p-3">
              <span className="text-[#79847A]">Ozone (O₃)</span>
              <p className="mt-0.5 font-semibold text-[#254334] tabular-nums">
                {typeof air.o3 === 'number' ? `${air.o3} µg/m³` : 'Unavailable'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F7F7F1] p-3">
              <span className="text-[#79847A]">Wind / Temp</span>
              <p className="mt-0.5 font-semibold text-[#254334] tabular-nums">
                {typeof air.windKmh === 'number' ? `${air.windKmh} km/h` : '—'} ·{' '}
                {typeof air.tempC === 'number' ? `${air.tempC}°C` : '—'}
              </p>
            </div>
          </div>

          {/* Forecast trend bars */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#79847A]">
                Today’s hourly pattern ({air.dataMode === 'demo' ? 'simulated' : 'model forecast'})
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#79847A]">
                <Wind className="h-3.5 w-3.5 text-[#8BAF95]" />
                {air.weatherNote}
              </span>
            </div>
            <div className="grid grid-cols-8 gap-1.5 items-end rounded-2xl bg-[#F7F7F1] p-3 h-28">
              {air.hourlyForecast
                .filter((_, idx) => idx % 3 === 0)
                .slice(0, 8)
                .map((pt) => {
                  const val = typeof pt.aqi === 'number' ? pt.aqi : 0;
                  const ptMeta = getAqiMeta(val || air.aqi);
                  const heightPct = pt.aqi === null ? 20 : Math.min(100, Math.max(18, (val / 240) * 100));
                  return (
                    <div key={pt.hourLabel} className="flex flex-col items-center justify-end h-full gap-1">
                      <span className="text-[10px] font-medium text-[#26352C] tabular-nums">
                        {pt.aqi === null ? '—' : pt.aqi}
                      </span>
                      <div
                        className="w-full max-w-[22px] rounded-t-md transition-all"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: pt.aqi === null ? '#E2E4DC' : ptMeta.ringColor,
                        }}
                      />
                      <span className="text-[9px] text-[#79847A] whitespace-nowrap">{pt.hourLabel}</span>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#79847A]">
            <span className="inline-flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-[#8BAF95]" />
              Source: <strong className="font-medium text-[#26352C]">{air.sourceLabel}</strong>
            </span>
            <span>Click card header anytime to collapse</span>
          </div>
        </motion.div>
      )}
    </div>
  );
};
