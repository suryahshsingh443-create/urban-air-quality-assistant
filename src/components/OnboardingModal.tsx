import React, { useEffect, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import type {
  ActivityPreference,
  HouseholdType,
  SensitivityPreference,
  UserPreferences,
  UserRole,
} from '../types/aeris';

interface OnboardingModalProps {
  isOpen: boolean;
  initialPrefs: UserPreferences;
  currentCity: string;
  onOpenLocationPicker: () => void;
  onSave: (prefs: UserPreferences) => void;
  onSkip: () => void;
}

const ROLES: Array<{ id: UserRole; label: string }> = [
  { id: 'working-professional', label: 'Working professional' },
  { id: 'parent-caregiver', label: 'Parent / caregiver' },
  { id: 'student', label: 'Student' },
  { id: 'fitness-enthusiast', label: 'Fitness enthusiast' },
  { id: 'outdoor-worker', label: 'Outdoor worker' },
  { id: 'senior-citizen', label: 'Senior citizen' },
];

const COMMUTES: Array<{ id: UserPreferences['commuteMethod']; label: string }> = [
  { id: 'public-transport', label: 'Public transport' },
  { id: 'walking', label: 'Walking' },
  { id: 'cycling', label: 'Cycling' },
  { id: 'car-commute', label: 'Car / bike' },
  { id: 'work-from-home', label: 'Mostly from home' },
];

const ACTIVITIES: Array<{ id: ActivityPreference; label: string }> = [
  { id: 'walking', label: 'Daily walks' },
  { id: 'outdoor-exercise', label: 'Outdoor exercise' },
  { id: 'school-dropoff', label: 'School drop-off' },
  { id: 'grocery-shopping', label: 'Grocery runs' },
  { id: 'cycling', label: 'Cycling' },
  { id: 'work-from-home', label: 'Work from home' },
];

const HOUSEHOLDS: Array<{ id: HouseholdType; label: string }> = [
  { id: 'solo', label: 'Living solo' },
  { id: 'couple', label: 'Couple / roommates' },
  { id: 'family-with-kids', label: 'Family with children' },
  { id: 'multigenerational', label: 'Multigenerational home' },
];

const SENSITIVITIES: Array<{ id: SensitivityPreference; label: string }> = [
  { id: 'none', label: 'No specific sensitivity' },
  { id: 'children', label: 'Young children at home' },
  { id: 'older-adults', label: 'Older adults at home' },
  { id: 'respiratory-sensitivity', label: 'Asthma / airway sensitivity' },
  { id: 'cardiovascular-caution', label: 'Heart / stamina caution' },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialPrefs,
  currentCity,
  onOpenLocationPicker,
  onSave,
  onSkip,
}) => {
  const [draft, setDraft] = useState<UserPreferences>(initialPrefs);

  useEffect(() => {
    if (isOpen) {
      setDraft(initialPrefs);
    }
  }, [isOpen, initialPrefs]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onSkip]);

  if (!isOpen) return null;

  const toggleActivity = (act: ActivityPreference) => {
    setDraft((prev) => ({
      ...prev,
      activities: prev.activities.includes(act)
        ? prev.activities.filter((a) => a !== act)
        : [...prev.activities, act],
    }));
  };

  const toggleSensitivity = (sens: SensitivityPreference) => {
    setDraft((prev) => {
      if (sens === 'none') {
        return { ...prev, sensitivities: ['none'] };
      }
      const withoutNone = prev.sensitivities.filter((s) => s !== 'none');
      const exists = withoutNone.includes(sens);
      const next = exists ? withoutNone.filter((s) => s !== sens) : [...withoutNone, sens];
      return { ...prev, sensitivities: next.length ? next : ['none'] };
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onSkip();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#254334]/35 p-4 backdrop-blur-xs"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        className="w-full max-w-2xl rounded-3xl bg-[#F7F7F1] p-6 sm:p-8 shadow-2xl aeris-border max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F0E5] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#254334]">
              <Sparkles className="h-3 w-3" />
              Personalize AERIS
            </span>
            <h2 id="onboarding-title" className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#254334]">
              Tailor air guidance to your day
            </h2>
            <p className="mt-1 text-sm text-[#79847A]">
              Quick, lightweight preferences—no account required. You can skip and edit anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip personalization"
            className="rounded-full bg-white p-2 text-[#79847A] aeris-border hover:text-[#254334]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* City summary */}
          <div className="flex items-center justify-between rounded-2xl bg-white p-4 aeris-border">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#79847A]">
                Current City
              </span>
              <p className="font-display text-base font-bold text-[#254334]">{currentCity}</p>
            </div>
            <button
              type="button"
              onClick={onOpenLocationPicker}
              className="rounded-full bg-[#E6F0E5] px-3.5 py-1.5 text-xs font-semibold text-[#254334] hover:bg-[#D5E5AD] transition-colors"
            >
              Change city
            </button>
          </div>

          {/* Role */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#79847A] mb-2.5">
              Main daily profile
            </p>
            <div className="flex flex-wrap gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, role: r.id }))}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-all aeris-border ${
                    draft.role === r.id
                      ? 'bg-[#254334] text-white'
                      : 'bg-white text-[#26352C] hover:bg-[#E6F0E5]/50'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Commute */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#79847A] mb-2.5">
              Primary commute method
            </p>
            <div className="flex flex-wrap gap-2">
              {COMMUTES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, commuteMethod: c.id }))}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-all aeris-border ${
                    draft.commuteMethod === c.id
                      ? 'bg-[#254334] text-white'
                      : 'bg-white text-[#26352C] hover:bg-[#E6F0E5]/50'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Outdoor activities */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#79847A] mb-2.5">
              Regular activities
            </p>
            <div className="flex flex-wrap gap-2">
              {ACTIVITIES.map((a) => {
                const active = draft.activities.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleActivity(a.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all aeris-border ${
                      active
                        ? 'bg-[#E6F0E5] text-[#254334] ring-1 ring-[#8BAF95]'
                        : 'bg-white text-[#79847A] hover:text-[#254334]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Household & sensitivities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#79847A] mb-2.5">
                Household type
              </p>
              <div className="space-y-1.5">
                {HOUSEHOLDS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, householdType: h.id }))}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold aeris-border transition-colors ${
                      draft.householdType === h.id
                        ? 'bg-[#254334] text-white'
                        : 'bg-white text-[#26352C] hover:bg-[#E6F0E5]/40'
                    }`}
                  >
                    {h.label}
                    {draft.householdType === h.id && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#79847A] mb-2.5">
                Extra care preferences
              </p>
              <div className="space-y-1.5">
                {SENSITIVITIES.map((s) => {
                  const active = draft.sensitivities.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSensitivity(s.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold aeris-border transition-colors ${
                        active
                          ? 'bg-[#E6F0E5] text-[#254334] ring-1 ring-[#8BAF95]'
                          : 'bg-white text-[#26352C] hover:bg-[#E6F0E5]/40'
                      }`}
                    >
                      {s.label}
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#26352C]/10 pt-5">
          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-semibold text-[#79847A] hover:text-[#254334]"
          >
            Skip for now (use defaults)
          </button>
          <button
            type="button"
            onClick={() => onSave({ ...draft, onboardingCompleted: true })}
            className="rounded-full bg-[#254334] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1c3327] transition-colors shadow-sm"
          >
            Save & update my day
          </button>
        </div>
      </div>
    </div>
  );
};
