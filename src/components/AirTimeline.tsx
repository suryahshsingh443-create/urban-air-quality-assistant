import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Info, Sparkles } from 'lucide-react';
import type { CityAirProfile, HourlyForecastPoint } from '../types/aeris';
import { getAqiMeta, getAqiSeverity } from '../utils/aqi';

interface AirTimelineProps {
  air: CityAirProfile;
}

function getHourActivityAdvice(point: HourlyForecastPoint, city: string) {
  if (point.status === 'unavailable' || point.aqi === null) {
    return {
      headline: 'Hourly reading unavailable',
      commute: 'No hourly sensor or model reading was reported for this slot—use current city conditions and visible street haze as a guide.',
      exercise: 'If outdoor haze is visible, keep strenuous movement indoors.',
      ventilation: 'Avoid opening street-facing windows wide unless air visibly looks and smells clear.',
    };
  }

  const sev = getAqiSeverity(point.aqi);
  if (sev === 'good') {
    return {
      headline: `Clear window around ${point.hourLabel}`,
      commute: `Comfortable hour for walking or cycling across ${city}.`,
      exercise: 'Great window for outdoor runs, park workouts, or kids’ sports.',
      ventilation: 'Ideal hour to open opposite windows for 15–20 minutes of cross-ventilation.',
    };
  }
  if (sev === 'moderate') {
    return {
      headline: `Manageable air around ${point.hourLabel}`,
      commute: 'Prefer quiet residential lanes over main arterial intersections.',
      exercise: 'Outdoor movement is reasonable; keep high-intensity intervals inside parks.',
      ventilation: 'Brief ventilation on the courtyard side is fine; keep rush-hour street windows closed.',
    };
  }
  if (sev === 'sensitive') {
    return {
      headline: `Elevated particles around ${point.hourLabel}`,
      commute: 'Step off busy roads or use cabin air recirculation during traffic.',
      exercise: 'Favor indoor mobility/strength or lighten outdoor intensity.',
      ventilation: 'Keep street windows closed and run kitchen exhaust while cooking.',
    };
  }
  return {
    headline: `Heavy haze window around ${point.hourLabel}`,
    commute: 'Keep outdoor travel concise, avoid traffic idling, and wear a snug particulate mask if walking/cycling.',
    exercise: 'Move workouts indoors to protect airways.',
    ventilation: 'Keep exterior windows sealed and focus on keeping bedroom air clean.',
  };
}

export const AirTimeline: React.FC<AirTimelineProps> = ({ air }) => {
  const points = air.hourlyForecast;
  const defaultIndex = useMemo(() => {
    const firstForecastIdx = points.findIndex((p) => p.status === 'forecast');
    return firstForecastIdx > 0 ? firstForecastIdx - 1 : Math.min(points.length - 1, 12);
  }, [points]);

  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIndex);

  useEffect(() => {
    setSelectedIdx(defaultIndex);
  }, [air.id, air.dataMode, defaultIndex]);

  const safeIdx = Math.min(selectedIdx, Math.max(0, points.length - 1));
  const selectedPoint = points[safeIdx];

  if (!selectedPoint) return null;

  const status = selectedPoint.status || (air.dataMode === 'demo' ? 'forecast' : 'observed');
  const validAqi = typeof selectedPoint.aqi === 'number' ? selectedPoint.aqi : air.aqi;
  const ptMeta = getAqiMeta(validAqi);
  const advice = getHourActivityAdvice(selectedPoint, air.city);

  const maxAqi = Math.max(
    180,
    ...points.map((p) => (typeof p.aqi === 'number' ? p.aqi : 0))
  );

  return (
    <section aria-labelledby="air-timeline-heading" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <Clock className="h-3.5 w-3.5 text-[#8BAF95]" />
            24-Hour Air Timeline
          </span>
          <h2
            id="air-timeline-heading"
            className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#254334]"
          >
            Pick the cleanest hours of your day
          </h2>
          <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
            Select any hour to inspect {air.dataMode === 'demo' ? 'simulated diurnal patterns' : 'observed and forecast hours'} and see matching activity guidance.
          </p>
        </div>

        {/* Legend distinguishing Observed vs Forecast vs Unavailable */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-2.5 text-[11px] font-semibold text-[#79847A] aeris-border">
          <span className="inline-flex items-center gap-1.5 text-[#254334]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#254334]" />
            Observed / Current
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-[#254334] bg-[#8BAF95]/45" />
            Forecast
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#E2E4DC]" />
            Unavailable
          </span>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 sm:p-7 aeris-border aeris-card-shadow space-y-6">
        {/* Interactive 24-hour bar scrubber */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[620px] flex items-end gap-1.5 h-40 pt-4">
            {points.map((pt, idx) => {
              const isSelected = idx === safeIdx;
              const isUnavailable = pt.status === 'unavailable' || pt.aqi === null;
              const isForecast = pt.status === 'forecast';
              const barMeta = getAqiMeta(pt.aqi ?? 50);
              const heightPct = isUnavailable
                ? 22
                : Math.min(100, Math.max(18, ((pt.aqi || 0) / maxAqi) * 100));

              return (
                <button
                  key={`${pt.hourLabel}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  aria-label={`${pt.hourLabel}: ${
                    isUnavailable ? 'Data unavailable' : `AQI ${pt.aqi}, ${pt.status}`
                  }`}
                  className="group flex-1 min-w-[18px] flex flex-col items-center justify-end h-full gap-1.5 focus:outline-none"
                >
                  <span
                    className={`text-[10px] font-bold tabular-nums transition-opacity ${
                      isSelected
                        ? 'opacity-100 text-[#254334]'
                        : 'opacity-0 group-hover:opacity-100 text-[#79847A]'
                    }`}
                  >
                    {isUnavailable ? '—' : pt.aqi}
                  </span>

                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      isSelected ? 'ring-2 ring-[#254334] ring-offset-2' : 'opacity-85 group-hover:opacity-100'
                    } ${isForecast ? 'border border-dashed border-[#254334]/45' : ''}`}
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: isUnavailable
                        ? '#E2E4DC'
                        : isForecast
                        ? `${barMeta.ringColor}AA`
                        : barMeta.ringColor,
                    }}
                  />

                  <span
                    className={`text-[9px] whitespace-nowrap ${
                      isSelected
                        ? 'font-bold text-[#254334]'
                        : idx % 3 === 0
                        ? 'text-[#79847A]'
                        : 'text-transparent sm:group-hover:text-[#79847A]'
                    }`}
                  >
                    {pt.hourLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Hour Detail & Activity Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 border-t border-[#26352C]/8 pt-5 items-center">
          <div className="lg:col-span-5 flex items-center justify-between gap-4 rounded-2xl bg-[#F7F7F1] p-5 aeris-border">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-xl font-bold text-[#254334]">
                  {selectedPoint.hourLabel}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    status === 'observed'
                      ? 'bg-[#254334] text-white'
                      : status === 'forecast'
                      ? 'bg-[#E8F1F4] text-[#254334]'
                      : 'bg-[#E2E4DC] text-[#79847A]'
                  }`}
                >
                  {air.dataMode === 'demo'
                    ? `Demo · ${status}`
                    : status === 'observed'
                    ? 'Observed / Current'
                    : status === 'forecast'
                    ? 'Model Forecast'
                    : 'Unavailable'}
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-[#254334] tabular-nums">
                  {selectedPoint.aqi === null ? 'N/A' : `AQI ${selectedPoint.aqi}`}
                </span>
                {selectedPoint.aqi !== null && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: ptMeta.softBgHex, color: ptMeta.badgeTextHex }}
                  >
                    {ptMeta.label}
                  </span>
                )}
              </div>

              <p className="text-xs text-[#79847A] tabular-nums">
                PM2.5: {selectedPoint.pm25 !== null ? `${selectedPoint.pm25} µg/m³` : '—'} · PM10:{' '}
                {selectedPoint.pm10 !== null ? `${selectedPoint.pm10} µg/m³` : '—'}
                {typeof selectedPoint.tempC === 'number' ? ` · ${selectedPoint.tempC}°C` : ''}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label="Previous hour"
                disabled={safeIdx === 0}
                onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
                className="rounded-full bg-white p-2 text-[#254334] aeris-border disabled:opacity-40 hover:bg-[#E6F0E5]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next hour"
                disabled={safeIdx >= points.length - 1}
                onClick={() => setSelectedIdx((i) => Math.min(points.length - 1, i + 1))}
                className="rounded-full bg-white p-2 text-[#254334] aeris-border disabled:opacity-40 hover:bg-[#E6F0E5]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#F7F7F1] p-4 aeris-border">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8BAF95]">
                <Sparkles className="h-3 w-3" />
                Commute
              </span>
              <p className="mt-1.5 text-xs leading-relaxed text-[#26352C]">{advice.commute}</p>
            </div>
            <div className="rounded-2xl bg-[#F7F7F1] p-4 aeris-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8BAF95]">
                Movement
              </span>
              <p className="mt-1.5 text-xs leading-relaxed text-[#26352C]">{advice.exercise}</p>
            </div>
            <div className="rounded-2xl bg-[#F7F7F1] p-4 aeris-border">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8BAF95]">
                Windows
              </span>
              <p className="mt-1.5 text-xs leading-relaxed text-[#26352C]">{advice.ventilation}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#79847A]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#8BAF95]" />
          <span>
            {air.dataMode === 'demo'
              ? 'Demo timeline simulates typical urban morning/evening peaks and midday mixing. Switch to Live API in Location for regional Open-Meteo hours.'
              : 'Observed/current slots reflect hours up to now; dashed slots are hourly model forecasts and can shift with wind.'}
          </span>
        </div>
      </div>
    </section>
  );
};
