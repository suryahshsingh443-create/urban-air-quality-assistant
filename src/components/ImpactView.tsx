import React from 'react';
import {
  CheckCircle2,
  Info,
  Leaf,
  ShieldCheck,
  Sparkles,
  Trees,
} from 'lucide-react';
import type {
  ChangeOneThingAction,
  CityAirProfile,
  IndoorChecklistItem,
  RoutineItem,
  UserPreferences,
} from '../types/aeris';
import { PersonalExposureFootprint } from './PersonalExposureFootprint';
import { WeeklyAirStory } from './WeeklyAirStory';

interface ImpactViewProps {
  air: CityAirProfile;
  prefs: UserPreferences;
  changeActions: ChangeOneThingAction[];
  routine: RoutineItem[];
  indoorChecklist: IndoorChecklistItem[];
}

export const ImpactView: React.FC<ImpactViewProps> = ({
  air,
  prefs,
  changeActions,
  routine,
  indoorChecklist,
}) => {
  const completedChanges = changeActions.filter((a) => a.completed);
  const completedRoutine = routine.filter((r) => r.completed);
  const completedIndoor = indoorChecklist.filter((i) => i.completed);

  const totalActionsDone =
    completedChanges.length + completedRoutine.length + completedIndoor.length;

  const personalExposureHighlights = [
    completedChanges.some((a) => a.id === 'cot-quieter-street')
      ? 'Less time beside heavy traffic on today’s commute'
      : 'Ready to shift off main traffic corridors',
    completedChanges.some((a) => a.id === 'cot-shift-window')
      ? 'Workout or outdoor timing adjusted away from peak haze'
      : 'Outdoor exertion window still open to optimize',
    completedIndoor.length > 0
      ? `Cleaner habits inside your home (${completedIndoor.length} checked today)`
      : 'Start one indoor dust or cooking habit to protect bedroom air',
  ];

  const footprintHighlights = [
    prefs.commuteMethod !== 'car-commute'
      ? 'Active or shared commute keeps tailpipe emissions off neighborhood streets'
      : completedChanges.some((a) => a.id === 'cot-quieter-street')
      ? 'One less unnecessary solo vehicle trip or idling period'
      : 'Replacing one short car errand helps lower street-level exhaust',
    'Avoiding open waste, incense, and unnecessary indoor burning',
    'Running appliances & cooking efficiently to reduce wasted energy',
  ];

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <Leaf className="h-3.5 w-3.5 text-[#8BAF95]" />
            Impact Lens
          </span>
          <h1 className="mt-1.5 font-display text-3xl sm:text-5xl font-extrabold text-[#254334]">
            Small choices. Visible impact.
          </h1>
          <p className="mt-2 text-base text-[#79847A] max-w-2xl leading-relaxed">
            AERIS separates what protects <strong>your own lungs today</strong> from what reduces <strong>community emissions</strong>—so progress stays clear, grounded, and honest.
          </p>
        </div>

        <div className="rounded-3xl bg-[#254334] px-6 py-5 text-[#F7F7F1] min-w-[240px]">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D5E5AD]">
            Today’s Completed Actions
          </span>
          <div className="mt-1 font-display text-4xl font-extrabold tabular-nums">
            {totalActionsDone}
          </div>
          <p className="mt-1 text-xs text-white/80">
            Across Change One Thing, My Routine, and Home Checklist
          </p>
        </div>
      </div>

      {/* Two Distinct Categories: Personal Exposure vs Environmental Footprint */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Exposure */}
        <section className="rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F1F4] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#254334]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Personal Exposure
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-[#254334]">
                What protects what you breathe
              </h2>
              <p className="mt-1 text-sm text-[#79847A]">
                These habits lower how much pollution reaches you and your family, even when citywide air in {air.city} is hazy.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {personalExposureHighlights.map((line) => (
              <div
                key={line}
                className="flex items-start gap-3 rounded-2xl bg-[#F7F7F1] p-4 aeris-border"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8BAF95] mt-0.5" />
                <p className="text-sm font-medium text-[#26352C]">{line}</p>
              </div>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-[#79847A] border-t border-[#26352C]/8 pt-4">
            <strong>Important distinction:</strong> Wearing a mask, shifting your run, or filtering bedroom air protects your personal exposure—it does not clean the city’s outdoor air.
          </p>
        </section>

        {/* Environmental Footprint */}
        <section className="rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F0E5] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#254334]">
              <Trees className="h-3.5 w-3.5" />
              Environmental Footprint
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-[#254334]">
              What reduces shared pollution
            </h2>
            <p className="mt-1 text-sm text-[#79847A]">
              Everyday choices that avoid adding fresh exhaust, smoke, and wasted energy into your neighborhood’s air.
            </p>
          </div>

          <div className="space-y-3">
            {footprintHighlights.map((line) => (
              <div
                key={line}
                className="flex items-start gap-3 rounded-2xl bg-[#F7F7F1] p-4 aeris-border"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-[#254334] mt-0.5" />
                <p className="text-sm font-medium text-[#26352C]">{line}</p>
              </div>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-[#79847A] border-t border-[#26352C]/8 pt-4">
            <strong>Honest reporting:</strong> AERIS expresses footprint habits in plain human terms rather than inventing unverified grams of CO₂ or medical percentages.
          </p>
        </section>
      </div>

      {/* Weekly Personal Impact Summary driven by user's completed actions */}
      <section className="rounded-3xl bg-[#E6F0E5]/55 p-6 sm:p-8 aeris-border space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
              Your Activity Summary
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#254334]">
              Weekly & daily habit momentum
            </h2>
          </div>
          <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#254334] aeris-border">
            Updated live as you check off actions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white p-5 aeris-border">
            <span className="text-xs font-medium text-[#79847A]">Change One Thing</span>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#254334] tabular-nums">
              {completedChanges.length} <span className="text-base font-normal text-[#79847A]">/ 3</span>
            </div>
            <p className="mt-1.5 text-xs text-[#79847A]">
              {completedChanges.length === 0
                ? 'Complete a priority shift on Today to log your first win.'
                : 'High-priority exposure shifts completed today.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 aeris-border">
            <span className="text-xs font-medium text-[#79847A]">Routine Steps</span>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#254334] tabular-nums">
              {completedRoutine.length}{' '}
              <span className="text-base font-normal text-[#79847A]">/ {routine.length}</span>
            </div>
            <p className="mt-1.5 text-xs text-[#79847A]">
              Daily commute, movement, and evening transitions followed.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 aeris-border">
            <span className="text-xs font-medium text-[#79847A]">Clean-Air Home Habits</span>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#254334] tabular-nums">
              {completedIndoor.length}{' '}
              <span className="text-base font-normal text-[#79847A]">/ {indoorChecklist.length}</span>
            </div>
            <p className="mt-1.5 text-xs text-[#79847A]">
              Zero-cost and practical steps protecting indoor sleep air.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl bg-white/90 p-4 text-xs leading-relaxed text-[#79847A] aeris-border">
          <Info className="h-4 w-4 shrink-0 text-[#8BAF95] mt-0.5" />
          <span>
            <strong>Methodology & assumptions:</strong> Weekly figures in this session reflect only the actions you have actually completed in AERIS—never pre-filled synthetic streaks. When you check off a commute, timing, or indoor habit, AERIS translates it into qualitative exposure and footprint outcomes without guessing unmeasured personal health metrics.
          </span>
        </div>
      </section>

      {/* PERSONAL EXPOSURE FOOTPRINT */}
      <PersonalExposureFootprint air={air} prefs={prefs} />

      {/* WEEKLY AIR STORY */}
      <WeeklyAirStory
        air={air}
        changeActions={changeActions}
        routine={routine}
        indoorChecklist={indoorChecklist}
      />
    </div>
  );
};
