import React, { useState, useMemo } from 'react';
import { Pet } from '../types';
import { useApp } from '../context/AppContext';
import {
  PRESET_BREED_PROFILES,
  BreedNutritionProfile,
  LifeStageStatus,
  calculatePetNutritionRequirements,
  CalculationResult,
} from '../lib/nutritionEngine';
import {
  Search,
  Calculator,
  Scale,
  Zap,
  Droplets,
  Utensils,
  Sparkles,
  Check,
  ChevronRight,
  Info,
  Flame,
  ShieldCheck,
  RotateCcw,
  Sliders,
  Award,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PetNutritionSearchEngineProps {
  activePet: Pet;
  onApplyGoalToPet?: (calculatedDailyGrams: number, portionGrams: number, dailyKcal: number, waterMl: number) => void;
}

export function PetNutritionSearchEngine({
  activePet,
  onApplyGoalToPet,
}: PetNutritionSearchEngineProps) {
  const { householdData, updatePet, showToast, triggerConfetti } = useApp();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'household' | 'dogs' | 'cats' | 'custom'>('all');

  // Calculation parameters state
  const [selectedSpecies, setSelectedSpecies] = useState<'Dog' | 'Cat' | 'Rabbit' | 'Other'>(
    (activePet.species as any) || 'Dog'
  );
  const [weightKg, setWeightKg] = useState<number>(activePet.weight || 24.0);
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');
  const [lifeStage, setLifeStage] = useState<LifeStageStatus>('adult_neutered');
  const [foodType, setFoodType] = useState<'kibble' | 'raw_dense' | 'wet'>('kibble');
  const [customCaloricDensity, setCustomCaloricDensity] = useState<number>(3.44);
  const [selectedSourceTitle, setSelectedSourceTitle] = useState<string>(
    activePet.name !== 'empty' ? `${activePet.name} (${activePet.breed})` : 'Active Pet Calculation'
  );
  const [selectedPetId, setSelectedPetId] = useState<string | null>(activePet.id !== 'empty' ? activePet.id : null);

  // Household pets list
  const householdPets = useMemo(() => {
    return (Object.values(householdData.pets || {}) as Pet[]).filter(
      (p): p is Pet => Boolean(p && p.id && p.id !== 'empty')
    );
  }, [householdData.pets]);

  // Caloric density mapping
  const currentDensity = useMemo(() => {
    if (foodType === 'kibble') return 3.44;
    if (foodType === 'raw_dense') return 3.85;
    if (foodType === 'wet') return 1.05;
    return customCaloricDensity;
  }, [foodType, customCaloricDensity]);

  // Perform calculation
  const results: CalculationResult = useMemo(() => {
    return calculatePetNutritionRequirements(
      weightKg,
      selectedSpecies,
      lifeStage,
      undefined,
      currentDensity
    );
  }, [weightKg, selectedSpecies, lifeStage, currentDensity]);

  // Search & Filter Breeds and Household Pets
  const searchResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    // 1. Household Pets Matching
    const matchedHousehold = householdPets.filter((p) => {
      if (activeFilter === 'dogs' && p.species !== 'Dog') return false;
      if (activeFilter === 'cats' && p.species !== 'Cat') return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.breed && p.breed.toLowerCase().includes(q)) ||
        (p.species && p.species.toLowerCase().includes(q)) ||
        `${p.weight}kg`.includes(q)
      );
    });

    // 2. Preset Breeds Matching
    const matchedBreeds = PRESET_BREED_PROFILES.filter((b) => {
      if (activeFilter === 'household') return false;
      if (activeFilter === 'dogs' && b.species !== 'Dog') return false;
      if (activeFilter === 'cats' && b.species !== 'Cat') return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.species.toLowerCase().includes(q) ||
        `${b.averageWeightKg}kg`.includes(q) ||
        (b.specialConsiderations && b.specialConsiderations.toLowerCase().includes(q))
      );
    });

    return {
      household: matchedHousehold,
      breeds: matchedBreeds,
    };
  }, [searchQuery, activeFilter, householdPets]);

  // Select household pet
  const handleSelectHouseholdPet = (p: Pet) => {
    setSelectedPetId(p.id);
    setSelectedSpecies((p.species as any) || 'Dog');
    setWeightKg(p.weight || 20.0);
    setSelectedSourceTitle(`${p.name} (${p.breed})`);
    showToast(`Loaded ${p.name}'s weight metrics (${p.weight} kg)`, 'info', '⚖️');
  };

  // Select preset breed
  const handleSelectBreed = (breed: BreedNutritionProfile) => {
    setSelectedPetId(null);
    setSelectedSpecies(breed.species);
    setWeightKg(breed.averageWeightKg);
    setSelectedSourceTitle(`${breed.name} (Breed Preset)`);
    showToast(`Loaded ${breed.name} standard profile (${breed.averageWeightKg} kg)`, 'info', breed.emoji);
  };

  // Handle weight change in kg / lbs
  const handleWeightChange = (newVal: number) => {
    if (unit === 'lbs') {
      const convertedKg = parseFloat((newVal / 2.20462).toFixed(1));
      setWeightKg(convertedKg);
    } else {
      setWeightKg(newVal);
    }
  };

  // Apply to active pet
  const handleApplyToPet = () => {
    const targetPetId = selectedPetId || activePet.id;
    const petToUpdate = householdData.pets[targetPetId] || activePet;

    if (!petToUpdate || petToUpdate.id === 'empty') {
      showToast('Please select or add a pet first to save targets.', 'warning');
      return;
    }

    const updated: Pet = {
      ...petToUpdate,
      weight: weightKg,
      targetPortionGrams: results.portion2MealsGrams,
      dailyGramsGoal: results.dailyGramsDry,
      dailyCaloriesGoal: results.derKcal,
      goalMl: results.waterMlTarget,
    };

    updatePet(updated);
    if (onApplyGoalToPet) {
      onApplyGoalToPet(results.dailyGramsDry, results.portion2MealsGrams, results.derKcal, results.waterMlTarget);
    }
    triggerConfetti();
    showToast(`✓ Calibrated ${petToUpdate.name}'s daily food target to ${results.dailyGramsDry}g (${results.derKcal} kcal/day)!`, 'success', '✨');
  };

  return (
    <div className="bg-[var(--card-bg)] rounded-3xl p-4 sm:p-6 border border-[var(--card-border)] shadow-xs space-y-6 animate-in fade-in duration-300">
      
      {/* Engine Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--card-border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shadow-xs">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-black text-base sm:text-lg text-[var(--text)]">
                Pet Weight &amp; Nutrition Calculator Engine
              </h3>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                AAHA / WSAVA Formula
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] font-medium">
              Real-time metabolic calculation based on species, exact weight &amp; lifestage
            </p>
          </div>
        </div>

        {/* Quick Reset to Active Pet */}
        {activePet && activePet.id !== 'empty' && (
          <button
            type="button"
            onClick={() => handleSelectHouseholdPet(activePet)}
            className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 text-[var(--primary)] text-xs font-bold transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Load {activePet.name}</span>
          </button>
        )}
      </div>

      {/* ========================================================= */}
      {/* 1. DEVELOPED SEARCH ENGINE BAR & FILTER CHIPS             */}
      {/* ========================================================= */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--primary)] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pet name, breed (e.g. Golden Retriever, Maine Coon), or weight (e.g. 15kg)..."
            className="w-full pl-10 pr-9 py-2.5 bg-[var(--background-alt)] rounded-2xl border border-[var(--card-border)] text-xs font-medium text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 shadow-2xs transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-[var(--text-muted)] hover:text-[var(--text)] text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'bg-[var(--background-alt)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            All Standards
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('household')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
              activeFilter === 'household'
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'bg-[var(--background-alt)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            🐾 Household Pets ({householdPets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('dogs')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
              activeFilter === 'dogs'
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'bg-[var(--background-alt)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            🐕 Dogs Index
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('cats')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
              activeFilter === 'cats'
                ? 'bg-[var(--primary)] text-white shadow-xs'
                : 'bg-[var(--background-alt)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            🐱 Cats Index
          </button>
        </div>

        {/* Search Results Autocomplete / Recommendations Tray */}
        {(searchQuery || activeFilter !== 'all') && (
          <div className="p-2.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] max-h-48 overflow-y-auto no-scrollbar space-y-1 animate-in fade-in">
            {/* Household matches */}
            {searchResults.household.length > 0 && (
              <div>
                <span className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-wider px-2 block mb-1">
                  Household Companions
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {searchResults.household.map((p) => (
                    <button
                      key={`search-hh-${p.id}`}
                      type="button"
                      onClick={() => handleSelectHouseholdPet(p)}
                      className="w-full flex items-center justify-between p-2 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--primary)]/10 border border-[var(--card-border)] hover:border-[var(--primary)]/40 transition text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-base">{p.species === 'Cat' ? '🐱' : '🐶'}</span>
                        <div className="truncate">
                          <div className="text-xs font-bold text-[var(--text)] truncate">{p.name}</div>
                          <div className="text-[10px] text-[var(--text-muted)] truncate">{p.breed} • {p.weight}kg</div>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Breed matches */}
            {searchResults.breeds.length > 0 && (
              <div className={searchResults.household.length > 0 ? 'mt-2 pt-2 border-t border-[var(--card-border)]' : ''}>
                <span className="text-[10px] font-black uppercase text-[var(--text-muted)] tracking-wider px-2 block mb-1">
                  Breed Standards Database
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {searchResults.breeds.map((b) => (
                    <button
                      key={`search-breed-${b.id}`}
                      type="button"
                      onClick={() => handleSelectBreed(b)}
                      className="w-full flex items-center justify-between p-2 rounded-xl bg-[var(--card-bg)] hover:bg-[var(--primary)]/10 border border-[var(--card-border)] hover:border-[var(--primary)]/40 transition text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-base">{b.emoji}</span>
                        <div className="truncate">
                          <div className="text-xs font-bold text-[var(--text)] truncate">{b.name}</div>
                          <div className="text-[10px] text-[var(--text-muted)] truncate">Avg: {b.averageWeightKg}kg ({b.weightRange[0]}-{b.weightRange[1]}kg)</div>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.household.length === 0 && searchResults.breeds.length === 0 && (
              <div className="text-center py-4 text-xs text-[var(--text-muted)]">
                No matching breed or pet found. You can adjust the weight slider directly below!
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 2. INTERACTIVE WEIGHT & PARAMETER SLIDERS                 */}
      {/* ========================================================= */}
      <div className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-4">
        
        {/* Active Source Title & Unit Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-bold text-[var(--text)] truncate">
              Calculating For: <strong className="text-[var(--primary)]">{selectedSourceTitle}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1 bg-[var(--card-bg)] p-0.5 rounded-xl border border-[var(--card-border)]">
            <button
              type="button"
              onClick={() => setUnit('kg')}
              className={`px-2.5 py-0.5 rounded-lg text-xs font-bold transition ${
                unit === 'kg' ? 'bg-[var(--primary)] text-white shadow-2xs' : 'text-[var(--text-muted)]'
              }`}
            >
              kg
            </button>
            <button
              type="button"
              onClick={() => setUnit('lbs')}
              className={`px-2.5 py-0.5 rounded-lg text-xs font-bold transition ${
                unit === 'lbs' ? 'bg-[var(--primary)] text-white shadow-2xs' : 'text-[var(--text-muted)]'
              }`}
            >
              lbs
            </button>
          </div>
        </div>

        {/* Weight Numeric Readout & Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-extrabold text-[var(--text)] flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-[var(--primary)]" />
              <span>Pet Body Weight:</span>
            </label>
            <div className="flex items-baseline gap-1">
              <span className="font-heading font-black text-2xl text-[var(--primary)]">
                {unit === 'kg' ? weightKg : (weightKg * 2.20462).toFixed(1)}
              </span>
              <span className="text-xs font-bold text-[var(--text-muted)]">{unit}</span>
              <span className="text-[10px] text-[var(--text-muted)] opacity-60 ml-1">
                ({unit === 'kg' ? `${(weightKg * 2.20462).toFixed(1)} lbs` : `${weightKg} kg`})
              </span>
            </div>
          </div>

          <input
            type="range"
            min={selectedSpecies === 'Cat' ? '1.5' : '1.0'}
            max={selectedSpecies === 'Cat' ? '12.0' : '70.0'}
            step="0.1"
            value={unit === 'kg' ? weightKg : parseFloat((weightKg * 2.20462).toFixed(1))}
            onChange={(e) => handleWeightChange(parseFloat(e.target.value))}
            className="w-full h-2.5 bg-[var(--primary)]/15 rounded-lg appearance-none cursor-pointer accent-[var(--primary)]"
          />

          <div className="flex justify-between text-[10px] font-bold text-[var(--text-muted)] opacity-70">
            <span>Toy / Small (2kg)</span>
            <span>Medium (15kg)</span>
            <span>Large (30kg)</span>
            <span>Giant (50kg+)</span>
          </div>
        </div>

        {/* Life Stage & Metabolic Activity Matrix */}
        <div className="space-y-2 pt-2 border-t border-[var(--card-border)]">
          <label className="text-xs font-extrabold text-[var(--text)] flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Metabolic Multiplier / Life Stage:</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {[
              { id: 'adult_neutered', label: 'Neutered Adult', mult: selectedSpecies === 'Cat' ? '1.2x' : '1.6x', desc: 'Standard maintenance' },
              { id: 'adult_intact', label: 'Intact Adult', mult: selectedSpecies === 'Cat' ? '1.4x' : '1.8x', desc: 'Higher baseline' },
              { id: 'active_working', label: 'High Energy / Active', mult: selectedSpecies === 'Cat' ? '1.6x' : '2.4x', desc: 'Active daily exercise' },
              { id: 'senior', label: 'Senior Companion', mult: selectedSpecies === 'Cat' ? '1.2x' : '1.4x', desc: 'Lower metabolic rate' },
              { id: 'puppy_kitten_growth', label: selectedSpecies === 'Cat' ? 'Kitten Growth' : 'Puppy Growth', mult: selectedSpecies === 'Cat' ? '2.5x' : '2.8x', desc: 'Rapid growth phase' },
              { id: 'weight_loss', label: 'Weight Management', mult: selectedSpecies === 'Cat' ? '0.8x' : '1.0x', desc: 'Controlled caloric reduction' },
            ].map((stage) => {
              const isSelected = lifeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setLifeStage(stage.id as LifeStageStatus)}
                  className={`p-2 rounded-xl text-left border transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-2xs font-bold'
                      : 'bg-[var(--card-bg)] text-[var(--text)] border-[var(--card-border)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black truncate">{stage.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[var(--primary)]/10 text-[var(--primary)]'
                    }`}>
                      {stage.mult}
                    </span>
                  </div>
                  <span className={`text-[9px] mt-0.5 truncate ${isSelected ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
                    {stage.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Diet Formulation Type */}
        <div className="space-y-1.5 pt-2 border-t border-[var(--card-border)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text)]">Food Formulation Density:</span>
            <span className="text-[11px] font-extrabold text-[var(--primary)]">{currentDensity} kcal / gram</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'kibble', label: 'Dry Kibble', density: '3.44 kcal/g' },
              { id: 'raw_dense', label: 'High-Protein / Raw', density: '3.85 kcal/g' },
              { id: 'wet', label: 'Wet / Canned Food', density: '1.05 kcal/g' },
            ].map((dt) => (
              <button
                key={dt.id}
                type="button"
                onClick={() => setFoodType(dt.id as any)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold text-center border transition cursor-pointer ${
                  foodType === dt.id
                    ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--primary)] shadow-2xs'
                    : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <div>{dt.label}</div>
                <div className="text-[9px] font-normal opacity-70">{dt.density}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. CALCULATED METABOLIC & NUTRITIONAL RESULTS CARDS      */}
      {/* ========================================================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-heading font-black text-sm text-[var(--text)] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[var(--primary)]" />
            <span>Automatic Formula Energy &amp; Nutrition Breakdown</span>
          </h4>
          <span className="text-[11px] font-bold text-[var(--text-muted)]">
            Weight: <strong>{results.weightKg} kg</strong>
          </span>
        </div>

        {/* Big Energy Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* DER Daily Target */}
          <div className="bg-gradient-to-br from-[var(--primary)]/10 to-[var(--primary)]/5 p-4 rounded-2xl border border-[var(--primary)]/20 flex items-center justify-between shadow-2xs">
            <div>
              <span className="text-[10px] font-extrabold text-[var(--primary)] uppercase tracking-wider block">
                DAILY ENERGY REQUIREMENT (DER)
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-heading font-black text-3xl text-[var(--text)]">
                  {results.derKcal.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-[var(--primary)]">kcal / day</span>
              </div>
              <p className="text-[10px] text-[var(--text-muted)] mt-1">
                Target calories to maintain optimal physical body condition
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center text-xl font-bold shadow-md shrink-0">
              ⚡
            </div>
          </div>

          {/* Daily Food Grams */}
          <div className="bg-[var(--card-bg)] p-4 rounded-2xl border border-[var(--card-border)] flex items-center justify-between shadow-2xs">
            <div>
              <span className="text-[10px] font-extrabold text-[var(--text-muted)] uppercase tracking-wider block">
                RECOMMENDED DAILY FOOD GRAMS
              </span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-heading font-black text-3xl text-[var(--primary)]">
                  {results.dailyGramsDry}
                </span>
                <span className="text-xs font-bold text-[var(--text)]">g / day</span>
              </div>
              <p className="text-[10px] text-[var(--text-muted)] mt-1">
                Portion: <strong>{results.portion2MealsGrams}g</strong> (2 meals) • <strong>{results.portion3MealsGrams}g</strong> (3 meals)
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center text-xl font-bold shrink-0">
              🥣
            </div>
          </div>
        </div>

        {/* Secondary Metrics: RER, Hydration, Wet Food */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase block">Resting RER</span>
            <span className="font-heading font-black text-base text-[var(--text)] block mt-0.5">
              {results.rerKcal} <span className="text-xs font-normal">kcal</span>
            </span>
            <span className="text-[9px] text-[var(--text-muted)] opacity-70">Basal metabolic rate</span>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <span className="text-[10px] font-bold text-blue-600 uppercase block flex items-center justify-center gap-1">
              <Droplets className="w-3 h-3 text-blue-500" /> Hydration
            </span>
            <span className="font-heading font-black text-base text-[var(--text)] block mt-0.5">
              {results.waterMlTarget} <span className="text-xs font-normal">ml</span>
            </span>
            <span className="text-[9px] text-[var(--text-muted)] opacity-70">Daily water goal</span>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
            <span className="text-[10px] font-bold text-emerald-700 uppercase block">Wet Alternative</span>
            <span className="font-heading font-black text-base text-[var(--text)] block mt-0.5">
              {results.dailyGramsWet} <span className="text-xs font-normal">g</span>
            </span>
            <span className="text-[9px] text-[var(--text-muted)] opacity-70">If feeding 100% wet</span>
          </div>
        </div>

        {/* Macro Nutrient Breakdown Grid */}
        <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text)]">
            <span>Clinical Macronutrient Distribution Target:</span>
            <span className="text-[10px] text-[var(--text-muted)]">Per day based on {results.dailyGramsDry}g</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]">
              <span className="text-[10px] font-extrabold text-[var(--primary)] uppercase block">🍗 Lean Protein</span>
              <span className="font-heading font-black text-sm text-[var(--text)] mt-0.5 block">
                {results.macros.proteinGrams}g
              </span>
              <span className="text-[9px] text-[var(--text-muted)]">
                {selectedSpecies === 'Cat' ? '38% matrix' : '30% matrix'}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]">
              <span className="text-[10px] font-extrabold text-amber-600 uppercase block">🥑 Healthy Fats</span>
              <span className="font-heading font-black text-sm text-[var(--text)] mt-0.5 block">
                {results.macros.fatGrams}g
              </span>
              <span className="text-[9px] text-[var(--text-muted)]">
                {selectedSpecies === 'Cat' ? '22% omega oils' : '18% omega oils'}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]">
              <span className="text-[10px] font-extrabold text-emerald-600 uppercase block">🌾 Fiber &amp; Carbs</span>
              <span className="font-heading font-black text-sm text-[var(--text)] mt-0.5 block">
                {results.macros.carbFiberGrams}g
              </span>
              <span className="text-[9px] text-[var(--text-muted)]">Digestive health</span>
            </div>
          </div>
        </div>

        {/* Step-by-Step Clinical Mathematical Equations */}
        <div className="p-3.5 rounded-2xl bg-[var(--primary)]/5 border border-[var(--primary)]/10 font-mono text-[11px] text-[var(--text)] space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-[var(--primary)] uppercase tracking-wider mb-1">
            <Info className="w-3.5 h-3.5" />
            <span>Mathematical Formula Expansion:</span>
          </div>
          <div className="truncate">1. {results.clinicalFormulaExplanation.rerEquation}</div>
          <div className="truncate">2. {results.clinicalFormulaExplanation.derEquation}</div>
          <div className="truncate">3. {results.clinicalFormulaExplanation.foodEquation}</div>
          <div className="truncate">4. {results.clinicalFormulaExplanation.waterEquation}</div>
        </div>

        {/* Action Button: Apply to Pet */}
        <button
          type="button"
          onClick={handleApplyToPet}
          className="w-full py-3.5 px-4 rounded-2xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition transform active:scale-98 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>
            Apply Calculated Target ({results.dailyGramsDry}g / {results.derKcal} kcal) to {activePet.name !== 'empty' ? activePet.name : 'Active Pet'}
          </span>
        </button>
      </div>
    </div>
  );
}
