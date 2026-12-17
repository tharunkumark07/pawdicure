import React, { useState, FormEvent, useRef } from 'react';
import { X, Sparkles, Dog, Cat, Camera, Upload, Check, PawPrint } from 'lucide-react';
import { Pet } from '../types';
import { INITIAL_AFFINITY_PILLARS } from '../lib/mockData';
import { processImageFile } from '../lib/imageUtils';
import { POPULAR_BREEDS, COAT_COLOR_SWATCHES } from '../lib/petBreeds';
import { MobileBottomSheet } from './ui/MobileBottomSheet';
import { BlurImage } from './ui/BlurImage';

interface AddPetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPet: (pet: Pet) => void;
}

export function AddPetModal({ isOpen, onClose, onAddPet }: AddPetModalProps) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<'Dog' | 'Cat' | 'Bird' | 'Rabbit' | 'Other'>('Dog');
  const [breed, setBreed] = useState('Indian Pariah / Indie');
  const [coatColor, setCoatColor] = useState('Cream/Golden');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [sizeCategory, setSizeCategory] = useState<'Tiny' | 'Small' | 'Medium' | 'Large' | 'Giant'>('Medium');
  const [activityLevel, setActivityLevel] = useState<'Low' | 'Moderate' | 'High'>('Moderate');
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const filteredBreeds = POPULAR_BREEDS.filter(b => b.species === species);

  const handlePhotoUpload = async (file: File) => {
    setIsProcessingPhoto(true);
    try {
      const dataUrl = await processImageFile(file, 600, 0.88);
      setAvatarUrl(dataUrl);
    } catch (err) {
      console.error('Failed to process image', err);
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const id = name.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + Date.now().toString().slice(-4);
    const parsedWeight = parseFloat(weight) || (species === 'Cat' ? 4.5 : 18.0);

    const rer = Math.round(70 * Math.pow(parsedWeight, 0.75));
    const dailyKcalGoal = Math.round(rer * (species === 'Cat' ? 1.2 : 1.4));
    const dailyGramsGoal = Math.round(dailyKcalGoal / 3.44);
    const targetPortionGrams = Math.round(dailyGramsGoal / (species === 'Cat' ? 3 : 2));

    const newPet: Pet = {
      id,
      name: name.trim(),
      species,
      breed: breed.trim() || (species === 'Cat' ? 'Domestic Shorthair' : 'Mixed Breed'),
      dateOfBirth,
      age: age.trim() || '1 year',
      sizeCategory,
      activityLevel,
      weight: parsedWeight,
      restingBpm: species === 'Cat' ? 120 : 80,
      mood: 'Curious & Loved 💖',
      healthStatus: 'Registered',
      careScore: 0,
      level: 1,
      levelTitle: 'New Best Friend',
      xp: 0,
      nextLevelXp: 500,
      hungerPercent: 100,
      targetPortionGrams,
      dailyGramsFed: 0,
      dailyGramsGoal,
      dailyCaloriesFed: 0,
      dailyCaloriesGoal: dailyKcalGoal,
      nutritionPercent: 0,
      lastFed: 'Not logged yet',
      mealsToday: 0,
      maxMeals: species === 'Cat' ? 3 : 2,
      hydrationPercent: 0,
      hydrationMl: 0,
      goalMl: species === 'Cat' ? 250 : Math.round(parsedWeight * 55),
      pantryKg: 0,
      avatarUrl: avatarUrl || '',
      gender: 'Male',
      personality: ['Playful', 'Loving', 'Loyal'],
      vetClinic: 'Not specified',
      microchipId: 'Not registered',
      bloodType: 'Not recorded',
      allergies: [],
      medicalConditions: [],
      emergencyContact: 'Primary Caregiver',
      emergencyPhone: '',
      affinityPillars: INITIAL_AFFINITY_PILLARS.map((p) => ({ ...p, level: 1, resonance: 0 })),
      stepsToday: 0,
      stepsGoal: species === 'Cat' ? 5000 : 10000,
      caloriesBurned: 0,
      currentMl: 0,
      sleepHours: 0,
      streakDays: 0,
    };

    onAddPet(newPet);
    setName('');
    setBreed('');
    setAge('');
    setDateOfBirth('');
    setWeight('');
    onClose();
  };

  return (
    <MobileBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>🐾</span>
          <span>Add Companion Profile &amp; Breed</span>
        </div>
      }
      fullHeight={true}
    >
      <form onSubmit={handleSubmit} className="mt-2 space-y-4">
        {/* Real Photo Upload with Collar-Tag Border */}
        <div className="flex flex-col items-center justify-center p-4 rounded-3xl bg-[var(--background-alt)] border-2 border-dashed border-[var(--card-border)] space-y-3">
          <div className="relative w-24 h-24 rounded-full p-1 bg-gradient-to-r from-amber-400 via-[var(--primary)] to-pink-500 shadow-md">
            <div className="w-full h-full rounded-full overflow-hidden bg-[var(--card-bg)] flex items-center justify-center relative">
              {avatarUrl ? (
                <BlurImage src={avatarUrl} alt="Pet preview" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center text-[var(--primary)]">
                  <PawPrint className="w-8 h-8 opacity-70 mb-1" />
                  <span className="text-[10px] font-semibold text-[var(--text-muted)]">Collar Tag</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 rounded-full bg-[var(--primary)] text-white shadow-md hover:scale-110 transition cursor-pointer z-10"
              title="Upload photo"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
            accept="image/*"
            className="hidden"
          />
          <p className="font-sans text-xs text-[var(--text-muted)] text-center">
            Upload real photo or keep blank for generated vector portrait
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--text)] mb-1">
            Pet Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Bella, Oliver, Simba"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
          />
        </div>

        {/* Species selector */}
        <div>
          <label className="block text-xs font-bold text-[var(--text)] mb-1.5">
            Species
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {(['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpecies(s)}
                className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 border transition ${
                  species === s
                    ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--primary)] shadow-2xs'
                    : 'bg-[var(--background-alt)] border-[var(--card-border)] text-[var(--text-muted)] hover:bg-[var(--card-bg)]'
                }`}
              >
                <span>{s === 'Dog' ? '🐶' : s === 'Cat' ? '🐱' : s === 'Bird' ? '🦜' : s === 'Rabbit' ? '🐰' : '🐾'}</span>
                <span className="text-[10px]">{s}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Breed Selector */}
        <div>
          <label className="block text-xs font-bold text-[var(--text)] mb-1">
            Breed
          </label>
          <select
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
          >
            {filteredBreeds.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name}
              </option>
            ))}
            <option value="Custom Breed">Other / Custom Breed</option>
          </select>
        </div>

        {/* Fur / Coat Color Swatch Selector */}
        <div>
          <label className="block text-xs font-bold text-[var(--text)] mb-1.5">
            Fur / Coat Color Swatch
          </label>
          <div className="flex items-center gap-2.5 flex-wrap">
            {COAT_COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch.label}
                type="button"
                onClick={() => setCoatColor(swatch.label)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                  coatColor === swatch.label
                    ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--text)] shadow-xs'
                    : 'bg-[var(--background-alt)] border-[var(--card-border)] text-[var(--text-muted)]'
                }`}
              >
                <span className={`w-4 h-4 rounded-full ${swatch.bg} shrink-0`} />
                <span>{swatch.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[var(--text)] mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g. 15.5"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--text)] mb-1">
              Date of Birth
            </label>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading font-semibold text-sm shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Create Companion Profile</span>
          </button>
        </div>
      </form>
    </MobileBottomSheet>
  );
}
