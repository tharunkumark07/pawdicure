import React from 'react';
import { Utensils, Footprints, Pill, Camera, Sparkles, Stethoscope, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Pet } from '../types';
import { triggerHaptic } from '../lib/haptics';

interface QuickCareSheetProps {
  isOpen: boolean;
  activePet: Pet;
  onClose: () => void;
  onQuickAction: (action: 'feed' | 'walk' | 'med' | 'memory' | 'play' | 'health') => void;
}

export function QuickCareSheet({
  isOpen,
  activePet,
  onClose,
  onQuickAction,
}: QuickCareSheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs cursor-pointer"
            onClick={onClose}
          />

          {/* Floating Action Sheet */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-[92%] max-w-[360px] bg-white rounded-3xl p-5 shadow-2xl border border-orange-100 z-10 mb-10 sm:mb-12 will-change-transform"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff6b4a]" />
                <h3 className="font-heading font-bold text-base text-slate-800">
                  Quick Care for {activePet.name}
                </h3>
              </div>
              <button
                id="close-quick-care-btn"
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition cursor-pointer active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 6 Quick Action Grid */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                id="quick-action-feed"
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onQuickAction('feed');
                }}
                className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-orange-50/70 hover:bg-orange-100/70 border border-orange-100 transition duration-150 active:scale-95 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-orange-500 group-hover:scale-105 transition duration-150">
                  <Utensils className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-orange-950 mt-2">Fill Bowl</span>
                <span className="text-[10px] text-orange-700 font-semibold">+25 XP</span>
              </button>

              <button
                id="quick-action-walk"
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onQuickAction('walk');
                }}
                className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-100 transition duration-150 active:scale-95 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-emerald-600 group-hover:scale-105 transition duration-150">
                  <Footprints className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-emerald-950 mt-2">Log Walk</span>
                <span className="text-[10px] text-emerald-700 font-semibold">+30 XP</span>
              </button>

              <button
                id="quick-action-med"
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onQuickAction('med');
                }}
                className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-blue-50/70 hover:bg-blue-100/70 border border-blue-100 transition duration-150 active:scale-95 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-blue-500 group-hover:scale-105 transition duration-150">
                  <Pill className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-blue-950 mt-2">Give Meds</span>
                <span className="text-[10px] text-blue-700 font-semibold">+20 XP</span>
              </button>

              <button
                id="quick-action-memory"
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onQuickAction('memory');
                }}
                className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-rose-50/70 hover:bg-rose-100/70 border border-rose-100 transition duration-150 active:scale-95 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-rose-500 group-hover:scale-105 transition duration-150">
                  <Camera className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-rose-950 mt-2">Add Memory</span>
                <span className="text-[10px] text-rose-700 font-semibold">+50 XP</span>
              </button>

              <button
                id="quick-action-play"
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onQuickAction('play');
                }}
                className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-100 transition duration-150 active:scale-95 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-amber-500 group-hover:scale-105 transition duration-150">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-amber-950 mt-2">Play Session</span>
                <span className="text-[10px] text-amber-700 font-semibold">+25 XP</span>
              </button>

              <button
                id="quick-action-health"
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onQuickAction('health');
                }}
                className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-100 transition duration-150 active:scale-95 cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-purple-500 group-hover:scale-105 transition duration-150">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-purple-950 mt-2">Health Hub</span>
                <span className="text-[10px] text-purple-700 font-semibold">Records</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
