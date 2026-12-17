import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Pet } from '../types';
import { Edit, X, Camera, Sparkles, Heart, Trash2, PawPrint } from 'lucide-react';
import { processImageFile } from '../lib/imageUtils';
import { POPULAR_BREEDS, COAT_COLOR_SWATCHES } from '../lib/petBreeds';
import { DeletePetModal } from './DeletePetModal';
import { BlurImage } from './ui/BlurImage';

interface EditPetProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EditPetProfileModal({ isOpen, onClose }: EditPetProfileModalProps) {
  const { activePet, updatePet, showToast } = useApp();

  const [name, setName] = useState(activePet.name);
  const [species, setSpecies] = useState<'Dog' | 'Cat' | 'Bird' | 'Rabbit' | 'Other'>(activePet.species || 'Dog');
  const [breed, setBreed] = useState(activePet.breed || 'Indian Pariah / Indie');
  const [coatColor, setCoatColor] = useState(activePet.color || 'Cream/Golden');
  const [dateOfBirth, setDateOfBirth] = useState(activePet.dateOfBirth || '');
  const [age, setAge] = useState(activePet.age);
  const [sizeCategory, setSizeCategory] = useState<'Tiny' | 'Small' | 'Medium' | 'Large' | 'Giant'>(activePet.sizeCategory || 'Medium');
  const [activityLevel, setActivityLevel] = useState<'Low' | 'Moderate' | 'High'>(activePet.activityLevel || 'Moderate');
  const [weight, setWeight] = useState(activePet.weight.toString());
  const [dailyGramsGoal, setDailyGramsGoal] = useState((activePet.dailyGramsGoal || 360).toString());
  const [maxMeals, setMaxMeals] = useState((activePet.maxMeals || 4).toString());
  const [gender, setGender] = useState(activePet.gender || 'Male');
  const [mood, setMood] = useState(activePet.mood);
  const [avatarUrl, setAvatarUrl] = useState(activePet.avatarUrl || '');
  const [allergies, setAllergies] = useState(activePet.allergies?.join(', ') || '');
  const [emergencyContact, setEmergencyContact] = useState(activePet.emergencyContact || '');
  const [emergencyPhone, setEmergencyPhone] = useState(activePet.emergencyPhone || '');
  const [error, setError] = useState('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const filteredBreeds = POPULAR_BREEDS.filter(b => b.species === species);

  const handlePhotoUpload = async (file: File) => {
    setIsProcessingPhoto(true);
    setError('');
    try {
      const dataUrl = await processImageFile(file, 600, 0.88);
      setAvatarUrl(dataUrl);
    } catch (err: any) {
      setError(err.message || 'Failed to process uploaded image.');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your pet's name.");
      return;
    }
    const parsedWeight = parseFloat(weight);
    if (isNaN(parsedWeight) || parsedWeight <= 0) {
      setError('Enter a valid weight (e.g. 15.4).');
      return;
    }
    const parsedDailyGoal = parseFloat(dailyGramsGoal);
    const parsedMaxMeals = parseInt(maxMeals);

    const updated: Pet = {
      ...activePet,
      name: name.trim(),
      species,
      breed: breed.trim(),
      color: coatColor,
      dateOfBirth,
      age: age.trim(),
      sizeCategory,
      activityLevel,
      weight: parsedWeight,
      dailyGramsGoal: isNaN(parsedDailyGoal) ? 360 : parsedDailyGoal,
      dailyCaloriesGoal: Math.round((isNaN(parsedDailyGoal) ? 360 : parsedDailyGoal) * 3.44),
      maxMeals: isNaN(parsedMaxMeals) ? 4 : parsedMaxMeals,
      gender: gender as any,
      mood: mood.trim(),
      avatarUrl: avatarUrl.trim(),
      allergies: allergies
        ? allergies.split(',').map((a) => a.trim()).filter(Boolean)
        : [],
      emergencyContact: emergencyContact.trim(),
      emergencyPhone: emergencyPhone.trim(),
    };

    updatePet(updated);
    showToast('Pet profile updated successfully!', 'success', '🐾');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[var(--card-bg)] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border border-[var(--card-border)] z-10 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[var(--primary)]/15 flex items-center justify-center text-[var(--primary)]">
              <Edit className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-[var(--text)]">
                Edit Companion Profile
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">Live across entire app</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--background-alt)] hover:bg-[var(--card-border)] flex items-center justify-center text-[var(--text-muted)] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Avatar Preview & Quick Photo Upload */}
          <div className="p-3 bg-[var(--background-alt)] rounded-2xl border border-[var(--card-border)] flex items-center gap-3">
            <div className="relative group shrink-0">
              <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-r from-amber-400 via-[var(--primary)] to-pink-500 shadow-xs">
                <div className="w-full h-full rounded-full overflow-hidden bg-[var(--card-bg)] flex items-center justify-center relative">
                  {avatarUrl ? (
                    <BlurImage src={avatarUrl} alt="Avatar preview" className="w-full h-full object-cover" />
                  ) : (
                    <PawPrint className="w-6 h-6 text-[var(--primary)] opacity-70" />
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-md hover:scale-110 transition cursor-pointer"
                title="Upload image"
              >
                <Camera className="w-3 h-3" />
              </button>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-heading font-semibold text-xs text-[var(--text)] truncate">
                {name || 'Pet Avatar'}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Upload real photo or keep blank for vector portrait
              </p>
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
            accept="image/*"
            className="hidden"
          />

          <div>
            <label className="block text-xs font-bold text-[var(--text)] mb-1">
              Pet Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
            />
          </div>

          {/* Species selector */}
          <div>
            <label className="block text-xs font-bold text-[var(--text)] mb-1">
              Species
            </label>
            <div className="grid grid-cols-5 gap-1">
              {(['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpecies(s)}
                  className={`py-1.5 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-0.5 border transition ${
                    species === s
                      ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--primary)]'
                      : 'bg-[var(--background-alt)] border-[var(--card-border)] text-[var(--text-muted)]'
                  }`}
                >
                  <span className="text-xs">{s === 'Dog' ? '🐶' : s === 'Cat' ? '🐱' : s === 'Bird' ? '🦜' : s === 'Rabbit' ? '🐰' : '🐾'}</span>
                  <span className="text-[9px]">{s}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Breed
              </label>
              <select
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
              >
                {filteredBreeds.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
                <option value="Custom Breed">Custom Breed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Coat Color
              </label>
              <select
                value={coatColor}
                onChange={(e) => setCoatColor(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
              >
                {COAT_COLOR_SWATCHES.map((swatch) => (
                  <option key={swatch.label} value={swatch.label}>
                    {swatch.label}
                  </option>
                ))}
              </select>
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
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text)] mb-1">
                Mood Status
              </label>
              <input
                type="text"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] text-xs font-semibold text-[var(--text)] focus:outline-none focus:border-[var(--primary)] transition"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 py-3 rounded-2xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading font-semibold text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="p-3 rounded-2xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 transition cursor-pointer"
              title="Delete Pet"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </form>

        <DeletePetModal
          isOpen={isDeleteOpen}
          onClose={() => setIsDeleteOpen(false)}
          pet={activePet}
        />
      </div>
    </div>
  );
}
