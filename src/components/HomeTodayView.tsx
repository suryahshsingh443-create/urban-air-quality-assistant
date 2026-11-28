import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  MessageCircleHeart,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  generateDailyBrief,
  generateHeroSupportText,
} from '../services/aiEngine';
import type {
  ChangeOneThingAction,
  ChatActionSuggestion,
  CityAirProfile,
  NavTab,
  UserPreferences,
} from '../types/aeris';
import { getHeroHeadline } from '../utils/aqi';
import { AirTimeline } from './AirTimeline';
import { AqiGauge } from './AqiGauge';
import { FamilyShieldSection } from './FamilyShieldSection';
import { LivingAtmosphere } from './LivingAtmosphere';
import { LivingCity } from './LivingCity';
import { WhatIfSimulator } from './WhatIfSimulator';
import { WhatsInYourAir } from './WhatsInYourAir';

interface HomeTodayViewProps {
  air: CityAirProfile;
  prefs: UserPreferences;
  isLoadingAir: boolean;
  airErrorNotice: string | null;
  changeActions: ChangeOneThingAction[];
  onToggleChangeAction: (id: string) => void;
  onNavigate: (tab: NavTab) => void;
  onRefreshAir: () => void;
  onOpenOnboarding: () => void;
  onDismissOnboardingHint: () => void;
  showOnboardingHint: boolean;
  onApplySimulatorChoice: (action: ChatActionSuggestion) => void;
}

export const HomeTodayView: React.FC<HomeTodayViewProps> = ({
  air,
  prefs,
  isLoadingAir,
  airErrorNotice,
  changeActions,
  onToggleChangeAction,
  onNavigate,
  onRefreshAir,
  onOpenOnboarding,
  onDismissOnboardingHint,
  showOnboardingHint,
  onApplySimulatorChoice,
}) => {
  const [gaugeExpanded, setGaugeExpanded] = useState(false);
  const [openLearnMoreId, setOpenLearnMoreId] = useState<string | null>(null);

  const headline = getHeroHeadline(air);
  const heroSupport = generateHeroSupportText(air, prefs);
  const brief = generateDailyBrief(air, prefs);
  const completedCount = changeActions.filter((a) => a.completed).length;

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* Lightweight, non-blocking personalization welcome strip */}
      {showOnboardingHint && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#E6F0E5] px-4 py-3 text-xs sm:text-sm text-[#254334] aeris-border">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#254334]" />
            <span>
              <strong>Personalize AERIS in 20 seconds:</strong> tell us your commute and household for tailored daily guidance.
            </span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="rounded-full bg-[#254334] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1b3327] transition-colors"
            >
              Personalize
            </button>
            <button
              type="button"
              onClick={onDismissOnboardingHint}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-[#79847A] hover:text-[#254334]"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Subtle error/fallback notice when live API failed or offline */}
      {airErrorNotice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F9F0DD] px-4 py-3 text-xs sm:text-sm text-[#6E4E16] aeris-border">
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {airErrorNotice}
          </span>
          <button
            type="button"
            onClick={onRefreshAir}
            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#254334] aeris-border"
          >
            <RefreshCw className="h-3 w-3" />
            Retry live
          </button>
        </div>
      )}

      {/* HERO — "YOUR DAY, THROUGH THE AIR" with Living Atmosphere */}
      <section className="relative overflow-hidden rounded-[2rem] bg-white/75 p-6 sm:p-10 lg:p-12 aeris-border aeris-soft-shadow">
        <LivingAtmosphere aqi={air.aqi} />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#254334] aeris-border">
              <span className="h-2 w-2 rounded-full bg-[#8BAF95]" />
              Your day, through the air · {air.city}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.06] tracking-tight text-[#254334]">
              {headline}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#26352C]/90 max-w-xl">
              {heroSupport}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="inline-flex items-center gap-2 rounded-full bg-[#254334] px-6 py-3.5 text-sm font-semibold text-[#F7F7F1] shadow-sm hover:bg-[#1b3327] transition-all hover:translate-y-[-1px]"
              >
                Build my healthier day
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('ask')}
                className="inline-flex items-center gap-2 rounded-full bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#254334] aeris-border hover:bg-[#E6F0E5]/70 transition-colors"
              >
                <MessageCircleHeart className="h-4 w-4 text-[#8BAF95]" />
                Ask AERIS
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            {isLoadingAir ? (
              <div className="rounded-3xl bg-white/90 p-8 aeris-border animate-pulse space-y-4">
                <div className="h-4 w-32 rounded bg-[#E6F0E5]" />
                <div className="h-36 rounded-2xl bg-[#F7F7F1]" />
                <div className="h-3 w-3/4 rounded bg-[#E6F0E5]" />
              </div>
            ) : (
              <AqiGauge
                air={air}
                expanded={gaugeExpanded}
                onToggleExpand={() => setGaugeExpanded((v) => !v)}
              />
            )}
          </div>
        </div>
      </section>

      {/* AI DAILY BRIEF — "Your air, translated." */}
      <section aria-labelledby="air-translated-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
              <Sparkles className="h-3.5 w-3.5 text-[#8BAF95]" />
              AI Daily Brief
            </span>
            <h2
              id="air-translated-heading"
              className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#254334]"
            >
              Your air, translated.
            </h2>
          </div>
          <p className="text-xs text-[#79847A]">
            Tailored for {prefs.role.replace('-', ' ')} ·{' '}
            {air.dataMode === 'demo' ? 'Sample guidance (Demo data)' : 'Live regional briefing'}
          </p>
        </div>

        {/* Editorial split narrative instead of uniform identical cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl bg-[#254334] p-7 sm:p-8 text-[#F7F7F1] flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D5E5AD]">
                  What today’s air means
                </span>
                <p className="mt-2 text-base sm:text-lg leading-relaxed text-white/95">
                  {brief.meaning}
                </p>
              </div>
              <div className="border-t border-white/15 pt-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E9C98A]">
                  Worth prioritizing first
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                  {brief.prioritize}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('indoor')}
              className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-white/12 px-4 py-2 text-xs font-semibold text-[#D5E5AD] hover:bg-white/20 transition-colors"
            >
              Explore clean-air home habits
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white p-7 sm:p-8 aeris-border aeris-card-shadow divide-y divide-[#26352C]/8">
            <div className="pb-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#D98978]">
                Who should take extra care
              </span>
              <p className="mt-1.5 text-sm sm:text-[15px] leading-relaxed text-[#26352C]">
                {brief.whoShouldBeCareful}
              </p>
            </div>
            <div className="py-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#79847A]">
                What to adjust gently
              </span>
              <p className="mt-1.5 text-sm sm:text-[15px] leading-relaxed text-[#26352C]">
                {brief.adjustToday}
              </p>
            </div>
            <div className="pt-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8BAF95]">
                Safe to continue as normal
              </span>
              <p className="mt-1.5 text-sm sm:text-[15px] leading-relaxed text-[#26352C]">
                {brief.safeToContinue}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SIGNATURE FEATURE — "CHANGE ONE THING" */}
      <section aria-labelledby="change-one-thing-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#79847A]">
              Today’s Top 3 Priorities
            </span>
            <h2
              id="change-one-thing-heading"
              className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#254334]"
            >
              Change one thing today
            </h2>
            <p className="mt-1 text-sm text-[#79847A] max-w-xl">
              Instead of twenty overwhelming rules, pick one to three practical shifts with real everyday value.
            </p>
          </div>

          {/* Progress Tracker */}
          <div className="rounded-2xl bg-white px-4 py-3 aeris-border min-w-[215px]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#254334]">
              <span>{completedCount} of 3 changes completed</span>
              <span className="text-[#8BAF95] tabular-nums">
                {Math.round((completedCount / 3) * 100)}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFEFE8]">
              <motion.div
                className="h-full rounded-full bg-[#8BAF95]"
                initial={false}
                animate={{ width: `${(completedCount / 3) * 100}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {changeActions.map((action) => {
            const isLearnOpen = openLearnMoreId === action.id;
            return (
              <motion.div
                key={action.id}
                layout
                className={`flex flex-col justify-between rounded-3xl p-6 aeris-border transition-all ${
                  action.completed
                    ? 'bg-[#E6F0E5]/75 ring-1 ring-[#8BAF95]'
                    : 'bg-white aeris-card-shadow'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-display text-xs font-bold tracking-[0.16em] text-[#8BAF95]">
                      {action.indexLabel}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleChangeAction(action.id)}
                      aria-pressed={action.completed}
                      aria-label={`Mark "${action.title}" as ${action.completed ? 'incomplete' : 'completed'}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                        action.completed
                          ? 'border-[#254334] bg-[#254334] text-white scale-105'
                          : 'border-[#26352C]/20 bg-[#F7F7F1] text-transparent hover:border-[#254334]'
                      }`}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>

                  <h3
                    className={`mt-3 font-display text-xl font-bold text-[#254334] ${
                      action.completed ? 'line-through decoration-[#8BAF95] opacity-80' : ''
                    }`}
                  >
                    {action.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#26352C]">{action.summary}</p>

                  <div className="mt-4 rounded-2xl bg-[#F7F7F1] p-3.5 text-xs leading-relaxed text-[#26352C]">
                    <span className="font-semibold text-[#254334]">Why this matters: </span>
                    <span className="text-[#79847A]">{action.whyItMatters}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#26352C]/8 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#79847A]">
                    <span className="rounded-full bg-[#E8F1F4] px-2.5 py-1 text-[#254334]">
                      {action.expectedImpact}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {action.timeRequired} · {action.difficulty}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenLearnMoreId(isLearnOpen ? null : action.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#254334] hover:underline"
                  >
                    {isLearnOpen ? 'Hide context' : 'Learn more'}
                    {isLearnOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {isLearnOpen && (
                    <p className="text-xs leading-relaxed text-[#79847A] bg-[#F7F7F1] rounded-xl p-3">
                      {action.learnMore}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* THE LIVING CITY — Interactive Isometric Miniature City */}
      <LivingCity air={air} />

      {/* 24-HOUR AIR TIMELINE */}
      <AirTimeline air={air} />

      {/* WHAT-IF AI SIMULATOR */}
      <WhatIfSimulator air={air} onApplyChoiceToRoutine={onApplySimulatorChoice} />

      {/* WHAT'S IN YOUR AIR — Scientific Pollutant Scale */}
      <WhatsInYourAir air={air} />

      {/* FAMILY SHIELD */}
      <FamilyShieldSection air={air} />
    </div>
  );
};
