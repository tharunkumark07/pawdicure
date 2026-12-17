import { Pet, HouseholdData } from '../types';
import { PRESET_BREED_PROFILES, calculatePetNutritionRequirements } from './nutritionEngine';

export interface ToxicFoodItem {
  id: string;
  name: string;
  aliases: string[];
  severity: 'FATAL' | 'CRITICAL' | 'HIGH' | 'MODERATE';
  toxicCompound: string;
  speciesAtRisk: 'All' | 'Dogs' | 'Cats';
  symptoms: string[];
  actionRequired: string;
  explanation: string;
  isToxic: true;
}

export interface SafeFoodItem {
  id: string;
  name: string;
  aliases: string[];
  benefits: string[];
  prepTips: string;
  portionRule: string;
  caution?: string;
  isToxic: false;
}

export interface SymptomTriageItem {
  id: string;
  name: string;
  aliases: string[];
  urgency: 'EMERGENCY' | 'VET_24H' | 'MONITOR_AT_HOME';
  urgencyLabel: string;
  commonCauses: string[];
  immediateSteps: string[];
  redFlags: string[];
  whenToCallVet: string;
}

export interface CareGuideItem {
  id: string;
  title: string;
  category: 'grooming' | 'dental' | 'hygiene' | 'behavior' | 'exercise';
  aliases: string[];
  summary: string;
  frequency: string;
  steps: string[];
  proTip: string;
}

// 1. Comprehensive Toxic Foods Database
export const TOXIC_FOODS_DATABASE: ToxicFoodItem[] = [
  {
    id: 'chocolate',
    name: 'Chocolate & Cocoa',
    aliases: ['chocolate', 'cocoa', 'dark chocolate', 'milk chocolate', 'cacao', 'brownies'],
    severity: 'CRITICAL',
    toxicCompound: 'Theobromine & Caffeine (Methylxanthines)',
    speciesAtRisk: 'All',
    symptoms: ['Vomiting', 'Diarrhea', 'Rapid heart rate (tachycardia)', 'Seizures', 'Muscle tremors', 'Hyperactivity'],
    actionRequired: 'Contact emergency vet immediately. Calculate ingested dose per kg. Do NOT induce vomiting without veterinary instruction.',
    explanation: 'Dogs and cats metabolize theobromine extremely slowly, leading to toxic cardiac and neurological overstimulation.',
    isToxic: true,
  },
  {
    id: 'grapes-raisins',
    name: 'Grapes & Raisins',
    aliases: ['grape', 'grapes', 'raisin', 'raisins', 'sultanas', 'currants'],
    severity: 'FATAL',
    toxicCompound: 'Tartaric Acid & Potassium Bitartrate',
    speciesAtRisk: 'Dogs',
    symptoms: ['Acute kidney failure', 'Vomiting within 12h', 'Lethargy', 'Decreased urination', 'Abdominal pain'],
    actionRequired: 'RUSH TO AN EMERGENCY VET IMMEDIATELY. Even a single raisin can trigger fatal acute renal failure.',
    explanation: 'Idiosyncratic severe nephrotoxicity occurs unpredictably in canines regardless of weight.',
    isToxic: true,
  },
  {
    id: 'onions-garlic',
    name: 'Onions, Garlic, Leeks & Chives',
    aliases: ['onion', 'onions', 'garlic', 'chives', 'leek', 'leeks', 'shallots', 'garlic powder'],
    severity: 'CRITICAL',
    toxicCompound: 'N-propyl Disulfide & Thiosulfates',
    speciesAtRisk: 'All',
    symptoms: ['Hemolytic anemia', 'Pale gums', 'Dark/red urine', 'Weakness', 'Rapid heart rate', 'Vomiting'],
    actionRequired: 'Veterinary evaluation required. Can cause delayed red blood cell oxidative rupture 3-5 days post-ingestion.',
    explanation: 'Causes irreversible oxidative damage to red blood cells, forming Heinz bodies and systemic hemolytic crisis.',
    isToxic: true,
  },
  {
    id: 'xylitol',
    name: 'Xylitol (Birch Sugar / Artificial Sweetener)',
    aliases: ['xylitol', 'birch sugar', 'sugar free gum', 'sweetener', 'sugar-free', 'keto sweets'],
    severity: 'FATAL',
    toxicCompound: 'Xylitol Polyol',
    speciesAtRisk: 'Dogs',
    symptoms: ['Rapid hypoglycemia collapse (<30 mins)', 'Severe seizures', 'Staggering', 'Acute liver necrosis'],
    actionRequired: 'LIFE THREATENING EMERGENCY. Rush to vet right away. Give small amount of maple syrup/honey on gums only if advised.',
    explanation: 'Causes rapid, massive insulin surge in canines resulting in lethal hypoglycemia and acute hepatic failure within hours.',
    isToxic: true,
  },
  {
    id: 'avocado',
    name: 'Avocado (Pit, Skin & Leaves)',
    aliases: ['avocado', 'guacamole', 'avocado pit'],
    severity: 'HIGH',
    toxicCompound: 'Persin toxin & foreign body pit obstruction',
    speciesAtRisk: 'All',
    symptoms: ['Gastrointestinal obstruction', 'Vomiting', 'Diarrhea', 'Myocardial necrosis (in birds/rabbits)'],
    actionRequired: 'Vet visit if pit was swallowed due to life-threatening gastrointestinal blockage hazard.',
    explanation: 'Fungicidal toxin Persin causes fluid accumulation and distress; the hard pit is an extreme choking and intestinal obstruction hazard.',
    isToxic: true,
  },
  {
    id: 'macadamia',
    name: 'Macadamia Nuts',
    aliases: ['macadamia', 'macadamias', 'macadamia nut'],
    severity: 'HIGH',
    toxicCompound: 'Unknown non-protein toxic factor',
    speciesAtRisk: 'Dogs',
    symptoms: ['Hind leg weakness/paresis', 'Hyperthermia (fever)', 'Vomiting', 'Ataxia (stumbling)', 'Tremors'],
    actionRequired: 'Contact poison control and vet. Supportive IV fluids and monitoring usually necessary.',
    explanation: 'Causes motor neuron disruption and severe transient paralysis of hind limbs in canines.',
    isToxic: true,
  },
  {
    id: 'caffeine',
    name: 'Coffee, Tea & Caffeine',
    aliases: ['coffee', 'caffeine', 'tea', 'energy drink', 'espresso', 'pre-workout'],
    severity: 'CRITICAL',
    toxicCompound: 'Methylxanthines (Caffeine)',
    speciesAtRisk: 'All',
    symptoms: ['Restlessness', 'Dangerous cardiac arrhythmias', 'Hypertension', 'Seizures', 'Elevated body temp'],
    actionRequired: 'Emergency decontamination and cardiac monitoring required by veterinarian.',
    explanation: 'Stimulates the central nervous system and myocardium, leading to fatal cardiac arrhythmias.',
    isToxic: true,
  },
  {
    id: 'cooked-bones',
    name: 'Cooked Bones (Chicken, Beef, Pork)',
    aliases: ['bones', 'cooked bone', 'chicken bones', 'rib bones', 'steak bone'],
    severity: 'CRITICAL',
    toxicCompound: 'Mechanical Splintering Hazard',
    speciesAtRisk: 'All',
    symptoms: ['Esophageal tearing', 'Intestinal perforation', 'Bloody stools', 'Vomiting blood', 'Septic peritonitis'],
    actionRequired: 'Do NOT induce vomiting (will re-lacerate esophagus). Seek vet ultrasound / radiography immediately.',
    explanation: 'Cooking turns bones brittle and prone to razor-sharp splintering that punctures internal digestive organs.',
    isToxic: true,
  },
  {
    id: 'alcohol',
    name: 'Alcohol & Fermented Dough',
    aliases: ['alcohol', 'beer', 'wine', 'liquor', 'yeast dough', 'raw bread dough'],
    severity: 'FATAL',
    toxicCompound: 'Ethanol & Internal Stomach Expansion (Yeast Bloat)',
    speciesAtRisk: 'All',
    symptoms: ['Severe metabolic acidosis', 'Hypothermia', 'Respiratory arrest', 'Gastric dilatation volvulus (GDV bloat)'],
    actionRequired: 'Immediate emergency veterinary critical care needed.',
    explanation: 'Causes severe central nervous system depression, respiratory arrest, and catastrophic gastric rupture from rising dough.',
    isToxic: true,
  },
];

// 2. Verified Safe Pet Superfoods Database
export const SAFE_FOODS_DATABASE: SafeFoodItem[] = [
  {
    id: 'pumpkin',
    name: '100% Pure Canned Pumpkin',
    aliases: ['pumpkin', 'canned pumpkin', 'squash'],
    benefits: ['Rich in soluble fiber', 'Soothes upset stomach & diarrhea', 'Relieves mild constipation', 'Beta-carotene'],
    prepTips: 'Use ONLY 100% pure canned pumpkin puree (NEVER pumpkin pie mix which contains toxic spices and sugar).',
    portionRule: '1-2 teaspoons for small pets; 1-2 tablespoons for medium to large pets per meal.',
    caution: 'Check ingredient label: ingredients must only say "Pumpkin".',
    isToxic: false,
  },
  {
    id: 'blueberries',
    name: 'Fresh or Frozen Blueberries',
    aliases: ['blueberry', 'blueberries', 'berries'],
    benefits: ['Powerful anthocyanin antioxidants', 'Supports brain cognition & cellular repair', 'Low calorie treat', 'Vitamin C & K'],
    prepTips: 'Wash thoroughly. Can be served fresh or frozen as a crunchy hot-weather treat.',
    portionRule: '3-5 berries for small dogs/cats; 6-10 berries for medium to large dogs daily.',
    isToxic: false,
  },
  {
    id: 'carrots',
    name: 'Carrots (Raw or Steamed)',
    aliases: ['carrot', 'carrots', 'baby carrots'],
    benefits: ['Natural dental plaque scraping', 'High Vitamin A & Potassium', 'Low fat and satisfying crunch'],
    prepTips: 'Raw whole carrots make great chewing sticks. Cut into bite-sized coins for small dogs to prevent choking.',
    portionRule: '1-2 baby carrots per day as training rewards or meal toppers.',
    isToxic: false,
  },
  {
    id: 'apples',
    name: 'Apples (Core & Seed Free)',
    aliases: ['apple', 'apples', 'apple slices'],
    benefits: ['Dietary pectin fiber', 'Vitamin A & C', 'Freshens breath naturally'],
    prepTips: 'ALWAYS remove stem, core, and all seeds completely! Apple seeds contain amygdalin (cyanide compounds).',
    portionRule: '1-3 thin slices without skin or seeds.',
    caution: 'Never feed whole apples or core seeds.',
    isToxic: false,
  },
  {
    id: 'salmon',
    name: 'Cooked Salmon (Bones & Seasoning Free)',
    aliases: ['salmon', 'cooked fish', 'fish'],
    benefits: ['Omega-3 fatty acids (EPA/DHA)', 'Lustrous skin and coat', 'Joint inflammation reduction', 'Lean novel protein'],
    prepTips: 'Must be completely cooked (never raw due to Neorickettsia helminthoeca salmon poisoning). Strictly unseasoned and boneless.',
    portionRule: '1-2 ounces once or twice per week as a protein booster.',
    caution: 'Never feed raw salmon to dogs.',
    isToxic: false,
  },
  {
    id: 'peanut-butter',
    name: 'Natural Peanut Butter (Xylitol-Free)',
    aliases: ['peanut butter', 'pb'],
    benefits: ['Heart-healthy fats', 'Vitamin B3 (Niacin) & Vitamin E', 'High-value pill disguise & enrichment stuffing'],
    prepTips: 'MANDATORY: Verify ingredient label does NOT list Xylitol or Birch Sugar. Only roasted peanuts and pinch of salt.',
    portionRule: '1/2 teaspoon for small dogs; 1 tablespoon max for large dogs due to high caloric density.',
    caution: 'Always verify 0% Xylitol!',
    isToxic: false,
  },
  {
    id: 'cucumber',
    name: 'Fresh Cucumbers',
    aliases: ['cucumber', 'cucumbers'],
    benefits: ['96% water content for superb hydration', 'Extremely low in calories', 'Vitamins K, C, and magnesium'],
    prepTips: 'Peel skin if waxed, slice into bite-sized cubes.',
    portionRule: 'Great unlimited training treat for overweight or diabetic pets.',
    isToxic: false,
  },
];

// 3. Clinical Symptom Triage Database
export const SYMPTOM_TRIAGE_DATABASE: SymptomTriageItem[] = [
  {
    id: 'vomiting',
    name: 'Vomiting & Regurgitation',
    aliases: ['vomit', 'vomiting', 'throwing up', 'puking', 'bile', 'regurgitation'],
    urgency: 'VET_24H',
    urgencyLabel: 'Monitor Closely • Vet within 24h if Repeated',
    commonCauses: ['Dietary indiscretion (ate garbage/grass)', 'Food intolerance', 'Parasites', 'Toxic ingestion', 'Foreign body obstruction'],
    immediateSteps: [
      'Withhold food for 4-6 hours to rest gastric lining (keep fresh water available in small sips).',
      'Inspect vomit for foreign objects, blood, coffee-ground appearance, or plastic/toys.',
      'Transition to bland diet (boiled chicken breast and plain white rice) for 24-48 hours.',
    ],
    redFlags: [
      'Repeated retching without producing vomit (sign of Gastric Torsion/GDV bloat - EMERGENCY)',
      'Vomiting blood or black digested blood',
      'Accompanying pale gums, extreme lethargy, or distended swollen belly',
      'Inability to keep water down for >12 hours',
    ],
    whenToCallVet: 'If pet vomits more than twice in 24 hours, or if puppy/kitten under 6 months old.',
  },
  {
    id: 'diarrhea',
    name: 'Diarrhea & Loose Stools',
    aliases: ['diarrhea', 'loose stool', 'runny poop', 'watery stool', 'stomach upset'],
    urgency: 'MONITOR_AT_HOME',
    urgencyLabel: 'Monitor at Home (Unless Bloody or >48h)',
    commonCauses: ['Sudden food change', 'Stress / travel', 'Giardia or Coccidia parasites', 'Overeating treats'],
    immediateSteps: [
      'Add 1-2 teaspoons of 100% pure canned pumpkin to each meal for soluble fiber.',
      'Ensure bowl is topped with fresh electrolyte/water to prevent dehydration.',
      'Feed bland diet of plain boiled chicken and white rice in small portions.',
    ],
    redFlags: [
      'Profuse bloody diarrhea (raspberry jam appearance - Parvovirus / HGE risk)',
      'High fever or severe lethargy',
      'Diarrhea persisting more than 48 hours',
    ],
    whenToCallVet: 'If accompanied by vomiting, fever, or black tarry stools.',
  },
  {
    id: 'lethargy',
    name: 'Lethargy & Weakness',
    aliases: ['lethargic', 'lethargy', 'tired', 'sluggish', 'not moving', 'weak', 'depressed'],
    urgency: 'VET_24H',
    urgencyLabel: 'Vet Evaluation Recommended',
    commonCauses: ['Infection / systemic fever', 'Anemia', 'Heart disease', 'Pain / orthopedic injury', 'Metabolic imbalance'],
    immediateSteps: [
      'Check gum color: should be healthy bubblegum pink (press gum: color should return in <2 sec).',
      'Take pet body temperature if experienced (normal dog/cat temp is 100.5°F - 102.5°F / 38°C - 39.2°C).',
      'Offer favorite treat or bone broth to test appetite interest.',
    ],
    redFlags: [
      'White or blue gums (anemia / circulatory shock - EMERGENCY)',
      'Collapse or inability to stand on hind legs',
      'Shallow or labored breathing',
    ],
    whenToCallVet: 'If lethargy lasts over 24 hours or pet completely refuses water.',
  },
  {
    id: 'coughing',
    name: 'Coughing & Gagging',
    aliases: ['cough', 'coughing', 'honking cough', 'gagging', 'hacking', 'reverse sneeze'],
    urgency: 'VET_24H',
    urgencyLabel: 'Schedule Vet Checkup',
    commonCauses: ['Kennel Cough (Bordetella / canine adenovirus)', 'Collapsing Trachea (common in toy breeds)', 'Heartworm disease', 'Congestive heart failure'],
    immediateSteps: [
      'Switch collar to a chest harness immediately to eliminate tracheal compression.',
      'Use a bathroom steam session (run hot shower and sit in steamy room with pet for 10 mins).',
      'Keep calm and limit vigorous running/barking.',
    ],
    redFlags: [
      'Persistent goose-honking sound after exercise',
      'Blueish or purple tongue and gums during coughing spell',
      'Fluid crackles heard during breathing',
    ],
    whenToCallVet: 'If cough is productive, worsens at night, or pet loses consciousness.',
  },
  {
    id: 'limping',
    name: 'Limping & Lameness',
    aliases: ['limp', 'limping', 'lameness', 'favoring leg', 'paw pain', 'sprain'],
    urgency: 'MONITOR_AT_HOME',
    urgencyLabel: 'Rest & Inspect Paw Pads',
    commonCauses: ['Paw pad splinter, foxtail, or cut', 'Torn dewclaw', 'Soft tissue muscle sprain', 'Cruciate ligament (CCL) tear', 'Arthritis flare-up'],
    immediateSteps: [
      'Inspect paw pads and webbing between toes for thorns, glass, burrs, or torn nails.',
      'Enforce strict crate rest or leash-only potty breaks for 24-48 hours.',
      'NEVER give human painkillers (Tylenol, Advil, Ibuprofen, Aspirin are LETHAL to dogs and cats).',
    ],
    redFlags: [
      'Complete non-weight bearing (holding leg up in the air entirely)',
      'Audible bone snap or visible joint deformity',
      'Severe localized swelling and intense heat',
    ],
    whenToCallVet: 'If limping does not improve with 48h rest or pet cries out when touched.',
  },
  {
    id: 'scratching-itch',
    name: 'Scratching, Itching & Fleas',
    aliases: ['scratching', 'itchy', 'itching', 'fleas', 'ticks', 'hot spot', 'ear shaking'],
    urgency: 'MONITOR_AT_HOME',
    urgencyLabel: 'Allergy / Parasite Treatment',
    commonCauses: ['Flea allergy dermatitis', 'Atopic environmental allergies (pollen, dust)', 'Food protein allergy', 'Ear yeast / mite infection'],
    immediateSteps: [
      'Part hair at base of tail and belly to check for "flea dirt" (black pepper-like specks).',
      'Inspect ears for coffee-ground debris or pungent yeasty odor.',
      'Wipe paws with warm damp cloth after outdoor walks to remove environmental allergens.',
    ],
    redFlags: [
      'Raw, oozing, bleeding skin ("hot spots")',
      'Head tilt and continuous ear shaking (possible hematoma or deep infection)',
      'Swelling around eyes or muzzle (acute allergic reaction / insect sting)',
    ],
    whenToCallVet: 'If skin becomes broken and infected or ear canals are swollen shut.',
  },
];

// 4. Care & Grooming Guides Database
export const CARE_GUIDES_DATABASE: CareGuideItem[] = [
  {
    id: 'nail-trimming',
    title: 'Safe Nail Trimming & Quick Avoidance',
    category: 'grooming',
    aliases: ['nail', 'nails', 'nail trim', 'claws', 'trimming nails'],
    summary: 'Maintain healthy paw posture and prevent painful broken claws or joint deviation.',
    frequency: 'Every 2 to 4 weeks',
    steps: [
      'Look for the pink "quick" (blood vessel). In dark nails, trim tiny thin slivers until a small grey/black dot appears in center.',
      'Cut at a 45-degree angle just past the curvature of the nail.',
      'Have styptic powder or cornstarch ready on a damp paper towel to immediately seal accidental nicks.',
      'Reward with high-value treats after each individual paw to build positive association.',
    ],
    proTip: 'A pet nail grinder / Dremel offers safer micro-smoothing without pinch pressure.',
  },
  {
    id: 'teeth-cleaning',
    title: 'Pet Dental Care & Tooth Brushing',
    category: 'dental',
    aliases: ['teeth', 'brush teeth', 'dental', 'bad breath', 'plaque', 'tartar'],
    summary: 'Prevent periodontal disease, which is the #1 diagnosed clinical issue in pets over age 3.',
    frequency: 'Daily or minimum 3 times per week',
    steps: [
      'MANDATORY: Use ONLY enzymatic pet toothpaste (human toothpaste contains foaming fluoride and toxic Xylitol).',
      'Start by letting pet lick poultry or malt-flavored paste from your finger.',
      'Use a soft finger brush to gently circle the outer gum line and molar teeth for 30 seconds.',
      'Focus primarily on the upper outer molars where salivary plaque mineralizes into calculus.',
    ],
    proTip: 'You do NOT need to rinse! Enzymatic paste breaks down plaque via digestive enzymes after application.',
  },
  {
    id: 'ear-cleaning',
    title: 'Routine Ear Cleansing & Otitis Prevention',
    category: 'hygiene',
    aliases: ['ear', 'ears', 'ear cleaning', 'ear wax', 'smelly ears'],
    summary: 'Essential for floppy-eared breeds (Goldens, Beagles, Spaniels) to prevent yeast infections.',
    frequency: 'Every 2-4 weeks or after swimming',
    steps: [
      'Lift ear flap and fill canal with veterinary ear cleaner (drying formula).',
      'Massage the base of the ear canal gently for 30 seconds (you should hear a squishing sound).',
      'Step back and let pet shake their head vigorously to dislodge deep debris.',
      'Wipe outward debris using a clean cotton ball. NEVER insert Q-tips down into the horizontal ear canal!',
    ],
    proTip: 'Always dry ears thoroughly after baths or swimming excursions.',
  },
  {
    id: 'bathing-guide',
    title: 'Bathing Frequency & Coat Health',
    category: 'grooming',
    aliases: ['bath', 'bathing', 'shampoo', 'wash dog', 'wash cat'],
    summary: 'Preserve natural lipid barrier while removing dirt, allergens, and odors.',
    frequency: 'Dogs: Every 4-8 weeks • Cats: Self-grooming (bathe only if soiled)',
    steps: [
      'Brush thoroughly BEFORE water to remove dead undercoat matting.',
      'Use lukewarm water (hot water dries skin and causes intense itching).',
      'Use pH-balanced pet shampoo (dog skin pH is neutral 7.0; human shampoo is acidic 5.5 and damages their lipid mantle).',
      'Rinse twice as long as you lather to eliminate residual soap that causes flaking.',
    ],
    proTip: 'Place a non-slip rubber mat in the tub so pet feels secure underfoot.',
  },
];

// Unified Result Type for Search Engine
export type PetQueryResult =
  | {
      type: 'calculation';
      title: string;
      sub: string;
      petName: string;
      weightKg: number;
      rerKcal: number;
      derKcal: number;
      dailyGrams: number;
      portion2MealsGrams: number;
      waterMl: number;
      equationRer: string;
      equationDer: string;
      route: string;
    }
  | {
      type: 'toxic';
      title: string;
      sub: string;
      item: ToxicFoodItem;
      route: string;
    }
  | {
      type: 'safe_food';
      title: string;
      sub: string;
      item: SafeFoodItem;
      route: string;
    }
  | {
      type: 'symptom';
      title: string;
      sub: string;
      item: SymptomTriageItem;
      route: string;
    }
  | {
      type: 'care_guide';
      title: string;
      sub: string;
      item: CareGuideItem;
      route: string;
    }
  | {
      type: 'pet_info';
      title: string;
      sub: string;
      pet: Pet;
      details: Array<{ label: string; value: string; icon?: string }>;
      route: string;
    }
  | {
      type: 'breed_info';
      title: string;
      sub: string;
      breed: any;
      route: string;
    }
  | {
      type: 'navigation';
      title: string;
      sub: string;
      route: string;
    };

/**
 * Main Pet Knowledge & Query Dispatcher
 * Resolves natural language pet queries into rich clinical, nutritional, and identity answers.
 */
export function queryPetKnowledge(
  query: string,
  activePet?: Pet,
  householdData?: HouseholdData
): PetQueryResult[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const pet: Pet = activePet || ({
    id: 'default',
    name: 'Your Pet',
    species: 'Dog',
    breed: 'Companion',
    age: 3,
    weight: 15,
  } as unknown as Pet);

  const results: PetQueryResult[] = [];

  // -------------------------------------------------------------
  // 1. NUTRITION & ENERGY FORMULA QUERIES
  // Match queries like "calories", "formula", "nutrition", "rer", "mer", "how much to feed", "weight formula", "energy"
  // -------------------------------------------------------------
  const isNutritionQuery =
    q.includes('calor') ||
    q.includes('formula') ||
    q.includes('energy') ||
    q.includes('rer') ||
    q.includes('mer') ||
    q.includes('feed') ||
    q.includes('portion') ||
    q.includes('gram') ||
    q.includes('how much') ||
    q.includes('diet') ||
    q.includes('nutrition') ||
    q.includes('kleiber');

  if (isNutritionQuery) {
    // Check if query specifies a custom weight e.g. "for 15kg" or "20 kg"
    let targetWeight = activePet.weight || 20;
    const weightMatch = q.match(/(\d+(\.\d+)?)\s*(kg|kilos|lbs|lb|pounds)/);
    if (weightMatch) {
      let num = parseFloat(weightMatch[1]);
      if (weightMatch[3].startsWith('lb')) {
        num = num / 2.20462;
      }
      if (num > 0.5 && num < 120) {
        targetWeight = num;
      }
    }

    const calc = calculatePetNutritionRequirements(
      targetWeight,
      (activePet.species as any) || 'Dog',
      'adult_neutered',
      undefined,
      3.44
    );

    results.push({
      type: 'calculation',
      title: `Veterinary Nutrition Formula for ${activePet.name !== 'empty' ? activePet.name : 'Pet'} (${targetWeight.toFixed(1)} kg)`,
      sub: `Kleiber's Law RER: ${calc.rerKcal} kcal • Daily Target: ${calc.derKcal} kcal/day (${calc.dailyGramsDry}g dry food)`,
      petName: activePet.name !== 'empty' ? activePet.name : 'Your Pet',
      weightKg: targetWeight,
      rerKcal: calc.rerKcal,
      derKcal: calc.derKcal,
      dailyGrams: calc.dailyGramsDry,
      portion2MealsGrams: calc.portion2MealsGrams,
      waterMl: calc.waterMlTarget,
      equationRer: `RER = 70 × (${targetWeight.toFixed(1)} kg)^0.75 = ${calc.rerKcal} kcal/day`,
      equationDer: `DER = ${calc.rerKcal} × ${calc.merMultiplier} (neutered factor) = ${calc.derKcal} kcal/day`,
      route: '/feed',
    });
  }

  // -------------------------------------------------------------
  // 2. TOXIC FOODS QUERIES
  // -------------------------------------------------------------
  for (const item of TOXIC_FOODS_DATABASE) {
    const isMatched =
      item.name.toLowerCase().includes(q) ||
      item.aliases.some((a) => q.includes(a) || a.includes(q)) ||
      (q.includes('toxic') && item.name.toLowerCase().includes(q.replace('toxic', '').trim())) ||
      (q.includes('poison') && item.name.toLowerCase().includes(q.replace('poison', '').trim()));

    if (isMatched) {
      results.push({
        type: 'toxic',
        title: `🚨 TOXIC ALERT: ${item.name}`,
        sub: `Severity: ${item.severity} • ${item.toxicCompound}`,
        item,
        route: '/emergency',
      });
    }
  }

  // -------------------------------------------------------------
  // 3. SAFE FOODS & SUPERFOODS QUERIES
  // -------------------------------------------------------------
  for (const item of SAFE_FOODS_DATABASE) {
    const isMatched =
      item.name.toLowerCase().includes(q) ||
      item.aliases.some((a) => q.includes(a) || a.includes(q)) ||
      (q.includes('safe') && item.name.toLowerCase().includes(q.replace('safe', '').trim())) ||
      (q.includes('treat') && item.name.toLowerCase().includes(q.replace('treat', '').trim()));

    if (isMatched) {
      results.push({
        type: 'safe_food',
        title: `✅ SAFE PET TREAT: ${item.name}`,
        sub: `Benefits: ${item.benefits[0]} • ${item.portionRule}`,
        item,
        route: '/feed',
      });
    }
  }

  // -------------------------------------------------------------
  // 4. CLINICAL SYMPTOMS & TRIAGE QUERIES
  // -------------------------------------------------------------
  for (const item of SYMPTOM_TRIAGE_DATABASE) {
    const isMatched =
      item.name.toLowerCase().includes(q) ||
      item.aliases.some((a) => q.includes(a) || a.includes(q)) ||
      (q.includes('sick') && item.name.toLowerCase().includes(q.replace('sick', '').trim()));

    if (isMatched) {
      results.push({
        type: 'symptom',
        title: `🩺 Clinical Guidance: ${item.name}`,
        sub: `${item.urgencyLabel} • Red flags & home steps`,
        item,
        route: '/health',
      });
    }
  }

  // -------------------------------------------------------------
  // 5. CARE & GROOMING GUIDES QUERIES
  // -------------------------------------------------------------
  for (const item of CARE_GUIDES_DATABASE) {
    const isMatched =
      item.title.toLowerCase().includes(q) ||
      item.aliases.some((a) => q.includes(a) || a.includes(q));

    if (isMatched) {
      results.push({
        type: 'care_guide',
        title: `🛁 Pet Care Guide: ${item.title}`,
        sub: `${item.frequency} • ${item.summary}`,
        item,
        route: '/routines',
      });
    }
  }

  // -------------------------------------------------------------
  // 6. ACTIVE PET INFORMATION & VITAL IDENTITY QUERIES
  // Match "weight", "microchip", "age", "birthday", "allergies", "vet", "breed", "bcs", "profile"
  // -------------------------------------------------------------
  const isPetInfoQuery =
    q.includes('weight') ||
    q.includes('how heavy') ||
    q.includes('age') ||
    q.includes('birthday') ||
    q.includes('bday') ||
    q.includes('chip') ||
    q.includes('microchip') ||
    q.includes('allerg') ||
    q.includes('vet') ||
    q.includes('clinic') ||
    q.includes('profile') ||
    q.includes('breed') ||
    q.includes('species') ||
    q.includes('medical') ||
    q.includes(pet.name.toLowerCase());

  if (isPetInfoQuery && pet.id !== 'empty') {
    const details = [
      { label: 'Name & Breed', value: `${pet.name} (${pet.breed || 'Companion'})`, icon: '🐾' },
      { label: 'Current Weight', value: `${pet.weight} kg (${(pet.weight * 2.20462).toFixed(1)} lbs)`, icon: '⚖️' },
      { label: 'Age / Life Stage', value: `${pet.age || 'Adult'} • ${pet.species}`, icon: '🎂' },
      { label: 'Microchip ID', value: pet.microchipId || 'Not registered', icon: '🏷️' },
      { label: 'Allergies', value: (pet.allergies && pet.allergies.length > 0) ? pet.allergies.join(', ') : 'None documented', icon: '🌿' },
      { label: 'Vet Clinic', value: pet.vetClinic || 'PAWdiCURE Medical Center', icon: '🏥' },
    ];

    results.push({
      type: 'pet_info',
      title: `${pet.name}'s Pet Dossier & Vitals`,
      sub: `${pet.breed} • ${pet.weight} kg • Microchip: ${pet.microchipId || 'Active'}`,
      pet: pet,
      details,
      route: `/pet/${pet.id}`,
    });
  }

  // -------------------------------------------------------------
  // 7. PRESET BREED PROFILES MATCHING
  // -------------------------------------------------------------
  for (const b of PRESET_BREED_PROFILES) {
    if (b.name.toLowerCase().includes(q) || (q.includes(b.species.toLowerCase()) && b.name.toLowerCase().includes(q.replace(b.species.toLowerCase(), '').trim()))) {
      results.push({
        type: 'breed_info',
        title: `${b.emoji} Breed Profile: ${b.name}`,
        sub: `Avg Weight: ${b.averageWeightKg} kg • Activity: ${b.activityTendency} • ${b.specialConsiderations?.slice(0, 70)}...`,
        breed: b,
        route: '/feed',
      });
    }
  }

  return results;
}
