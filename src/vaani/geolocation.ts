import type { LanguageCode, LocationInfo } from '../types/vaani';

export const DEFAULT_LOCATION: LocationInfo = {
  name: 'Kolar / Bangarapet',
  district: 'Kolar',
  state: 'Karnataka',
  latitude: 13.1367,
  longitude: 78.1292,
  source: 'default',
};

export interface SimulatedStatePreset {
  id: string;
  label: string;
  location: LocationInfo;
  language: LanguageCode;
}

export const SIMULATED_STATE_LOCATIONS: SimulatedStatePreset[] = [
  {
    id: 'ka-kolar',
    label: 'Kolar / Bangarapet, Karnataka (KN)',
    language: 'kn-IN',
    location: {
      name: 'Bangarapet, Kolar',
      district: 'Kolar',
      state: 'Karnataka',
      latitude: 12.9906,
      longitude: 78.1795,
      source: 'simulated',
    },
  },
  {
    id: 'tn-salem',
    label: 'Salem, Tamil Nadu (TA)',
    language: 'ta-IN',
    location: {
      name: 'Salem',
      district: 'Salem',
      state: 'Tamil Nadu',
      latitude: 11.6643,
      longitude: 78.146,
      source: 'simulated',
    },
  },
  {
    id: 'ap-guntur',
    label: 'Guntur, Andhra Pradesh (TE)',
    language: 'te-IN',
    location: {
      name: 'Guntur',
      district: 'Guntur',
      state: 'Andhra Pradesh',
      latitude: 16.3067,
      longitude: 80.4365,
      source: 'simulated',
    },
  },
  {
    id: 'ts-warangal',
    label: 'Warangal, Telangana (TE)',
    language: 'te-IN',
    location: {
      name: 'Warangal',
      district: 'Warangal',
      state: 'Telangana',
      latitude: 17.9689,
      longitude: 79.5941,
      source: 'simulated',
    },
  },
  {
    id: 'kl-ernakulam',
    label: 'Ernakulam, Kerala (ML)',
    language: 'ml-IN',
    location: {
      name: 'Ernakulam',
      district: 'Ernakulam',
      state: 'Kerala',
      latitude: 9.9816,
      longitude: 76.2999,
      source: 'simulated',
    },
  },
];

const HINDI_BELT_STATES = [
  'uttar pradesh',
  'madhya pradesh',
  'bihar',
  'rajasthan',
  'haryana',
  'delhi',
  'jharkhand',
  'chhattisgarh',
  'uttarakhand',
  'himachal pradesh',
];

export function mapStateToLanguage(stateRaw: string): LanguageCode {
  const s = stateRaw.trim().toLowerCase();
  if (s.includes('karnataka')) return 'kn-IN';
  if (s.includes('tamil nadu') || s.includes('puducherry') || s.includes('pondicherry')) {
    return 'ta-IN';
  }
  if (s.includes('andhra pradesh') || s.includes('telangana')) return 'te-IN';
  if (s.includes('kerala')) return 'ml-IN';
  if (HINDI_BELT_STATES.some((hb) => s.includes(hb))) return 'hi-IN';
  return 'en-IN';
}

interface KnownPlace {
  aliases: string[];
  name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
}

export const KNOWN_INDIAN_PLACES: KnownPlace[] = [
  {
    aliases: ['kolar', 'ಕೋಲಾರ', 'कोलार', 'கோலார்', 'కోలార్', 'കോലാർ'],
    name: 'Kolar',
    district: 'Kolar',
    state: 'Karnataka',
    latitude: 13.1367,
    longitude: 78.1292,
  },
  {
    aliases: ['bangarapet', 'bangarpet', 'ಬಂಗಾರಪೇಟೆ'],
    name: 'Bangarapet',
    district: 'Kolar',
    state: 'Karnataka',
    latitude: 12.9906,
    longitude: 78.1795,
  },
  {
    aliases: ['chikkaballapur', 'chikballapur', 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ'],
    name: 'Chikkaballapur',
    district: 'Chikkaballapur',
    state: 'Karnataka',
    latitude: 13.4355,
    longitude: 77.7315,
  },
  {
    aliases: ['mulbagal', 'ಮುಳಬಾಗಿಲು'],
    name: 'Mulbagal',
    district: 'Kolar',
    state: 'Karnataka',
    latitude: 13.1642,
    longitude: 78.3937,
  },
  {
    aliases: ['yeshwanthpur', 'bengaluru', 'bangalore', 'kr market', 'ಬೆಂಗಳೂರು'],
    name: 'Bengaluru',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    latitude: 13.0285,
    longitude: 77.5409,
  },
  {
    aliases: ['hubballi', 'hubli', 'ಹುಬ್ಬಳ್ಳಿ'],
    name: 'Hubballi',
    district: 'Dharwad',
    state: 'Karnataka',
    latitude: 15.3647,
    longitude: 75.124,
  },
  {
    aliases: ['mysuru', 'mysore', 'bandipalya', 'ಮೈಸೂರು'],
    name: 'Mysuru',
    district: 'Mysuru',
    state: 'Karnataka',
    latitude: 12.2958,
    longitude: 76.6394,
  },
  {
    aliases: ['salem', 'சேலம்', 'uzhavar sandhai'],
    name: 'Salem',
    district: 'Salem',
    state: 'Tamil Nadu',
    latitude: 11.6643,
    longitude: 78.146,
  },
  {
    aliases: ['koyambedu', 'chennai', 'கோயம்பேடு', 'சென்னை'],
    name: 'Chennai',
    district: 'Chennai',
    state: 'Tamil Nadu',
    latitude: 13.0694,
    longitude: 80.1948,
  },
  {
    aliases: ['oddanchatram', 'dindigul', 'ஒட்டன்சத்திரம்'],
    name: 'Oddanchatram',
    district: 'Dindigul',
    state: 'Tamil Nadu',
    latitude: 10.4876,
    longitude: 77.7523,
  },
  {
    aliases: ['madurai', 'mattuthavani', 'மதுரை'],
    name: 'Madurai',
    district: 'Madurai',
    state: 'Tamil Nadu',
    latitude: 9.9252,
    longitude: 78.1198,
  },
  {
    aliases: ['coimbatore', 'கோயம்புத்தூர்'],
    name: 'Coimbatore',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    latitude: 11.0168,
    longitude: 76.9558,
  },
  {
    aliases: ['guntur', 'గుంటూరు'],
    name: 'Guntur',
    district: 'Guntur',
    state: 'Andhra Pradesh',
    latitude: 16.3067,
    longitude: 80.4365,
  },
  {
    aliases: ['madanapalle', 'మదనపల్లె'],
    name: 'Madanapalle',
    district: 'Annamayya',
    state: 'Andhra Pradesh',
    latitude: 13.5503,
    longitude: 78.5029,
  },
  {
    aliases: ['vijayawada', 'rythu bazaar', 'విజయవాడ'],
    name: 'Vijayawada',
    district: 'NTR',
    state: 'Andhra Pradesh',
    latitude: 16.5062,
    longitude: 80.648,
  },
  {
    aliases: ['bowenpally', 'hyderabad', 'హైదరాబాద్'],
    name: 'Hyderabad',
    district: 'Hyderabad',
    state: 'Telangana',
    latitude: 17.4698,
    longitude: 78.4774,
  },
  {
    aliases: ['warangal', 'enumamula', 'వరంగల్'],
    name: 'Warangal',
    district: 'Warangal',
    state: 'Telangana',
    latitude: 17.9689,
    longitude: 79.5941,
  },
  {
    aliases: ['ernakulam', 'kochi', 'എറണാകുളം', 'കൊച്ചി'],
    name: 'Ernakulam',
    district: 'Ernakulam',
    state: 'Kerala',
    latitude: 9.9816,
    longitude: 76.2999,
  },
  {
    aliases: ['kozhikode', 'calicut', 'palayam', 'കോഴിക്കോട്'],
    name: 'Kozhikode',
    district: 'Kozhikode',
    state: 'Kerala',
    latitude: 11.2588,
    longitude: 75.7804,
  },
  {
    aliases: ['thrissur', 'vfpck', 'തൃശ്ശൂർ'],
    name: 'Thrissur',
    district: 'Thrissur',
    state: 'Kerala',
    latitude: 10.5276,
    longitude: 76.2144,
  },
];

export function matchKnownPlace(query: string): LocationInfo | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  for (const place of KNOWN_INDIAN_PLACES) {
    if (place.aliases.some((alias) => normalized.includes(alias))) {
      return {
        name: place.name,
        district: place.district,
        state: place.state,
        latitude: place.latitude,
        longitude: place.longitude,
        source: 'search',
      };
    }
  }
  return null;
}

export async function reverseGeocodeCoords(
  latitude: number,
  longitude: number,
): Promise<LocationInfo> {
  try {
    const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`;
    const res = await fetch(bdcUrl);
    if (res.ok) {
      const data = (await res.json()) as {
        city?: string;
        locality?: string;
        principalSubdivision?: string;
        localityInfo?: {
          administrative?: Array<{ name?: string; adminLevel?: number }>;
        };
      };
      const town = data.locality || data.city || '';
      const districtCandidate =
        data.localityInfo?.administrative?.find((a) => a.adminLevel === 5 || a.adminLevel === 6)
          ?.name ||
        data.city ||
        town;
      const state = data.principalSubdivision || 'Karnataka';
      const displayName =
        town && districtCandidate && town !== districtCandidate
          ? `${town}, ${districtCandidate}`
          : town || districtCandidate || 'Detected Location';
      return {
        name: displayName,
        district: districtCandidate || town || 'Local District',
        state,
        latitude,
        longitude,
        source: 'gps',
      };
    }
  } catch {
    // Fall through to Nominatim
  }

  try {
    const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`;
    const res = await fetch(nomUrl, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        address?: {
          village?: string;
          town?: string;
          city?: string;
          county?: string;
          state_district?: string;
          state?: string;
        };
      };
      const addr = data.address;
      const town = addr?.village || addr?.town || addr?.city || addr?.county || '';
      const district = addr?.state_district || addr?.county || addr?.city || town || 'Local District';
      const state = addr?.state || 'Karnataka';
      const displayName =
        town && district && town.toLowerCase() !== district.toLowerCase()
          ? `${town}, ${district}`
          : town || district;
      return {
        name: displayName,
        district,
        state,
        latitude,
        longitude,
        source: 'gps',
      };
    }
  } catch {
    // Ignore and return fallback coords label
  }

  return {
    name: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
    district: 'Detected Area',
    state: 'Karnataka',
    latitude,
    longitude,
    source: 'gps',
  };
}

export async function detectBrowserLocation(): Promise<{
  location: LocationInfo;
  usedFallback: boolean;
  message?: string;
}> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      location: DEFAULT_LOCATION,
      usedFallback: true,
      message: 'Geolocation unavailable in this browser. Defaulted to Kolar / Bangarapet, Karnataka.',
    };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const resolved = await reverseGeocodeCoords(latitude, longitude);
        resolve({ location: resolved, usedFallback: false });
      },
      () => {
        resolve({
          location: DEFAULT_LOCATION,
          usedFallback: true,
          message: 'Location permission declined. Showing Kolar / Bangarapet, Karnataka.',
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000,
      },
    );
  });
}

export async function geocodeLocationName(query: string): Promise<LocationInfo> {
  const known = matchKnownPlace(query);
  if (known) return known;

  const trimmed = query.trim();
  if (!trimmed) return DEFAULT_LOCATION;

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=3&language=en&format=json&countryCode=IN`;
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as {
        results?: Array<{
          name: string;
          admin1?: string;
          admin2?: string;
          latitude: number;
          longitude: number;
        }>;
      };
      const first = data.results?.[0];
      if (first) {
        return {
          name:
            first.admin2 && first.admin2 !== first.name
              ? `${first.name}, ${first.admin2}`
              : first.name,
          district: first.admin2 || first.name,
          state: first.admin1 || 'Karnataka',
          latitude: first.latitude,
          longitude: first.longitude,
          source: 'search',
        };
      }
    }
  } catch {
    // Offline fallback below
  }

  return {
    ...DEFAULT_LOCATION,
    name: trimmed,
    district: trimmed,
    source: 'search',
  };
}
