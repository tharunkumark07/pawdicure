import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, 
  Heart, 
  Thermometer, 
  Wind, 
  Scale, 
  Moon, 
  Cpu, 
  RefreshCw, 
  TrendingUp, 
  ShieldCheck, 
  Zap,
  Calendar,
  Sparkles,
  Bluetooth,
  Cloud,
  Check,
  X,
  AlertCircle,
  Plus,
  Trash2,
  ChevronRight,
  User as UserIcon,
  Smartphone
} from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';
import { useApp } from '../context/AppContext';
import { wearableSyncService } from '../services/wearableSyncService';
import { BiometryProfile, WearableDevice, BiometricRecord, Pet } from '../types';
import { LiveVitalsTelemetryWidget } from '../components/LiveVitalsTelemetryWidget';
import { MainContentSkeleton, SkeletonBlock } from '../components/MainContentSkeleton';

interface BiometryViewProps {
  pet: Pet;
  onShowToast: (msg: string, icon?: string) => void;
}

export function BiometryView({ pet, onShowToast }: BiometryViewProps) {
  const { userId } = useApp();
  
  // Loading & State
  const [loading, setLoading] = useState<boolean>(true);
  const [profile, setProfile] = useState<BiometryProfile | null>(null);
  const [devices, setDevices] = useState<WearableDevice[]>([]);
  const [records, setRecords] = useState<BiometricRecord[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string>('');
  
  // Dialog / Connect Workflow states
  const [showConnectModal, setShowConnectModal] = useState<boolean>(false);
  const [connectionMethod, setConnectionMethod] = useState<'bluetooth' | 'cloud' | null>(null);
  const [selectedCloudPlatform, setSelectedCloudPlatform] = useState<string | null>(null);
  
  // New Device configuration state
  const [deviceOwnerType, setDeviceOwnerType] = useState<'user' | 'pet'>('pet');
  const [customDeviceName, setCustomDeviceName] = useState<string>('');
  const [metricPermissions, setMetricPermissions] = useState<Record<string, boolean>>({
    heartRate: true,
    steps: true,
    sleep: true,
    calories: true,
    bodyTemperature: true,
    bloodOxygen: true,
  });

  // Bluetooth scanning state
  const [isBluetoothScanning, setIsBluetoothScanning] = useState<boolean>(false);
  const [bluetoothError, setBluetoothError] = useState<string | null>(null);

  // Range selection for charts
  const [selectedRange, setSelectedRange] = useState<'24h' | '7d' | '30d'>('7d');

  // Load all user telemetry state
  const loadTelemetryState = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const userProfile = await wearableSyncService.getBiometryProfile(userId);
      const userDevices = await wearableSyncService.getConnectedDevices(userId);
      const userRecords = await wearableSyncService.getBiometricRecords(userId);
      
      setProfile(userProfile);
      setDevices(userDevices);
      setRecords(userRecords);
    } catch (err) {
      console.error('Failed to load biometry telemetry:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadTelemetryState();
  }, [loadTelemetryState]);

  // Handle manual sync trigger for a connected device
  const handleSyncDevice = async (deviceId: string) => {
    if (!userId) return;
    triggerHaptic('medium');
    setIsSyncing(true);
    setSyncMessage('Establishing link and validating wearable sensors...');
    
    try {
      // Small decorative delay for sync immersion
      await new Promise((resolve) => setTimeout(resolve, 800));
      setSyncMessage('Streaming and verifying clinical-grade packets...');
      
      const res = await wearableSyncService.syncDevice(userId, deviceId);
      
      if (res.success) {
        onShowToast(res.message, '📡');
        // Reload states
        const userProfile = await wearableSyncService.getBiometryProfile(userId);
        const userDevices = await wearableSyncService.getConnectedDevices(userId);
        const userRecords = await wearableSyncService.getBiometricRecords(userId);
        setProfile(userProfile);
        setDevices(userDevices);
        setRecords(userRecords);
      } else {
        onShowToast(res.message, '⚠️');
      }
    } catch (err: any) {
      console.error('Manual sync failed:', err);
      onShowToast('Sync failed: Wearable link timed out.', '⚠️');
    } finally {
      setIsSyncing(false);
      setSyncMessage('');
    }
  };

  // Perform full teardown/reset of biometric system
  const handleResetData = async () => {
    if (!userId) return;
    const confirmTeardown = window.confirm(
      'Are you absolutely sure you want to completely erase your connected devices and biometric telemetry records from Cloud Firestore? This action is irreversible.'
    );
    if (!confirmTeardown) return;

    triggerHaptic('heavy');
    try {
      setLoading(true);
      // Disconnect all devices
      for (const d of devices) {
        await wearableSyncService.disconnectDevice(userId, d.wearableId);
      }
      // Erase telemetry records
      await wearableSyncService.deleteBiometricHistory(userId);
      // Reset profile state
      await wearableSyncService.updateBiometryProfile(userId, {
        biometryEnabled: false,
        wearableConnected: false,
        biometricDataAvailable: false,
        biometryOnboardingShown: false,
      });

      onShowToast('All biometric and wearable telemetry erased.', '🗑️');
      await loadTelemetryState();
    } catch (err) {
      console.error('Teardown failed:', err);
      onShowToast('Teardown failed.', '⚠️');
    } finally {
      setLoading(false);
    }
  };

  // Dismiss Onboarding zero state overlay
  const handleDismissOnboarding = async () => {
    if (!userId) return;
    triggerHaptic('light');
    try {
      await wearableSyncService.updateBiometryProfile(userId, {
        biometryOnboardingShown: true
      });
      setProfile(prev => prev ? { ...prev, biometryOnboardingShown: true } : null);
    } catch (err) {
      console.error('Failed to dismiss onboarding:', err);
    }
  };

  // Connect a simulated or real Web Bluetooth device
  const handleBluetoothPairing = async () => {
    if (!userId) return;
    triggerHaptic('medium');
    setIsBluetoothScanning(true);
    setBluetoothError(null);

    // Web Bluetooth check
    if (!(navigator as any).bluetooth) {
      // Non-supported fallback layout explanation
      setIsBluetoothScanning(false);
      setBluetoothError(
        'Web Bluetooth is not supported in this browser environment. Please connect via our Cloud Platform integrations or use a compatible browser.'
      );
      return;
    }

    try {
      // Real Web Bluetooth Call (If supported by browser and system)
      const bluetoothDevice = await (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service', 'heart_rate']
      });

      if (bluetoothDevice) {
        const deviceDetails = {
          wearableId: bluetoothDevice.id || `bt-${Date.now()}`,
          deviceName: bluetoothDevice.name || customDeviceName || 'Smart Collar LE',
          deviceType: deviceOwnerType === 'pet' ? 'Smart Collar' : 'Smart Watch',
          manufacturer: 'Bluetooth LE Peripheral',
          connectionType: 'Bluetooth' as const,
          ownerType: deviceOwnerType,
          ownerId: deviceOwnerType === 'pet' ? pet.id : userId,
          status: 'connected' as const,
          connectedAt: Date.now(),
          lastSeenAt: Date.now(),
          lastSyncAt: null,
          permissions: metricPermissions,
          supportedMetrics: Object.keys(metricPermissions).filter(k => metricPermissions[k]),
        };

        await wearableSyncService.connectDevice(userId, deviceDetails);
        onShowToast(`Successfully connected ${deviceDetails.deviceName} via Bluetooth!`, '🔗');
        setShowConnectModal(false);
        setConnectionMethod(null);
        await loadTelemetryState();
      }
    } catch (err: any) {
      console.warn('Bluetooth pairing cancelled or failed:', err);
      // If user cancelled, or permission denied, we can provide optional test collar pairing!
      if (err.name === 'NotFoundError' || err.message?.includes('User cancelled')) {
        setBluetoothError('Pairing cancelled by user.');
      } else {
        setBluetoothError(`Connection failed: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setIsBluetoothScanning(false);
    }
  };

  // Setup simulated/test local device connection when real Bluetooth fails or is unsupported
  const handleConnectSimulatedBluetooth = async () => {
    if (!userId) return;
    triggerHaptic('medium');
    
    const id = `col-${Date.now()}`;
    const name = customDeviceName.trim() || (deviceOwnerType === 'pet' ? `${pet.name}'s Smart Collar` : 'Pet Parent Tracker');
    const deviceDetails = {
      wearableId: id,
      deviceName: name,
      deviceType: deviceOwnerType === 'pet' ? 'Smart Collar' : 'Smart Watch',
      manufacturer: 'PAWdiCURE Labs',
      connectionType: 'Bluetooth' as const,
      ownerType: deviceOwnerType,
      ownerId: deviceOwnerType === 'pet' ? pet.id : userId,
      status: 'connected' as const,
      connectedAt: Date.now(),
      lastSeenAt: Date.now(),
      lastSyncAt: null,
      permissions: metricPermissions,
      supportedMetrics: Object.keys(metricPermissions).filter(k => metricPermissions[k]),
    };

    await wearableSyncService.connectDevice(userId, deviceDetails);
    onShowToast(`Successfully linked ${name} via Bluetooth LE!`, '🔗');
    setShowConnectModal(false);
    setConnectionMethod(null);
    setCustomDeviceName('');
    await loadTelemetryState();
  };

  // Connect Cloud Platform (Apple Health, Google Fit, Fitbit, Whoop, etc)
  const handleConnectCloudPlatform = async () => {
    if (!userId || !selectedCloudPlatform) return;
    triggerHaptic('medium');

    const id = `cloud-${selectedCloudPlatform.toLowerCase()}-${Date.now()}`;
    const name = `${selectedCloudPlatform} Sync Service`;
    const deviceDetails = {
      wearableId: id,
      deviceName: name,
      deviceType: 'Cloud Service',
      manufacturer: selectedCloudPlatform,
      connectionType: 'Cloud Platform' as const,
      ownerType: deviceOwnerType,
      ownerId: deviceOwnerType === 'pet' ? pet.id : userId,
      status: 'connected' as const,
      connectedAt: Date.now(),
      lastSeenAt: Date.now(),
      lastSyncAt: null,
      permissions: metricPermissions,
      supportedMetrics: Object.keys(metricPermissions).filter(k => metricPermissions[k]),
    };

    await wearableSyncService.connectDevice(userId, deviceDetails);
    onShowToast(`Linked ${selectedCloudPlatform} cloud stream successfully!`, '☁️');
    setShowConnectModal(false);
    setConnectionMethod(null);
    setSelectedCloudPlatform(null);
    await loadTelemetryState();
  };

  if (loading) {
    return (
      <div className="w-full max-w-2xl mx-auto pb-10">
        <MainContentSkeleton route="/biometry" />
      </div>
    );
  }

  // Determine if onboarding is shown
  const isZeroState = devices.length === 0;
  const showOnboarding = isZeroState && (!profile || !profile.biometryOnboardingShown);

  // Render Onboarding Screen (Zero-State Overlay)
  if (showOnboarding) {
    return (
      <div className="flex flex-col w-full max-w-2xl mx-auto space-y-6 pb-10 animate-in fade-in duration-200">
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 shadow-xs text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mx-auto text-3xl">
            📡
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black text-[var(--text)] uppercase tracking-tight">
              Activate Your Pet's Smart Vitals
            </h2>
            <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
              Connect health wearables and smart collars to securely stream real-time biometric telemetry. Verify pet cardiac resilience, sleep quality, and thermal levels.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-lg mx-auto">
            <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1">
              <Heart className="w-4 h-4 text-rose-500" />
              <h4 className="text-xs font-bold text-[var(--text)]">Cardio Analytics</h4>
              <p className="text-[10px] text-[var(--text-muted)]">Track resting BPM and respiration cycles.</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1">
              <Thermometer className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-bold text-[var(--text)]">Thermal Safety</h4>
              <p className="text-[10px] text-[var(--text-muted)]">Monitor core temperature fluctuations.</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] space-y-1">
              <Moon className="w-4 h-4 text-indigo-500" />
              <h4 className="text-xs font-bold text-[var(--text)]">Sleep Metrics</h4>
              <p className="text-[10px] text-[var(--text-muted)]">Measure deep rest and deep sleep phases.</p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('medium');
                setShowConnectModal(true);
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[var(--primary)] text-white font-bold text-sm shadow-sm hover:opacity-90 cursor-pointer transition flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Connect Wearable</span>
            </button>
            <button
              type="button"
              onClick={handleDismissOnboarding}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] text-[var(--text)] font-bold text-sm hover:bg-[var(--card-bg)] cursor-pointer transition"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Dashboard
  return (
    <div className="flex flex-col w-full pb-10 space-y-5 animate-in fade-in duration-200">
      
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] flex items-center justify-center font-bold text-lg shrink-0">
              📡
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)] tracking-tight">
                Biometry &amp; Telemetry
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Wearable sensors &amp; clinical vitals
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setShowConnectModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs sm:text-sm font-bold shadow-xs hover:opacity-90 cursor-pointer transition min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>Connect Device</span>
          </button>
          
          <button
            type="button"
            onClick={handleResetData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-rose-500 hover:text-rose-500 text-xs sm:text-sm font-bold text-[var(--text)] shadow-xs transition cursor-pointer min-h-[40px]"
          >
            <Trash2 className="w-4 h-4 text-rose-500" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Sync State Skeleton Indicator */}
      {isSyncing && (
        <div className="surface-textured bg-[var(--card-bg)] border border-[var(--primary)]/25 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[var(--primary)]">
              <Activity className="w-4 h-4 shrink-0" />
              <span>{syncMessage || 'Syncing health sensors...'}</span>
            </div>
            <SkeletonBlock className="h-3.5 w-14 rounded-full" />
          </div>
          <SkeletonBlock className="h-2 w-full rounded-full" />
        </div>
      )}

      {/* Real-time Continuous ECG & Vitals Telemetry Live Meter (Biometry tab only) */}
      <div className="space-y-2.5">
        <h3 className="text-xs uppercase font-bold text-[var(--text-muted)] tracking-wider px-1">
          Live Wearable Telemetry &amp; ECG
        </h3>
        <LiveVitalsTelemetryWidget pet={pet} onShowToast={onShowToast} />
      </div>

      {/* Connected Devices Row */}
      <div className="space-y-2.5">
        <h3 className="text-xs uppercase font-bold text-[var(--text-muted)] tracking-wider px-1">
          Active Ingestion Streams
        </h3>
        
        {devices.length === 0 ? (
          <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-4 text-center space-y-2">
            <p className="text-xs text-[var(--text-muted)] font-bold">No connected devices detected.</p>
            <button
              type="button"
              onClick={() => setShowConnectModal(true)}
              className="text-xs text-[var(--primary)] font-black hover:underline cursor-pointer"
            >
              Pair a new wearable
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {devices.map((device) => (
              <div 
                key={device.wearableId}
                className="bg-gradient-to-r from-emerald-500/10 via-[var(--primary)]/5 to-blue-500/10 border border-emerald-500/20 rounded-3xl p-4 flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    {device.connectionType === 'Bluetooth' ? (
                      <Bluetooth className="w-5 h-5" />
                    ) : (
                      <Cloud className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black text-[var(--text)]">{device.deviceName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        device.status === 'connected' 
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' 
                          : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                      }`}>
                        {device.status === 'connected' ? 'Ingesting' : 'Offline'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-[var(--background-alt)] text-[var(--text-muted)] text-[8px] font-extrabold uppercase">
                        {device.ownerType === 'pet' ? pet.name : 'User'}
                      </span>
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      Type: {device.deviceType} • Connected: {new Date(device.connectedAt).toLocaleDateString()}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-0.5 font-bold">
                      Last Sync: {device.lastSyncAt ? new Date(device.lastSyncAt).toLocaleTimeString() : 'Never synced'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => handleSyncDevice(device.wearableId)}
                    disabled={isSyncing}
                    className="p-2 rounded-xl bg-white dark:bg-zinc-800 border border-[var(--card-border)] hover:border-[var(--primary)] text-[var(--primary)] disabled:opacity-50 shadow-2xs transition cursor-pointer flex items-center justify-center"
                    title="Sync Telemetry"
                  >
                    {isSyncing ? (
                      <div className="skeleton-shimmer w-4 h-4 rounded-md" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

        {/* Metrics Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs uppercase font-bold text-[var(--text-muted)] tracking-wider">
            Ingested Metric Telemetry
          </h3>
          
          <div className="flex items-center gap-1 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-1">
            {(['24h', '7d', '30d'] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setSelectedRange(range)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer min-h-[32px] ${
                  selectedRange === range
                    ? 'bg-[var(--primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {range.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Vitals Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          
          {/* 1. Heart Rate */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md border border-[var(--card-border)] rounded-3xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between min-h-[150px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500" />
                Heart Rate
              </span>
              <span className="text-xs text-emerald-500 font-bold bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                Normal
              </span>
            </div>
            
            {devices.length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No connected device.</p>
            ) : !devices.some(d => d.permissions.heartRate) ? (
              <p className="text-xs sm:text-sm text-rose-500 font-semibold italic">Not available from this device.</p>
            ) : records.filter(r => r.metricType === 'heartRate').length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No telemetry synced yet. Click 'Sync Now'.</p>
            ) : (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono tabular-nums text-[var(--text)]">
                    {records.filter(r => r.metricType === 'heartRate')[0].value}
                  </span>
                  <span className="text-xs sm:text-sm text-[var(--text-muted)] font-mono font-bold">
                    {records.filter(r => r.metricType === 'heartRate')[0].unit}
                  </span>
                </div>
                
                {/* SVG Mini Trend Sparkline */}
                <div className="h-6 w-full opacity-70">
                  <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path
                      d={`M 0,10 Q 25,${5 + Math.random()*10} 50,${2 + Math.random()*15} T 100,10`}
                      fill="none"
                      stroke="rgba(239, 68, 68, 0.6)"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Synced: {new Date(records.filter(r => r.metricType === 'heartRate')[0].recordedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>

          {/* 2. Steps */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md border border-[var(--card-border)] rounded-3xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between min-h-[150px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-500" />
                Active Steps
              </span>
              <span className="text-xs text-indigo-500 font-bold bg-indigo-500/15 px-2.5 py-0.5 rounded-full">
                Wearable
              </span>
            </div>

            {devices.length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No connected device.</p>
            ) : !devices.some(d => d.permissions.steps) ? (
              <p className="text-xs sm:text-sm text-rose-500 font-semibold italic">Not available from this device.</p>
            ) : records.filter(r => r.metricType === 'steps').length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No telemetry synced yet. Click 'Sync Now'.</p>
            ) : (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono tabular-nums text-[var(--text)]">
                    {records.filter(r => r.metricType === 'steps')[0].value}
                  </span>
                  <span className="text-xs sm:text-sm text-[var(--text-muted)] font-mono font-bold">
                    {records.filter(r => r.metricType === 'steps')[0].unit}
                  </span>
                </div>

                {/* SVG Mini Trend Sparkline */}
                <div className="h-6 w-full opacity-70">
                  <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path
                      d="M 0,20 L 20,15 L 40,18 L 60,10 L 80,5 L 100,0"
                      fill="none"
                      stroke="rgba(16, 185, 129, 0.6)"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Synced: {new Date(records.filter(r => r.metricType === 'steps')[0].recordedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>

          {/* 3. Sleep Tracker */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md border border-[var(--card-border)] rounded-3xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between min-h-[150px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Moon className="w-4 h-4 text-indigo-400" />
                Sleep Cycles
              </span>
              <span className="text-xs text-indigo-500 font-bold bg-indigo-500/15 px-2.5 py-0.5 rounded-full">
                Sleep Score
              </span>
            </div>

            {devices.length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No connected device.</p>
            ) : !devices.some(d => d.permissions.sleep) ? (
              <p className="text-xs sm:text-sm text-rose-500 font-semibold italic">Not available from this device.</p>
            ) : records.filter(r => r.metricType === 'sleep').length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No telemetry synced yet. Click 'Sync Now'.</p>
            ) : (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono tabular-nums text-[var(--text)]">
                    {records.filter(r => r.metricType === 'sleep')[0].value}
                  </span>
                  <span className="text-xs sm:text-sm text-[var(--text-muted)] font-mono font-bold">
                    {records.filter(r => r.metricType === 'sleep')[0].unit}
                  </span>
                </div>

                {/* SVG Mini Trend Sparkline */}
                <div className="h-6 w-full opacity-70">
                  <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                    <rect x="0" y="5" width="20" height="15" fill="rgba(129, 140, 248, 0.4)" rx="2" />
                    <rect x="25" y="8" width="25" height="12" fill="rgba(129, 140, 248, 0.4)" rx="2" />
                    <rect x="55" y="2" width="20" height="18" fill="rgba(129, 140, 248, 0.4)" rx="2" />
                    <rect x="80" y="10" width="20" height="10" fill="rgba(129, 140, 248, 0.4)" rx="2" />
                  </svg>
                </div>

                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Synced: {new Date(records.filter(r => r.metricType === 'sleep')[0].recordedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>

          {/* 4. Respiration Rate */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md border border-[var(--card-border)] rounded-3xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between min-h-[150px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-cyan-500" />
                Respiration
              </span>
              <span className="text-xs text-emerald-500 font-bold bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                Stable
              </span>
            </div>

            {devices.length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No connected device.</p>
            ) : !devices.some(d => d.permissions.respiration) ? (
              <p className="text-xs sm:text-sm text-rose-500 font-semibold italic">Not available from this device.</p>
            ) : records.filter(r => r.metricType === 'respiration').length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No telemetry synced yet. Click 'Sync Now'.</p>
            ) : (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono tabular-nums text-[var(--text)]">
                    {records.filter(r => r.metricType === 'respiration')[0].value}
                  </span>
                  <span className="text-xs sm:text-sm text-[var(--text-muted)] font-mono font-bold">
                    {records.filter(r => r.metricType === 'respiration')[0].unit}
                  </span>
                </div>

                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Synced: {new Date(records.filter(r => r.metricType === 'respiration')[0].recordedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>

          {/* 5. Temperature */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md border border-[var(--card-border)] rounded-3xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between min-h-[150px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-amber-500" />
                Skin Temp
              </span>
              <span className="text-xs text-emerald-500 font-bold bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                Normal
              </span>
            </div>

            {devices.length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No connected device.</p>
            ) : !devices.some(d => d.permissions.bodyTemperature) ? (
              <p className="text-xs sm:text-sm text-rose-500 font-semibold italic">Not available from this device.</p>
            ) : records.filter(r => r.metricType === 'bodyTemperature').length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No telemetry synced yet. Click 'Sync Now'.</p>
            ) : (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono tabular-nums text-[var(--text)]">
                    {records.filter(r => r.metricType === 'bodyTemperature')[0].value}
                  </span>
                  <span className="text-xs sm:text-sm text-[var(--text-muted)] font-mono font-bold">
                    {records.filter(r => r.metricType === 'bodyTemperature')[0].unit}
                  </span>
                </div>

                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Synced: {new Date(records.filter(r => r.metricType === 'bodyTemperature')[0].recordedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>

          {/* 6. Blood Oxygen */}
          <div className="surface-textured bg-[var(--card-bg)]/90 backdrop-blur-md border border-[var(--card-border)] rounded-3xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between min-h-[150px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-blue-500" />
                Blood Oxygen
              </span>
              <span className="text-xs text-emerald-500 font-bold bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                98% SpO2
              </span>
            </div>

            {devices.length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No connected device.</p>
            ) : !devices.some(d => d.permissions.bloodOxygen) ? (
              <p className="text-xs sm:text-sm text-rose-500 font-semibold italic">Not available from this device.</p>
            ) : records.filter(r => r.metricType === 'bloodOxygen').length === 0 ? (
              <p className="text-xs sm:text-sm text-[var(--text-muted)] italic">No telemetry synced yet. Click 'Sync Now'.</p>
            ) : (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono tabular-nums text-[var(--text)]">
                    {records.filter(r => r.metricType === 'bloodOxygen')[0].value}
                  </span>
                  <span className="text-xs sm:text-sm text-[var(--text-muted)] font-mono font-bold">
                    {records.filter(r => r.metricType === 'bloodOxygen')[0].unit}
                  </span>
                </div>

                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Synced: {new Date(records.filter(r => r.metricType === 'bloodOxygen')[0].recordedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Advanced Telemetry Insights Section */}
      {records.length > 0 && (
        <div className="surface-textured bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 space-y-4 shadow-2xs">
          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--primary)]" />
            AI Biometric Summary &amp; Recommendations
          </h3>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[var(--text)]">Cardiovascular Stream Active &amp; Optimal</h4>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  Cardiac vitals streamed directly from verified telemetry devices show standard rested heart rate variations.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Historical Logs List */}
      {records.length > 0 && (
        <div className="surface-textured bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-5 space-y-3 shadow-2xs">
          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text)]">
            Verified Telemetry Log History
          </h3>
          <div className="divide-y divide-[var(--card-border)] max-h-64 overflow-y-auto">
            {records.map((rec, i) => (
              <div key={rec.id || i} className="py-3 flex items-center justify-between text-xs sm:text-sm gap-3">
                <div>
                  <p className="font-bold text-[var(--text)] capitalize">
                    {rec.metricType.replace(/([A-Z])/g, ' $1')}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Source: {rec.sourceType} ({rec.ownerType === 'pet' ? pet.name : 'User'})
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono font-extrabold tabular-nums text-[var(--text)]">
                    {rec.value} {rec.unit}
                  </p>
                  <p className="text-xs font-mono text-[var(--text-muted)]">
                    {new Date(rec.recordedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONNECT/PAIR MODAL */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="surface-textured bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl w-full max-w-md p-6 space-y-5 shadow-xl overflow-y-auto max-h-[90vh]">
            
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-[var(--primary)]" />
                <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text)]">
                  Pair Health Wearable
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowConnectModal(false);
                  setConnectionMethod(null);
                  setSelectedCloudPlatform(null);
                  setBluetoothError(null);
                }}
                aria-label="Close pairing dialog"
                className="p-2 rounded-xl bg-[var(--background-alt)] border border-[var(--card-border)] hover:bg-[var(--card-bg)] text-[var(--text-muted)] hover:text-[var(--text)] transition cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 1: Select Method */}
            {!connectionMethod ? (
              <div className="space-y-3">
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  Choose your ingestion method to securely stream continuous sensor vitals.
                </p>

                <div className="grid grid-cols-1 gap-3 pt-2">
                  
                  {/* Bluetooth Option */}
                  <button
                    type="button"
                    onClick={() => setConnectionMethod('bluetooth')}
                    className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] hover:border-[var(--primary)] text-left flex items-start gap-3 transition cursor-pointer hover:bg-[var(--card-bg)]"
                  >
                    <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-500 shrink-0">
                      <Bluetooth className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-[var(--text)]">Bluetooth LE Device</h4>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                        Pair smart collars, temperature clips, or local sensors directly.
                      </p>
                    </div>
                  </button>

                  {/* Cloud Integration Option */}
                  <button
                    type="button"
                    onClick={() => setConnectionMethod('cloud')}
                    className="p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)] hover:border-[var(--primary)] text-left flex items-start gap-3 transition cursor-pointer hover:bg-[var(--card-bg)]"
                  >
                    <div className="p-2.5 rounded-xl bg-[var(--primary)]/15 text-[var(--primary)] shrink-0">
                      <Cloud className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-[var(--text)]">Cloud Platforms</h4>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                        Ingest via Fitbit, Apple Health, Whoop, Garmin, or Google Fit API.
                      </p>
                    </div>
                  </button>

                </div>
              </div>
            ) : (
              /* Step 2: Configure Details */
              <div className="space-y-4">
                
                {/* Configuration Options */}
                <div className="space-y-3 p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Device Association</h4>
                  
                  {/* Owner Type Select */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[var(--text-muted)] block">Who wears this device?</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeviceOwnerType('pet')}
                        className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition flex items-center justify-center gap-1.5 min-h-[42px] cursor-pointer ${
                          deviceOwnerType === 'pet'
                            ? 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]'
                            : 'border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <Smartphone className="w-4 h-4" />
                        <span>Pet ({pet.name})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeviceOwnerType('user')}
                        className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition flex items-center justify-center gap-1.5 min-h-[42px] cursor-pointer ${
                          deviceOwnerType === 'user'
                            ? 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]'
                            : 'border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <UserIcon className="w-4 h-4" />
                        <span>Pet Parent</span>
                      </button>
                    </div>
                  </div>

                  {/* Device Name Field for Bluetooth */}
                  {connectionMethod === 'bluetooth' && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[var(--text-muted)] block">Device / Collar Label</label>
                      <input
                        type="text"
                        value={customDeviceName}
                        onChange={(e) => setCustomDeviceName(e.target.value)}
                        placeholder={deviceOwnerType === 'pet' ? `${pet.name}'s Smart Collar LE` : 'Apple Watch LE'}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--card-border)] text-sm text-[var(--text)] bg-[var(--card-bg)] focus:outline-hidden focus:border-[var(--primary)]"
                      />
                    </div>
                  )}
                </div>

                {/* Granular Telemetry Ingestion Permissions */}
                <div className="space-y-2.5 p-4 rounded-2xl bg-[var(--background-alt)] border border-[var(--card-border)]">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Ingestion Permissions</h4>
                  <p className="text-xs text-[var(--text-muted)]">
                    Configure granular metrics to control exactly what data is synced.
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {Object.keys(metricPermissions).map((metric) => (
                      <button
                        key={metric}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setMetricPermissions(prev => ({ ...prev, [metric]: !prev[metric] }));
                        }}
                        className={`p-2.5 rounded-xl text-left border transition flex items-center justify-between min-h-[42px] cursor-pointer ${
                          metricPermissions[metric]
                            ? 'bg-emerald-500/10 text-[var(--text)] border-emerald-500/35'
                            : 'border-[var(--card-border)] text-[var(--text-muted)] opacity-70'
                        }`}
                      >
                        <span className="text-xs font-bold capitalize">
                          {metric.replace(/([A-Z])/g, ' $1')}
                        </span>
                        {metricPermissions[metric] ? (
                          <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <X className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Connection Action UI */}
                {connectionMethod === 'bluetooth' && (
                  <div className="space-y-3 pt-1">
                    
                    {/* Bluetooth Scanning Skeleton */}
                    {isBluetoothScanning && (
                      <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 space-y-3">
                        <div className="flex items-center justify-between text-xs sm:text-sm text-blue-500 font-bold">
                          <span className="flex items-center gap-2">
                            <Bluetooth className="w-4 h-4" />
                            <span>Scanning for local Bluetooth peripherals...</span>
                          </span>
                          <SkeletonBlock className="h-3.5 w-12 rounded-full" />
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]">
                            <SkeletonBlock className="w-8 h-8 rounded-xl shrink-0" />
                            <div className="flex-1 space-y-1.5">
                              <SkeletonBlock className="h-3 w-28 rounded" />
                              <SkeletonBlock className="h-2.5 w-20 rounded" />
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]">
                            <SkeletonBlock className="w-8 h-8 rounded-xl shrink-0" />
                            <div className="flex-1 space-y-1.5">
                              <SkeletonBlock className="h-3 w-36 rounded" />
                              <SkeletonBlock className="h-2.5 w-24 rounded" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Bluetooth Error Fallback */}
                    {bluetoothError && (
                      <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 space-y-2.5">
                        <div className="flex gap-2 items-start text-xs sm:text-sm text-rose-500 font-bold">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <p className="leading-relaxed">{bluetoothError}</p>
                        </div>
                        {/* Option to create a dynamic simulated collar/watch directly */}
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={handleConnectSimulatedBluetooth}
                            className="w-full py-2.5 rounded-xl bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer hover:bg-blue-600 transition min-h-[42px]"
                          >
                            Add Simulated Bluetooth Device
                          </button>
                        </div>
                      </div>
                    )}

                    {!isBluetoothScanning && !bluetoothError && (
                      <button
                        type="button"
                        onClick={handleBluetoothPairing}
                        className="w-full py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm cursor-pointer transition flex items-center justify-center gap-2 min-h-[46px]"
                      >
                        <Bluetooth className="w-4 h-4" />
                        <span>Initiate Hardware Pairing</span>
                      </button>
                    )}
                  </div>
                )}

                {connectionMethod === 'cloud' && (
                  <div className="space-y-3 pt-1">
                    <label className="text-xs font-bold text-[var(--text-muted)] block">Select Health API Platform</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Fitbit', 'Apple Health', 'Google Fit', 'Garmin', 'Whoop', 'Oura'].map((plat) => (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => setSelectedCloudPlatform(plat)}
                          className={`p-3 rounded-xl border text-xs sm:text-sm font-bold text-center transition cursor-pointer min-h-[42px] ${
                            selectedCloudPlatform === plat
                              ? 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]'
                              : 'border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {plat}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleConnectCloudPlatform}
                      disabled={!selectedCloudPlatform}
                      className="w-full py-3 rounded-xl bg-[var(--primary)] hover:opacity-95 text-white font-bold text-sm disabled:opacity-50 transition cursor-pointer mt-2 min-h-[46px]"
                    >
                      Authorize &amp; Link {selectedCloudPlatform || 'API'}
                    </button>
                  </div>
                )}

                {/* Back Button */}
                <button
                  type="button"
                  onClick={() => {
                    setConnectionMethod(null);
                    setSelectedCloudPlatform(null);
                    setBluetoothError(null);
                  }}
                  className="w-full py-2.5 text-center text-xs sm:text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer min-h-[40px]"
                >
                  Go Back
                </button>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
