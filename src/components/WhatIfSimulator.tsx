import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Bike,
  Check,
  Dumbbell,
  Info,
  Plus,
  Sparkles,
  Trees,
  Wind,
} from 'lucide-react';
import type { ChatActionSuggestion, CityAirProfile } from '../types/aeris';
import { findCleanestWindow, getAqiSeverity } from '../utils/aqi';

interface WhatIfSimulatorProps {
  air: CityAirProfile;
  onApplyChoiceToRoutine: (action: ChatActionSuggestion) => void;
}

type ScenarioCategoryId = 'commute' | 'exercise' | 'ventilation' | 'errands';

interface ScenarioOption {
  id: string;
  title: string;
  subtitle: string;
  exposureLevel: 'Lower relative exposure' | 'Moderate relative exposure' | 'Higher roadside/particle contact';
  exposureBadgeBg: string;
  exposureBadgeText: string;
  footprintNote: string;
  timeCostNote: string;
  tradeOff: string;
  routineAction?: ChatActionSuggestion;
}

interface ScenarioCategory {
  id: ScenarioCategoryId;
  label: string;
  icon: React.FC<{ className?: string }>;
  options: ScenarioOption[];
  aiSynthesis: (air: CityAirProfile, optA: ScenarioOption, optB: ScenarioOption) => string;
}

const SCENARIOS: ScenarioCategory[] = [
  {
    id: 'commute',
    label: 'Commute Choice',
    icon: Bike,
    options: [
      {
        id: 'walk-main',
        title: 'Walk or cycle on the main avenue',
        subtitle: 'Direct route beside buses & stop-and-go cars',
        exposureLevel: 'Higher roadside/particle contact',
        exposureBadgeBg: '#F9E9E4',
        exposureBadgeText: '#7A3426',
        footprintNote: 'Zero tailpipe emissions added',
        timeCostNote: 'Fastest direct path · No fare',
        tradeOff:
          'Saves a few minutes, but breathing faster directly beside tailpipes raises short-term particulate intake.',
      },
      {
        id: 'walk-quiet',
        title: 'Walk or cycle via quiet side streets',
        subtitle: 'Stepping 1–2 blocks off heavy traffic corridors',
        exposureLevel: 'Lower relative exposure',
        exposureBadgeBg: '#E6F0E5',
        exposureBadgeText: '#254334',
        footprintNote: 'Zero tailpipe emissions added',
        timeCostNote: '+4–6 min · No extra cost',
        tradeOff:
          'Takes a slightly longer route, yet avoids concentrated roadside exhaust plumes while keeping active movement.',
        routineAction: {
          label: 'Apply quiet-street commute to Routine',
          activity: 'Quiet-street active commute',
          time: '8:45 AM',
          suggestion: 'Follow residential side streets two blocks off the main traffic road.',
          whyItMatters: 'Cuts direct contact with idling vehicle plumes.',
          alternativeAction: 'Use covered transit if rain or visibility worsens.',
          exposureImpact: 'Higher potential benefit',
        },
      },
      {
        id: 'car-recirc',
        title: 'Drive with cabin air on recirculate',
        subtitle: 'Windows shut, AC/fan recirculating cabin air',
        exposureLevel: 'Moderate relative exposure',
        exposureBadgeBg: '#E8F1F4',
        exposureBadgeText: '#254334',
        footprintNote: 'Adds vehicle tailpipe emissions for the trip',
        timeCostNote: 'Weather-protected · Fuel & parking cost',
        tradeOff:
          'Shields occupants from coarse dust in heavy smog, though short solo car trips add local exhaust to the neighborhood.',
      },
    ],
    aiSynthesis: (air, optA, optB) => {
      const sev = getAqiSeverity(air.aqi);
      return sev === 'good'
        ? `At AQI ${air.aqi} in ${air.city}, outdoor air is already comfortable—comparing "${optA.title}" against "${optB.title}" mainly comes down to avoiding localized bus/truck exhaust at junctions.`
        : `With ${air.city} at AQI ${air.aqi}, "${optB.title}" vs "${optA.title}" shows the core trade-off: moving active travel away from bumper-to-bumper exhaust lowers personal intake, whereas driving with closed windows shields you inside the cabin at the cost of extra road emissions.`;
    },
  },
  {
    id: 'exercise',
    label: 'Exercise Choice',
    icon: Dumbbell,
    options: [
      {
        id: 'run-evening',
        title: 'Outdoor run during evening rush',
        subtitle: 'High breathing rate along city streets at dusk',
        exposureLevel: 'Higher roadside/particle contact',
        exposureBadgeBg: '#F9E9E4',
        exposureBadgeText: '#7A3426',
        footprintNote: 'Zero emissions',
        timeCostNote: 'Convenient after work · Free',
        tradeOff:
          'Great stress relief, but deep mouth breathing during stagnant evening cooling pulls more fine particles into airways.',
      },
      {
        id: 'run-window',
        title: 'Shift outdoor session to cleaner window',
        subtitle: 'Gentle pace in a park during midday/breezy hours',
        exposureLevel: 'Lower relative exposure',
        exposureBadgeBg: '#E6F0E5',
        exposureBadgeText: '#254334',
        footprintNote: 'Zero emissions',
        timeCostNote: 'Requires schedule flexibility · Free',
        tradeOff:
          'Preserves outdoor sunlight and movement while timing exertion when dispersion is typically stronger.',
        routineAction: {
          label: 'Apply midday outdoor window to Routine',
          activity: 'Midday park movement session',
          time: '2:30 PM',
          suggestion: 'Take a conversational-pace walk or light jog in a park away from road edges.',
          whyItMatters: 'Avoids peak dawn/dusk particle stagnation.',
          alternativeAction: 'Switch indoors if haze persists.',
          exposureImpact: 'Higher potential benefit',
        },
      },
      {
        id: 'workout-indoor',
        title: 'Indoor strength, yoga, or trainer',
        subtitle: 'Windows closed, steady indoor breathing space',
        exposureLevel: 'Lower relative exposure',
        exposureBadgeBg: '#E6F0E5',
        exposureBadgeText: '#254334',
        footprintNote: 'Low/minimal footprint',
        timeCostNote: 'Flexible anytime · At home',
        tradeOff:
          'Trades outdoor scenery for reliable airway protection when regional AQI stays elevated.',
        routineAction: {
          label: 'Apply indoor workout swap to Routine',
          activity: 'Indoor strength & mobility workout',
          time: '6:00 PM',
          suggestion: 'Complete a 30-minute bodyweight or mobility flow indoors instead of roadside running.',
          whyItMatters: 'Keeps fitness consistent without heavy breathing in smog.',
          alternativeAction: 'Add 10 minutes of gentle courtyard stretching.',
          exposureImpact: 'Higher potential benefit',
        },
      },
    ],
    aiSynthesis: (air, optA, optB) => {
      const cleanWin = findCleanestWindow(air.hourlyForecast);
      const winText = cleanWin ? ` (forecast lowest near ${cleanWin.windowLabel} around AQI ${cleanWin.aqi})` : '';
      return `In ${air.city} (AQI ${air.aqi})${winText}, intense cardio multiplies the volume of air moving through your lungs. Comparing "${optA.title}" and "${optB.title}" balances fitness consistency against inhaled particle load—without forcing you to give up movement.`;
    },
  },
  {
    id: 'ventilation',
    label: 'Ventilation Decision',
    icon: Wind,
    options: [
      {
        id: 'windows-all-day',
        title: 'Leave street-side windows open all day',
        subtitle: 'Continuous outdoor air draft regardless of haze',
        exposureLevel: 'Higher roadside/particle contact',
        exposureBadgeBg: '#F9E9E4',
        exposureBadgeText: '#7A3426',
        footprintNote: 'No electricity used',
        timeCostNote: 'Zero effort',
        tradeOff:
          'Clears indoor odors quickly, but during smoky/smoggy hours it lets outdoor PM2.5 and road dust settle indoors.',
      },
      {
        id: 'windows-timed',
        title: 'Timed cross-ventilation + cooking exhaust',
        subtitle: 'Open briefly only in cleaner windows; vent kitchen outside',
        exposureLevel: 'Lower relative exposure',
        exposureBadgeBg: '#E6F0E5',
        exposureBadgeText: '#254334',
        footprintNote: 'Minimal energy (exhaust fan during cooking)',
        timeCostNote: '2 minutes to open/close · No new gear',
        tradeOff:
          'Balances fresh indoor oxygen and removes cooking fumes without pulling heavy rush-hour haze into bedrooms.',
        routineAction: {
          label: 'Apply smart ventilation check to Routine',
          activity: 'Timed home air refresh & kitchen vent',
          time: '2:00 PM',
          suggestion: 'Air out rooms briefly during cleaner afternoon hours, then keep street windows closed at dusk.',
          whyItMatters: 'Prevents indoor CO₂ buildup without inviting evening smog inside.',
          alternativeAction: 'Crack only courtyard-facing window for 10 minutes.',
          exposureImpact: 'Moderate',
        },
      },
      {
        id: 'sealed-unvented',
        title: 'Keep home shut tight even while frying',
        subtitle: 'Windows closed with no kitchen exhaust fan running',
        exposureLevel: 'Higher roadside/particle contact',
        exposureBadgeBg: '#F9E9E4',
        exposureBadgeText: '#7A3426',
        footprintNote: 'No extra energy',
        timeCostNote: 'Zero effort',
        tradeOff:
          'Blocks outdoor haze, yet traps cooking oil smoke and gas combustion particles inside living spaces.',
      },
    ],
    aiSynthesis: (air, optA, optB) =>
      `Ventilation is never one-size-fits-all: in ${air.city} (AQI ${air.aqi}), "${optB.title}" vs "${optA.title}" illustrates why keeping street haze out matters—while still venting cooking steam so indoor air doesn't stagnate.`,
  },
  {
    id: 'errands',
    label: 'School & Errands',
    icon: Trees,
    options: [
      {
        id: 'gate-idling',
        title: 'Drive to school gate & idle in queue',
        subtitle: 'Waiting inside vehicle row at drop-off',
        exposureLevel: 'Higher roadside/particle contact',
        exposureBadgeBg: '#F9E9E4',
        exposureBadgeText: '#7A3426',
        footprintNote: 'Idling burns fuel & concentrates exhaust at kid height',
        timeCostNote: 'Door-to-door convenience',
        tradeOff:
          'Avoids walking outside, but creates dense tailpipe pockets right where children enter and exit.',
      },
      {
        id: 'park-walk-2-blocks',
        title: 'Park 2 blocks away & walk the green lane',
        subtitle: 'Engine off early, calm 4-minute walk away from queue',
        exposureLevel: 'Lower relative exposure',
        exposureBadgeBg: '#E6F0E5',
        exposureBadgeText: '#254334',
        footprintNote: 'Cuts idling emissions outside school gates',
        timeCostNote: '+5 minutes · Zero extra cost',
        tradeOff:
          'Adds a short walk, while noticeably reducing concentrated exhaust around school entrances.',
        routineAction: {
          label: 'Apply 2-block green walk to Routine',
          activity: 'Park-and-stride school drop-off',
          time: '7:45 AM',
          suggestion: 'Turn off engine two blocks from the school gate and walk the quieter side lane.',
          whyItMatters: 'Avoids idling exhaust pockets at children’s breathing height.',
          alternativeAction: 'Share a carpool with neighbors on rainy or severe days.',
          exposureImpact: 'Higher potential benefit',
        },
      },
      {
        id: 'bundle-midday',
        title: 'Bundle neighborhood errands in one midday trip',
        subtitle: 'One consolidated walk/transit loop instead of 3 rush trips',
        exposureLevel: 'Moderate relative exposure',
        exposureBadgeBg: '#E8F1F4',
        exposureBadgeText: '#254334',
        footprintNote: 'Avoids multiple short vehicle trips',
        timeCostNote: 'Saves overall weekly errand time',
        tradeOff:
          'Requires light planning ahead, yet replaces repeated evening rush-hour exposure with one calmer midday loop.',
      },
    ],
    aiSynthesis: (air, optA, optB) =>
      `Even modest tweaks to family errands in ${air.city} change where breathing happens: comparing "${optA.title}" and "${optB.title}" highlights how avoiding idling queues helps both your family’s breathing comfort and everyone waiting nearby.`,
  },
];

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  air,
  onApplyChoiceToRoutine,
}) => {
  const [catId, setCatId] = useState<ScenarioCategoryId>('commute');
  const category = SCENARIOS.find((c) => c.id === catId) || SCENARIOS[0];

  const [optionAId, setOptionAId] = useState<string>(category.options[0].id);
  const [optionBId, setOptionBId] = useState<string>(category.options[1].id);
  const [appliedIds, setAppliedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setAppliedIds({});
  }, [air.id, air.dataMode]);

  const handleSelectCategory = (nextId: ScenarioCategoryId) => {
    setCatId(nextId);
    const nextCat = SCENARIOS.find((c) => c.id === nextId) || SCENARIOS[0];
    setOptionAId(nextCat.options[0].id);
    setOptionBId(nextCat.options[1].id);
  };

  const optA = category.options.find((o) => o.id === optionAId) || category.options[0];
  const optB = category.options.find((o) => o.id === optionBId) || category.options[1];

  return (
    <section aria-labelledby="what-if-heading" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#8BAF95]" />
            What-If AI Simulator
          </span>
          <h2
            id="what-if-heading"
            className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#254334]"
          >
            Compare everyday choices side by side
          </h2>
          <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
            Test realistic swaps—commutes, exercise, home ventilation, and errands—and see honest trade-offs before changing your day.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {SCENARIOS.map((cat) => {
            const Icon = cat.icon;
            const active = cat.id === catId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all aeris-border ${
                  active
                    ? 'bg-[#254334] text-white'
                    : 'bg-white text-[#26352C] hover:bg-[#E6F0E5]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison Workspace */}
      <div className="rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Scenario A */}
          <div className="rounded-2xl bg-[#F7F7F1] p-5 aeris-border space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#79847A]">
                Choice A · Baseline
              </span>
              <select
                aria-label="Select Choice A"
                value={optA.id}
                onChange={(e) => setOptionAId(e.target.value)}
                className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#254334] aeris-border focus:outline-none"
              >
                {category.options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[#254334]">{optA.title}</h3>
              <p className="text-xs text-[#79847A] mt-0.5">{optA.subtitle}</p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span
                  className="inline-block rounded-full px-2.5 py-1 font-semibold"
                  style={{ backgroundColor: optA.exposureBadgeBg, color: optA.exposureBadgeText }}
                >
                  {optA.exposureLevel}
                </span>
              </div>
              <p className="text-[#26352C]">
                <strong>Footprint:</strong> {optA.footprintNote}
              </p>
              <p className="text-[#26352C]">
                <strong>Practicality:</strong> {optA.timeCostNote}
              </p>
              <p className="text-[#79847A] leading-relaxed">{optA.tradeOff}</p>
            </div>
          </div>

          {/* Scenario B */}
          <div className="rounded-2xl bg-[#E6F0E5]/55 p-5 aeris-border ring-1 ring-[#8BAF95]/60 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#254334]">
                Choice B · Alternative
              </span>
              <select
                aria-label="Select Choice B"
                value={optB.id}
                onChange={(e) => setOptionBId(e.target.value)}
                className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#254334] aeris-border focus:outline-none"
              >
                {category.options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[#254334]">{optB.title}</h3>
              <p className="text-xs text-[#79847A] mt-0.5">{optB.subtitle}</p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span
                  className="inline-block rounded-full px-2.5 py-1 font-semibold"
                  style={{ backgroundColor: optB.exposureBadgeBg, color: optB.exposureBadgeText }}
                >
                  {optB.exposureLevel}
                </span>
              </div>
              <p className="text-[#26352C]">
                <strong>Footprint:</strong> {optB.footprintNote}
              </p>
              <p className="text-[#26352C]">
                <strong>Practicality:</strong> {optB.timeCostNote}
              </p>
              <p className="text-[#26352C] leading-relaxed">{optB.tradeOff}</p>
            </div>

            {optB.routineAction && (
              <div className="pt-1">
                <button
                  type="button"
                  disabled={!!appliedIds[optB.id]}
                  onClick={() => {
                    onApplyChoiceToRoutine(optB.routineAction!);
                    setAppliedIds((prev) => ({ ...prev, [optB.id]: true }));
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    appliedIds[optB.id]
                      ? 'bg-white text-[#254334] aeris-border'
                      : 'bg-[#254334] text-white hover:bg-[#1b3327]'
                  }`}
                >
                  {appliedIds[optB.id] ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Added to My Routine
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      {optB.routineAction.label}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* AI Trade-off Synthesis */}
        <div className="rounded-2xl bg-[#254334] p-5 sm:p-6 text-[#F7F7F1] space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D5E5AD]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Comparison Synthesis · {air.city}
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
            {category.aiSynthesis(air, optA, optB)}
          </p>
          <p className="inline-flex items-start gap-1.5 pt-1 text-[11px] text-white/75">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#D5E5AD]" />
            Qualitative trade-offs only—AERIS never fabricates exact personal health percentages or unmeasured carbon savings.
          </p>
        </div>
      </div>
    </section>
  );
};
