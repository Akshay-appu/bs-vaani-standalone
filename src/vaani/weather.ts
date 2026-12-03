import type { LanguageCode, LocationInfo, SprayAdvisory, WeatherData } from '../types/vaani';
import { DEFAULT_LOCATION } from './geolocation';

const WEATHER_CACHE_KEY = 'bs_vaani_weather_cache_v1';

function weatherCodeToLabel(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Mist / Fog';
  if (code <= 57) return 'Light Drizzle';
  if (code <= 67) return 'Rain Showers';
  if (code <= 77) return 'Hail / Sleet';
  if (code <= 82) return 'Heavy Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Variable Sky';
}

export function computeSprayAdvisory(params: {
  temperatureC: number;
  humidityPct: number;
  windSpeedKmh: number;
  rainProbPct: number;
}): SprayAdvisory {
  const { temperatureC, humidityPct, windSpeedKmh, rainProbPct } = params;

  if (rainProbPct >= 55) {
    return {
      status: 'avoid',
      badgeLabel: 'Avoid Spraying',
      reason: `High rain probability (${rainProbPct}%) will wash off foliar spray before absorption.`,
      recommendation: 'Postpone spraying until rain probability drops below 30% for at least 4 hours.',
    };
  }

  if (windSpeedKmh >= 18) {
    return {
      status: 'avoid',
      badgeLabel: 'Avoid Spraying',
      reason: `Strong wind (${windSpeedKmh} km/h) causes heavy spray drift and uneven coverage.`,
      recommendation: 'Wait for calm early-morning (6:00–8:30 AM) or dusk hours when wind is under 12 km/h.',
    };
  }

  if (temperatureC >= 35 || humidityPct <= 30) {
    return {
      status: 'caution',
      badgeLabel: 'Caution',
      reason: `Heat (${temperatureC}°C) or low humidity (${humidityPct}%) speeds droplet evaporation.`,
      recommendation: 'Spray only during cool morning or late afternoon hours with a flat-fan nozzle.',
    };
  }

  if (rainProbPct >= 30 || windSpeedKmh >= 12) {
    return {
      status: 'caution',
      badgeLabel: 'Caution',
      reason: `Moderate wind (${windSpeedKmh} km/h) or rain chance (${rainProbPct}%) detected.`,
      recommendation: 'Use low-drift nozzles, keep boom height low, and add a non-ionic sticker/spreader.',
    };
  }

  return {
    status: 'safe',
    badgeLabel: 'Safe to Spray',
    reason: `Calm winds (${windSpeedKmh} km/h), low rain risk (${rainProbPct}%), and ${temperatureC}°C temperature.`,
    recommendation: 'Good spray window. Wear protective mask/gloves and spray evenly across leaf undersides.',
  };
}

export function loadCachedWeather(): WeatherData | null {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherData;
    return { ...parsed, isOfflineCached: true };
  } catch {
    return null;
  }
}

function saveCachedWeather(data: WeatherData): void {
  try {
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildFallbackWeather(location: LocationInfo = DEFAULT_LOCATION): WeatherData {
  const temperatureC = 27;
  const humidityPct = 58;
  const windSpeedKmh = 9;
  const rainProbPct = 18;
  return {
    locationName: location.name,
    district: location.district,
    state: location.state,
    latitude: location.latitude,
    longitude: location.longitude,
    temperatureC,
    humidityPct,
    windSpeedKmh,
    rainProbPct,
    weatherCode: 2,
    conditionLabel: 'Partly Cloudy',
    fetchedAt: new Date().toISOString(),
    isOfflineCached: true,
    advisory: computeSprayAdvisory({ temperatureC, humidityPct, windSpeedKmh, rainProbPct }),
  };
}

export async function fetchLiveWeather(location: LocationInfo): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(location.latitude)}` +
    `&longitude=${encodeURIComponent(location.longitude)}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&hourly=precipitation_probability&forecast_days=1&timezone=auto`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        wind_speed_10m?: number;
        weather_code?: number;
      };
      hourly?: {
        time?: string[];
        precipitation_probability?: number[];
      };
    };

    const temperatureC = Math.round((payload.current?.temperature_2m ?? 27) * 10) / 10;
    const humidityPct = Math.round(payload.current?.relative_humidity_2m ?? 56);
    const windSpeedKmh = Math.round((payload.current?.wind_speed_10m ?? 8) * 10) / 10;
    const weatherCode = payload.current?.weather_code ?? 1;

    const nowHour = new Date().getHours();
    const hourlyProbs = payload.hourly?.precipitation_probability ?? [];
    const slice = hourlyProbs.slice(nowHour, nowHour + 4);
    const rainProbPct = slice.length
      ? Math.max(...slice)
      : (hourlyProbs[0] ?? 15);

    const data: WeatherData = {
      locationName: location.name,
      district: location.district,
      state: location.state,
      latitude: location.latitude,
      longitude: location.longitude,
      temperatureC,
      humidityPct,
      windSpeedKmh,
      rainProbPct,
      weatherCode,
      conditionLabel: weatherCodeToLabel(weatherCode),
      fetchedAt: new Date().toISOString(),
      isOfflineCached: false,
      advisory: computeSprayAdvisory({ temperatureC, humidityPct, windSpeedKmh, rainProbPct }),
    };

    saveCachedWeather(data);
    return data;
  } catch {
    const cached = loadCachedWeather();
    if (cached && cached.locationName.toLowerCase().includes(location.name.toLowerCase().split(',')[0])) {
      return { ...cached, isOfflineCached: true };
    }
    if (cached) {
      return {
        ...cached,
        locationName: location.name,
        district: location.district,
        state: location.state,
        isOfflineCached: true,
      };
    }
    return buildFallbackWeather(location);
  }
}

export function buildWeatherSpeechText(weather: WeatherData, lang: LanguageCode): string {
  const { locationName, temperatureC, humidityPct, windSpeedKmh, rainProbPct, advisory } = weather;
  switch (lang) {
    case 'kn-IN':
      return `${locationName} ಹವಾಮಾನ ವರದಿ: ತಾಪಮಾನ ${temperatureC} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್, ತೇವಾಂಶ ${humidityPct} ಶೇಕಡಾ, ಗಾಳಿ ವೇಗ ಗಂಟೆಗೆ ${windSpeedKmh} ಕಿಲೋಮೀಟರ್, ಮಳೆ ಸಾಧ್ಯತೆ ${rainProbPct} ಶೇಕಡಾ. ಸಿಂಪಡಣೆ ಸಲಹೆ: ${advisory.badgeLabel}. ${advisory.recommendation}`;
    case 'kanglish':
      return `${locationName} weather update: Temperature ${temperatureC} degree Celsius, humidity ${humidityPct} percent, wind ${windSpeedKmh} km per hour, rain chance ${rainProbPct} percent. Spray status: ${advisory.badgeLabel}. ${advisory.reason}`;
    case 'hi-IN':
      return `${locationName} का मौसम अपडेट: तापमान ${temperatureC} डिग्री सेल्सियस, नमी ${humidityPct} प्रतिशत, हवा की गति ${windSpeedKmh} किलोमीटर प्रति घंटा, बारिश की संभावना ${rainProbPct} प्रतिशत। छिड़काव सलाह: ${advisory.badgeLabel}। ${advisory.reason}`;
    case 'ta-IN':
      return `${locationName} வானிலை தகவல்: வெப்பநிலை ${temperatureC} டிகிரி செல்சியஸ், ஈரப்பதம் ${humidityPct} சதவீதம், காற்று வேகம் மணிக்கு ${windSpeedKmh} கிலோமீட்டர், மழை வாய்ப்பு ${rainProbPct} சதவீதம். தெளிப்பு நிலை: ${advisory.badgeLabel}.`;
    case 'te-IN':
      return `${locationName} వాతావరణ నివేదిక: ఉష్ణోగ్రత ${temperatureC} డిగ్రీల సెల్సియస్, తేమ ${humidityPct} శాతం, గాలి వేగం గంటకు ${windSpeedKmh} కిలోమీటర్లు, వర్షం అవకాశం ${rainProbPct} శాతం. స్ప్రే సలహా: ${advisory.badgeLabel}.`;
    case 'ml-IN':
      return `${locationName} കാലാവസ്ഥാ വിവരം: താപനില ${temperatureC} ഡിഗ്രി സെൽഷ്യസ്, ഈർപ്പം ${humidityPct} ശതമാനം, കാറ്റിന്റെ വേഗത മണിക്കൂറിൽ ${windSpeedKmh} കിലോമീറ്റർ, മഴ സാധ്യത ${rainProbPct} ശതമാനം. സ്പ്രേ നിർദ്ദേശം: ${advisory.badgeLabel}.`;
    default:
      return `Live weather for ${locationName}: Temperature ${temperatureC} degrees Celsius, humidity ${humidityPct} percent, wind speed ${windSpeedKmh} kilometers per hour, and rain probability ${rainProbPct} percent. Spray Window Advisory is ${advisory.badgeLabel}. ${advisory.reason} ${advisory.recommendation}`;
  }
}
