import { useState, useEffect, useRef, useCallback } from 'react';
import { Pet, RoutineTask, MedicationRecord } from '../types';
import { calculateWaterFreshness, formatCountdown, getMsUntilMidnight, LiveTelemetrySnapshot, WaterFreshnessState } from '../lib/realtimeEngine';
import { realtimeAudio } from '../lib/realtimeAudio';

interface UseRealtimeStateOptions {
  activePet: Pet;
  tasks?: RoutineTask[];
  medications?: MedicationRecord[];
  lastWaterRefreshTime?: number;
  onDueReminder?: (title: string, type: 'medication' | 'routine') => void;
}

export function useRealtimeState({
  activePet,
  tasks = [],
  medications = [],
  lastWaterRefreshTime = Date.now() - 3600000 * 2, // default 2 hours ago
  onDueReminder,
}: UseRealtimeStateOptions) {
  const [now, setNow] = useState<Date>(new Date());
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pingLatency, setPingLatency] = useState<number>(28);
  const [isLiveCollarConnected, setIsLiveCollarConnected] = useState<boolean>(true);
  
  // Real-time telemetry state
  const baseBpm = activePet.species === 'Cat' ? 120 : (activePet.restingBpm || 76);
  const [telemetry, setTelemetry] = useState<LiveTelemetrySnapshot>({
    petId: activePet.id,
    bpm: baseBpm,
    breathingRate: activePet.species === 'Cat' ? 24 : 18,
    temperatureC: 38.5,
    oxygenSat: 98,
    batteryPercent: 92,
    bleRssiDbm: -52,
    status: 'Resting',
    stepsToday: activePet.species === 'Cat' ? 3420 : 6840,
    liveLatitude: 37.7749,
    liveLongitude: -122.4194,
    geofenceStatus: 'Inside Safe Zone',
    lastPingTime: Date.now(),
  });

  const [waterFreshness, setWaterFreshness] = useState<WaterFreshnessState>(() =>
    calculateWaterFreshness(lastWaterRefreshTime)
  );

  const notifiedRef = useRef<Set<string>>(new Set());

  // 1. Clock Tick (every 1000ms)
  useEffect(() => {
    const clockInterval = setInterval(() => {
      const current = new Date();
      setNow(current);

      // Re-calculate water freshness every second
      setWaterFreshness(calculateWaterFreshness(lastWaterRefreshTime));

      // Network ping jitter (24 - 42ms)
      setPingLatency((prev) => Math.max(16, Math.min(65, prev + Math.floor((Math.random() - 0.48) * 6))));
    }, 1000);

    return () => clearInterval(clockInterval);
  }, [lastWaterRefreshTime]);

  // 2. Real-time online / offline listener
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 3. Real-time Physiological Telemetry Stream (every 1.5s)
  useEffect(() => {
    if (!isLiveCollarConnected) return;

    const streamInterval = setInterval(() => {
      const hour = new Date().getHours();
      const isNight = hour >= 22 || hour < 6;
      const isPlayTime = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);

      let currentStatus: LiveTelemetrySnapshot['status'] = 'Resting';
      if (isNight) currentStatus = 'Sleeping';
      else if (isPlayTime) currentStatus = Math.random() > 0.4 ? 'Playful' : 'Active';

      const bpmVariance = (Math.random() - 0.48) * 6;
      const calculatedBpm = Math.round(
        Math.max(baseBpm - 8, Math.min(baseBpm + (currentStatus === 'Playful' ? 26 : 12), baseBpm + bpmVariance))
      );

      const respVariance = Math.round((Math.random() - 0.5) * 2);
      const calculatedResp = Math.max(14, (activePet.species === 'Cat' ? 24 : 18) + respVariance);

      const tempVariance = parseFloat((38.4 + (Math.random() - 0.5) * 0.3).toFixed(1));

      // Small step increments during active/playful periods
      const stepIncrement = currentStatus === 'Sleeping' ? 0 : currentStatus === 'Playful' ? Math.floor(Math.random() * 4) : Math.floor(Math.random() * 2);

      setTelemetry((prev) => ({
        ...prev,
        petId: activePet.id,
        bpm: calculatedBpm,
        breathingRate: calculatedResp,
        temperatureC: tempVariance,
        oxygenSat: Math.min(100, Math.max(96, Math.round(98 + (Math.random() > 0.85 ? 1 : Math.random() < 0.15 ? -1 : 0)))),
        bleRssiDbm: Math.max(-75, Math.min(-38, prev.bleRssiDbm + Math.floor((Math.random() - 0.5) * 4))),
        status: currentStatus,
        stepsToday: prev.stepsToday + stepIncrement,
        lastPingTime: Date.now(),
      }));
    }, 1500);

    return () => clearInterval(streamInterval);
  }, [isLiveCollarConnected, baseBpm, activePet.species, activePet.id]);

  // 4. Real-time Reminder & Medication Due Checker
  useEffect(() => {
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeFormatted = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    // Check routine tasks
    tasks.forEach((task) => {
      if (!task.completed && task.time && task.time.startsWith(currentTimeFormatted)) {
        const key = `task-${task.id}-${currentTimeFormatted}`;
        if (!notifiedRef.current.has(key)) {
          notifiedRef.current.add(key);
          realtimeAudio.playReminderTone();
          if (onDueReminder) {
            onDueReminder(`⏰ Reminder Due: ${task.title}`, 'routine');
          }
        }
      }
    });

    // Check medications
    medications.forEach((med) => {
      if (!med.takenToday && med.schedule && med.schedule.includes(currentTimeFormatted)) {
        const key = `med-${med.id}-${currentTimeFormatted}`;
        if (!notifiedRef.current.has(key)) {
          notifiedRef.current.add(key);
          realtimeAudio.playReminderTone();
          if (onDueReminder) {
            onDueReminder(`💊 Medication Due: ${med.name} (${med.dose}) for ${activePet.name}`, 'medication');
          }
        }
      }
    });
  }, [now, tasks, medications, activePet.name, onDueReminder]);

  // Midnight Countdown
  const midnightMs = getMsUntilMidnight();
  const midnightCountdown = formatCountdown(Date.now() + midnightMs);

  return {
    now,
    isOnline,
    pingLatency,
    isLiveCollarConnected,
    setIsLiveCollarConnected,
    telemetry,
    waterFreshness,
    midnightCountdown,
  };
}
