import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Check,
  Clock,
  Plus,
  RefreshCw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import type {
  ActivityPreference,
  CityAirProfile,
  RoutineItem,
  UserPreferences,
  UserRole,
} from '../types/aeris';

interface MyRoutineViewProps {
  air: CityAirProfile;
  prefs: UserPreferences;
  routine: RoutineItem[];
  onUpdatePrefs: (next: UserPreferences) => void;
  onRegenerate: () => void;
  onToggleComplete: (id: string) => void;
  onToggleAlternative: (id: string) => void;
  onUpdateActivityTitle: (id: string, title: string) => void;
  onAddCustomActivity: (time: string, activity: string) => void;
}

const ROLE_OPTIONS: Array<{ id: UserRole; label: string }> = [
  { id: 'student', label: 'Student' },
  { id: 'working-professional', label: 'Working professional' },
  { id: 'parent-caregiver', label: 'Parent / caregiver' },
  { id: 'outdoor-worker', label: 'Outdoor worker' },
  { id: 'fitness-enthusiast', label: 'Fitness enthusiast' },
  { id: 'senior-citizen', label: 'Senior citizen' },
];

const ACTIVITY_PREFS: Array<{ id: ActivityPreference; label: string }> = [
  { id: 'walking', label: 'Walking' },
  { id: 'cycling', label: 'Cycling' },
  { id: 'public-transport', label: 'Public transport' },
  { id: 'car-commute', label: 'Bike / car commuting' },
  { id: 'outdoor-exercise', label: 'Outdoor exercise' },
  { id: 'school-dropoff', label: 'School drop-off' },
  { id: 'grocery-shopping', label: 'Grocery shopping' },
  { id: 'work-from-home', label: 'Working from home' },
];

export const MyRoutineView: React.FC<MyRoutineViewProps> = ({
  air,
  prefs,
  routine,
  onUpdatePrefs,
  onRegenerate,
  onToggleComplete,
  onToggleAlternative,
  onUpdateActivityTitle,
  onAddCustomActivity,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newTime, setNewTime] = useState('5:00 PM');
  const [newTitle, setNewTitle] = useState('');

  const completedCount = routine.filter((r) => r.completed).length;

  const togglePrefActivity = (act: ActivityPreference) => {
    const exists = prefs.activities.includes(act);
    const nextActs = exists
      ? prefs.activities.filter((a) => a !== act)
      : [...prefs.activities, act];
    onUpdatePrefs({ ...prefs, activities: nextActs });
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddCustomActivity(newTime.trim() || '5:00 PM', newTitle.trim());
    setNewTitle('');
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <Sparkles className="h-3.5 w-3.5 text-[#8BAF95]" />
            Adaptive Day Planner
          </span>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold text-[#254334]">
            My Routine in {air.city}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#79847A] max-w-2xl">
            Realistic adjustments synced to AQI {air.aqi} ({air.dominantPollutant}) and your hourly forecast—designed so you can live normally with lower exposure.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl bg-white px-4 py-2.5 aeris-border">
            <span className="text-xs font-semibold text-[#254334] tabular-nums">
              {completedCount} of {routine.length} steps completed
            </span>
          </div>
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#254334] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1b3327] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate routine
          </button>
        </div>
      </div>

      {/* Personalization Controls */}
      <div className="rounded-3xl bg-white p-5 sm:p-7 aeris-border aeris-card-shadow space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#79847A]">
          <Sliders className="h-3.5 w-3.5 text-[#8BAF95]" />
          Personalize your day
        </div>

        <div>
          <p className="text-xs font-semibold text-[#254334] mb-2">Role</p>
          <div className="flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => onUpdatePrefs({ ...prefs, role: role.id })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors aeris-border ${
                  prefs.role === role.id
                    ? 'bg-[#254334] text-white'
                    : 'bg-[#F7F7F1] text-[#26352C] hover:bg-[#E6F0E5]'
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#254334] mb-2">Daily activities & travel</p>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_PREFS.map((act) => {
              const active = prefs.activities.includes(act.id);
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => togglePrefActivity(act.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors aeris-border ${
                    active
                      ? 'bg-[#E6F0E5] text-[#254334] ring-1 ring-[#8BAF95]'
                      : 'bg-white text-[#79847A] hover:text-[#254334]'
                  }`}
                >
                  {active && <Check className="h-3 w-3" />}
                  {act.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Timeline */}
      <div className="relative space-y-4 pl-0 sm:pl-6">
        <div className="hidden sm:block absolute left-2.5 top-4 bottom-4 w-px bg-[#26352C]/12" />

        {routine.map((item) => {
          const isEditing = editingId === item.id;
          return (
            <motion.div
              key={item.id}
              layout
              className={`relative rounded-3xl p-5 sm:p-6 aeris-border transition-all ${
                item.completed
                  ? 'bg-[#E6F0E5]/70 ring-1 ring-[#8BAF95]'
                  : 'bg-white aeris-card-shadow'
              }`}
            >
              {/* Timeline dot */}
              <span
                className={`hidden sm:flex absolute -left-[22px] top-7 h-4 w-4 rounded-full border-2 border-[#F7F7F1] ${
                  item.completed ? 'bg-[#254334]' : 'bg-[#8BAF95]'
                }`}
              />

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F7F1] px-3 py-1 text-xs font-semibold text-[#254334] tabular-nums">
                      <Clock className="h-3 w-3 text-[#8BAF95]" />
                      {item.time}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.exposureImpact === 'Higher potential benefit'
                          ? 'bg-[#E6F0E5] text-[#254334]'
                          : item.exposureImpact === 'Moderate'
                          ? 'bg-[#E8F1F4] text-[#254334]'
                          : 'bg-[#F7F7F1] text-[#79847A]'
                      }`}
                    >
                      Exposure impact: {item.exposureImpact}
                    </span>
                    <span className="text-[11px] text-[#79847A]">
                      Effort: {item.effortLevel}
                    </span>
                  </div>

                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (editValue.trim()) {
                          onUpdateActivityTitle(item.id, editValue.trim());
                        }
                        setEditingId(null);
                      }}
                      className="flex flex-wrap gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 min-w-[200px] rounded-xl bg-[#F7F7F1] px-3 py-1.5 text-sm font-semibold text-[#254334] aeris-border"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-[#254334] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-xl bg-[#F7F7F1] px-3 py-1.5 text-xs font-semibold text-[#79847A]"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-3">
                      <h3
                        className={`font-display text-lg sm:text-xl font-bold text-[#254334] ${
                          item.completed ? 'line-through opacity-75' : ''
                        }`}
                      >
                        {item.activity}
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditValue(item.activity);
                        }}
                        className="text-[11px] font-semibold text-[#79847A] hover:text-[#254334] underline"
                      >
                        Change
                      </button>
                    </div>
                  )}

                  {/* Active Recommendation vs Alternative */}
                  <div className="rounded-2xl bg-[#F7F7F1] p-4 space-y-2">
                    <p className="text-sm leading-relaxed text-[#26352C]">
                      <strong className="text-[#254334]">
                        {item.usingAlternative ? 'Alternative chosen: ' : 'AERIS suggestion: '}
                      </strong>
                      {item.usingAlternative ? item.alternativeAction : item.suggestion}
                    </p>
                    <p className="text-xs leading-relaxed text-[#79847A]">
                      <strong className="text-[#26352C]">Why this matters: </strong>
                      {item.whyItMatters}
                    </p>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleComplete(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                      item.completed
                        ? 'bg-[#254334] text-white'
                        : 'bg-[#E6F0E5] text-[#254334] hover:bg-[#D5E5AD]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {item.completed ? 'Completed' : 'Mark done'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleAlternative(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#79847A] aeris-border hover:text-[#254334]"
                  >
                    <ArrowLeftRight className="h-3 w-3" />
                    {item.usingAlternative ? 'Use primary plan' : 'Use alternative'}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Add custom activity */}
      <form
        onSubmit={handleAddCustom}
        className="rounded-3xl bg-white p-5 sm:p-6 aeris-border flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
      >
        <div className="sm:w-36">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#79847A] mb-1">
            Time
          </label>
          <input
            type="text"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            placeholder="5:00 PM"
            className="w-full rounded-xl bg-[#F7F7F1] px-3 py-2 text-sm text-[#26352C] aeris-border"
          />
        </div>
        <div className="flex-1">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#79847A] mb-1">
            Add an activity to your day
          </label>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g., Evening dog walk, pickup pharmacy order..."
            className="w-full rounded-xl bg-[#F7F7F1] px-3 py-2 text-sm text-[#26352C] aeris-border"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#254334] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1c3327]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add to timeline
        </button>
      </form>
    </div>
  );
};
