export type NavTab =
  | 'today'
  | 'routine'
  | 'indoor'
  | 'routes'
  | 'impact'
  | 'ask';

export type AqiSeverity = 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very-unhealthy';

export type DataSourceMode = 'live' | 'demo';

export type HourlyPointStatus = 'observed' | 'forecast' | 'unavailable';

export interface HourlyForecastPoint {
  hourLabel: string;
  isoTime: string;
  aqi: number | null;
  pm25: number | null;
  pm10: number | null;
  tempC?: number;
  status?: HourlyPointStatus;
}

export interface CityAirProfile {
  id: string;
  city: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  aqi: number; // US EPA AQI scale (0-500)
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  no2?: number; // µg/m³
  o3?: number; // µg/m³
  dominantPollutant: string;
  tempC?: number;
  humidityPct?: number;
  windKmh?: number;
  updatedAt: string; // ISO string or readable formatted timestamp
  isSimulatedTimestamp?: boolean;
  sourceLabel: string;
  dataMode: DataSourceMode;
  weatherNote: string;
  hourlyForecast: HourlyForecastPoint[];
}

export type UserRole =
  | 'student'
  | 'working-professional'
  | 'parent-caregiver'
  | 'outdoor-worker'
  | 'fitness-enthusiast'
  | 'senior-citizen';

export type ActivityPreference =
  | 'walking'
  | 'cycling'
  | 'public-transport'
  | 'car-commute'
  | 'outdoor-exercise'
  | 'school-dropoff'
  | 'grocery-shopping'
  | 'work-from-home';

export type HouseholdType = 'solo' | 'couple' | 'family-with-kids' | 'multigenerational';

export type SensitivityPreference =
  | 'none'
  | 'children'
  | 'older-adults'
  | 'respiratory-sensitivity'
  | 'cardiovascular-caution';

export interface UserPreferences {
  role: UserRole;
  activities: ActivityPreference[];
  commuteMethod: 'walking' | 'cycling' | 'public-transport' | 'car-commute' | 'work-from-home';
  householdType: HouseholdType;
  sensitivities: SensitivityPreference[];
  onboardingCompleted: boolean;
}

export type ExposureImpactLevel = 'Low' | 'Moderate' | 'Higher potential benefit';

export interface RoutineItem {
  id: string;
  time: string;
  activity: string;
  category: 'outdoors' | 'commute' | 'indoor' | 'exercise' | 'errand';
  suggestion: string;
  whyItMatters: string;
  alternativeAction: string;
  effortLevel: 'Minimal' | 'Low' | 'Moderate';
  exposureImpact: ExposureImpactLevel;
  completed: boolean;
  usingAlternative: boolean;
  isCustom?: boolean;
}

export interface ChangeOneThingAction {
  id: string;
  indexLabel: string;
  title: string;
  summary: string;
  whyItMatters: string;
  expectedImpact: string;
  difficulty: 'Easy' | 'Moderate';
  timeRequired: string;
  learnMore: string;
  completed: boolean;
  impactKind: 'exposure' | 'indoor' | 'footprint';
}

export interface IndoorChecklistItem {
  id: string;
  category:
    | 'ventilation'
    | 'dust-control'
    | 'indoor-sources'
    | 'cooking'
    | 'low-cost'
    | 'filtration';
  title: string;
  detail: string;
  costLabel: 'No cost' | 'Low cost' | 'Optional gear';
  completed: boolean;
}

export type TravelMode = 'walking' | 'cycling' | 'public-transport' | 'car';

export interface RouteOption {
  id: 'fastest' | 'less-traffic' | 'balanced';
  label: string;
  title: string;
  estimatedMinutes: number;
  distanceKm: number;
  trafficCharacteristic: string;
  exposureConsideration: string;
  guidanceNote: string;
  pathCoords: string; // SVG path coordinates for visualization
  highlightColor: string;
  recommended: boolean;
}

export type FamilyProfileId =
  | 'children'
  | 'adults'
  | 'older-adults'
  | 'respiratory'
  | 'outdoor-workers';

export interface NotificationPreference {
  worseningAlerts: boolean;
  cleanWindowAlerts: boolean;
  routineAdjustments: boolean;
  preLeaveCheck: boolean;
  weeklySummary: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'worsening' | 'window' | 'routine' | 'reminder' | 'summary';
  title: string;
  message: string;
  timeLabel: string;
  read: boolean;
}

export interface ChatActionSuggestion {
  label: string;
  activity: string;
  time: string;
  suggestion: string;
  whyItMatters: string;
  alternativeAction: string;
  exposureImpact: ExposureImpactLevel;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'aeris';
  text: string;
  reasoning?: string;
  uncertaintyNote?: string;
  timestamp: string;
  suggestedAction?: ChatActionSuggestion;
  addedToRoutine?: boolean;
}
