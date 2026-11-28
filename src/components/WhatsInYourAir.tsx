import React, { useState } from 'react';
import { Microscope } from 'lucide-react';
import type { CityAirProfile } from '../types/aeris';

interface WhatsInYourAirProps {
  air: CityAirProfile;
}

type PollutantId = 'pm25' | 'pm10' | 'no2' | 'o3';

export const WhatsInYourAir: React.FC<WhatsInYourAirProps> = ({ air }) => {
  const [selected, setSelected] = useState<PollutantId>('pm25');

  const pollutants: Array<{
    id: PollutantId;
    name: string;
    sizeLabel: string;
    value: string;
    reach: string;
    sources: string;
    whyItMatters: string;
    color: string;
  }> = [
    {
      id: 'pm25',
      name: 'PM2.5 (Fine Particles)',
      sizeLabel: '≤ 2.5 µm diameter',
      value: `${air.pm25} µg/m³`,
      reach: 'Deep lungs & tiny air sacs (alveoli)',
      sources: 'Vehicle exhaust, cooking oil smoke, winter wood/coal/crop burning, incense.',
      whyItMatters:
        'Roughly 30× smaller than a human hair, so it bypasses nasal hairs and travels deep into airways.',
      color: '#D98978',
    },
    {
      id: 'pm10',
      name: 'PM10 (Coarse Dust)',
      sizeLabel: '≤ 10 µm diameter',
      value: `${air.pm10} µg/m³`,
      reach: 'Nose, throat & upper bronchial airways',
      sources: 'Road dust, construction grit, brake/tire wear, pollen, windswept soil.',
      whyItMatters:
        'Irritates eyes, nose, and throat—especially along dry roadsides and windy construction zones.',
      color: '#E9C98A',
    },
    {
      id: 'no2',
      name: 'NO₂ (Nitrogen Dioxide)',
      sizeLabel: 'Traffic gas',
      value: typeof air.no2 === 'number' ? `${air.no2} µg/m³` : 'Unavailable in feed',
      reach: 'Airway lining irritation',
      sources: 'Diesel & petrol engines, congested intersections, unvented gas stoves.',
      whyItMatters:
        'Peaks sharply right next to heavy traffic and inside poorly ventilated gas-stove kitchens.',
      color: '#8BAF95',
    },
    {
      id: 'o3',
      name: 'O₃ (Ground-Level Ozone)',
      sizeLabel: 'Sunlight-formed gas',
      value: typeof air.o3 === 'number' ? `${air.o3} µg/m³` : 'Unavailable in feed',
      reach: 'Upper & lower airway sensitivity',
      sources: 'Formed on sunny afternoons when traffic/industrial emissions react in sunlight.',
      whyItMatters:
        'Can make deep breaths feel tight during afternoon outdoor workouts even when skies look clear.',
      color: '#6C98A8',
    },
  ];

  const active = pollutants.find((p) => p.id === selected) || pollutants[0];

  return (
    <section aria-labelledby="whats-in-air-heading" className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
          <Microscope className="h-3.5 w-3.5 text-[#8BAF95]" />
          What’s In Your Air?
        </span>
        <h2
          id="whats-in-air-heading"
          className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#254334]"
        >
          See the scale of what you breathe
        </h2>
        <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
          Tap each pollutant to compare particle size against a human hair and understand where it settles and comes from.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Interactive Scientific SVG Scale Illustration */}
        <div className="lg:col-span-6 rounded-2xl bg-[#F7F7F1] p-5 aeris-border">
          <svg
            viewBox="0 0 460 250"
            className="w-full h-auto block"
            role="img"
            aria-label="Scientific comparison of a 70 micron human hair versus 10 micron PM10 and 2.5 micron PM2.5 particles"
          >
            {/* Human Hair cross-section reference */}
            <circle
              cx="118"
              cy="125"
              r="76"
              fill="#E6F0E5"
              stroke="#254334"
              strokeOpacity="0.22"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <text x="118" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#254334">
              Human Hair (~70 µm)
            </text>
            <text x="118" y="218" textAnchor="middle" fontSize="10" fill="#79847A">
              Reference scale
            </text>

            {/* PM10 circle */}
            <g
              onClick={() => setSelected('pm10')}
              className="cursor-pointer"
            >
              <circle
                cx="268"
                cy="125"
                r="22"
                fill="#E9C98A"
                fillOpacity={selected === 'pm10' ? 0.95 : 0.6}
                stroke="#254334"
                strokeWidth={selected === 'pm10' ? 2.5 : 1}
              />
              <text x="268" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#254334">
                PM10 (10 µm)
              </text>
            </g>

            {/* PM2.5 tiny dot */}
            <g
              onClick={() => setSelected('pm25')}
              className="cursor-pointer"
            >
              <circle
                cx="346"
                cy="125"
                r="18"
                fill="none"
                stroke="#D98978"
                strokeOpacity="0.35"
                strokeDasharray="3 3"
              />
              <circle
                cx="346"
                cy="125"
                r="6.5"
                fill="#D98978"
                stroke="#254334"
                strokeWidth={selected === 'pm25' ? 2.2 : 1}
              />
              <text x="346" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#254334">
                PM2.5 (2.5 µm)
              </text>
            </g>

            {/* Gaseous NO2 & O3 molecules */}
            <g onClick={() => setSelected('no2')} className="cursor-pointer">
              <circle
                cx="408"
                cy="98"
                r="10"
                fill="#8BAF95"
                fillOpacity={selected === 'no2' ? 0.95 : 0.45}
                stroke="#254334"
                strokeWidth={selected === 'no2' ? 2 : 0.8}
              />
              <text x="408" y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#254334">
                NO₂
              </text>
            </g>

            <g onClick={() => setSelected('o3')} className="cursor-pointer">
              <circle
                cx="408"
                cy="162"
                r="10"
                fill="#6C98A8"
                fillOpacity={selected === 'o3' ? 0.95 : 0.45}
                stroke="#254334"
                strokeWidth={selected === 'o3' ? 2 : 0.8}
              />
              <text x="408" y="186" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#254334">
                O₃
              </text>
            </g>
          </svg>
        </div>

        {/* Interactive Selector & Detailed Explanation */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {pollutants.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all aeris-border ${
                  selected === p.id
                    ? 'bg-[#254334] text-white'
                    : 'bg-[#F7F7F1] text-[#26352C] hover:bg-[#E6F0E5]'
                }`}
              >
                {p.id === 'pm25' ? 'PM2.5' : p.id === 'pm10' ? 'PM10' : p.id === 'no2' ? 'NO₂' : 'Ozone (O₃)'}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#254334]">{active.name}</h3>
                <span className="text-xs font-medium text-[#79847A]">{active.sizeLabel}</span>
              </div>
              <div className="rounded-2xl bg-[#F7F7F1] px-4 py-2 text-right aeris-border">
                <span className="block text-[10px] uppercase tracking-wider text-[#79847A]">
                  In {air.city} ({air.dataMode})
                </span>
                <span className="font-display text-lg font-bold text-[#254334] tabular-nums">
                  {active.value}
                </span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#26352C]">{active.whyItMatters}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-[#E8F1F4]/65 p-3.5">
                <span className="font-semibold text-[#254334]">Where it reaches</span>
                <p className="mt-1 text-[#26352C]">{active.reach}</p>
              </div>
              <div className="rounded-2xl bg-[#E6F0E5]/65 p-3.5">
                <span className="font-semibold text-[#254334]">Common everyday sources</span>
                <p className="mt-1 text-[#26352C]">{active.sources}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
