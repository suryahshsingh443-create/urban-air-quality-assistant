import React from 'react';
import { BookOpen, Calendar, Info, ShieldCheck, Wind } from 'lucide-react';
import type {
  ChangeOneThingAction,
  CityAirProfile,
  IndoorChecklistItem,
  RoutineItem,
} from '../types/aeris';
import { getAqiMeta } from '../utils/aqi';

interface WeeklyAirStoryProps {
  air: CityAirProfile;
  changeActions: ChangeOneThingAction[];
  routine: RoutineItem[];
  indoorChecklist: IndoorChecklistItem[];
}

export const WeeklyAirStory: React.FC<WeeklyAirStoryProps> = ({
  air,
  changeActions,
  routine,
  indoorChecklist,
}) => {
  const completedChanges = changeActions.filter((a) => a.completed).length;
  const completedRoutine = routine.filter((r) => r.completed).length;
  const completedIndoor = indoorChecklist.filter((i) => i.completed).length;

  // Transparent simulated 7-day backdrop scaled around current city AQI so trend storytelling is clearly labeled
  const weeklyContext = [
    { day: 'Mon', aqi: Math.max(22, Math.round(air.aqi * 0.9)), note: 'Steady breeze' },
    { day: 'Tue', aqi: Math.max(24, Math.round(air.aqi * 1.04)), note: 'Morning haze' },
    { day: 'Wed', aqi: Math.max(20, Math.round(air.aqi * 0.85)), note: 'Midday clearing' },
    { day: 'Thu', aqi: Math.max(26, Math.round(air.aqi * 1.12)), note: 'Calm inversion' },
    { day: 'Fri', aqi: Math.max(24, Math.round(air.aqi * 0.96)), note: 'Light wind' },
    { day: 'Sat', aqi: Math.max(22, Math.round(air.aqi * 0.93)), note: 'Weekend mix' },
    { day: 'Today', aqi: air.aqi, note: air.dataMode === 'live' ? 'Live AQI' : 'Demo AQI' },
  ];

  const maxWeeklyAqi = Math.max(180, ...weeklyContext.map((d) => d.aqi));

  return (
    <section aria-labelledby="weekly-story-heading" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <BookOpen className="h-3.5 w-3.5 text-[#8BAF95]" />
            Weekly Air Story
          </span>
          <h2
            id="weekly-story-heading"
            className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#254334]"
          >
            Your week beside {air.city}’s atmosphere
          </h2>
          <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
            See your completed lifestyle habits alongside broader atmospheric shifts—keeping personal protection separate from regional weather changes.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F9F0DD] px-3.5 py-1.5 text-xs font-semibold text-[#6E4E16] aeris-border self-start">
          <Calendar className="h-3.5 w-3.5" />
          Mon–Sat contextual sample · Today {air.dataMode}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Regional Air Trend Story */}
        <div className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8BAF95]">
                Actual & Contextual City Air
              </span>
              <h3 className="font-display text-xl font-bold text-[#254334] mt-0.5">
                7-day atmospheric context
              </h3>
            </div>
            <Wind className="h-5 w-5 text-[#8BAF95]" />
          </div>

          <div className="grid grid-cols-7 gap-2 items-end rounded-2xl bg-[#F7F7F1] p-4 h-44">
            {weeklyContext.map((d) => {
              const meta = getAqiMeta(d.aqi);
              const heightPct = Math.min(100, Math.max(18, (d.aqi / maxWeeklyAqi) * 100));
              const isToday = d.day === 'Today';
              return (
                <div key={d.day} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[11px] font-bold text-[#254334] tabular-nums">
                    {d.aqi}
                  </span>
                  <div
                    className={`w-full max-w-[32px] rounded-t-lg transition-all ${
                      isToday ? 'ring-2 ring-[#254334] ring-offset-1' : 'opacity-80'
                    }`}
                    style={{ height: `${heightPct}%`, backgroundColor: meta.ringColor }}
                  />
                  <span className={`text-[11px] ${isToday ? 'font-bold text-[#254334]' : 'text-[#79847A]'}`}>
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-xs leading-relaxed text-[#79847A]">
            <strong>What drove city air:</strong> Wind speed, overnight temperature inversions, and regional urban emissions determine citywide AQI swings—factors outside any single household’s immediate control.
          </p>
        </div>

        {/* Personal Actions Story */}
        <div className="lg:col-span-5 rounded-3xl bg-[#254334] p-6 sm:p-8 text-[#F7F7F1] flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D5E5AD]">
              <ShieldCheck className="h-3.5 w-3.5" />
              What Your Choices Changed
            </span>
            <h3 className="font-display text-2xl font-bold">
              {completedChanges + completedRoutine + completedIndoor > 0
                ? 'Active protective habits logged'
                : 'Your story starts with one small shift'}
            </h3>

            <ul className="space-y-2.5 text-sm text-white/90">
              <li className="flex items-center justify-between border-b border-white/12 pb-2">
                <span>Priority shifts (Change One Thing)</span>
                <strong className="tabular-nums text-[#D5E5AD]">{completedChanges} / 3</strong>
              </li>
              <li className="flex items-center justify-between border-b border-white/12 pb-2">
                <span>Daily routine adaptations</span>
                <strong className="tabular-nums text-[#D5E5AD]">
                  {completedRoutine} / {routine.length}
                </strong>
              </li>
              <li className="flex items-center justify-between">
                <span>Clean-air home checklist</span>
                <strong className="tabular-nums text-[#D5E5AD]">
                  {completedIndoor} / {indoorChecklist.length}
                </strong>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 text-xs leading-relaxed text-white/85">
            <div className="flex items-center gap-1.5 font-semibold text-[#D5E5AD] mb-1">
              <Info className="h-3.5 w-3.5" />
              Clear boundary
            </div>
            Personal habits protect your household’s breathing zone and reduce avoidable solo car/smoke emissions, while citywide AQI rises and falls with regional weather and collective policy.
          </div>
        </div>
      </div>
    </section>
  );
};
