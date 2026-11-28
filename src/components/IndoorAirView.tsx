import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Flame,
  Home,
  Info,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import { INDOOR_CATEGORY_GUIDES } from '../data/indoorGuidance';
import type { CityAirProfile, IndoorChecklistItem } from '../types/aeris';
import { getAqiSeverity } from '../utils/aqi';

interface IndoorAirViewProps {
  air: CityAirProfile;
  checklist: IndoorChecklistItem[];
  onToggleChecklist: (id: string) => void;
}

export const IndoorAirView: React.FC<IndoorAirViewProps> = ({
  air,
  checklist,
  onToggleChecklist,
}) => {
  const [activeCatId, setActiveCatId] = useState(INDOOR_CATEGORY_GUIDES[0].id);
  const activeGuide =
    INDOOR_CATEGORY_GUIDES.find((g) => g.id === activeCatId) || INDOOR_CATEGORY_GUIDES[0];

  const sev = getAqiSeverity(air.aqi);
  const doneCount = checklist.filter((c) => c.completed).length;

  return (
    <div className="space-y-12">
      {/* Editorial Intro */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <Home className="h-3.5 w-3.5 text-[#8BAF95]" />
            Your Home Is Your Refuge
          </span>
          <h1 className="mt-1.5 font-display text-3xl sm:text-5xl font-extrabold leading-tight text-[#254334]">
            Outside isn’t the only air that matters.
          </h1>
          <p className="mt-3 text-base text-[#79847A] max-w-2xl leading-relaxed">
            Practical, affordable habits for apartments and family homes—focused on stopping indoor smoke, trapping dust, and ventilating smartly around {air.city}’s outdoor air.
          </p>
        </div>

        {/* Dynamic Ventilation Status Pill */}
        <div className="lg:col-span-4 rounded-3xl bg-[#E8F1F4] p-5 aeris-border">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#254334]">
            <Wind className="h-4 w-4" />
            Right now in {air.city}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#26352C]">
            {sev === 'good'
              ? `AQI is ${air.aqi}—a welcoming window to open opposite windows for fresh cross-ventilation.`
              : sev === 'moderate'
              ? `AQI is ${air.aqi}—briefly air out away from street traffic, and run kitchen exhaust while cooking.`
              : `AQI is ${air.aqi}—keep street-facing windows closed and focus on clean indoor cooking & damp dusting.`}
          </p>
        </div>
      </div>

      {/* Interactive Category Explorer */}
      <section className="rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow">
        <div className="flex flex-wrap gap-2 border-b border-[#26352C]/8 pb-5">
          {INDOOR_CATEGORY_GUIDES.map((cat) => {
            const active = cat.id === activeCatId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCatId(cat.id)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[#254334] text-[#F7F7F1]'
                    : 'bg-[#F7F7F1] text-[#79847A] hover:text-[#254334]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8BAF95]">
              {activeGuide.label}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#254334]">
              {activeGuide.headline}
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#79847A]">
              {activeGuide.summary}
            </p>
            <div className="rounded-2xl bg-[#E8F1F4]/70 p-4 text-xs leading-relaxed text-[#26352C]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#254334] mb-1">
                <Info className="h-3.5 w-3.5" />
                Honest science check
              </span>
              <p>{activeGuide.honestNote}</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {activeGuide.tips.map((tip, idx) => (
              <div
                key={tip}
                className="flex items-start gap-3.5 rounded-2xl bg-[#F7F7F1] p-4 aeris-border"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6F0E5] text-xs font-bold text-[#254334]">
                  {idx + 1}
                </span>
                <p className="text-sm leading-relaxed text-[#26352C]">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean-Air Home Checklist */}
      <section aria-labelledby="clean-air-checklist-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8BAF95]" />
              Interactive Habit Tracker
            </span>
            <h2
              id="clean-air-checklist-heading"
              className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#254334]"
            >
              Clean-air home checklist
            </h2>
          </div>

          <div className="rounded-2xl bg-white px-4 py-3 aeris-border min-w-[220px]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#254334]">
              <span>
                {doneCount} of {checklist.length} home habits checked
              </span>
              <span className="text-[#8BAF95] tabular-nums">
                {Math.round((doneCount / checklist.length) * 100)}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFEFE8]">
              <motion.div
                className="h-full rounded-full bg-[#8BAF95]"
                initial={false}
                animate={{ width: `${(doneCount / checklist.length) * 100}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleChecklist(item.id)}
              aria-pressed={item.completed}
              className={`flex items-start gap-4 rounded-2xl p-5 text-left transition-all aeris-border ${
                item.completed
                  ? 'bg-[#E6F0E5]/75 ring-1 ring-[#8BAF95]'
                  : 'bg-white hover:bg-[#F7F7F1]'
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  item.completed
                    ? 'border-[#254334] bg-[#254334] text-white'
                    : 'border-[#26352C]/25 bg-[#F7F7F1] text-transparent'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`font-display text-sm sm:text-base font-bold text-[#254334] ${
                      item.completed ? 'line-through opacity-75' : ''
                    }`}
                  >
                    {item.title}
                  </span>
                  <span className="rounded-full bg-[#F7F7F1] px-2.5 py-0.5 text-[10px] font-semibold text-[#79847A]">
                    {item.costLabel}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#79847A]">{item.detail}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-[#E6F0E5]/55 px-4 py-3 text-xs text-[#254334]">
          {doneCount === checklist.length ? (
            <>
              <Sparkles className="h-4 w-4 text-[#254334]" />
              <span>Your home refuge checklist is complete for today.</span>
            </>
          ) : (
            <>
              <Flame className="h-4 w-4 text-[#8BAF95]" />
              <span>Every completed indoor step feeds directly into your Impact Lens summary.</span>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
