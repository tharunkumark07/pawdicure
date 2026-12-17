export interface BreedNutritionProfile {
  id: string;
  name: string;
  species: 'Dog' | 'Cat' | 'Rabbit' | 'Other';
  averageWeightKg: number;
  weightRange: [number, number]; // [min, max]
  activityTendency: 'Low' | 'Moderate' | 'High' | 'Very High';
  recommendedLifeStage: 'Puppy' | 'Kitten' | 'Adult' | 'Senior';
  idealCaloricDensity: number; // kcal / gram
  specialConsiderations?: string;
  emoji: string;
}

export const PRESET_BREED_PROFILES: BreedNutritionProfile[] = [
  // Dogs
  {
    id: 'golden-retriever',
    name: 'Golden Retriever',
    species: 'Dog',
    averageWeightKg: 30.0,
    weightRange: [25, 34],
    activityTendency: 'High',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.5,
    specialConsiderations: 'Prone to joint stress; benefits from Omega-3 fatty acids and controlled caloric intake.',
    emoji: '🐕',
  },
  {
    id: 'french-bulldog',
    name: 'French Bulldog',
    species: 'Dog',
    averageWeightKg: 12.0,
    weightRange: [9, 13],
    activityTendency: 'Moderate',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.4,
    specialConsiderations: 'Brachycephalic breed; requires strict portion control to prevent airway strain from excess weight.',
    emoji: '🐶',
  },
  {
    id: 'german-shepherd',
    name: 'German Shepherd',
    species: 'Dog',
    averageWeightKg: 35.0,
    weightRange: [30, 40],
    activityTendency: 'Very High',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.6,
    specialConsiderations: 'High working drive; requires lean protein matrix and glucosamine for hip health.',
    emoji: '🐕‍🦺',
  },
  {
    id: 'labrador-retriever',
    name: 'Labrador Retriever',
    species: 'Dog',
    averageWeightKg: 31.0,
    weightRange: [25, 36],
    activityTendency: 'High',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.4,
    specialConsiderations: 'Genetically prone to POMC gene appetite disregulation; exact gram weighting essential.',
    emoji: '🦮',
  },
  {
    id: 'pomeranian',
    name: 'Pomeranian / Toy Breed',
    species: 'Dog',
    averageWeightKg: 3.0,
    weightRange: [1.8, 3.5],
    activityTendency: 'Moderate',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.8,
    specialConsiderations: 'High metabolic rate per kg; requires energy-dense kibble with small bite diameter.',
    emoji: '🐕',
  },
  {
    id: 'beagle',
    name: 'Beagle',
    species: 'Dog',
    averageWeightKg: 11.0,
    weightRange: [9, 14],
    activityTendency: 'Moderate',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.4,
    specialConsiderations: 'Food motivated scent hound; higher fiber formulation prevents begging behavior.',
    emoji: '🐶',
  },
  {
    id: 'shih-tzu',
    name: 'Shih Tzu',
    species: 'Dog',
    averageWeightKg: 6.5,
    weightRange: [4, 7.5],
    activityTendency: 'Low',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.5,
    specialConsiderations: 'Coat health requires zinc and biotin; lower daily caloric ceiling.',
    emoji: '🐶',
  },
  {
    id: 'husky',
    name: 'Siberian Husky',
    species: 'Dog',
    averageWeightKg: 24.0,
    weightRange: [18, 27],
    activityTendency: 'Very High',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.7,
    specialConsiderations: 'High metabolic efficiency in endurance exercise; elevated healthy fats required.',
    emoji: '🐺',
  },
  {
    id: 'chihuahua',
    name: 'Chihuahua',
    species: 'Dog',
    averageWeightKg: 2.5,
    weightRange: [1.5, 3.0],
    activityTendency: 'Low',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.8,
    specialConsiderations: 'Prone to hypoglycemia in early youth; small, frequent nutrient-dense meals recommended.',
    emoji: '🐕',
  },
  {
    id: 'poodle-standard',
    name: 'Standard Poodle',
    species: 'Dog',
    averageWeightKg: 26.0,
    weightRange: [20, 32],
    activityTendency: 'High',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.5,
    specialConsiderations: 'High intelligence and active stamina; balanced amino acid profile.',
    emoji: '🐩',
  },
  // Cats
  {
    id: 'domestic-shorthair',
    name: 'Domestic Shorthair Cat',
    species: 'Cat',
    averageWeightKg: 4.5,
    weightRange: [3.5, 5.5],
    activityTendency: 'Moderate',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.7,
    specialConsiderations: 'Obligate carnivore; requires mandatory dietary Taurine, Arachidonic Acid, and high moisture.',
    emoji: '🐱',
  },
  {
    id: 'maine-coon',
    name: 'Maine Coon Cat',
    species: 'Cat',
    averageWeightKg: 7.5,
    weightRange: [6.0, 9.5],
    activityTendency: 'Moderate',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.6,
    specialConsiderations: 'Large natural bone structure; extended growth period up to 3 years.',
    emoji: '🐈',
  },
  {
    id: 'persian-cat',
    name: 'Persian Cat',
    species: 'Cat',
    averageWeightKg: 4.0,
    weightRange: [3.0, 5.0],
    activityTendency: 'Low',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.6,
    specialConsiderations: 'Hairball management fiber blend and urinary pH balance.',
    emoji: '🐱',
  },
  {
    id: 'siamese-cat',
    name: 'Siamese Cat',
    species: 'Cat',
    averageWeightKg: 3.8,
    weightRange: [3.0, 4.8],
    activityTendency: 'High',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.8,
    specialConsiderations: 'Lean athletic physique; higher protein turnover.',
    emoji: '🐈',
  },
  {
    id: 'bengal-cat',
    name: 'Bengal Cat',
    species: 'Cat',
    averageWeightKg: 5.2,
    weightRange: [4.0, 7.0],
    activityTendency: 'Very High',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 3.8,
    specialConsiderations: 'Extremely high play energy; benefits from high-protein fresh/wet combinations.',
    emoji: '🐆',
  },
  // Other Companions
  {
    id: 'holland-lop',
    name: 'Holland Lop Rabbit',
    species: 'Rabbit',
    averageWeightKg: 1.8,
    weightRange: [1.4, 2.0],
    activityTendency: 'Moderate',
    recommendedLifeStage: 'Adult',
    idealCaloricDensity: 2.2,
    specialConsiderations: '85% Timothy Hay diet with high indigestible fiber for continuous cecotrophy & dental wear.',
    emoji: '🐰',
  },
];

export type LifeStageStatus =
  | 'adult_neutered'
  | 'adult_intact'
  | 'active_working'
  | 'senior'
  | 'puppy_kitten_growth'
  | 'weight_loss';

export interface CalculationResult {
  weightKg: number;
  weightLbs: number;
  rerKcal: number;
  derKcal: number;
  merMultiplier: number;
  dailyGramsDry: number;
  dailyGramsWet: number;
  portion2MealsGrams: number;
  portion3MealsGrams: number;
  waterMlTarget: number;
  macros: {
    proteinGrams: number;
    fatGrams: number;
    carbFiberGrams: number;
  };
  clinicalFormulaExplanation: {
    rerEquation: string;
    derEquation: string;
    foodEquation: string;
    waterEquation: string;
  };
}

/**
 * Calculates veterinary metabolic nutrition requirements based on clinical standards (AAHA / WSAVA).
 */
export function calculatePetNutritionRequirements(
  weightKg: number,
  species: 'Dog' | 'Cat' | 'Rabbit' | 'Other',
  lifeStage: LifeStageStatus = 'adult_neutered',
  activityMultiplierOverride?: number,
  caloricDensity: number = 3.44 // kcal per gram of food
): CalculationResult {
  const safeWeight = Math.max(0.5, Math.min(100, weightKg));
  const weightLbs = parseFloat((safeWeight * 2.20462).toFixed(1));

  // 1. Kleiber's Law Resting Energy Requirement (RER)
  // RER = 70 * (Weight in kg)^0.75
  const rerKcal = Math.round(70 * Math.pow(safeWeight, 0.75));

  // 2. Daily Energy Requirement (DER) Multipliers
  let multiplier = 1.6;

  if (species === 'Cat') {
    switch (lifeStage) {
      case 'adult_neutered':
        multiplier = 1.2;
        break;
      case 'adult_intact':
        multiplier = 1.4;
        break;
      case 'active_working':
        multiplier = 1.6;
        break;
      case 'senior':
        multiplier = 1.2;
        break;
      case 'puppy_kitten_growth':
        multiplier = 2.5;
        break;
      case 'weight_loss':
        multiplier = 0.8;
        break;
      default:
        multiplier = 1.2;
    }
  } else if (species === 'Dog') {
    switch (lifeStage) {
      case 'adult_neutered':
        multiplier = 1.6;
        break;
      case 'adult_intact':
        multiplier = 1.8;
        break;
      case 'active_working':
        multiplier = 2.4;
        break;
      case 'senior':
        multiplier = 1.4;
        break;
      case 'puppy_kitten_growth':
        multiplier = 2.8;
        break;
      case 'weight_loss':
        multiplier = 1.0;
        break;
      default:
        multiplier = 1.6;
    }
  } else if (species === 'Rabbit') {
    multiplier = 1.1;
  } else {
    multiplier = 1.4;
  }

  if (activityMultiplierOverride) {
    multiplier = activityMultiplierOverride;
  }

  const derKcal = Math.round(rerKcal * multiplier);

  // 3. Daily Food Weight Calculations
  const safeDensity = caloricDensity > 0 ? caloricDensity : 3.44;
  const dailyGramsDry = Math.round(derKcal / safeDensity);
  const dailyGramsWet = Math.round(derKcal / 1.05); // Wet food average 1.05 kcal/g

  const portion2MealsGrams = Math.round(dailyGramsDry / 2);
  const portion3MealsGrams = Math.round(dailyGramsDry / 3);

  // 4. Daily Hydration Requirement: 55-65 ml/kg or 1ml per kcal of DER
  const waterMlTarget = Math.round(Math.max(safeWeight * 55, derKcal * 0.95));

  // 5. Macro-nutrients (g/day)
  // Dogs: ~30% protein, ~18% fat, ~52% carbs/fiber by dry weight
  // Cats: ~38% protein, ~22% fat, ~40% carbs/fiber
  const proteinPercent = species === 'Cat' ? 0.38 : 0.30;
  const fatPercent = species === 'Cat' ? 0.22 : 0.18;
  const carbPercent = Math.max(0.2, 1 - (proteinPercent + fatPercent));

  const proteinGrams = parseFloat((dailyGramsDry * proteinPercent).toFixed(1));
  const fatGrams = parseFloat((dailyGramsDry * fatPercent).toFixed(1));
  const carbFiberGrams = parseFloat((dailyGramsDry * carbPercent).toFixed(1));

  return {
    weightKg: safeWeight,
    weightLbs,
    rerKcal,
    derKcal,
    merMultiplier: parseFloat(multiplier.toFixed(2)),
    dailyGramsDry,
    dailyGramsWet,
    portion2MealsGrams,
    portion3MealsGrams,
    waterMlTarget,
    macros: {
      proteinGrams,
      fatGrams,
      carbFiberGrams,
    },
    clinicalFormulaExplanation: {
      rerEquation: `RER = 70 × (${safeWeight} kg)^0.75 = ${rerKcal} kcal/day`,
      derEquation: `DER = ${rerKcal} kcal × ${multiplier} (${lifeStage.replace(/_/g, ' ')}) = ${derKcal} kcal/day`,
      foodEquation: `Daily Food = ${derKcal} kcal ÷ ${safeDensity} kcal/g = ${dailyGramsDry} g/day`,
      waterEquation: `Hydration Target = ${safeWeight} kg × 55 ml = ${waterMlTarget} ml/day`,
    },
  };
}
