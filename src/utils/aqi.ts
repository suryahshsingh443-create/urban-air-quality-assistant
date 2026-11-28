import type { AqiSeverity, CityAirProfile, HourlyForecastPoint } from '../types/aeris';

export interface AqiVisualMeta {
  severity: AqiSeverity;
  label: string;
  shortInterpretation: string;
  accentHex: string;
  softBgHex: string;
  badgeTextHex: string;
  ringColor: string;
  particleDensity: number;
  particleSpeed: number;
}

export function getAqiSeverity(aqi: number): AqiSeverity {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'moderate';
  if (aqi <= 150) return 'sensitive';
  if (aqi <= 200) return 'unhealthy';
  return 'very-unhealthy';
}

export function getAqiMeta(aqi: number): AqiVisualMeta {
  const severity = getAqiSeverity(aqi);

  switch (severity) {
    case 'good':
      return {
        severity,
        label: 'Good',
        shortInterpretation:
          'Clean outdoor conditions for walking, play, and normal daily movement.',
        accentHex: '#8BAF95',
        softBgHex: '#E6F0E5',
        badgeTextHex: '#254334',
        ringColor: '#8BAF95',
        particleDensity: 18,
        particleSpeed: 0.25,
      };
    case 'moderate':
      return {
        severity,
        label: 'Moderate',
        shortInterpretation:
          'Acceptable for most people; sensitive individuals may prefer lighter exertion near busy roads.',
        accentHex: '#9AB87A',
        softBgHex: '#EDF4DF',
        badgeTextHex: '#254334',
        ringColor: '#B4CB87',
        particleDensity: 28,
        particleSpeed: 0.35,
      };
    case 'sensitive':
      return {
        severity,
        label: 'Sensitive Caution',
        shortInterpretation:
          'Fine particles are elevated. Children, older adults, and sensitive lungs benefit from gentler outdoor timing.',
        accentHex: '#D8AD5C',
        softBgHex: '#F9F0DD',
        badgeTextHex: '#6E4E16',
        ringColor: '#E9C98A',
        particleDensity: 44,
        particleSpeed: 0.45,
      };
    case 'unhealthy':
      return {
        severity,
        label: 'Unhealthy',
        shortInterpretation:
          'Everyone can feel the effects of prolonged outdoor exertion. Prefer quieter streets and cleaner indoor air.',
        accentHex: '#D98978',
        softBgHex: '#F9E9E4',
        badgeTextHex: '#7A3426',
        ringColor: '#D98978',
        particleDensity: 64,
        particleSpeed: 0.58,
      };
    case 'very-unhealthy':
      return {
        severity,
        label: 'Very Unhealthy',
        shortInterpretation:
          'Heavy particulate haze. Keep outdoor time brief, prioritize indoor clean air, and wear a well-fitting mask outdoors if needed.',
        accentHex: '#C26758',
        softBgHex: '#F5DDD8',
        badgeTextHex: '#632219',
        ringColor: '#C26758',
        particleDensity: 84,
        particleSpeed: 0.72,
      };
  }
}

export function findCleanestWindow(
  forecast: HourlyForecastPoint[]
): { windowLabel: string; aqi: number; improvesSignificantly: boolean } | null {
  const valid = forecast.filter(
    (pt): pt is HourlyForecastPoint & { aqi: number } => typeof pt.aqi === 'number'
  );
  if (!valid.length) return null;
  let best = valid[0];
  let worst = valid[0];
  for (const pt of valid) {
    if (pt.aqi < best.aqi) best = pt;
    if (pt.aqi > worst.aqi) worst = pt;
  }
  return {
    windowLabel: best.hourLabel,
    aqi: best.aqi,
    improvesSignificantly: worst.aqi - best.aqi >= 15,
  };
}

export function formatReadableTimestamp(isoOrString: string, isSimulated?: boolean): string {
  const date = new Date(isoOrString);
  if (Number.isNaN(date.getTime())) {
    return isoOrString;
  }
  const formatted = date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return isSimulated ? `Simulated · ${formatted}` : `Updated ${formatted}`;
}

export function getHeroHeadline(profile: CityAirProfile): string {
  const sev = getAqiSeverity(profile.aqi);
  if (sev === 'good') return 'Today, step outside with ease.';
  if (sev === 'moderate') return 'Today, breathe with gentle awareness.';
  if (sev === 'sensitive') return 'Today, breathe a little smarter.';
  if (sev === 'unhealthy') return 'Today, choose quieter air.';
  return 'Today, protect your indoor refuge.';
}
