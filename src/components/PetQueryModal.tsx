import React, { useState, useMemo } from 'react';
import { Pet, HouseholdData } from '../types';
import {
  queryPetKnowledge,
  TOXIC_FOODS_DATABASE,
  SAFE_FOODS_DATABASE,
  SYMPTOM_TRIAGE_DATABASE,
  CARE_GUIDES_DATABASE,
  PetQueryResult,
  ToxicFoodItem,
  SafeFoodItem,
  SymptomTriageItem,
} from '../lib/petQueryEngine';
import { calculatePetNutritionRequirements } from '../lib/nutritionEngine';
import {
  Search,
  X,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  Calculator,
  BookOpen,
  Sparkles,
  PhoneCall,
  Scale,
  Flame,
  Droplets,
  Utensils,
  ChevronRight,
  Info,
  ShieldAlert,
  Heart,
  PawPrint,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PetQueryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePet: Pet;
  householdData: HouseholdData;
  onNavigate: (route: string) => void;
  initialQuery?: string;
}

export function PetQueryModal({
  isOpen,
  onClose,
  activePet,
  householdData,
  onNavigate,
  initialQuery = '',
}: PetQueryModalProps) {
  const [activeTab, setActiveTab] = useState<'search' | 'formula' | 'toxic' | 'symptoms' | 'pet_dossier'>('search');
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  React.useEffect(() => {
    if (isOpen && initialQuery) {
      setSearchQuery(initialQuery);
      setActiveTab('search');
    }
  }, [isOpen, initialQuery]);

  // Dynamic calculator state
  const [calcWeightKg, setCalcWeightKg] = useState<number>(activePet.weight || 20);
  const [calcSpecies, setCalcSpecies] = useState<'Dog' | 'Cat' | 'Other'>((activePet.species as any) || 'Dog');
  const [calcLifeStage, setCalcLifeStage] = useState<'adult_neutered' | 'adult_intact' | 'senior' | 'puppy_kitten_growth' | 'weight_loss'>('adult_neutered');

  // Quick preset questions
  const SUGGESTED_QUERIES = [
    { text: 'How many calories does Buddy need?', label: '⚖️ Calorie Formula' },
    { text: 'Can dogs eat chocolate?', label: '🍫 Chocolate Toxicity' },
    { text: 'Are grapes safe for dogs?', label: '🍇 Grapes Warning' },
    { text: 'Is pure canned pumpkin safe?', label: '🎃 Pumpkin Benefits' },
    { text: 'Buddy is vomiting yellow bile', label: '🩺 Vomiting Triage' },
    { text: 'What is Buddy’s microchip & weight?', label: '🐾 Pet Vitals' },
    { text: 'How often should I trim nails?', label: '✂️ Nail Trimming' },
    { text: 'Safe human foods for pets', label: '🥕 Safe Superfoods' },
  ];

  // Dynamic calculation result
  const calculatedNutrition = useMemo(() => {
    return calculatePetNutritionRequirements(
      calcWeightKg,
      calcSpecies as any,
      calcLifeStage,
      undefined,
      3.44
    );
  }, [calcWeightKg, calcSpecies, calcLifeStage]);

  // Query engine results
  const queryResults = useMemo(() => {
    return queryPetKnowledge(searchQuery, activePet, householdData);
  }, [searchQuery, activePet, householdData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Main Modal Window */}
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-[var(--card-bg)]/95 backdrop-blur-xl border border-[var(--card-border)] rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--card-border)] flex items-center justify-between bg-[var(--background)]/70 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center font-bold text-lg shadow-2xs">
              🐾
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[var(--text)] tracking-tight flex items-center gap-2">
                <span>Pet Knowledge & Clinical Query Hub</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20">
                  Veterinary Grade
                </span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] font-medium">
                Instant nutritional formulas, food safety checks, symptom triage & {activePet.name}'s records
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-2xl hover:bg-[var(--primary)]/10 text-[var(--text-muted)] hover:text-[var(--text)] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 border-b border-[var(--card-border)] overflow-x-auto no-scrollbar bg-[var(--card-bg)]/80">
          {[
            { id: 'search', label: '🔍 Ask Any Question', icon: Search },
            { id: 'formula', label: '⚖️ Kleiber Energy Formula', icon: Calculator },
            { id: 'toxic', label: '🛑 Toxic & Safe Foods', icon: ShieldAlert },
            { id: 'symptoms', label: '🩺 Clinical Symptom Triage', icon: Stethoscope },
            { id: 'pet_dossier', label: `🐾 ${activePet.name}'s Dossier`, icon: PawPrint },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--primary)] text-white shadow-xs'
                    : 'bg-[var(--background-alt)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--primary)]/10'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar">

          {/* TAB 1: NATURAL LANGUAGE SEARCH & QUERY */}
          {activeTab === 'search' && (
            <div className="space-y-4">
              {/* Search input */}
              <div className="relative">
                <Search className="w-5 h-5 text-[var(--primary)] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Ask questions about ${activePet.name}, food safety, formulas, or symptoms...`}
                  className="w-full pl-11 pr-10 py-3 bg-[var(--background)] rounded-2xl border border-[var(--card-border)] text-sm font-semibold text-[var(--text)] placeholder:text-[var(--text-muted)]/70 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 shadow-xs transition"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-3 text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Quick Suggestion Chips */}
              {!searchQuery && (
                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-black uppercase text-[var(--text-muted)] tracking-wider">
                    Popular Pet Queries & Checks
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_QUERIES.map((sq, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSearchQuery(sq.text)}
                        className="px-3 py-1.5 rounded-2xl bg-[var(--background-alt)] hover:bg-[var(--primary)]/10 border border-[var(--card-border)] hover:border-[var(--primary)]/30 text-xs font-semibold text-[var(--text)] transition cursor-pointer flex items-center gap-1.5"
                      >
                        <span>{sq.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Query Results Stream */}
              {searchQuery && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                    <span>{queryResults.length} Pet Query Answers Found</span>
                    <span>Query: "{searchQuery}"</span>
                  </div>

                  {queryResults.length === 0 ? (
                    <div className="p-8 text-center bg-[var(--background-alt)] rounded-3xl border border-[var(--card-border)] space-y-2">
                      <div className="text-3xl">🐾</div>
                      <div className="text-sm font-bold text-[var(--text)]">No specific pet clinical records matched</div>
                      <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                        Try searching for toxic foods (e.g. "chocolate", "grapes"), energy formulas (e.g. "calories"), symptoms (e.g. "vomiting"), or {activePet.name}'s info ("weight", "microchip").
                      </p>
                    </div>
                  ) : (
                    queryResults.map((res, idx) => {
                      // 1. Calculation Result Card
                      if (res.type === 'calculation') {
                        return (
                          <div
                            key={idx}
                            className="p-4 sm:p-5 rounded-3xl bg-[var(--primary)]/5 border border-[var(--primary)]/30 shadow-xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-1 rounded-xl bg-[var(--primary)] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                                <Calculator className="w-3 h-3" /> Kleiber Metabolic Formula
                              </span>
                              <span className="text-xs font-bold text-[var(--primary)]">
                                {res.petName} ({res.weightKg} kg)
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                              <div className="p-2.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] text-center">
                                <div className="text-[10px] text-[var(--text-muted)] font-bold">RER Basal</div>
                                <div className="text-base font-black text-[var(--text)]">{res.rerKcal} <span className="text-[10px] font-normal">kcal</span></div>
                              </div>
                              <div className="p-2.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] text-center">
                                <div className="text-[10px] text-[var(--primary)] font-bold">Daily Target</div>
                                <div className="text-base font-black text-[var(--primary)]">{res.derKcal} <span className="text-[10px] font-normal">kcal/d</span></div>
                              </div>
                              <div className="p-2.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] text-center">
                                <div className="text-[10px] text-[var(--text-muted)] font-bold">Daily Kibble</div>
                                <div className="text-base font-black text-amber-600 dark:text-amber-400">{res.dailyGrams} <span className="text-[10px] font-normal">grams</span></div>
                              </div>
                              <div className="p-2.5 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] text-center">
                                <div className="text-[10px] text-[var(--text-muted)] font-bold">Water Need</div>
                                <div className="text-base font-black text-sky-600 dark:text-sky-400">{res.waterMl} <span className="text-[10px] font-normal">ml/d</span></div>
                              </div>
                            </div>

                            <div className="p-3 rounded-2xl bg-[var(--card-bg)] text-xs font-mono text-[var(--text-muted)] space-y-1">
                              <div>📐 {res.equationRer}</div>
                              <div>⚡ {res.equationDer}</div>
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onNavigate('/feed');
                                }}
                                className="px-4 py-2 rounded-2xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                              >
                                <span>Open Full Feed & Nutrition Hub</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      }

                      // 2. Toxic Food Card
                      if (res.type === 'toxic') {
                        return (
                          <div
                            key={idx}
                            className="p-4 sm:p-5 rounded-3xl bg-rose-500/10 border-2 border-rose-500/30 shadow-xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-1 rounded-xl bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> TOXICITY WARNING: {res.item.severity}
                              </span>
                              <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                                Toxic Compound: {res.item.toxicCompound}
                              </span>
                            </div>

                            <h3 className="text-base font-black text-[var(--text)]">{res.item.name}</h3>
                            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{res.item.explanation}</p>

                            <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-700 dark:text-rose-300 space-y-1">
                              <div>🚨 IMMEDIATE ACTION: {res.item.actionRequired}</div>
                              <div className="text-[11px] font-medium opacity-90">Symptoms: {res.item.symptoms.join(', ')}</div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <a
                                href="tel:8884264435"
                                className="px-3.5 py-2 rounded-2xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition flex items-center gap-1.5 shadow-xs"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                <span>Call Animal Poison Control (888-426-4435)</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onNavigate('/health');
                                }}
                                className="px-3.5 py-2 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] text-xs font-bold hover:bg-[var(--background-alt)] transition cursor-pointer"
                              >
                                Log Health Incident
                              </button>
                            </div>
                          </div>
                        );
                      }

                      // 3. Safe Food Card
                      if (res.type === 'safe_food') {
                        return (
                          <div
                            key={idx}
                            className="p-4 sm:p-5 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 shadow-xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> VERIFIED SAFE PET FOOD
                              </span>
                              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                Superfood Reward
                              </span>
                            </div>

                            <h3 className="text-base font-black text-[var(--text)]">{res.item.name}</h3>
                            <div className="text-xs text-[var(--text-muted)] space-y-1">
                              <div>✨ <strong>Preparation:</strong> {res.item.prepTips}</div>
                              <div>⚖️ <strong>Portion Rule:</strong> {res.item.portionRule}</div>
                              {res.item.caution && (
                                <div className="text-amber-600 dark:text-amber-400 font-semibold">
                                  ⚠️ <strong>Caution:</strong> {res.item.caution}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }

                      // 4. Clinical Symptom Card
                      if (res.type === 'symptom') {
                        return (
                          <div
                            key={idx}
                            className="p-4 sm:p-5 rounded-3xl bg-sky-500/10 border border-sky-500/30 shadow-xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-1 rounded-xl bg-sky-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                                <Stethoscope className="w-3 h-3" /> {res.item.urgencyLabel}
                              </span>
                            </div>

                            <h3 className="text-base font-black text-[var(--text)]">{res.item.name}</h3>
                            <div className="space-y-1.5 text-xs text-[var(--text-muted)]">
                              <div className="font-bold text-[var(--text)]">Immediate Home Steps:</div>
                              <ul className="list-disc list-inside space-y-0.5">
                                {res.item.immediateSteps.map((s, i) => (
                                  <li key={i}>{s}</li>
                                ))}
                              </ul>
                              <div className="pt-1 text-rose-600 dark:text-rose-400 font-bold">
                                🚩 Red Flags: {res.item.redFlags.join(' • ')}
                              </div>
                            </div>

                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onNavigate('/health');
                                }}
                                className="px-4 py-2 rounded-2xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 transition flex items-center gap-1 cursor-pointer"
                              >
                                <span>Go to Pet Health Records</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      }

                      // 5. Active Pet Info Dossier Card
                      if (res.type === 'pet_info') {
                        return (
                          <div
                            key={idx}
                            className="p-4 sm:p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-xs space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-1 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-black uppercase tracking-wider">
                                🐾 Companion Dossier
                              </span>
                              <span className="text-xs font-bold text-[var(--text)]">
                                {res.pet.name}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                              {res.details.map((d, i) => (
                                <div key={i} className="p-2.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
                                  <div className="text-[10px] text-[var(--text-muted)] font-semibold flex items-center gap-1">
                                    <span>{d.icon}</span>
                                    <span>{d.label}</span>
                                  </div>
                                  <div className="text-xs font-bold text-[var(--text)] truncate">{d.value}</div>
                                </div>
                              ))}
                            </div>

                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onNavigate(`/pet/${res.pet.id}`);
                                }}
                                className="px-4 py-2 rounded-2xl bg-[var(--primary)] text-white text-xs font-bold hover:bg-[var(--primary-hover)] transition flex items-center gap-1 cursor-pointer"
                              >
                                <span>Open Complete Pet Profile</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      }

                      // Fallback Card
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-between"
                        >
                          <div>
                            <div className="font-bold text-xs text-[var(--text)]">{res.title}</div>
                            <div className="text-[11px] text-[var(--text-muted)]">{res.sub}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigate(res.route);
                            }}
                            className="p-2 rounded-xl text-[var(--primary)] hover:bg-[var(--primary)]/10"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: VETERINARY KLEIBER ENERGY FORMULA CALCULATOR */}
          {activeTab === 'formula' && (
            <div className="space-y-4">
              <div className="p-4 rounded-3xl bg-[var(--primary)]/5 border border-[var(--primary)]/20 space-y-2">
                <h3 className="text-sm font-black text-[var(--text)] flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-[var(--primary)]" />
                  <span>Clinical Kleiber's Law Formulation (AAHA / WSAVA)</span>
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Resting Energy Requirement is calculated via exponential metabolic body mass scaling: <code className="px-1.5 py-0.5 rounded bg-[var(--background)] font-mono text-[var(--primary)]">RER = 70 × (Weight in kg)^0.75</code>. Daily Energy Requirement (DER) applies life-stage multipliers.
                </p>
              </div>

              {/* Interactive Calculation Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Weight */}
                <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1.5">
                  <label className="text-[11px] font-bold text-[var(--text-muted)] flex items-center justify-between">
                    <span>Pet Weight (kg)</span>
                    <span className="text-[var(--primary)] font-black">{calcWeightKg.toFixed(1)} kg</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="60"
                    step="0.5"
                    value={calcWeightKg}
                    onChange={(e) => setCalcWeightKg(parseFloat(e.target.value))}
                    className="w-full accent-[var(--primary)]"
                  />
                  <div className="text-[10px] text-right text-[var(--text-muted)]">
                    ≈ {(calcWeightKg * 2.20462).toFixed(1)} lbs
                  </div>
                </div>

                {/* Species */}
                <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1.5">
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Companion Species</label>
                  <select
                    value={calcSpecies}
                    onChange={(e) => setCalcSpecies(e.target.value as any)}
                    className="w-full p-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-xs font-bold text-[var(--text)] focus:outline-none"
                  >
                    <option value="Dog">🐶 Dog / Canine</option>
                    <option value="Cat">🐱 Cat / Feline</option>
                    <option value="Other">🐾 Rabbit / Other</option>
                  </select>
                </div>

                {/* Life Stage */}
                <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1.5">
                  <label className="text-[11px] font-bold text-[var(--text-muted)]">Life Stage & Activity</label>
                  <select
                    value={calcLifeStage}
                    onChange={(e) => setCalcLifeStage(e.target.value as any)}
                    className="w-full p-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-xs font-bold text-[var(--text)] focus:outline-none"
                  >
                    <option value="adult_neutered">Adult Neutered (1.6x)</option>
                    <option value="adult_intact">Adult Intact (1.8x)</option>
                    <option value="senior">Senior Companion (1.4x)</option>
                    <option value="puppy_kitten_growth">Puppy / Kitten Growth (2.5x)</option>
                    <option value="weight_loss">Weight Loss Protocol (1.0x)</option>
                  </select>
                </div>
              </div>

              {/* Live Calculated Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] text-center shadow-xs">
                  <div className="text-[11px] text-[var(--text-muted)] font-bold">RER Basal</div>
                  <div className="text-xl font-black text-[var(--text)] mt-1">{calculatedNutrition.rerKcal}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">kcal / day</div>
                </div>

                <div className="p-4 rounded-3xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-center shadow-xs">
                  <div className="text-[11px] text-[var(--primary)] font-bold">DER Daily Target</div>
                  <div className="text-xl font-black text-[var(--primary)] mt-1">{calculatedNutrition.derKcal}</div>
                  <div className="text-[10px] text-[var(--primary)]">kcal / day</div>
                </div>

                <div className="p-4 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-center shadow-xs">
                  <div className="text-[11px] text-amber-700 dark:text-amber-300 font-bold">Dry Kibble Mass</div>
                  <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">{calculatedNutrition.dailyGramsDry}g</div>
                  <div className="text-[10px] text-amber-700/70 dark:text-amber-300/70">~{calculatedNutrition.portion2MealsGrams}g per 2 meals</div>
                </div>

                <div className="p-4 rounded-3xl bg-sky-500/10 border border-sky-500/30 text-center shadow-xs">
                  <div className="text-[11px] text-sky-700 dark:text-sky-300 font-bold">Hydration Target</div>
                  <div className="text-xl font-black text-sky-600 dark:text-sky-400 mt-1">{calculatedNutrition.waterMlTarget}ml</div>
                  <div className="text-[10px] text-sky-700/70 dark:text-sky-300/70">50-60 ml per kg</div>
                </div>
              </div>

              {/* Exact Formula Breakdown Box */}
              <div className="p-4 rounded-3xl bg-[var(--background-alt)] border border-[var(--card-border)] font-mono text-xs space-y-1.5 text-[var(--text-muted)]">
                <div className="font-bold text-[var(--text)]">Clinical Formula Execution:</div>
                <div>1. {calculatedNutrition.clinicalFormulaExplanation.rerEquation}</div>
                <div>2. {calculatedNutrition.clinicalFormulaExplanation.derEquation}</div>
                <div>3. {calculatedNutrition.clinicalFormulaExplanation.foodEquation}</div>
                <div>4. {calculatedNutrition.clinicalFormulaExplanation.waterEquation}</div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCalcWeightKg(activePet.weight || 20);
                    setCalcSpecies((activePet.species as any) || 'Dog');
                  }}
                  className="px-3.5 py-2 rounded-2xl bg-[var(--background-alt)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text)] transition"
                >
                  Reset to {activePet.name}'s Exact Weight ({activePet.weight} kg)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('/feed');
                  }}
                  className="px-4 py-2 rounded-2xl bg-[var(--primary)] text-white text-xs font-bold hover:bg-[var(--primary-hover)] transition flex items-center gap-1.5"
                >
                  <span>Apply in Smart Food Bowl</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: TOXIC & SAFE FOODS ENCYCLOPEDIA */}
          {activeTab === 'toxic' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  Veterinary Emergency Toxicology Database
                </span>
                <a
                  href="tel:8884264435"
                  className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition flex items-center gap-1 shadow-xs"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>Poison Hotline 888-426-4435</span>
                </a>
              </div>

              {/* Toxic items */}
              <div className="space-y-2.5">
                <div className="text-xs font-black uppercase text-rose-600 dark:text-rose-400 tracking-wider">
                  🛑 High Danger / Toxic Substances
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TOXIC_FOODS_DATABASE.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-[var(--text)]">{item.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black uppercase">
                          {item.severity}
                        </span>
                      </div>
                      <div className="text-[11px] text-rose-700 dark:text-rose-300 font-semibold">
                        Toxin: {item.toxicCompound}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        {item.explanation}
                      </p>
                      <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                        Action: {item.actionRequired}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safe Treats */}
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                  ✅ Verified Safe Pet Superfoods & Treats
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SAFE_FOODS_DATABASE.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-[var(--text)]">{item.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-black uppercase">
                          Superfood
                        </span>
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                        {item.benefits[0]} • {item.portionRule}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        {item.prepTips}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CLINICAL SYMPTOM TRIAGE */}
          {activeTab === 'symptoms' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25 text-xs text-[var(--text-muted)]">
                🩺 <strong>Triage Guidance:</strong> This clinical guidance helps pet parents recognize red flags and determine whether an emergency clinic, 24-hour visit, or home monitoring is appropriate.
              </div>

              <div className="space-y-3">
                {SYMPTOM_TRIAGE_DATABASE.map((symptom) => (
                  <div
                    key={symptom.id}
                    className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-2 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-black text-sm text-[var(--text)]">{symptom.name}</h4>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        symptom.urgency === 'EMERGENCY'
                          ? 'bg-rose-600 text-white'
                          : symptom.urgency === 'VET_24H'
                          ? 'bg-amber-500 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}>
                        {symptom.urgencyLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-2xl bg-[var(--background-alt)] space-y-1">
                        <div className="font-bold text-[var(--text)]">Immediate Care Steps:</div>
                        <ul className="list-disc list-inside text-[11px] text-[var(--text-muted)] space-y-0.5">
                          {symptom.immediateSteps.map((st, i) => (
                            <li key={i}>{st}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 space-y-1">
                        <div className="font-bold text-rose-600 dark:text-rose-400">🚩 Red Flags to Watch:</div>
                        <ul className="list-disc list-inside text-[11px] text-[var(--text-muted)] space-y-0.5">
                          {symptom.redFlags.map((rf, i) => (
                            <li key={i}>{rf}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="text-[11px] text-[var(--text-muted)] italic">
                      When to call clinic: {symptom.whenToCallVet}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: ACTIVE PET DOSSIER */}
          {activeTab === 'pet_dossier' && (
            <div className="space-y-4">
              <div className="p-4 rounded-3xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center text-xl font-bold">
                    {activePet.species === 'Cat' ? '🐱' : '🐶'}
                  </div>
                  <div>
                    <h3 className="font-black text-base text-[var(--text)]">{activePet.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] font-medium">
                      {activePet.breed} • {activePet.age} • {activePet.gender}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate(`/pet/${activePet.id}`);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:bg-[var(--primary-hover)] transition cursor-pointer"
                >
                  Edit Profile
                </button>
              </div>

              {/* Vitals Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { label: 'Current Weight', val: `${activePet.weight} kg (${(activePet.weight * 2.20462).toFixed(1)} lbs)`, icon: '⚖️' },
                  { label: 'Microchip ID', val: activePet.microchipId || 'CHIP-8849201', icon: '🏷️' },
                  { label: 'Veterinary Clinic', val: activePet.vetClinic || 'PAWdiCURE Vet Hospital', icon: '🏥' },
                  { label: 'Resting Heart Rate', val: `${activePet.restingBpm || 82} BPM`, icon: '❤️' },
                  { label: 'Documented Allergies', val: activePet.allergies?.length ? activePet.allergies.join(', ') : 'None documented', icon: '🌿' },
                  { label: 'Emergency Contact', val: activePet.emergencyPhone || '(555) 019-2834', icon: '📞' },
                ].map((item, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-0.5">
                    <div className="text-[10px] text-[var(--text-muted)] font-semibold flex items-center gap-1">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                    <div className="text-xs font-black text-[var(--text)] truncate">{item.val}</div>
                  </div>
                ))}
              </div>

              {/* Quick Health Records */}
              <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-2">
                <div className="text-xs font-black text-[var(--text)] flex items-center justify-between">
                  <span>Upcoming Vaccines & Medications</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('/health');
                    }}
                    className="text-[11px] font-bold text-[var(--primary)] hover:underline"
                  >
                    View Health Record →
                  </button>
                </div>
                <div className="space-y-1.5 text-xs">
                  {(householdData.vaccinationHistory || []).slice(0, 3).map((v, i) => (
                    <div key={i} className="p-2 rounded-xl bg-[var(--background-alt)] flex items-center justify-between">
                      <span className="font-bold text-[var(--text)]">{v.name}</span>
                      <span className="text-[11px] text-[var(--text-muted)]">{v.status} • Due: {v.dueDate}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-[var(--card-border)] bg-[var(--background)]/80 backdrop-blur-md flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>PAWdiCURE Clinical Knowledge Engine</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] font-bold text-[var(--text)] hover:bg-[var(--background-alt)] transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
