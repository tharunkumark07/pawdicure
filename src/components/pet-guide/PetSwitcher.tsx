import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PetAvatar } from '../ui/PetAvatar';

interface PetSwitcherProps {
  onPetChange: (petId: string) => void;
}

export function PetSwitcher({ onPetChange }: PetSwitcherProps) {
  const { pets, activePetId, navigate } = useApp() as any;
  const [isOpen, setIsOpen] = useState(false);

  const petList = Array.isArray(pets) ? pets : Object.values(pets || {});
  const activePet = petList.find((p: any) => p.id === activePetId) || petList[0];

  return (
    <div className="relative">
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-[var(--card-bg)] rounded-full px-3 py-1.5 shadow-xs border border-[var(--card-border)] hover:border-[var(--primary)]/30 transition cursor-pointer"
      >
        <PetAvatar src={activePet?.avatarUrl} name={activePet?.name} size="sm" />
        <span className="font-bold text-xs text-[var(--text)]">{activePet?.name || 'Select Pet'}</span>
        <span className="text-[10px] text-[var(--text-muted)]">▼</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full mt-2 left-0 bg-[var(--card-bg)] backdrop-blur-xl rounded-2xl shadow-xl border border-[var(--card-border)] p-2 w-64 z-50 space-y-1"
          >
            {petList.map((pet: any) => (
              <button 
                type="button"
                key={pet.id}
                onClick={() => { onPetChange(pet.id); setIsOpen(false); }}
                className={`w-full flex items-center gap-3 p-2 rounded-xl transition cursor-pointer ${
                  activePetId === pet.id ? 'bg-[var(--primary-light)] border border-[var(--primary-border)]' : 'hover:bg-[var(--background-alt)]'
                }`}
              >
                <PetAvatar src={pet.avatarUrl} name={pet.name} size="sm" />
                <div className="flex-1 text-left min-w-0">
                  <p className="font-bold text-xs text-[var(--text)] truncate">{pet.name}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">{pet.species}</p>
                </div>
                {activePetId === pet.id && <span className="text-[var(--primary)] font-bold text-xs">✓</span>}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate('/pet/profile');
              }}
              className="w-full text-center p-2 text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer pt-2 border-t border-[var(--card-border)]"
            >
              + Add another pet
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
