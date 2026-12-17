export interface CareInsightItem {
  id: string;
  category: 'health_alert' | 'seasonal_care' | 'nutrition_tip' | 'exercise_alert' | 'preventive_care';
  title: string;
  summary: string;
  urgency: 'high' | 'medium' | 'low' | 'info';
  icon: string;
  actionLabel: string;
  actionRoute?: string;
}

export interface CareInsightsResponse {
  success: boolean;
  petName: string;
  breed: string;
  species: string;
  insights: CareInsightItem[];
  groundingSources?: Array<{ title: string; url: string }>;
  timestamp: number;
}

const CACHE_PREFIX = 'pawdicure_ai_care_insights_';
const inFlightInsightRequests = new Map<string, Promise<CareInsightsResponse>>();
let insightCooldownUntil = 0;

function buildFallbackInsights(
  petName: string,
  breed: string,
  species: string
): CareInsightsResponse {
  const isDog = species.toLowerCase() !== 'cat';
  return {
    success: true,
    petName,
    breed,
    species,
    timestamp: Date.now(),
    groundingSources: [
      { title: 'AAHA Canine & Feline Health Guidelines', url: 'https://www.aaha.org' },
      { title: 'WSAVA Global Veterinary Nutrition Committee', url: 'https://wsava.org' }
    ],
    insights: isDog
      ? [
          {
            id: 'fallback-1',
            category: 'health_alert',
            title: `${breed} Seasonal & Joint Vigilance`,
            summary: `Maintain steady exercise loops for ${petName} while monitoring paw hydration and joint range of motion.`,
            urgency: 'medium',
            icon: '🦴',
            actionLabel: 'Check Vitals',
            actionRoute: '/health',
          },
          {
            id: 'fallback-2',
            category: 'seasonal_care',
            title: 'Seasonal Allergen & Coat Advisory',
            summary: 'Brush coat twice weekly and wipe paws following outdoor walks to minimize grass pollen build-up.',
            urgency: 'low',
            icon: '🐾',
            actionLabel: 'Log Routine',
            actionRoute: '/home',
          },
          {
            id: 'fallback-3',
            category: 'nutrition_tip',
            title: 'Digestive & Oral Care Routine',
            summary: 'Incorporate daily dental chews and omega-rich toppers to support lean muscle mass and fresh breath.',
            urgency: 'info',
            icon: '🦷',
            actionLabel: 'Nutrition Hub',
            actionRoute: '/feed',
          },
        ]
      : [
          {
            id: 'fallback-cat-1',
            category: 'health_alert',
            title: 'Feline Hydration & Renal Balance',
            summary: `Ensure continuous fresh circulating water for ${petName} to encourage natural hydration and protect bladder health.`,
            urgency: 'medium',
            icon: '💧',
            actionLabel: 'Check Fountain',
            actionRoute: '/feed',
          },
          {
            id: 'fallback-cat-2',
            category: 'seasonal_care',
            title: 'Seasonal Shedding & Grooming',
            summary: 'Daily gentle comb-through prevents hairballs and promotes skin follicle air circulation.',
            urgency: 'low',
            icon: '🐱',
            actionLabel: 'Care Routine',
            actionRoute: '/home',
          },
        ],
  };
}

export async function fetchBreedCareInsights(
  petName: string,
  breed: string,
  species: string,
  age: string,
  weight: number,
  forceRefresh: boolean = false
): Promise<CareInsightsResponse> {
  const cacheKey = `${CACHE_PREFIX}${species}_${breed}_${Math.round(weight)}`.toLowerCase().replace(/\s+/g, '_');

  // Check client-side session / local cache first (valid for 6 hours unless forceRefresh is true)
  if (!forceRefresh) {
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        const ageHours = (Date.now() - (parsed.timestamp || 0)) / (1000 * 60 * 60);
        if (ageHours < 6 && Array.isArray(parsed.insights) && parsed.insights.length > 0) {
          return parsed;
        }
      }
    } catch {}
  }

  // Respect rate-limit cooldown if server returned 429 recently
  if (Date.now() < insightCooldownUntil) {
    return buildFallbackInsights(petName, breed, species);
  }

  // Deduplicate concurrent in-flight requests for the same pet profile
  const existingRequest = inFlightInsightRequests.get(cacheKey);
  if (existingRequest) {
    return existingRequest;
  }

  const requestPromise = (async () => {
    try {
      const res = await fetch('/api/ai/breed-care-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          petName,
          breed,
          species,
          age,
          weight,
        }),
      });

      if (res.status === 429) {
        insightCooldownUntil = Date.now() + 5 * 60 * 1000;
        const fallback = buildFallbackInsights(petName, breed, species);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(fallback));
        } catch {}
        return fallback;
      }

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data: CareInsightsResponse = await res.json();
      try {
        localStorage.setItem(cacheKey, JSON.stringify(data));
      } catch {}

      return data;
    } catch (err) {
      console.warn('Failed to fetch AI insights from server, generating local fallback:', err);
      insightCooldownUntil = Date.now() + 60 * 1000;
      const fallback = buildFallbackInsights(petName, breed, species);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(fallback));
      } catch {}
      return fallback;
    } finally {
      inFlightInsightRequests.delete(cacheKey);
    }
  })();

  inFlightInsightRequests.set(cacheKey, requestPromise);
  return requestPromise;
}
