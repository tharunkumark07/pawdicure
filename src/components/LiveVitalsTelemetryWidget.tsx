import React, { useState, useEffect, useRef } from 'react';
import { Pet } from '../types';
import {
  Heart,
  Activity,
  Zap,
  Radio,
  Thermometer,
  Wind,
  ShieldCheck,
  AlertTriangle,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { triggerHaptic } from '../lib/haptics';

interface LiveVitalsTelemetryWidgetProps {
  pet: Pet;
  onShowToast?: (msg: string, icon?: string) => void;
}

export function LiveVitalsTelemetryWidget({ pet, onShowToast }: LiveVitalsTelemetryWidgetProps) {
  const [isLiveActive, setIsLiveActive] = useState(true);
  const [currentBpm, setCurrentBpm] = useState(pet.species === 'Cat' ? 120 : (pet.restingBpm || 78));
  const [currentResp, setCurrentResp] = useState(pet.species === 'Cat' ? 24 : 18);
  const [currentTemp, setCurrentTemp] = useState(38.5);
  const [oxygenSat, setOxygenSat] = useState(98);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ecgPointsRef = useRef<number[]>([]);
  const animFrameIdRef = useRef<number | null>(null);

  const baselineBpm = pet.species === 'Cat' ? 120 : (pet.restingBpm || 78);
  const isDog = pet.species !== 'Cat';

  // Real-time physiological variance simulation (HRV & breathing rhythms)
  useEffect(() => {
    if (!isLiveActive) return;

    const interval = setInterval(() => {
      // Natural respiratory sinus arrhythmia variation (+- 3-5 BPM)
      const variance = (Math.random() - 0.48) * 4;
      const nextBpm = Math.round(Math.max(baselineBpm - 8, Math.min(baselineBpm + 14, baselineBpm + variance)));
      setCurrentBpm(nextBpm);

      // Subtle respiratory variation
      const respBase = isDog ? 18 : 24;
      setCurrentResp(Math.round(respBase + (Math.random() - 0.5) * 2));

      // Temperature slight fluctuation (38.3 - 38.7 °C normal for dogs/cats)
      const nextTemp = parseFloat((38.5 + (Math.random() - 0.5) * 0.2).toFixed(1));
      setCurrentTemp(nextTemp);

      // Oxygen Saturation (97 - 99%)
      setOxygenSat(Math.round(98 + (Math.random() > 0.8 ? 1 : Math.random() < 0.2 ? -1 : 0)));

      if (soundEnabled && typeof window !== 'undefined') {
        try {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, ctx.currentTime);
          gain.gain.setValueAtTime(0.04, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.08);
        } catch (e) {}
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [isLiveActive, baselineBpm, isDog, soundEnabled]);

  // Real-time animated ECG Waveform canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth * window.devicePixelRatio || 300);
    let height = (canvas.height = canvas.offsetHeight * window.devicePixelRatio || 80);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const actualWidth = canvas.offsetWidth || 300;
    const actualHeight = canvas.offsetHeight || 80;
    const midY = actualHeight / 2;

    let xOffset = 0;
    let waveStep = 0;

    const render = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, actualWidth, actualHeight);

      // Draw faint ECG grid background
      ctx.strokeStyle = 'rgba(15, 118, 110, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < actualWidth; x += 15) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, actualHeight);
        ctx.stroke();
      }
      for (let y = 0; y < actualHeight; y += 15) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(actualWidth, y);
        ctx.stroke();
      }

      // Draw live ECG Wave
      ctx.beginPath();
      ctx.strokeStyle = isLiveActive ? '#0F766E' : '#94A3B8';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';

      const points = ecgPointsRef.current;
      for (let i = 0; i < points.length; i++) {
        const px = i * 2;
        const py = points[i];
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Lead point glowing dot
      if (points.length > 0 && isLiveActive) {
        const lastX = (points.length - 1) * 2;
        const lastY = points[points.length - 1];
        ctx.fillStyle = '#0F766E';
        ctx.beginPath();
        ctx.arc(lastX, lastY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Advance wave
      if (isLiveActive) {
        waveStep++;
        let nextY = midY;

        // P-Q-R-S-T cardiac cycle formula
        const cycle = waveStep % 40;
        if (cycle === 12) nextY = midY - 4; // P wave
        else if (cycle === 18) nextY = midY + 5; // Q dip
        else if (cycle === 20) nextY = midY - 26; // R peak
        else if (cycle === 22) nextY = midY + 12; // S dip
        else if (cycle === 28) nextY = midY - 7; // T wave
        else nextY = midY + (Math.random() - 0.5) * 1.5; // Baseline noise

        points.push(nextY);
        if (points.length * 2 > actualWidth) {
          points.shift();
        }
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [isLiveActive]);

  const toggleLiveStream = () => {
    triggerHaptic('light');
    setIsLiveActive((prev) => {
      const next = !prev;
      if (onShowToast) {
        onShowToast(next ? 'Live vitals telemetry streaming active 🟢' : 'Telemetry stream paused ⏸️', 'info');
      }
      return next;
    });
  };

  return (
    <div className="bg-[var(--card-bg)] rounded-3xl p-4 sm:p-5 border border-[var(--card-border)] shadow-xs space-y-4">
      {/* Title & Live Status Indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-8 h-8 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
              <Heart className={`w-4 h-4 text-[var(--primary)] ${isLiveActive ? 'animate-ping' : ''}`} />
            </div>
            <Heart className="w-4 h-4 text-[var(--primary)] absolute left-2 top-2" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-heading font-black text-sm sm:text-base text-[var(--text)]">
                Real-Time Clinical Vitals Stream
              </h3>
              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
                isLiveActive
                  ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                  : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isLiveActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                <span>{isLiveActive ? 'LIVE STREAM' : 'PAUSED'}</span>
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] font-medium">
              Real-time physiological biometric readings for {pet.name}
            </p>
          </div>
        </div>

        {/* Controls: Sound & Stream toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`p-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
              soundEnabled
                ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--primary)]'
                : 'bg-[var(--background-alt)] border-[var(--card-border)] text-[var(--text-muted)]'
            }`}
            title={soundEnabled ? 'Mute Heartbeat Audio' : 'Enable Heartbeat Audio Pulse'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={toggleLiveStream}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              isLiveActive
                ? 'bg-red-500/10 hover:bg-red-500/20 text-red-600 border border-red-500/25'
                : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border border-emerald-500/25'
            }`}
          >
            {isLiveActive ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" />
                <span>Resume</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Real-time ECG Waveform Canvas */}
      <div className="w-full h-20 bg-[var(--background-alt)] rounded-2xl border border-[var(--card-border)] overflow-hidden relative p-1 shadow-inner">
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div className="absolute top-2 right-2.5 flex items-center gap-1 text-[10px] font-mono font-bold text-[var(--primary)] opacity-75">
          <Activity className="w-3 h-3 animate-pulse" />
          <span>LEAD II ECG</span>
        </div>
      </div>

      {/* 4-Quadrant Real-Time Vitals Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        {/* Heart Rate */}
        <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold text-[var(--text-muted)] uppercase">
            <span>Pulse / HR</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-100" />
          </div>
          <div className="my-1">
            <span className="font-heading font-black text-2xl text-[var(--text)]">
              {currentBpm}
            </span>
            <span className="text-[10px] font-bold text-[var(--primary)] ml-1">BPM</span>
          </div>
          <span className="text-[9px] font-semibold text-emerald-600">Normal Sinus</span>
        </div>

        {/* Respiration */}
        <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold text-[var(--text-muted)] uppercase">
            <span>Respiration</span>
            <Wind className="w-3.5 h-3.5 text-cyan-500" />
          </div>
          <div className="my-1">
            <span className="font-heading font-black text-2xl text-[var(--text)]">
              {currentResp}
            </span>
            <span className="text-[10px] font-bold text-[var(--text-muted)] ml-1">BrPM</span>
          </div>
          <span className="text-[9px] font-semibold text-emerald-600">Resting Eupnea</span>
        </div>

        {/* Body Temperature */}
        <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold text-[var(--text-muted)] uppercase">
            <span>Body Temp</span>
            <Thermometer className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="my-1">
            <span className="font-heading font-black text-2xl text-[var(--text)]">
              {currentTemp}
            </span>
            <span className="text-[10px] font-bold text-[var(--text-muted)] ml-1">°C</span>
          </div>
          <span className="text-[9px] font-semibold text-emerald-600">Normothermic</span>
        </div>

        {/* Blood Oxygen SpO2 */}
        <div className="p-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold text-[var(--text-muted)] uppercase">
            <span>Oxygen (SpO2)</span>
            <Zap className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="my-1">
            <span className="font-heading font-black text-2xl text-[var(--text)]">
              {oxygenSat}%
            </span>
          </div>
          <span className="text-[9px] font-semibold text-emerald-600">Optimal Oxygenation</span>
        </div>
      </div>
    </div>
  );
}
