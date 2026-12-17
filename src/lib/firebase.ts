import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  updateDoc,
  onSnapshot,
  collection,
  query,
  where,
  limit,
  getDocs,
  runTransaction,
} from 'firebase/firestore';
import {
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  sendEmailVerification,
  reload,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithCredential,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { HouseholdData, Pet, UserProfile, BiometryProfile } from '../types';
import { INITIAL_EMPTY_HOUSEHOLD_DATA } from './mockData';
import { safeStorage } from './safeStorage';

// Structured Firestore Operation Types & Error Context
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

// Central routing decision helper
export function determineInitialRoute(user: User | null, profile: UserProfile | null): string {
  if (!user) {
    return '/auth';
  }
  const isCompleted =
    profile?.onboardingCompleted ?? (safeStorage.getItem('pawdicure_onboarding_completed') === 'true');
  if (isCompleted || user.isAnonymous) {
    return '/home';
  }
  return '/onboarding';
}

const LOCAL_STORAGE_KEY_PREFIX = 'PAWdiCURE_SYNCED_HOUSEHOLD_V3';
const LOCAL_REGISTRY_COUNTER_KEY = 'PAWdiCURE_LOCAL_PET_SEQ_V1';

// 1. Initialize Firebase App securely
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 2. Initialize Firestore with specific database ID
const rawDbId =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId.trim() !== ''
    ? firebaseConfig.firestoreDatabaseId.trim()
    : undefined;
const dbId = rawDbId && rawDbId !== '(default)' ? rawDbId : undefined;

export const db = dbId ? getFirestore(app, dbId) : getFirestore(app);

// 3. Initialize Firebase Auth safely
export const auth = getAuth(app);

export function isRateLimitError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error || '')).toLowerCase();
  return (
    msg.includes('resource-exhausted') ||
    msg.includes('too-many-requests') ||
    msg.includes('rate exceeded') ||
    msg.includes('quota') ||
    msg.includes('429')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Boot-time Firestore connectivity validation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

let currentHouseholdId: string = safeStorage.getItem('PAWdiCURE_HOUSEHOLD_ID') || '';

// Sequential Registration Counter Helpers (/registry/counters & /users/{uid})
export async function registerUserInFirebaseRegistry(
  uid: string
): Promise<{ registryNumber: string; userIndex: number }> {
  const localSeq = parseInt(safeStorage.getItem('PAWdiCURE_LOCAL_USER_SEQ_V1') || '0', 10) || 0;
  if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
    const next = localSeq + 1;
    safeStorage.setItem('PAWdiCURE_LOCAL_USER_SEQ_V1', String(next));
    return {
      registryNumber: `USR-${String(next).padStart(4, '0')}`,
      userIndex: next,
    };
  }

  const counterRef = doc(db, 'registry', 'counters');
  const userRef = doc(db, 'users', uid);

  try {
    const assigned = await runTransaction(db, async (tx) => {
      const userSnap = await tx.get(userRef);
      if (userSnap.exists() && userSnap.data()?.registryNumber) {
        const existingNum = String(userSnap.data().registryNumber);
        const parsedIdx = parseInt(existingNum.replace(/\D+/g, ''), 10) || 1;
        return { registryNumber: existingNum, userIndex: parsedIdx };
      }

      const counterSnap = await tx.get(counterRef);
      const currentUsers = counterSnap.exists()
        ? Number(counterSnap.data()?.registeredUsersCount || 0)
        : 0;
      const currentPets = counterSnap.exists()
        ? Number(counterSnap.data()?.registeredPetsCount || 0)
        : 0;
      const nextUser = currentUsers + 1;
      const regNumber = `USR-${String(nextUser).padStart(4, '0')}`;

      tx.set(
        counterRef,
        {
          registeredUsersCount: nextUser,
          registeredPetsCount: currentPets,
          updatedAt: Date.now(),
        },
        { merge: true }
      );

      tx.set(
        userRef,
        {
          registryNumber: regNumber,
          updatedAt: Date.now(),
        },
        { merge: true }
      );

      return { registryNumber: regNumber, userIndex: nextUser };
    });

    return assigned;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      handleFirestoreError(err, OperationType.WRITE, 'registry/counters');
    }
    const next = localSeq + 1;
    safeStorage.setItem('PAWdiCURE_LOCAL_USER_SEQ_V1', String(next));
    return {
      registryNumber: `USR-${String(next).padStart(4, '0')}`,
      userIndex: next,
    };
  }
}

export async function allocateRegisteredCompanionNumber(
  uid?: string,
  existingCountFallback = 0
): Promise<{ applicationNumber: string; registeredPetsCount: number }> {
  const localSeq = Math.max(
    parseInt(safeStorage.getItem(LOCAL_REGISTRY_COUNTER_KEY) || '0', 10) || 0,
    existingCountFallback
  );

  if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
    const nextLocal = localSeq + 1;
    safeStorage.setItem(LOCAL_REGISTRY_COUNTER_KEY, String(nextLocal));
    return {
      applicationNumber: `PAW-${String(nextLocal).padStart(4, '0')}`,
      registeredPetsCount: nextLocal,
    };
  }

  const counterRef = doc(db, 'registry', 'counters');
  const userRef = doc(db, 'users', uid);

  try {
    const result = await runTransaction(db, async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const userSnap = await tx.get(userRef);

      const globalUsers = counterSnap.exists()
        ? Number(counterSnap.data()?.registeredUsersCount || 0)
        : 0;
      const globalPets = counterSnap.exists()
        ? Number(counterSnap.data()?.registeredPetsCount || 0)
        : 0;
      const userPets = userSnap.exists()
        ? Number(userSnap.data()?.registeredPetsCount || 0)
        : 0;

      const nextGlobalPet = globalPets + 1;
      const nextUserPets = userPets + 1;
      const applicationNumber = `PAW-${String(nextGlobalPet).padStart(4, '0')}`;

      tx.set(
        counterRef,
        {
          registeredUsersCount: globalUsers,
          registeredPetsCount: nextGlobalPet,
          updatedAt: Date.now(),
        },
        { merge: true }
      );

      tx.set(
        userRef,
        {
          registeredPetsCount: nextUserPets,
          updatedAt: Date.now(),
        },
        { merge: true }
      );

      return {
        applicationNumber,
        registeredPetsCount: nextUserPets,
      };
    });

    safeStorage.setItem(LOCAL_REGISTRY_COUNTER_KEY, String(result.registeredPetsCount));
    return result;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      handleFirestoreError(err, OperationType.WRITE, 'registry/counters');
    }
    const nextLocal = localSeq + 1;
    safeStorage.setItem(LOCAL_REGISTRY_COUNTER_KEY, String(nextLocal));
    return {
      applicationNumber: `PAW-${String(nextLocal).padStart(4, '0')}`,
      registeredPetsCount: nextLocal,
    };
  }
}

// Error Code Mapper for User-Friendly Authentication Messages
export function mapAuthErrorMessage(error: any): string {
  if (!error) return 'An unexpected error occurred. Please try again.';
  const code = (error.code || '').toLowerCase();
  const fullErrorStr = `${code} ${error.message || ''} ${String(error)}`.toLowerCase();

  if (
    fullErrorStr.includes('auth/unauthorized-domain') ||
    fullErrorStr.includes('unauthorized domain') ||
    fullErrorStr.includes('unauthorized-domain')
  ) {
    const currentDomain = typeof window !== 'undefined' ? window.location.hostname : 'your app domain';
    return `Domain unauthorized: "${currentDomain}" needs to be added to Authorized Domains in Firebase Console. You can also sign in with Email/Password or tap "Instant Entry (Guest Sandbox Mode)".`;
  }
  if (code === 'auth/operation-not-allowed' || fullErrorStr.includes('operation-not-allowed')) {
    return 'This sign-in method is currently disabled. Please sign in with Google or continue as Guest.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found' ||
    fullErrorStr.includes('invalid-credential') ||
    fullErrorStr.includes('wrong-password') ||
    fullErrorStr.includes('user-not-found')
  ) {
    return 'The email or password is incorrect.';
  }
  if (code === 'auth/email-already-in-use' || fullErrorStr.includes('email-already-in-use')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (code === 'auth/weak-password' || fullErrorStr.includes('weak-password')) {
    return 'Please choose a stronger password (at least 6 characters).';
  }
  if (code === 'auth/invalid-email' || fullErrorStr.includes('invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests' || fullErrorStr.includes('too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/user-disabled' || fullErrorStr.includes('user-disabled')) {
    return 'This account has been disabled. Please contact support.';
  }
  if (code === 'auth/expired-action-code' || fullErrorStr.includes('expired-action-code')) {
    return 'This link has expired. Please request a new one.';
  }
  if (code === 'auth/invalid-action-code' || fullErrorStr.includes('invalid-action-code')) {
    return 'This link is invalid or already used. Please request a new one.';
  }
  if (code === 'auth/user-token-expired' || fullErrorStr.includes('user-token-expired')) {
    return 'Your session has expired. Please sign in again.';
  }
  if (code === 'auth/network-request-failed' || fullErrorStr.includes('network-request-failed')) {
    return 'Network problem. Check your connection and try again.';
  }
  if (fullErrorStr.includes('auth/internal-error') || fullErrorStr.includes('internal-error')) {
    return 'Sign-in encountered a temporary restriction. Please try again or use Email/Password.';
  }
  if (fullErrorStr.includes('popup-blocked')) {
    return 'Sign-in popup was blocked by your browser. Please allow popups or use email sign in.';
  }
  if (fullErrorStr.includes('popup-closed-by-user')) {
    return 'Sign-in was cancelled before completion.';
  }

  return 'Authentication failed. Please check your credentials and try again.';
}

export function isCapacitorApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    !!(window as any).Capacitor?.isNativePlatform?.() ||
    !!(window as any).Capacitor ||
    window.location.origin.includes('capacitor://') ||
    (window.location.hostname === 'localhost' && /Android|iPhone|iPad/i.test(navigator.userAgent))
  );
}

export async function loginWithGoogle(): Promise<{
  success: boolean;
  user?: User;
  redirecting?: boolean;
  error?: string;
}> {
  if (isCapacitorApp()) {
    try {
      const CapAuth = (window as any).Capacitor?.Plugins?.FirebaseAuthentication;
      if (CapAuth && typeof CapAuth.signInWithGoogle === 'function') {
        const res = await CapAuth.signInWithGoogle();
        if (res?.credential?.idToken) {
          const credential = GoogleAuthProvider.credential(res.credential.idToken);
          const userCred = await signInWithCredential(auth, credential);
          return { success: true, user: userCred.user };
        }
      }
    } catch (capErr: any) {
      return {
        success: false,
        error: capErr?.message || 'Native Google Sign-In error. Please use Email/Password or Guest mode.',
      };
    }

    return {
      success: false,
      error:
        'In the Android APK, browser redirects are blocked. Please sign in with Email & Password below or tap "Instant Entry (Guest Sandbox Mode)".',
    };
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const isStandalone =
      (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;
    const isInAppBrowser = /FBAN|FBAV|Instagram|LinkedIn|Twitter|MicroMessenger/i.test(navigator.userAgent);

    if ((isStandalone || isInAppBrowser) && window.location.hostname !== 'localhost') {
      try {
        await signInWithRedirect(auth, provider);
        return { success: true, redirecting: true };
      } catch {
        const cred = await signInWithPopup(auth, provider);
        return { success: true, user: cred.user };
      }
    }

    try {
      const cred = await signInWithPopup(auth, provider);
      return { success: true, user: cred.user };
    } catch (popupErr: any) {
      if (
        (popupErr.code === 'auth/popup-blocked' ||
          popupErr.code === 'auth/internal-error' ||
          popupErr.code === 'auth/cancelled-popup-request') &&
        window.location.hostname !== 'localhost'
      ) {
        await signInWithRedirect(auth, provider);
        return { success: true, redirecting: true };
      }
      throw popupErr;
    }
  } catch (err: any) {
    return { success: false, error: mapAuthErrorMessage(err) };
  }
}

export async function handleRedirectResult(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    if (result) {
      return result.user;
    }
  } catch (err) {
    console.error('Redirect result error:', err);
  }
  return null;
}

export async function sendPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return {
      success: true,
      message: 'If an account exists for this email, a password reset link has been sent to your inbox.',
    };
  } catch (err: any) {
    return { success: false, message: mapAuthErrorMessage(err) };
  }
}

export async function sendVerificationEmailToUser(
  user: User
): Promise<{ success: boolean; message: string }> {
  try {
    await sendEmailVerification(user);
    return {
      success: true,
      message: 'Verification email sent! Please check your inbox and spam folder.',
    };
  } catch (err: any) {
    return { success: false, message: mapAuthErrorMessage(err) };
  }
}

export async function reloadAuthUser(user: User): Promise<User> {
  await reload(user);
  return auth.currentUser || user;
}

// User Profile Firestore Operations (/users/{uid})
export async function getUserProfileDoc(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      handleFirestoreError(err, OperationType.GET, path);
    }
    console.warn('Error reading user profile document:', err);
  }
  return null;
}

export async function initializeNewUser(uid: string): Promise<void> {
  const biometryProfile: BiometryProfile = {
    biometryEnabled: false,
    wearableConnected: false,
    biometricDataAvailable: false,
    biometryOnboardingShown: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'biometry', 'profile'), biometryProfile);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/biometry/profile`);
    }
  }

  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists() && snap.data()?.pawPoints === undefined) {
      await updateDoc(userRef, {
        pawPoints: 0,
        registeredPetsCount: snap.data()?.registeredPetsCount ?? 0,
        welcomeBonusClaimed: snap.data()?.welcomeBonusClaimed ?? false,
      });
    }
  } catch (err) {
    console.warn('Failed to verify base states for new user:', err);
  }
}

export async function createUserProfileDoc(
  uid: string,
  profile: Partial<UserProfile>
): Promise<UserProfile> {
  const fullProfile: UserProfile = {
    uid,
    name: profile.name || 'Pet Parent',
    displayName: profile.displayName || profile.name || 'Pet Parent',
    preferredName: profile.preferredName || profile.displayName || profile.name || 'Pet Parent',
    email: profile.email || '',
    phone: profile.phone || '',
    photoURL: profile.photoURL || profile.avatar || '',
    avatar: profile.avatar || '',
    theme: 'light',
    pawPoints: 0,
    registeredPetsCount: 0,
    welcomeBonusClaimed: false,
    onboardingCompleted: profile.onboardingCompleted ?? false,
    onboardingStep: profile.onboardingStep ?? 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastLoginAt: Date.now(),
    notifications: {
      feeding: true,
      medications: true,
      walks: true,
      health: true,
      achievements: true,
    },
    privacy: {
      locationSharing: true,
      cloudSync: true,
      publicProfile: false,
    },
    ...profile,
  };

  try {
    const docRef = doc(db, 'users', uid);
    await setDoc(docRef, fullProfile, { merge: true });
    await initializeNewUser(uid);
    if (!fullProfile.registryNumber) {
      const reg = await registerUserInFirebaseRegistry(uid);
      fullProfile.registryNumber = reg.registryNumber;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
    console.warn('Failed to write user profile to Firestore:', err);
  }

  return fullProfile;
}

export async function updateUserProfileDoc(
  uid: string,
  updates: Partial<UserProfile>
): Promise<boolean> {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Date.now(),
    });
    return true;
  } catch (err) {
    if (isRateLimitError(err)) {
      console.warn('Firestore rate limit hit updating user profile, deferring:', err);
      return false;
    }
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
    try {
      const docRef = doc(db, 'users', uid);
      await setDoc(docRef, { ...updates, updatedAt: Date.now() }, { merge: true });
      return true;
    } catch (e) {
      console.error('Fallback setDoc user profile failed:', e);
      return false;
    }
  }
}

export function initFirebaseAuth(onUserReady?: (user: User) => void) {
  return onAuthStateChanged(auth, (user) => {
    if (user && onUserReady) {
      onUserReady(user);
    }
  });
}

// Load cached data from local storage for a specific UID (strictly clean empty state when absent)
export function getCachedHouseholdData(uid?: string): HouseholdData {
  const key = uid ? `${LOCAL_STORAGE_KEY_PREFIX}_${uid}` : LOCAL_STORAGE_KEY_PREFIX;
  try {
    const raw = safeStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.pets && typeof parsed.pets === 'object') {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading cached data:', e);
  }
  return { ...INITIAL_EMPTY_HOUSEHOLD_DATA };
}

export function cacheHouseholdData(data: HouseholdData, uid?: string) {
  const key = uid ? `${LOCAL_STORAGE_KEY_PREFIX}_${uid}` : LOCAL_STORAGE_KEY_PREFIX;
  try {
    safeStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Local storage cache warning:', e);
  }
}

export function clearUserCachedState(uid?: string) {
  try {
    if (uid) {
      safeStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX}_${uid}`);
      safeStorage.removeItem(`PAWdiCURE_ACTIVE_PET_${uid}`);
    }
    safeStorage.removeItem('PAWdiCURE_HOUSEHOLD_ID');
    safeStorage.removeItem('PAWdiCURE_AUTH_COMPLETED_V1');
    safeStorage.removeItem('PAWdiCURE_USER_NAME');
    safeStorage.removeItem('PAWdiCURE_USER_EMAIL');
  } catch (e) {
    console.warn('Error clearing cached state:', e);
  }
}

// Real-time Firestore synchronizer
export function subscribeToHousehold(
  householdId: string,
  onUpdate: (data: HouseholdData) => void,
  onError?: (err: Error) => void,
  uid?: string
) {
  if (!householdId || typeof householdId !== 'string' || !householdId.trim()) {
    return () => {};
  }
  const cleanId = householdId.trim();
  const effectiveUid = uid || auth.currentUser?.uid;
  currentHouseholdId = cleanId;
  safeStorage.setItem('PAWdiCURE_HOUSEHOLD_ID', cleanId);

  const docRef = doc(db, 'households', cleanId);

  const unsubscribe = onSnapshot(
    docRef,
    (snapshot) => {
      const isFromCache = snapshot.metadata.fromCache;
      if (snapshot.exists()) {
        const remoteData = snapshot.data() as HouseholdData;
        const petKeys = Object.keys(remoteData.pets || {});
        const normalizedRemote: HouseholdData = {
          ...INITIAL_EMPTY_HOUSEHOLD_DATA,
          ...remoteData,
          householdId: remoteData.householdId || cleanId,
          activePetId:
            remoteData.activePetId && remoteData.pets?.[remoteData.activePetId]
              ? remoteData.activePetId
              : petKeys[0] || '',
        };
        cacheHouseholdData(normalizedRemote, effectiveUid);
        onUpdate(normalizedRemote);
      } else if (!isFromCache) {
        const cached = getCachedHouseholdData(effectiveUid);
        const hasCachedPets = Object.keys(cached.pets || {}).length > 0;
        if (hasCachedPets) {
          const restored: HouseholdData = {
            ...cached,
            householdId: cleanId,
            ownerUid: effectiveUid || cached.ownerUid || '',
          };
          setDoc(docRef, restored, { merge: true }).catch((err) => {
            console.warn('Failed to restore cached household to cloud:', err);
          });
          onUpdate(restored);
        } else {
          const initial: HouseholdData = {
            ...INITIAL_EMPTY_HOUSEHOLD_DATA,
            householdId: cleanId,
            ownerUid: effectiveUid || '',
            syncCode: `PAW-${Math.floor(1000 + Math.random() * 9000)}`,
            lastSyncedAt: Date.now(),
          };
          setDoc(docRef, initial, { merge: true }).catch((err) => {
            console.warn('Failed to seed cloud household:', err);
          });
          cacheHouseholdData(initial, effectiveUid);
          onUpdate(initial);
        }
      }
    },
    (error) => {
      console.warn('Firestore real-time subscription note (falling back to local cache):', error);
      if (onError) onError(error);
      onUpdate(getCachedHouseholdData(effectiveUid));
    }
  );

  return unsubscribe;
}

export interface RecoveredAccountState {
  profile: UserProfile;
  householdData: HouseholdData;
  householdId: string;
  onboardingCompleted: boolean;
}

function scoreHouseholdCompleteness(data: HouseholdData): number {
  const petCount = Object.keys(data.pets || {}).length;
  const recordCount =
    (data.feedingHistory?.length || 0) +
    (data.vaccinationHistory?.length || 0) +
    (data.medications?.length || 0) +
    (data.memories?.length || 0) +
    (data.careActivities?.length || 0) +
    (data.reminders?.length || 0);
  return petCount * 10000 + recordCount * 100 + (data.pawPoints || 0) + (data.streakDays || 0);
}

const inFlightAccountRecoveries = new Map<string, Promise<RecoveredAccountState>>();
const recentAccountRecoveries = new Map<string, { result: RecoveredAccountState; expiresAt: number }>();

/**
 * Recovers an existing authenticated user's Firestore profile, household ID, pet IDs,
 * and care progress across /users/{uid}, /users/{uid}/pets, and /households.
 * Only genuinely new users with zero saved pets/progress remain onboardingCompleted=false.
 */
export async function recoverExistingAccountState(
  user: User,
  options?: { isNewSignup?: boolean }
): Promise<RecoveredAccountState> {
  const uid = user.uid;

  if (!options?.isNewSignup) {
    const cached = recentAccountRecoveries.get(uid);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
    const existingPromise = inFlightAccountRecoveries.get(uid);
    if (existingPromise) {
      return existingPromise;
    }
  }

  const recoveryPromise = executeRecoverExistingAccountState(user, options)
    .then((result) => {
      recentAccountRecoveries.set(uid, { result, expiresAt: Date.now() + 5000 });
      return result;
    })
    .finally(() => {
      inFlightAccountRecoveries.delete(uid);
    });

  if (!options?.isNewSignup) {
    inFlightAccountRecoveries.set(uid, recoveryPromise);
  }
  return recoveryPromise;
}

async function executeRecoverExistingAccountState(
  user: User,
  options?: { isNewSignup?: boolean }
): Promise<RecoveredAccountState> {
  const uid = user.uid;
  const defaultHouseholdId = `household-${uid}`;

  // 1. Read user profile doc (/users/{uid})
  let existingProfile = await getUserProfileDoc(uid);

  // 2. Recover any pets stored in /users/{uid}/pets subcollection
  const subcollectionPets: Record<string, Pet> = {};
  try {
    const petsSnap = await getDocs(query(collection(db, 'users', uid, 'pets'), limit(50)));
    petsSnap.forEach((pDoc) => {
      const pData = pDoc.data() as Pet;
      if (pData && (pData.name || pDoc.id)) {
        const petId = pData.id || pDoc.id;
        subcollectionPets[petId] = { ...pData, id: petId };
      }
    });
  } catch (err) {
    console.warn('Subcollection pets recovery note:', err);
  }

  // 3. Collect all candidate households linked to this UID
  const candidateHouseholds: HouseholdData[] = [];
  const seenIds = new Set<string>();

  const tryReadHouseholdById = async (hId?: string) => {
    const clean = (hId || '').trim();
    if (!clean || seenIds.has(clean)) return;
    seenIds.add(clean);
    try {
      const snap = await getDoc(doc(db, 'households', clean));
      if (snap.exists()) {
        const hData = snap.data() as HouseholdData;
        candidateHouseholds.push({ ...hData, householdId: hData.householdId || snap.id });
      }
    } catch (err) {
      console.warn(`Household lookup note for ${clean}:`, err);
    }
  };

  await tryReadHouseholdById(existingProfile?.householdId);
  await tryReadHouseholdById(defaultHouseholdId);

  try {
    const ownedSnap = await getDocs(
      query(collection(db, 'households'), where('ownerUid', '==', uid), limit(5))
    );
    ownedSnap.forEach((hDoc) => {
      if (!seenIds.has(hDoc.id)) {
        seenIds.add(hDoc.id);
        const hData = hDoc.data() as HouseholdData;
        candidateHouseholds.push({ ...hData, householdId: hData.householdId || hDoc.id });
      }
    });
  } catch (err) {
    console.warn('Owned households query note:', err);
  }

  try {
    const memberSnap = await getDocs(
      query(collection(db, 'households'), where('memberUids', 'array-contains', uid), limit(5))
    );
    memberSnap.forEach((hDoc) => {
      if (!seenIds.has(hDoc.id)) {
        seenIds.add(hDoc.id);
        const hData = hDoc.data() as HouseholdData;
        candidateHouseholds.push({ ...hData, householdId: hData.householdId || hDoc.id });
      }
    });
  } catch (err) {
    console.warn('Shared households query note:', err);
  }

  // Pick the richest household document if any exist
  candidateHouseholds.sort((a, b) => {
    const diff = scoreHouseholdCompleteness(b) - scoreHouseholdCompleteness(a);
    if (diff !== 0) return diff;
    return (b.lastSyncedAt || 0) - (a.lastSyncedAt || 0);
  });

  const cachedHousehold = getCachedHouseholdData(uid);
  const bestRemoteHousehold = candidateHouseholds[0];
  const baseHousehold: HouseholdData =
    bestRemoteHousehold ||
    (Object.keys(cachedHousehold.pets || {}).length > 0 ? cachedHousehold : null) || {
      ...INITIAL_EMPTY_HOUSEHOLD_DATA,
      householdId: existingProfile?.householdId || defaultHouseholdId,
      ownerUid: uid,
      syncCode: `PAW-${Math.floor(1000 + Math.random() * 9000)}`,
    };

  const resolvedHouseholdId =
    baseHousehold.householdId || existingProfile?.householdId || defaultHouseholdId;

  // Merge pets from remote household + /users/{uid}/pets subcollection
  const mergedPets: Record<string, Pet> = {
    ...subcollectionPets,
    ...(baseHousehold.pets || {}),
  };

  // Ensure any subcollection pet missing from household map is preserved
  Object.entries(subcollectionPets).forEach(([pId, pObj]) => {
    if (!mergedPets[pId]) {
      mergedPets[pId] = pObj;
    }
  });

  const petIds = Object.keys(mergedPets);
  const savedActivePetId = safeStorage.getItem(`PAWdiCURE_ACTIVE_PET_${uid}`);
  const resolvedActivePetId =
    (savedActivePetId && mergedPets[savedActivePetId] ? savedActivePetId : '') ||
    (baseHousehold.activePetId && mergedPets[baseHousehold.activePetId]
      ? baseHousehold.activePetId
      : '') ||
    petIds[0] ||
    '';

  if (resolvedActivePetId) {
    safeStorage.setItem(`PAWdiCURE_ACTIVE_PET_${uid}`, resolvedActivePetId);
  }

  const resolvedHousehold: HouseholdData = {
    ...INITIAL_EMPTY_HOUSEHOLD_DATA,
    ...baseHousehold,
    householdId: resolvedHouseholdId,
    ownerUid: baseHousehold.ownerUid || uid,
    pets: mergedPets,
    activePetId: resolvedActivePetId,
    pawPoints: Math.max(
      existingProfile?.pawPoints ?? 0,
      baseHousehold.pawPoints ?? 0
    ),
  };

  const hasPets = petIds.length > 0;
  const hasProgress =
    (resolvedHousehold.pawPoints || 0) > 0 ||
    (resolvedHousehold.streakDays || 0) > 0 ||
    (resolvedHousehold.feedingHistory?.length || 0) > 0 ||
    (resolvedHousehold.memories?.length || 0) > 0 ||
    (resolvedHousehold.vaccinationHistory?.length || 0) > 0 ||
    (resolvedHousehold.medications?.length || 0) > 0 ||
    (resolvedHousehold.careActivities?.length || 0) > 0;

  const isCompleted =
    !options?.isNewSignup &&
    Boolean(
      existingProfile?.onboardingCompleted ||
        hasPets ||
        hasProgress ||
        (existingProfile?.registeredPetsCount ?? 0) > 0
    );

  // 4. Create or backfill UserProfile in Firestore
  let resolvedProfile: UserProfile;
  if (!existingProfile) {
    resolvedProfile = await createUserProfileDoc(uid, {
      name: user.displayName || 'Pet Parent',
      displayName: user.displayName || 'Pet Parent',
      preferredName: user.displayName?.split(' ')[0] || 'Pet Parent',
      email: user.email || '',
      photoURL: user.photoURL || '',
      householdId: resolvedHouseholdId,
      registeredPetsCount: petIds.length,
      pawPoints: resolvedHousehold.pawPoints || 0,
      onboardingCompleted: isCompleted,
      onboardingStep: isCompleted ? 3 : 1,
    });
  } else {
    const profilePatch: Partial<UserProfile> = {};
    let hasProfileChanges = false;
    if (!existingProfile.lastLoginAt || Date.now() - existingProfile.lastLoginAt > 5 * 60 * 1000) {
      profilePatch.lastLoginAt = Date.now();
      hasProfileChanges = true;
    }
    if (!existingProfile.email && user.email) {
      profilePatch.email = user.email;
      hasProfileChanges = true;
    }
    if (existingProfile.householdId !== resolvedHouseholdId) {
      profilePatch.householdId = resolvedHouseholdId;
      hasProfileChanges = true;
    }
    if (isCompleted && !existingProfile.onboardingCompleted) {
      profilePatch.onboardingCompleted = true;
      profilePatch.onboardingStep = 3;
      hasProfileChanges = true;
    }
    if (petIds.length > (existingProfile.registeredPetsCount ?? 0)) {
      profilePatch.registeredPetsCount = petIds.length;
      hasProfileChanges = true;
    }
    if (!existingProfile.registryNumber) {
      try {
        const reg = await registerUserInFirebaseRegistry(uid);
        profilePatch.registryNumber = reg.registryNumber;
        hasProfileChanges = true;
      } catch {
        // non-fatal
      }
    }
    if (hasProfileChanges) {
      await updateUserProfileDoc(uid, profilePatch);
    }
    resolvedProfile = {
      ...existingProfile,
      ...profilePatch,
    };
  }

  // If subcollection pets enriched the household map, persist merged household back safely
  if (
    hasPets &&
    Object.keys(subcollectionPets).some((id) => !bestRemoteHousehold?.pets?.[id])
  ) {
    await syncHouseholdToCloud(resolvedHousehold, uid).catch(() => {});
  }

  currentHouseholdId = resolvedHouseholdId;
  safeStorage.setItem('PAWdiCURE_HOUSEHOLD_ID', resolvedHouseholdId);
  cacheHouseholdData(resolvedHousehold, uid);

  return {
    profile: resolvedProfile,
    householdData: resolvedHousehold,
    householdId: resolvedHouseholdId,
    onboardingCompleted: isCompleted,
  };
}

// Push local changes to Firestore Cloud & localStorage
export async function syncHouseholdToCloud(data: HouseholdData, uid?: string): Promise<boolean> {
  const effectiveUid = uid || data.ownerUid || auth.currentUser?.uid || '';
  const updatedData: HouseholdData = {
    ...data,
    ownerUid: effectiveUid || data.ownerUid,
    pawPoints: Math.max(0, Math.round(data.pawPoints || 0)),
    streakDays: Math.max(0, Math.round(data.streakDays || 0)),
    lastSyncedAt: Date.now(),
  };

  cacheHouseholdData(updatedData, effectiveUid || undefined);

  try {
    const targetId = (updatedData.householdId || currentHouseholdId || '').trim();
    if (!targetId) {
      return false;
    }
    const docRef = doc(db, 'households', targetId);
    await setDoc(docRef, updatedData, { merge: true });
    return true;
  } catch (err) {
    if (isRateLimitError(err)) {
      console.warn('Cloud Firestore rate limit reached, relying on local cache temporarily:', err);
      return false;
    }
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission')) {
      handleFirestoreError(err, OperationType.WRITE, `households/${updatedData.householdId}`);
    }
    console.warn('Sync to Cloud Firestore pending or offline:', err);
    return false;
  }
}

export async function connectBySyncCode(
  syncCode: string
): Promise<{ success: boolean; data?: HouseholdData; message: string }> {
  const cleanCode = syncCode.trim().toUpperCase();
  const uid = auth.currentUser?.uid;

  try {
    const q = uid
      ? query(
          collection(db, 'households'),
          where('ownerUid', '==', uid),
          where('syncCode', '==', cleanCode)
        )
      : query(collection(db, 'households'), where('syncCode', '==', cleanCode));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const docSnap = snap.docs[0];
      const data = docSnap.data() as HouseholdData;
      currentHouseholdId = docSnap.id;
      safeStorage.setItem('PAWdiCURE_HOUSEHOLD_ID', docSnap.id);
      cacheHouseholdData(data, uid);
      return { success: true, data, message: `Connected to household: ${data.syncCode}!` };
    }
  } catch (err) {
    console.warn('Sync code lookup failed, trying local fallback:', err);
  }

  const local = getCachedHouseholdData(uid);
  if (local.syncCode && local.syncCode.toUpperCase() === cleanCode) {
    return { success: true, data: local, message: `Connected locally to ${cleanCode}` };
  }

  return { success: false, message: `No household found with code "${cleanCode}". Please verify code.` };
}

export function getCurrentHouseholdId() {
  return currentHouseholdId;
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
