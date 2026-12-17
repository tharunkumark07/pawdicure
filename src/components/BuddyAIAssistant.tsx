import React, { useState, useEffect, useRef } from 'react';
import {
  PawPrint,
  Send,
  Volume2,
  VolumeX,
  X,
  ExternalLink,
  ChevronRight,
  Calculator,
  Activity,
  ShieldAlert,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Pet } from '../types';
import { realtimeAudio } from '../lib/realtimeAudio';
import { triggerHaptic } from '../lib/haptics';
import { queryPetKnowledge } from '../lib/petQueryEngine';

interface BuddyMessage {
  id: string;
  sender: 'buddy' | 'user';
  text: string;
  timestamp: number;
  sources?: Array<{ title: string; url: string }>;
  actionSuggestions?: Array<{ label: string; action: () => void; icon?: any }>;
}

interface BuddyAIAssistantProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  pet?: Pet;
  onNavigate?: (tab: string) => void;
  currentTab?: string;
}

export function BuddyAIAssistant({
  isOpen,
  onOpen,
  onClose,
  pet,
  onNavigate,
  currentTab = 'home',
}: BuddyAIAssistantProps) {
  const [messages, setMessages] = useState<BuddyMessage[]>([
    {
      id: 'greeting-welcome',
      sender: 'buddy',
      text: "HI MY NAME IS BUDDY AND IM HERE TO U HELP U!\n\nI am your dedicated AI Veterinary & Pet Health Assistant. Ask me any queries regarding pet nutrition, symptoms, food safety, or daily care routines.",
      timestamp: Date.now(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll chat to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  // Global clean event listener to summon Buddy from anywhere in the app
  useEffect(() => {
    const handleGlobalSummon = (e: Event) => {
      const customEvt = e as CustomEvent;
      triggerHaptic('light');
      onOpen();
      speakText("Hi! My name is Buddy and I'm here to help you.");
      if (customEvt.detail?.query) {
        setTimeout(() => {
          handleSendMessage(customEvt.detail.query);
        }, 300);
      }
    };

    window.addEventListener('open-buddy-assistant', handleGlobalSummon);
    return () => {
      window.removeEventListener('open-buddy-assistant', handleGlobalSummon);
    };
  }, [onOpen]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Clean voice synthesis helper
  const speakText = (text: string) => {
    if (!isVoiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      // Clean markdown tags for natural speech
      const cleanSpeech = text
        .replace(/[*_#`~]/g, '')
        .replace(/\[Action:.*?\]/g, '')
        .replace(/\b(?:http|https):\/\/\S+/g, '')
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanSpeech);
      utterance.rate = 1.0;
      utterance.pitch = 1.05; // Calm, professional voice
      
      const voices = window.speechSynthesis.getVoices();
      const naturalVoice = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Natural') ||
            v.name.includes('Samantha') ||
            v.name.includes('Google') ||
            v.name.includes('Daniel') ||
            v.name.includes('Alex'))
      );
      if (naturalVoice) {
        utterance.voice = naturalVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Professional click handler for Buddy launcher
  const handleBuddyLauncherClick = () => {
    triggerHaptic('light');
    realtimeAudio.playBuddyPop();
    onOpen();
    speakText("Hi! My name is Buddy and I'm here to help you.");
  };

  // Structured query suggestions
  const suggestedQueries = [
    { label: 'Can dogs eat chocolate?', query: 'Can dogs eat chocolate or cocoa?' },
    {
      label: `Calorie breakdown for ${pet?.name || 'pet'}`,
      query: `Calculate daily calories and food portion for ${pet?.name || 'my pet'} using Kleiber formula`,
    },
    { label: 'Daily water intake guidelines', query: 'How much water should my pet drink daily?' },
    { label: 'Symptom triage: vomiting & lethargy', query: 'What should I do if my pet is vomiting or lethargic?' },
    { label: 'Toxic foods to avoid', query: 'What human foods are strictly toxic to pets?' },
  ];

  // Send query to Buddy AI Engine
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    setInputText('');
    triggerHaptic('light');

    // Add user message
    const userMsg: BuddyMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const conversationHistory = messages.map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('model' as const),
        text: m.text,
      }));

      const response = await fetch('/api/ai/buddy-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversation: conversationHistory,
          pet: {
            name: pet?.name || 'Buddy',
            species: pet?.species || 'Dog',
            breed: pet?.breed || 'Companion',
            weight: pet?.weight || 14,
            age: pet?.age || 3,
            allergies: pet?.allergies || [],
          },
          currentTab,
        }),
      });

      let replyText = '';
      let sources: Array<{ title: string; url: string }> = [];

      if (response.ok) {
        const data = await response.json();
        replyText = data.reply || '';
        sources = data.groundingSources || [];
      } else {
        throw new Error('API request failed');
      }

      // Check if query should generate in-app quick action suggestions
      const qLower = text.toLowerCase();
      const actionSuggestions: BuddyMessage['actionSuggestions'] = [];

      if (qLower.includes('calorie') || qLower.includes('food') || qLower.includes('feed') || qLower.includes('kibble')) {
        if (onNavigate) {
          actionSuggestions.push({
            label: 'Open Nutrition Calculator',
            icon: Calculator,
            action: () => {
              onNavigate('feed');
              onClose();
            },
          });
        }
      }

      if (qLower.includes('vital') || qLower.includes('heart') || qLower.includes('biometry') || qLower.includes('meter')) {
        if (onNavigate) {
          actionSuggestions.push({
            label: 'View Biometry & Vitals',
            icon: Activity,
            action: () => {
              onNavigate('biometry');
              onClose();
            },
          });
        }
      }

      if (qLower.includes('sick') || qLower.includes('vomit') || qLower.includes('clinic') || qLower.includes('vet') || qLower.includes('poison')) {
        actionSuggestions.push({
          label: 'ASPCA Animal Poison Control (888-426-4435)',
          icon: ShieldAlert,
          action: () => {
            window.open('tel:8884264435');
          },
        });
      }

      const buddyMsg: BuddyMessage = {
        id: `buddy-${Date.now()}`,
        sender: 'buddy',
        text: replyText,
        timestamp: Date.now(),
        sources,
        actionSuggestions: actionSuggestions.length > 0 ? actionSuggestions : undefined,
      };

      setMessages((prev) => [...prev, buddyMsg]);
      setIsLoading(false);

      if (isVoiceEnabled) {
        speakText(replyText.slice(0, 240));
      }
    } catch {
      // Clean fallback from local verified pet clinical engine
      const offlineResults = queryPetKnowledge(text, pet);
      let localAnswer = `Buddy Clinical Guidance:\n\n`;

      if (offlineResults.length > 0) {
        const top = offlineResults[0];
        localAnswer += `${top.title}\n${top.sub}\n\n`;
        if (top.type === 'calculation' && top.equationRer) {
          localAnswer += `• Resting Energy Requirement (RER): ${top.rerKcal} kcal/day\n• Maintenance Energy (DER): ${top.derKcal} kcal/day\n• Target Kibble: ${top.dailyGrams} g/day\n\n`;
        }
      } else {
        localAnswer += `Maintain consistent hydration, balanced species-appropriate nutrition, and regular clinical evaluations. Contact a veterinarian immediately if you observe acute distress.`;
      }

      const fallbackMsg: BuddyMessage = {
        id: `buddy-fallback-${Date.now()}`,
        sender: 'buddy',
        text: localAnswer,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, fallbackMsg]);
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* ------------------------------------------------------------- */}
      {/* PROFESSIONAL, CLEAN & NEAT FLOATING LAUNCHER: BUDDY           */}
      {/* Aligned properly inside screen on mobile and desktop          */}
      {/* ------------------------------------------------------------- */}
      {!isOpen && (
        <aside
          aria-label="Buddy AI Assistant"
          className="fixed z-40 inset-x-0 pointer-events-none flex justify-center select-none"
          style={{
            bottom: 'calc(98px + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div className="w-full max-w-md md:max-w-2xl lg:max-w-4xl flex justify-end px-3 sm:px-5 pointer-events-none">
            <button
              id="buddy-ai-paw-launcher"
              type="button"
              onClick={handleBuddyLauncherClick}
              aria-label="Open Buddy AI Assistant"
              className="surface-textured pointer-events-auto flex items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-2 min-h-[44px] rounded-full bg-[var(--card-bg)]/95 hover:bg-[var(--card-bg)] text-[var(--text)] border border-[var(--primary)]/35 hover:border-[var(--primary)] shadow-md backdrop-blur-md transition cursor-pointer active:scale-95 touch-manipulation"
            >
              {/* Paw Icon Container */}
              <div className="w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                <PawPrint className="w-4 h-4" fill="currentColor" />
              </div>

              <div className="flex flex-col text-left leading-tight pr-0.5 sm:pr-1">
                <span className="font-display text-xs sm:text-sm font-bold text-[var(--text)]">
                  Buddy
                </span>
                <span className="text-[11px] sm:text-xs text-[var(--text-muted)] font-medium">
                  AI Assistant
                </span>
              </div>
            </button>
          </div>
        </aside>
      )}

      {/* ------------------------------------------------------------- */}
      {/* PROFESSIONAL, CLEAN & NEAT AI ASSISTANT MODAL                */}
      {/* Properly aligned inside the screen on phone and desktop       */}
      {/* ------------------------------------------------------------- */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[125] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0"
            />

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="surface-textured relative w-full max-w-md sm:max-w-xl md:max-w-2xl h-[88dvh] max-h-[88dvh] sm:h-[80vh] sm:max-h-[720px] bg-[var(--card-bg)] border border-[var(--card-border)] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10"
            >
              {/* Clean Professional Header */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--card-border)] bg-[var(--card-bg)] flex items-center justify-between shrink-0 gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                    <PawPrint className="w-5 h-5" fill="currentColor" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text)]">
                        Buddy
                      </h2>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--primary)]/12 text-[var(--primary)] text-xs font-semibold">
                        Clinical AI
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      Care &amp; health advisory for {pet?.name || 'your pet'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Voice Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) stopSpeaking();
                      setIsVoiceEnabled((prev) => !prev);
                      triggerHaptic('light');
                    }}
                    title={isVoiceEnabled ? 'Mute voice audio' : 'Enable voice audio'}
                    className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition cursor-pointer ${
                      isVoiceEnabled
                        ? 'text-[var(--primary)] bg-[var(--primary)]/12 hover:bg-[var(--primary)]/20'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--background-alt)]'
                    }`}
                  >
                    {isVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>

                  {/* Close */}
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      onClose();
                    }}
                    aria-label="Close Buddy AI Assistant"
                    className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--background-alt)] hover:bg-[var(--card-border)]/40 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar">
                {/* Clean Professional Greeting Banner */}
                <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--primary)]/8 border border-[var(--primary)]/25 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center shrink-0">
                      <PawPrint className="w-4 h-4" fill="currentColor" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[var(--text)]">
                        "HI MY NAME IS BUDDY AND IM HERE TO U HELP U"
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5 leading-snug">
                        Ask any veterinary questions, calculate caloric needs, or review symptom protocols.
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      speakText("Hi! My name is Buddy and I'm here to help you.");
                    }}
                    className="px-3 py-2 min-h-[38px] rounded-xl border border-[var(--primary)]/35 text-[var(--primary)] hover:bg-[var(--primary)]/12 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen</span>
                  </button>
                </div>

                {/* Message Flow */}
                {messages.map((msg) => {
                  const isBuddy = msg.sender === 'buddy';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isBuddy ? 'justify-start' : 'justify-end'}`}
                    >
                      {isBuddy && (
                        <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-white flex items-center justify-center shrink-0 mt-0.5">
                          <PawPrint className="w-4 h-4" fill="currentColor" />
                        </div>
                      )}

                      <div
                        className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3.5 sm:p-4 text-sm sm:text-base leading-relaxed ${
                          isBuddy
                            ? 'bg-[var(--background-alt)] text-[var(--text)] border border-[var(--card-border)]'
                            : 'bg-[var(--primary)] text-white font-medium'
                        }`}
                      >
                        <div className="whitespace-pre-line space-y-1.5">
                          {msg.text}
                        </div>

                        {/* In-app action shortcuts */}
                        {msg.actionSuggestions && msg.actionSuggestions.length > 0 && (
                          <div className="pt-2.5 mt-2.5 border-t border-[var(--card-border)] flex flex-wrap gap-2">
                            {msg.actionSuggestions.map((act, idx) => {
                              const ActionIcon = act.icon || ChevronRight;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic('light');
                                    act.action();
                                  }}
                                  className="px-3 py-1.5 min-h-[36px] rounded-xl bg-[var(--primary)]/12 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/25 text-[var(--primary)] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  <ActionIcon className="w-3.5 h-3.5" />
                                  <span>{act.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Grounding references */}
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="pt-2.5 mt-2.5 border-t border-[var(--card-border)] text-xs text-[var(--text-muted)] space-y-1">
                            <span className="font-semibold">References:</span>
                            <div className="flex flex-wrap gap-2 pt-0.5">
                              {msg.sources.map((src, idx) => (
                                <a
                                  key={idx}
                                  href={src.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[var(--primary)] hover:underline flex items-center gap-1 bg-[var(--primary)]/8 px-2 py-1 rounded-md"
                                >
                                  <span>{src.title}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {isBuddy && (
                          <div className="flex items-center justify-between pt-2 mt-1.5 text-xs text-[var(--text-muted)]">
                            <span>Buddy AI</span>
                            <button
                              type="button"
                              onClick={() => speakText(msg.text)}
                              className="hover:text-[var(--primary)] flex items-center gap-1 transition cursor-pointer py-0.5"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>Listen</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Clean Loading Indicator */}
                {isLoading && (
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[var(--text-muted)] p-2">
                    <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
                    <span>Buddy is analyzing clinical knowledge...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Clean Suggested Queries */}
              <div className="px-4 py-2.5 border-t border-[var(--card-border)] bg-[var(--background-alt)] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider shrink-0 mr-1">
                  Suggested:
                </span>
                {suggestedQueries.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(item.query)}
                    className="px-3 py-1.5 min-h-[36px] rounded-full bg-[var(--card-bg)] hover:bg-[var(--primary)]/12 border border-[var(--card-border)] text-xs text-[var(--text)] hover:text-[var(--primary)] transition whitespace-nowrap cursor-pointer shrink-0"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Clean Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-3 sm:p-3.5 border-t border-[var(--card-border)] bg-[var(--card-bg)] flex items-center gap-2 shrink-0"
                style={{
                  paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
                }}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Ask Buddy about ${pet?.name || 'your pet'}...`}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] focus:border-[var(--primary)] text-sm sm:text-base text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none transition"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim() || isLoading}
                  className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold text-sm flex items-center gap-1.5 disabled:opacity-40 transition cursor-pointer shrink-0"
                >
                  <span>Send</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
