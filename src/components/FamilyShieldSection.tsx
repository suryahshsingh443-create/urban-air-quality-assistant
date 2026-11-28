import React, { useState } from 'react';
import {
  Baby,
  Briefcase,
  HeartHandshake,
  ShieldCheck,
  Stethoscope,
  User,
  Wind,
} from 'lucide-react';
import { getFamilyGuidance } from '../data/familyProfiles';
import type { CityAirProfile, FamilyProfileId } from '../types/aeris';

interface FamilyShieldSectionProps {
  air: CityAirProfile;
}

const PROFILES: Array<{
  id: FamilyProfileId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'children', label: 'Children', icon: Baby },
  { id: 'adults', label: 'Adults', icon: User },
  { id: 'older-adults', label: 'Older adults', icon: HeartHandshake },
  { id: 'respiratory', label: 'Respiratory sensitivities', icon: Wind },
  { id: 'outdoor-workers', label: 'Outdoor workers', icon: Briefcase },
];

type ActivityFocus = 'all' | 'outdoor' | 'exercise' | 'travel' | 'indoor';

const ACTIVITY_FILTERS: Array<{ id: ActivityFocus; label: string }> = [
  { id: 'all', label: 'All guidance' },
  { id: 'outdoor', label: 'Outdoor activity' },
  { id: 'exercise', label: 'Exercise' },
  { id: 'travel', label: 'Travel' },
  { id: 'indoor', label: 'Indoor alternatives' },
];

export const FamilyShieldSection: React.FC<FamilyShieldSectionProps> = ({ air }) => {
  const [selectedId, setSelectedId] = useState<FamilyProfileId>('children');
  const [activityFocus, setActivityFocus] = useState<ActivityFocus>('all');
  const guidance = getFamilyGuidance(selectedId, air);

  return (
    <section aria-labelledby="family-shield-heading" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#8BAF95]" />
            Family Air Shield
          </span>
          <h2
            id="family-shield-heading"
            className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#254334]"
          >
            Care tailored to everyone at home
          </h2>
          <p className="mt-1 text-sm text-[#79847A] max-w-2xl">
            Empathetic, practical precautions for each member of your household based on {air.city}’s current air conditions.
          </p>
        </div>

        {/* Activity-specific filter */}
        <div className="flex flex-wrap gap-1.5">
          {ACTIVITY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActivityFocus(f.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors aeris-border ${
                activityFocus === f.id
                  ? 'bg-[#E6F0E5] text-[#254334] ring-1 ring-[#8BAF95]'
                  : 'bg-white text-[#79847A] hover:text-[#254334]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Elegant Profile Selector */}
      <div className="flex flex-wrap gap-2">
        {PROFILES.map((prof) => {
          const Icon = prof.icon;
          const active = selectedId === prof.id;
          return (
            <button
              key={prof.id}
              type="button"
              onClick={() => setSelectedId(prof.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all aeris-border ${
                active
                  ? 'bg-[#254334] text-[#F7F7F1] shadow-sm'
                  : 'bg-white text-[#26352C] hover:bg-[#E6F0E5]/60'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#D5E5AD]' : 'text-[#8BAF95]'}`} />
              {prof.label}
            </button>
          );
        })}
      </div>

      {/* Editorial Asymmetric Guidance Panel */}
      <div className="rounded-3xl bg-white p-6 sm:p-8 aeris-border aeris-card-shadow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl bg-[#E8F1F4]/65 p-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#79847A]">
                Selected Profile
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#254334]">
                {guidance.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#26352C]">
                {guidance.tagline}
              </p>
            </div>

            <div className="mt-6 rounded-xl bg-white/90 p-3.5 text-xs leading-relaxed text-[#26352C] aeris-border">
              <div className="flex items-center gap-1.5 font-semibold text-[#254334] mb-1">
                <Stethoscope className="h-3.5 w-3.5 text-[#8BAF95]" />
                When to seek medical advice
              </div>
              <p className="text-[#79847A]">{guidance.medicalCareNote}</p>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {(activityFocus === 'all' || activityFocus === 'outdoor') && (
              <div
                className={`space-y-1.5 pb-4 sm:pb-0 ${
                  activityFocus === 'all'
                    ? 'border-b sm:border-b-0 sm:border-r border-[#26352C]/8 sm:pr-5'
                    : 'sm:col-span-2 rounded-2xl bg-[#F7F7F1] p-5 aeris-border'
                }`}
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8BAF95]">
                  Outdoor activity adjustments
                </span>
                <p className="text-sm leading-relaxed text-[#26352C]">{guidance.outdoorActivity}</p>
              </div>
            )}

            {(activityFocus === 'all' || activityFocus === 'exercise') && (
              <div
                className={`space-y-1.5 pb-4 sm:pb-0 ${
                  activityFocus === 'all'
                    ? 'border-b sm:border-b-0 border-[#26352C]/8'
                    : 'sm:col-span-2 rounded-2xl bg-[#F7F7F1] p-5 aeris-border'
                }`}
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8BAF95]">
                  Exercise intensity
                </span>
                <p className="text-sm leading-relaxed text-[#26352C]">{guidance.exerciseIntensity}</p>
              </div>
            )}

            {(activityFocus === 'all' || activityFocus === 'travel') && (
              <div
                className={`space-y-1.5 pb-4 sm:pb-0 ${
                  activityFocus === 'all'
                    ? 'border-b sm:border-b-0 sm:border-r border-[#26352C]/8 sm:pr-5 sm:pt-2'
                    : 'sm:col-span-2 rounded-2xl bg-[#F7F7F1] p-5 aeris-border'
                }`}
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8BAF95]">
                  Travel considerations
                </span>
                <p className="text-sm leading-relaxed text-[#26352C]">{guidance.travelConsiderations}</p>
              </div>
            )}

            {(activityFocus === 'all' || activityFocus === 'indoor') && (
              <div
                className={`space-y-1.5 ${
                  activityFocus === 'all'
                    ? 'sm:pt-2'
                    : 'sm:col-span-2 rounded-2xl bg-[#F7F7F1] p-5 aeris-border'
                }`}
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8BAF95]">
                  Indoor alternatives
                </span>
                <p className="text-sm leading-relaxed text-[#26352C]">{guidance.indoorAlternatives}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
