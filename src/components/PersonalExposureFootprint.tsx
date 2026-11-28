import React, { useMemo, useState } from 'react';
import { Activity, Info, Sliders } from 'lucide-react';
import type { CityAirProfile, UserPreferences } from '../types/aeris';
import { getAqiSeverity } from '../utils/aqi';

interface PersonalExposureFootprintProps {
  air: CityAirProfile;
  prefs: UserPreferences;
}

interface ActivitySlice {
  id: string;
  label: string;
  minutes: number;
  maxMinutes: number;
  step: number;
  weight: number; // relative breathing/proximity factor
  color: string;
  note: string;
}

export const PersonalExposureFootprint: React.FC<PersonalExposureFootprintProps> = ({
  air,
  prefs,
}) => {
  const [roadsideMin, setRoadsideMin] = useState(
    prefs.commuteMethod === 'work-from-home' ? 10 : 35
  );
  const [quietWalkMin, setQuietWalkMin] = useState(25);
  const [vigorousOutdoorMin, setVigorousOutdoorMin] = useState(
    prefs.activities.includes('outdoor-exercise') ? 35 : 15
  );
  const [indoorSmokeMin, setIndoorSmokeMin] = useState(20);

  const slices: ActivitySlice[] = useMemo(() => {
    const aqiScale = Math.max(0.4, air.aqi / 100);
    return [
      {
        id: 'roadside',
        label: 'Busy-road commute / waiting',
        minutes: roadsideMin,
        maxMinutes: 180,
        step: 5,
        weight: 1.55 * aqiScale,
        color: '#D98978',
        note: 'Exhaust plumes & brake dust are thickest right beside multi-lane traffic.',
      },
      {
        id: 'vigorous',
        label: 'Vigorous outdoor exercise',
        minutes: vigorousOutdoorMin,
        maxMinutes: 120,
        step: 5,
        weight: 1.9 * aqiScale,
        color: '#E9C98A',
        note: 'Faster, deeper breathing pulls more airborne particles per minute.',
      },
      {
        id: 'quiet-walk',
        label: 'Quiet side-street / park walk',
        minutes: quietWalkMin,
        maxMinutes: 180,
        step: 5,
        weight: 0.75 * aqiScale,
        color: '#8BAF95',
        note: 'Stepping back from traffic lowers roadside peaks while keeping healthy movement.',
      },
      {
        id: 'indoor-smoke',
        label: 'Unvented frying / indoor smoke',
        minutes: indoorSmokeMin,
        maxMinutes: 120,
        step: 5,
        weight: 1.35,
        color: '#C79B88',
        note: 'Indoor cooking fumes or incense affect bedroom air regardless of outdoor AQI.',
      },
    ];
  }, [air.aqi, indoorSmokeMin, quietWalkMin, roadsideMin, vigorousOutdoorMin]);

  const rawPoints = slices.reduce((acc, s) => acc + s.minutes * s.weight, 0);
  const totalTrackedMin = slices.reduce((acc, s) => acc + s.minutes, 0);
  const restIndoorMin = Math.max(0, 1440 - totalTrackedMin);

  const profileBand =
    rawPoints < 75
      ? {
          label: 'Lower estimated exposure load',
          bg: '#E6F0E5',
          text: '#254334',
          summary:
            'Your current mix keeps heavy roadside and unvented indoor time relatively short.',
        }
      : rawPoints < 165
      ? {
          label: 'Moderate estimated exposure load',
          bg: '#F9F0DD',
          text: '#6E4E16',
          summary:
            'A noticeable share comes from roadside transit or outdoor exertion—small timing or route shifts can ease this.',
        }
      : {
          label: 'Elevated estimated exposure load',
          bg: '#F9E9E4',
          text: '#7A3426',
          summary:
            'Between current city air and active outdoor/roadside duration, moving intense exercise indoors or picking quieter streets offers high value.',
        };

  const sev = getAqiSeverity(air.aqi);

  const handleSliderChange = (id: string, val: number) => {
    if (id === 'roadside') setRoadsideMin(val);
    else if (id === 'vigorous') setVigorousOutdoorMin(val);
    else if (id === 'quiet-walk') setQuietWalkMin(val);
    else if (id === 'indoor-smoke') setIndoorSmokeMin(val);
  };

  return (
    <section aria-labelledby="exposure-footprint-heading" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <Activity className="h-3.5 w-3.5 text-[#8BAF95]" />
            Personal Exposure Footprint
          </span>
          <h2
            id="exposure-footprint-heading"
            className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#254334]"
          >
            Where your daily air exposure comes from
          </h2>
          <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
            Adjust approximate minutes below to see an estimated activity profile in {air.city} ({air.dataMode === 'demo' ? 'Demo' : 'Live'} AQI {air.aqi}).
          </p>
        </div>

        <span
          className="inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold self-start"
          style={{ backgroundColor: profileBand.bg, color: profileBand.text }}
        >
          {profileBand.label}
        </span>
      </div>

      <div className="rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Sliders */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#79847A]">
              <Sliders className="h-3.5 w-3.5 text-[#8BAF95]" />
              Approximate daily durations
            </div>

            {slices.map((s) => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-[#254334]">{s.label}</span>
                  <span className="font-display font-bold text-[#254334] tabular-nums">
                    {s.minutes} min/day
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={s.maxMinutes}
                  step={s.step}
                  value={s.minutes}
                  aria-label={s.label}
                  onChange={(e) => handleSliderChange(s.id, Number(e.target.value))}
                  className="w-full accent-[#254334] cursor-pointer"
                />
                <p className="text-[11px] text-[#79847A]">{s.note}</p>
              </div>
            ))}
          </div>

          {/* Relative Share Visualization + Assumptions */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl bg-[#F7F7F1] p-5 aeris-border space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#254334]">
                  Estimated relative share by activity
                </span>
                <span className="text-[11px] text-[#79847A] tabular-nums">
                  {Math.round(restIndoorMin / 60)}h calm indoor rest
                </span>
              </div>

              {/* Stacked horizontal share bar */}
              <div className="h-4 w-full overflow-hidden rounded-full bg-[#E6EAE3] flex">
                {slices.map((s) => {
                  const share = rawPoints > 0 ? ((s.minutes * s.weight) / rawPoints) * 100 : 0;
                  if (share <= 0) return null;
                  return (
                    <div
                      key={s.id}
                      style={{ width: `${share}%`, backgroundColor: s.color }}
                      title={`${s.label}: ${Math.round(share)}% of estimated profile`}
                      className="h-full transition-all duration-300"
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {slices.map((s) => {
                  const share =
                    rawPoints > 0 ? Math.round(((s.minutes * s.weight) / rawPoints) * 100) : 0;
                  return (
                    <div key={s.id} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 aeris-border">
                      <span className="inline-flex items-center gap-1.5 truncate text-[#26352C]">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: s.color }}
                        />
                        <span className="truncate">{s.label.split('/')[0]}</span>
                      </span>
                      <span className="font-bold text-[#254334] tabular-nums ml-2">{share}%</span>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs leading-relaxed text-[#26352C]">{profileBand.summary}</p>
            </div>

            <div className="rounded-2xl bg-[#E8F1F4]/70 p-4 text-xs leading-relaxed text-[#79847A] space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#254334]">
                <Info className="h-3.5 w-3.5" />
                Assumptions & non-medical notice
              </div>
              <p>
                This is an <strong>estimated behavioral profile, not a medical measurement</strong> or personal dosimeter reading. It weights busy-road proximity (~1.55×) and vigorous outdoor exertion (~1.9×) higher than quiet-street walking (~0.75×), scaled to {air.city}’s {sev} air ({air.dataMode} AQI {air.aqi}), and assumes indoor smoke/cooking affects exposure independently.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
