import type { CityAirProfile, HourlyForecastPoint } from '../types/aeris';

export interface CityPreset {
  id: string;
  city: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  demoProfile: CityAirProfile;
}

function buildHourlyCurve(baseAqi: number, basePm25: number, basePm10: number, baseTemp: number): HourlyForecastPoint[] {
  // Full 24-hour diurnal curve reflecting morning rush/inversion, afternoon mixing, and evening cooling
  const offsets = [
    1.16, 1.12, 1.08, 1.04, 1.02, 1.06, 1.14, 1.2, 1.15, 1.05, 0.94, 0.86,
    0.8, 0.76, 0.78, 0.84, 0.92, 1.02, 1.12, 1.18, 1.22, 1.2, 1.18, 1.15,
  ];
  const tempDeltas = [
    -4, -5, -5, -6, -6, -5, -4, -3, -1, 1, 2, 3,
    4, 5, 5, 4, 3, 2, 0, -1, -2, -3, -3, -4,
  ];

  const now = new Date();
  const currentHour = now.getHours();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  return offsets.map((offset, hour) => {
    const dt = new Date(startOfDay.getTime() + hour * 60 * 60 * 1000);
    const label = dt.toLocaleTimeString([], { hour: 'numeric' });
    const status = hour <= currentHour ? 'observed' : 'forecast';
    return {
      hourLabel: label,
      isoTime: dt.toISOString(),
      aqi: Math.max(18, Math.round(baseAqi * offset)),
      pm25: Math.max(4, Math.round(basePm25 * offset * 10) / 10),
      pm10: Math.max(8, Math.round(basePm10 * offset * 10) / 10),
      tempC: Math.round(baseTemp + tempDeltas[hour]),
      status,
    };
  });
}

export const CITY_PRESETS: CityPreset[] = [
  {
    id: 'delhi-demo',
    city: 'New Delhi',
    region: 'Delhi NCR',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.209,
    demoProfile: {
      id: 'delhi-demo',
      city: 'New Delhi',
      region: 'Delhi NCR',
      country: 'India',
      latitude: 28.6139,
      longitude: 77.209,
      aqi: 174,
      pm25: 98.4,
      pm10: 168.0,
      no2: 44.2,
      o3: 32.0,
      dominantPollutant: 'PM2.5',
      tempC: 19,
      humidityPct: 62,
      windKmh: 6,
      updatedAt: '2026-11-28T14:00:00+05:30',
      isSimulatedTimestamp: true,
      sourceLabel: 'Demo data · Winter inversion model',
      dataMode: 'demo',
      weatherNote: 'Cool, still winter afternoon trapping fine particles near street level.',
      hourlyForecast: buildHourlyCurve(174, 98.4, 168.0, 18),
    },
  },
  {
    id: 'lahore-demo',
    city: 'Lahore',
    region: 'Punjab',
    country: 'Pakistan',
    latitude: 31.5204,
    longitude: 74.3587,
    demoProfile: {
      id: 'lahore-demo',
      city: 'Lahore',
      region: 'Punjab',
      country: 'Pakistan',
      latitude: 31.5204,
      longitude: 74.3587,
      aqi: 218,
      pm25: 142.0,
      pm10: 215.5,
      no2: 52.1,
      o3: 28.4,
      dominantPollutant: 'PM2.5',
      tempC: 17,
      humidityPct: 68,
      windKmh: 4,
      updatedAt: '2026-11-28T14:00:00+05:30',
      isSimulatedTimestamp: true,
      sourceLabel: 'Demo data · Dense winter smog profile',
      dataMode: 'demo',
      weatherNote: 'Low wind and evening cooling slow dispersion across urban corridors.',
      hourlyForecast: buildHourlyCurve(218, 142.0, 215.5, 16),
    },
  },
  {
    id: 'bengaluru-demo',
    city: 'Bengaluru',
    region: 'Karnataka',
    country: 'India',
    latitude: 12.9716,
    longitude: 77.5946,
    demoProfile: {
      id: 'bengaluru-demo',
      city: 'Bengaluru',
      region: 'Karnataka',
      country: 'India',
      latitude: 12.9716,
      longitude: 77.5946,
      aqi: 84,
      pm25: 27.6,
      pm10: 54.2,
      no2: 26.8,
      o3: 48.0,
      dominantPollutant: 'PM2.5',
      tempC: 24,
      humidityPct: 54,
      windKmh: 12,
      updatedAt: '2026-11-28T14:00:00+05:30',
      isSimulatedTimestamp: true,
      sourceLabel: 'Demo data · Urban corridor profile',
      dataMode: 'demo',
      weatherNote: 'Gentle afternoon breeze helps clear roadside dust away from parks.',
      hourlyForecast: buildHourlyCurve(84, 27.6, 54.2, 23),
    },
  },
  {
    id: 'london-demo',
    city: 'London',
    region: 'Greater London',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    demoProfile: {
      id: 'london-demo',
      city: 'London',
      region: 'Greater London',
      country: 'United Kingdom',
      latitude: 51.5072,
      longitude: -0.1276,
      aqi: 56,
      pm25: 14.5,
      pm10: 24.8,
      no2: 29.4,
      o3: 41.0,
      dominantPollutant: 'NO2',
      tempC: 11,
      humidityPct: 74,
      windKmh: 16,
      updatedAt: '2026-11-28T14:00:00+05:30',
      isSimulatedTimestamp: true,
      sourceLabel: 'Demo data · Cool maritime profile',
      dataMode: 'demo',
      weatherNote: 'Steady westerly breeze keeps particle levels moderate except near main junctions.',
      hourlyForecast: buildHourlyCurve(56, 14.5, 24.8, 10),
    },
  },
  {
    id: 'san-francisco-demo',
    city: 'San Francisco',
    region: 'California',
    country: 'United States',
    latitude: 37.7749,
    longitude: -122.4194,
    demoProfile: {
      id: 'san-francisco-demo',
      city: 'San Francisco',
      region: 'California',
      country: 'United States',
      latitude: 37.7749,
      longitude: -122.4194,
      aqi: 34,
      pm25: 8.1,
      pm10: 15.2,
      no2: 14.0,
      o3: 36.0,
      dominantPollutant: 'PM2.5',
      tempC: 15,
      humidityPct: 66,
      windKmh: 19,
      updatedAt: '2026-11-28T14:00:00+05:30',
      isSimulatedTimestamp: true,
      sourceLabel: 'Demo data · Coastal clean air profile',
      dataMode: 'demo',
      weatherNote: 'Fresh coastal airflow keeps outdoor conditions clear throughout the afternoon.',
      hourlyForecast: buildHourlyCurve(34, 8.1, 15.2, 14),
    },
  },
];

export interface GeocodeResult {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface AirFetchResult {
  profile: CityAirProfile;
  errorNotice?: string;
}

function deriveDominantPollutant(pm25: number, pm10: number, no2?: number, o3?: number): string {
  const candidates: Array<{ name: string; ratio: number }> = [
    { name: 'PM2.5', ratio: pm25 / 35 },
    { name: 'PM10', ratio: pm10 / 50 },
  ];
  if (typeof no2 === 'number') candidates.push({ name: 'NO2', ratio: no2 / 100 });
  if (typeof o3 === 'number') candidates.push({ name: 'O3', ratio: o3 / 100 });
  candidates.sort((a, b) => b.ratio - a.ratio);
  return candidates[0]?.name || 'PM2.5';
}

export async function fetchLiveAirQuality(params: {
  city: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  fallbackPreset?: CityAirProfile;
}): Promise<AirFetchResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      profile: params.fallbackPreset ?? buildFallbackDemoForCity(params),
      errorNotice: 'You appear to be offline. Showing clearly labeled Demo data.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7500);

  try {
    const aqUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
    aqUrl.searchParams.set('latitude', String(params.latitude));
    aqUrl.searchParams.set('longitude', String(params.longitude));
    aqUrl.searchParams.set('current', 'us_aqi,pm10,pm2_5,nitrogen_dioxide,ozone');
    aqUrl.searchParams.set('hourly', 'us_aqi,pm2_5,pm10');
    aqUrl.searchParams.set('forecast_days', '1');
    aqUrl.searchParams.set('timezone', 'auto');

    const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
    weatherUrl.searchParams.set('latitude', String(params.latitude));
    weatherUrl.searchParams.set('longitude', String(params.longitude));
    weatherUrl.searchParams.set('current', 'temperature_2m,relative_humidity_2m,wind_speed_10m');
    weatherUrl.searchParams.set('timezone', 'auto');

    const [aqRes, wxRes] = await Promise.all([
      fetch(aqUrl.toString(), { signal: controller.signal }),
      fetch(weatherUrl.toString(), { signal: controller.signal }).catch(() => null),
    ]);

    if (!aqRes.ok) {
      throw new Error(`Air Quality API returned ${aqRes.status}`);
    }

    const aqData = await aqRes.json();
    const wxData = wxRes && wxRes.ok ? await wxRes.json() : null;

    const current = aqData?.current;
    if (!current || typeof current.us_aqi !== 'number') {
      throw new Error('Missing current AQI values in API response.');
    }

    const pm25 = typeof current.pm2_5 === 'number' ? Math.round(current.pm2_5 * 10) / 10 : 0;
    const pm10 = typeof current.pm10 === 'number' ? Math.round(current.pm10 * 10) / 10 : 0;
    const no2 = typeof current.nitrogen_dioxide === 'number' ? Math.round(current.nitrogen_dioxide * 10) / 10 : undefined;
    const o3 = typeof current.ozone === 'number' ? Math.round(current.ozone * 10) / 10 : undefined;

    const times: string[] = Array.isArray(aqData?.hourly?.time) ? aqData.hourly.time : [];
    const aqis: number[] = Array.isArray(aqData?.hourly?.us_aqi) ? aqData.hourly.us_aqi : [];
    const pm25s: number[] = Array.isArray(aqData?.hourly?.pm2_5) ? aqData.hourly.pm2_5 : [];
    const pm10s: number[] = Array.isArray(aqData?.hourly?.pm10) ? aqData.hourly.pm10 : [];

    const hourlyForecast: HourlyForecastPoint[] = [];
    const currentLocalTimeStr =
      typeof current.time === 'string' && current.time.length >= 13 ? current.time : null;
    const nowMs = Date.now();
    for (let i = 0; i < times.length && hourlyForecast.length < 24; i += 1) {
      const timeStr = times[i];
      const dt = new Date(timeStr);
      const hourLabel = Number.isNaN(dt.getTime())
        ? timeStr
        : dt.toLocaleTimeString([], { hour: 'numeric' });
      const rawAqi = aqis[i];
      const rawPm25 = pm25s[i];
      const rawPm10 = pm10s[i];
      const hasAqi = typeof rawAqi === 'number' && !Number.isNaN(rawAqi);
      const isPastOrCurrent = currentLocalTimeStr
        ? timeStr <= currentLocalTimeStr
        : !Number.isNaN(dt.getTime()) && dt.getTime() <= nowMs;
      hourlyForecast.push({
        hourLabel,
        isoTime: timeStr,
        aqi: hasAqi ? Math.round(rawAqi) : null,
        pm25: typeof rawPm25 === 'number' ? Math.round(rawPm25 * 10) / 10 : null,
        pm10: typeof rawPm10 === 'number' ? Math.round(rawPm10 * 10) / 10 : null,
        status: !hasAqi ? 'unavailable' : isPastOrCurrent ? 'observed' : 'forecast',
      });
    }

    const tempC =
      typeof wxData?.current?.temperature_2m === 'number'
        ? Math.round(wxData.current.temperature_2m)
        : undefined;
    const humidityPct =
      typeof wxData?.current?.relative_humidity_2m === 'number'
        ? Math.round(wxData.current.relative_humidity_2m)
        : undefined;
    const windKmh =
      typeof wxData?.current?.wind_speed_10m === 'number'
        ? Math.round(wxData.current.wind_speed_10m)
        : undefined;

    const weatherNote =
      typeof windKmh === 'number'
        ? windKmh < 8
          ? `Light winds (${windKmh} km/h) may slow dispersion of street-level particles.`
          : `Steady airflow (${windKmh} km/h) is helping disperse outdoor pollutants.`
        : 'Live environmental reading from Open-Meteo regional air quality model.';

    return {
      profile: {
        id: `${params.city.toLowerCase().replace(/\s+/g, '-')}-live`,
        city: params.city,
        region: params.region,
        country: params.country,
        latitude: params.latitude,
        longitude: params.longitude,
        aqi: Math.round(current.us_aqi),
        pm25,
        pm10,
        no2,
        o3,
        dominantPollutant: deriveDominantPollutant(pm25, pm10, no2, o3),
        tempC,
        humidityPct,
        windKmh,
        updatedAt: current.time || new Date().toISOString(),
        isSimulatedTimestamp: false,
        sourceLabel: 'Open-Meteo Air Quality API',
        dataMode: 'live',
        weatherNote,
        hourlyForecast:
          hourlyForecast.length > 0
            ? hourlyForecast
            : buildHourlyCurve(Math.round(current.us_aqi), pm25 || 15, pm10 || 28, tempC ?? 20),
      },
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Unable to reach live API';
    return {
      profile: params.fallbackPreset ?? buildFallbackDemoForCity(params),
      errorNotice: `Live air data unavailable (${reason}). Displaying clearly labeled Demo data.`,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildFallbackDemoForCity(params: {
  city: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
}): CityAirProfile {
  return {
    id: `${params.city.toLowerCase().replace(/\s+/g, '-')}-demo`,
    city: params.city,
    region: params.region,
    country: params.country,
    latitude: params.latitude,
    longitude: params.longitude,
    aqi: 112,
    pm25: 41.2,
    pm10: 76.5,
    no2: 31.0,
    o3: 39.0,
    dominantPollutant: 'PM2.5',
    tempC: 20,
    humidityPct: 58,
    windKmh: 9,
    updatedAt: '2026-11-28T14:00:00+05:30',
    isSimulatedTimestamp: true,
    sourceLabel: 'Demo data · Fallback sample profile',
    dataMode: 'demo',
    weatherNote: 'Simulated moderate-to-elevated urban haze profile used because live data is unavailable.',
    hourlyForecast: buildHourlyCurve(112, 41.2, 76.5, 20),
  };
}

export async function searchCities(query: string): Promise<GeocodeResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const localMatches: GeocodeResult[] = CITY_PRESETS.filter(
    (p) =>
      p.city.toLowerCase().includes(trimmed.toLowerCase()) ||
      p.country.toLowerCase().includes(trimmed.toLowerCase())
  ).map((p) => ({
    id: p.id,
    name: p.city,
    admin1: p.region,
    country: p.country,
    latitude: p.latitude,
    longitude: p.longitude,
  }));

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return localMatches;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.searchParams.set('name', trimmed);
    url.searchParams.set('count', '6');
    url.searchParams.set('language', 'en');
    url.searchParams.set('format', 'json');
    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) return localMatches;
    const data = await res.json();
    const results: GeocodeResult[] = (data?.results || []).map(
      (r: { id: number; name: string; admin1?: string; country?: string; latitude: number; longitude: number }) => ({
        id: String(r.id),
        name: r.name,
        admin1: r.admin1,
        country: r.country || '',
        latitude: r.latitude,
        longitude: r.longitude,
      })
    );
    return results.length ? results : localMatches;
  } catch {
    return localMatches;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function reverseLookupCity(lat: number, lon: number): Promise<{ city: string; region: string; country: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error('Reverse geocode unavailable');
    const data = await res.json();
    const addr = data?.address || {};
    return {
      city: addr.city || addr.town || addr.village || addr.suburb || 'Your Area',
      region: addr.state || addr.county || 'Local Coordinates',
      country: addr.country || '',
    };
  } catch {
    return {
      city: 'Current Location',
      region: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
      country: '',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
