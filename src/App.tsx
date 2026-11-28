import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AskAerisView } from './components/AskAerisView';
import { CleanerRoutesView } from './components/CleanerRoutesView';
import { HomeTodayView } from './components/HomeTodayView';
import { ImpactView } from './components/ImpactView';
import { IndoorAirView } from './components/IndoorAirView';
import { LocationModal } from './components/LocationModal';
import { MyRoutineView } from './components/MyRoutineView';
import { Navigation } from './components/Navigation';
import { NotificationDrawer } from './components/NotificationDrawer';
import { OnboardingModal } from './components/OnboardingModal';
import { Toast } from './components/Toast';
import { INITIAL_INDOOR_CHECKLIST } from './data/indoorGuidance';
import {
  generateChangeOneThingActions,
  generateNotifications,
  generatePersonalizedRoutine,
} from './services/aiEngine';
import {
  CITY_PRESETS,
  fetchLiveAirQuality,
  reverseLookupCity,
} from './services/airQualityService';
import type {
  ChangeOneThingAction,
  ChatActionSuggestion,
  ChatMessage,
  CityAirProfile,
  DataSourceMode,
  IndoorChecklistItem,
  NavTab,
  NotificationItem,
  NotificationPreference,
  RoutineItem,
  UserPreferences,
} from './types/aeris';

const DEFAULT_PREFS: UserPreferences = {
  role: 'parent-caregiver',
  activities: ['walking', 'school-dropoff', 'grocery-shopping'],
  commuteMethod: 'public-transport',
  householdType: 'family-with-kids',
  sensitivities: ['children'],
  onboardingCompleted: false,
};

const DEFAULT_NOTIF_PREFS: NotificationPreference = {
  worseningAlerts: true,
  cleanWindowAlerts: true,
  routineAdjustments: true,
  preLeaveCheck: false,
  weeklySummary: true,
};

const PREFS_STORAGE_KEY = 'aeris_user_prefs_v1';

function loadStoredPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PREFS;
    return {
      role: typeof parsed.role === 'string' ? parsed.role : DEFAULT_PREFS.role,
      activities: Array.isArray(parsed.activities) ? parsed.activities : DEFAULT_PREFS.activities,
      commuteMethod:
        typeof parsed.commuteMethod === 'string'
          ? parsed.commuteMethod
          : DEFAULT_PREFS.commuteMethod,
      householdType:
        typeof parsed.householdType === 'string'
          ? parsed.householdType
          : DEFAULT_PREFS.householdType,
      sensitivities: Array.isArray(parsed.sensitivities) && parsed.sensitivities.length > 0
        ? parsed.sensitivities
        : DEFAULT_PREFS.sensitivities,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function buildWelcomeMessage(air: CityAirProfile): ChatMessage {
  return {
    id: 'welcome-msg',
    sender: 'aeris',
    text: `Hi—I’m AERIS. Right now in **${air.city}**, air quality is **AQI ${air.aqi}** (${air.dominantPollutant} dominant, ${air.dataMode === 'demo' ? 'Demo data' : 'Live Open-Meteo data'}). Ask me anything about outdoor play, windows, commuting, indoor habits, or family care today.`,
    reasoning:
      'Every answer adapts to your current city reading, household profile, and honest scientific limits.',
    timestamp: 'Ready',
  };
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [prefs, setPrefs] = useState<UserPreferences>(loadStoredPrefs);
  const [dataMode, setDataMode] = useState<DataSourceMode>('live');
  const [air, setAir] = useState<CityAirProfile>(CITY_PRESETS[0].demoProfile);
  const [isLoadingAir, setIsLoadingAir] = useState(false);
  const [airErrorNotice, setAirErrorNotice] = useState<string | null>(null);

  const [routine, setRoutine] = useState<RoutineItem[]>(() =>
    generatePersonalizedRoutine(CITY_PRESETS[0].demoProfile, loadStoredPrefs())
  );
  const [changeActions, setChangeActions] = useState<ChangeOneThingAction[]>(() =>
    generateChangeOneThingActions(CITY_PRESETS[0].demoProfile, loadStoredPrefs())
  );
  const [indoorChecklist, setIndoorChecklist] = useState<IndoorChecklistItem[]>(
    INITIAL_INDOOR_CHECKLIST
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    generateNotifications(CITY_PRESETS[0].demoProfile)
  );
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreference>(DEFAULT_NOTIF_PREFS);

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingHintDismissed, setOnboardingHintDismissed] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    buildWelcomeMessage(CITY_PRESETS[0].demoProfile),
  ]);
  const latestAirReqRef = useRef(0);
  const didInitLiveRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const syncDerivedGuidance = useCallback(
    (nextAir: CityAirProfile, nextPrefs: UserPreferences) => {
      setRoutine(generatePersonalizedRoutine(nextAir, nextPrefs));
      setChangeActions(generateChangeOneThingActions(nextAir, nextPrefs));
      setNotifications(generateNotifications(nextAir));
      setChatMessages((prev) =>
        prev.map((m) => (m.id === 'welcome-msg' ? buildWelcomeMessage(nextAir) : m))
      );
    },
    []
  );

  const loadCityAir = useCallback(
    async (
      target: {
        city: string;
        region: string;
        country: string;
        latitude: number;
        longitude: number;
        fallbackPreset?: CityAirProfile;
      },
      mode: DataSourceMode
    ) => {
      const reqId = ++latestAirReqRef.current;

      if (mode === 'demo' && target.fallbackPreset) {
        setIsLoadingAir(false);
        setAir(target.fallbackPreset);
        setAirErrorNotice(null);
        syncDerivedGuidance(target.fallbackPreset, prefs);
        return;
      }

      setIsLoadingAir(true);
      setAirErrorNotice(null);
      try {
        const result = await fetchLiveAirQuality(target);
        if (reqId !== latestAirReqRef.current) return;
        setAir(result.profile);
        setAirErrorNotice(result.errorNotice || null);
        syncDerivedGuidance(result.profile, prefs);
      } finally {
        if (reqId === latestAirReqRef.current) {
          setIsLoadingAir(false);
        }
      }
    },
    [prefs, syncDerivedGuidance]
  );

  // Fetch live Open-Meteo readings automatically on initial startup (falls back cleanly to Demo data if offline)
  useEffect(() => {
    if (didInitLiveRef.current) return;
    didInitLiveRef.current = true;
    const defaultPreset = CITY_PRESETS[0];
    loadCityAir(
      {
        city: defaultPreset.city,
        region: defaultPreset.region,
        country: defaultPreset.country,
        latitude: defaultPreset.latitude,
        longitude: defaultPreset.longitude,
        fallbackPreset: defaultPreset.demoProfile,
      },
      'live'
    );
  }, [loadCityAir]);

  const handleChangeMode = (mode: DataSourceMode) => {
    setDataMode(mode);
    const matchingPreset = CITY_PRESETS.find((p) => p.city === air.city);
    loadCityAir(
      {
        city: air.city,
        region: air.region,
        country: air.country,
        latitude: air.latitude,
        longitude: air.longitude,
        fallbackPreset: matchingPreset?.demoProfile,
      },
      mode
    );
    showToast(mode === 'live' ? 'Switched to Live Open-Meteo API' : 'Switched to Demo data mode');
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = CITY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    loadCityAir(
      {
        city: preset.city,
        region: preset.region,
        country: preset.country,
        latitude: preset.latitude,
        longitude: preset.longitude,
        fallbackPreset: preset.demoProfile,
      },
      dataMode
    );
    showToast(`Location updated to ${preset.city}`);
  };

  const handleSelectCustomLocation = (loc: {
    city: string;
    region: string;
    country: string;
    latitude: number;
    longitude: number;
  }) => {
    setDataMode('live');
    loadCityAir(loc, 'live');
    showToast(`Fetching live air for ${loc.city}`);
  };

  const handleUseGeolocation = async () => {
    setLocationError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationError('Geolocation is not supported in this browser. Choose a city manually below.');
      return;
    }

    const geoReqId = ++latestAirReqRef.current;
    setIsLoadingAir(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (geoReqId !== latestAirReqRef.current) return;
        const { latitude, longitude } = pos.coords;
        const place = await reverseLookupCity(latitude, longitude);
        if (geoReqId !== latestAirReqRef.current) return;
        setDataMode('live');
        await loadCityAir(
          {
            city: place.city,
            region: place.region,
            country: place.country,
            latitude,
            longitude,
          },
          'live'
        );
        setLocationModalOpen(false);
        showToast(`Using local readings for ${place.city}`);
      },
      (err) => {
        if (geoReqId !== latestAirReqRef.current) return;
        setIsLoadingAir(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Location permission was declined. You can search or pick any city manually.');
        } else {
          setLocationError('Unable to determine location right now. Please select a city manually.');
        }
      },
      { timeout: 8000 }
    );
  };

  const handleUpdatePrefs = (next: UserPreferences) => {
    setPrefs(next);
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    syncDerivedGuidance(air, next);
  };

  const handleToggleChangeAction = (id: string) => {
    setChangeActions((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextVal = !a.completed;
        if (nextVal) showToast(`Completed: ${a.title}`);
        return { ...a, completed: nextVal };
      })
    );
  };

  const handleToggleRoutineComplete = (id: string) => {
    setRoutine((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextVal = !r.completed;
        if (nextVal) showToast(`Checked off: ${r.activity}`);
        return { ...r, completed: nextVal };
      })
    );
  };

  const handleToggleRoutineAlternative = (id: string) => {
    setRoutine((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, usingAlternative: !r.usingAlternative } : r
      )
    );
    showToast('Routine option updated');
  };

  const handleUpdateRoutineTitle = (id: string, title: string) => {
    setRoutine((prev) =>
      prev.map((r) => (r.id === id ? { ...r, activity: title } : r))
    );
  };

  const handleAddCustomActivity = (time: string, activity: string) => {
    const newItem: RoutineItem = {
      id: `custom-${Date.now()}`,
      time,
      activity,
      category: 'errand',
      suggestion:
        air.aqi > 150
          ? 'Keep this activity brief if outdoors and prefer side streets away from dense traffic.'
          : 'Stay mindful of roadside exhaust and bring water if walking.',
      whyItMatters: 'Customizing your own schedule keeps air awareness practical and flexible.',
      alternativeAction: 'Shift by 1–2 hours if local traffic or haze picks up.',
      effortLevel: 'Low',
      exposureImpact: 'Moderate',
      completed: false,
      usingAlternative: false,
      isCustom: true,
    };
    setRoutine((prev) => [...prev, newItem]);
    showToast(`Added "${activity}" to My Routine`);
  };

  const handleAddChatActionToRoutine = (action: ChatActionSuggestion) => {
    const newItem: RoutineItem = {
      id: `chat-${Date.now()}`,
      time: action.time,
      activity: action.activity,
      category: 'indoor',
      suggestion: action.suggestion,
      whyItMatters: action.whyItMatters,
      alternativeAction: action.alternativeAction,
      effortLevel: 'Low',
      exposureImpact: action.exposureImpact,
      completed: false,
      usingAlternative: false,
      isCustom: true,
    };
    setRoutine((prev) => [...prev, newItem]);
    showToast(`Added "${action.activity}" to My Routine`);
  };

  const handleToggleChecklist = (id: string) => {
    setIndoorChecklist((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVal = !item.completed;
        if (nextVal) showToast('Home clean-air step completed');
        return { ...item, completed: nextVal };
      })
    );
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F7F1] text-[#26352C] pb-24 md:pb-14">
        <Navigation
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          air={air}
          unreadNotifications={unreadCount}
          onOpenLocation={() => setLocationModalOpen(true)}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
          onOpenPreferences={() => setOnboardingOpen(true)}
        />

        <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-9 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'today' && (
                <HomeTodayView
                  air={air}
                  prefs={prefs}
                  isLoadingAir={isLoadingAir}
                  airErrorNotice={airErrorNotice}
                  changeActions={changeActions}
                  onToggleChangeAction={handleToggleChangeAction}
                  onNavigate={(tab) => {
                    setActiveTab(tab);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onRefreshAir={() =>
                    loadCityAir(
                      {
                        city: air.city,
                        region: air.region,
                        country: air.country,
                        latitude: air.latitude,
                        longitude: air.longitude,
                      },
                      'live'
                    )
                  }
                  onOpenOnboarding={() => setOnboardingOpen(true)}
                  onDismissOnboardingHint={() => setOnboardingHintDismissed(true)}
                  showOnboardingHint={!prefs.onboardingCompleted && !onboardingHintDismissed}
                  onApplySimulatorChoice={handleAddChatActionToRoutine}
                />
              )}

              {activeTab === 'routine' && (
                <MyRoutineView
                  air={air}
                  prefs={prefs}
                  routine={routine}
                  onUpdatePrefs={handleUpdatePrefs}
                  onRegenerate={() => {
                    setRoutine(generatePersonalizedRoutine(air, prefs));
                    showToast('Routine refreshed for current air & preferences');
                  }}
                  onToggleComplete={handleToggleRoutineComplete}
                  onToggleAlternative={handleToggleRoutineAlternative}
                  onUpdateActivityTitle={handleUpdateRoutineTitle}
                  onAddCustomActivity={handleAddCustomActivity}
                />
              )}

              {activeTab === 'indoor' && (
                <IndoorAirView
                  air={air}
                  checklist={indoorChecklist}
                  onToggleChecklist={handleToggleChecklist}
                />
              )}

              {activeTab === 'routes' && <CleanerRoutesView air={air} />}

              {activeTab === 'impact' && (
                <ImpactView
                  air={air}
                  prefs={prefs}
                  changeActions={changeActions}
                  routine={routine}
                  indoorChecklist={indoorChecklist}
                />
              )}

              {activeTab === 'ask' && (
                <AskAerisView
                  air={air}
                  prefs={prefs}
                  messages={chatMessages}
                  onMessagesChange={setChatMessages}
                  onAddRoutineAction={handleAddChatActionToRoutine}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="mx-auto mt-16 max-w-7xl border-t border-[#26352C]/10 px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#79847A]">
            <div>
              <strong className="font-display text-sm text-[#254334]">AERIS</strong> — Breathe with awareness.
              <p className="mt-0.5">
                Lifestyle air guidance only. Does not replace medical advice or clinical diagnosis.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="font-semibold text-[#254334] hover:underline"
              >
                Edit personalization
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="font-semibold text-[#254334] hover:underline"
              >
                Data source ({air.dataMode === 'demo' ? 'Demo data' : 'Open-Meteo Live'})
              </button>
            </div>
          </div>
        </footer>

        {/* Modals & Drawers */}
        <LocationModal
          isOpen={locationModalOpen}
          onClose={() => setLocationModalOpen(false)}
          currentAir={air}
          preferredMode={dataMode}
          onChangeMode={handleChangeMode}
          onSelectPreset={handleSelectPreset}
          onSelectCustomLocation={handleSelectCustomLocation}
          onUseGeolocation={handleUseGeolocation}
          isLoading={isLoadingAir}
          locationError={locationError}
        />

        <OnboardingModal
          isOpen={onboardingOpen}
          initialPrefs={prefs}
          currentCity={air.city}
          onOpenLocationPicker={() => {
            setOnboardingOpen(false);
            setLocationModalOpen(true);
          }}
          onSave={(next) => {
            handleUpdatePrefs(next);
            setOnboardingOpen(false);
            showToast('Preferences saved & guidance updated');
          }}
          onSkip={() => setOnboardingOpen(false)}
        />

        <NotificationDrawer
          isOpen={notifDrawerOpen}
          onClose={() => setNotifDrawerOpen(false)}
          notifications={notifications}
          prefs={notifPrefs}
          onTogglePref={(key) =>
            setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
          }
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
        />

        <Toast message={toastMsg} />
      </div>
    </MotionConfig>
  );
}

export default App;
