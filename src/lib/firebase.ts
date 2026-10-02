import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  query,
  where,
  getDocs,
  Firestore,
} from 'firebase/firestore';
import {
  getAuth,
  signInAnonymously,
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
import { HouseholdData, UserProfile, BiometryProfile } from '../types';
import { INITIAL_HOUSEHOLD_DATA, INITIAL_EMPTY_HOUSEHOLD_DATA } from './mockData';
import { safeStorage } from './safeStorage';

// Central routing decision helper
export function determineInitialRoute(user: User | null, profile: UserProfile | null): string {
  if (!user) {
    return '/auth';
  }
  // If user is anonymous or has onboarding marked or cached, go straight to home
  const isCompleted = profile?.onboardingCompleted ?? (safeStorage.getItem('pawdicure_onboarding_completed') === 'true');
  if (isCompleted || user.isAnonymous) {
    return '/home';
  }
  // Default to /home for existing sessions so returning users are not blocked
  return '/home';
}

const LOCAL_STORAGE_KEY_PREFIX = 'PAWdiCURE_SYNCED_HOUSEHOLD_V3';

// 1. Initialize Firebase App securely
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// 2. Initialize Firestore with specific database ID
const rawDbId = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId.trim() !== "" 
  ? firebaseConfig.firestoreDatabaseId.trim() 
  : undefined;
const dbId = (rawDbId && rawDbId !== "(default)") ? rawDbId : undefined;

export const db = dbId ? getFirestore(app, dbId) : getFirestore(app);

// 3. Initialize Firebase Auth safely
export const auth = getAuth(app);

// Keep track of current user and sync connection
let currentUser: User | null = null;
let currentHouseholdId: string =
  safeStorage.getItem('PAWdiCURE_HOUSEHOLD_ID') || 'household-milo-sarah';

// Error Code Mapper for User-Friendly Authentication Messages
export function mapAuthErrorMessage(error: any): string {
  if (!error) return 'An unexpected error occurred. Please try again.';
  const code = (error.code || '').toLowerCase();
  const fullErrorStr = `${code} ${error.message || ''} ${String(error)}`.toLowerCase();

  // 1. Domain and Configuration
  if (fullErrorStr.includes('auth/unauthorized-domain') || fullErrorStr.includes('unauthorized domain') || fullErrorStr.includes('unauthorized-domain')) {
    const currentDomain = typeof window !== 'undefined' ? window.location.hostname : 'your app domain';
    return `Domain unauthorized: "${currentDomain}" needs to be added to Authorized Domains in Firebase Console. You can also sign in with Email/Password or tap "Instant Entry (Guest Sandbox Mode)".`;
  }
  if (code === 'auth/operation-not-allowed' || fullErrorStr.includes('operation-not-allowed')) {
    return 'This sign-in method is currently disabled. Please sign in with Google or continue as Guest.';
  }

  // 2. Credentials & Accounts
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

  // 3. Security, Throttling, & Session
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

  // 4. Network & Internal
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

// Google Sign-In helper
export async function loginWithGoogle(): Promise<{ success: boolean; user?: User; redirecting?: boolean; error?: string }> {
  // Check if running inside Capacitor Android native app
  if (isCapacitorApp()) {
    console.log('Running inside native Capacitor environment...');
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
      console.warn('Capacitor native auth failed:', capErr);
      return { 
        success: false, 
        error: capErr?.message || 'Native Google Sign-In error. Please use Email/Password or Guest mode.' 
      };
    }

    // If native plugin is not loaded, DO NOT call signInWithRedirect
    // Calling signInWithRedirect from localhost inside a WebView causes Firebase's "The requested action is invalid" error page.
    return {
      success: false,
      error: 'In the Android APK, browser redirects are blocked. Please sign in with Email & Password below or tap "Instant Entry (Guest Sandbox Mode)".'
    };
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  
  try {
    const isStandalone = (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;
    const isInAppBrowser = /FBAN|FBAV|Instagram|LinkedIn|Twitter|MicroMessenger/i.test(navigator.userAgent);

    console.log('Login attempt environment:', { isStandalone, isInAppBrowser });

    // On standalone web PWA (hosted on web domain, NOT Capacitor localhost)
    if ((isStandalone || isInAppBrowser) && window.location.hostname !== 'localhost') {
      try {
        console.log('Standalone/In-App mode: using signInWithRedirect...');
        await signInWithRedirect(auth, provider);
        return { success: true, redirecting: true };
      } catch (redirectErr: any) {
        console.warn('signInWithRedirect failed, trying popup fallback:', redirectErr);
        const cred = await signInWithPopup(auth, provider);
        return { success: true, user: cred.user };
      }
    }

    // Default flow: Try popup first for seamless experience
    try {
      console.log('Standard browser: attempting signInWithPopup...');
      const cred = await signInWithPopup(auth, provider);
      return { success: true, user: cred.user };
    } catch (popupErr: any) {
      console.warn('Popup attempt failed:', popupErr.code, popupErr.message);
      // If popup was blocked or failed due to mobile restriction, and on authorized web domain
      if (
        (popupErr.code === 'auth/popup-blocked' ||
        popupErr.code === 'auth/internal-error' ||
        popupErr.code === 'auth/cancelled-popup-request') &&
        window.location.hostname !== 'localhost'
      ) {
        console.log('Falling back to signInWithRedirect...');
        await signInWithRedirect(auth, provider);
        return { success: true, redirecting: true };
      }
      throw popupErr;
    }
  } catch (err: any) {
    console.error('Full Firebase Auth Error:', err);
    return { success: false, error: mapAuthErrorMessage(err) };
  }
}

// Handle Redirect Result (Call this in your App initialization)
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

// Password Reset helper with generic response to prevent account enumeration
export async function sendPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { success: true, message: 'If an account exists for this email, a password reset link has been sent to your inbox.' };
  } catch (err: any) {
    return { success: false, message: mapAuthErrorMessage(err) };
  }
}

// Send Email Verification with friendly status
export async function sendVerificationEmailToUser(user: User): Promise<{ success: boolean; message: string }> {
  try {
    await sendEmailVerification(user);
    return { success: true, message: 'Verification email sent! Please check your inbox and spam folder.' };
  } catch (err: any) {
    return { success: false, message: mapAuthErrorMessage(err) };
  }
}

// Reload current auth user to get fresh emailVerified status
export async function reloadAuthUser(user: User): Promise<User> {
  await reload(user);
  return auth.currentUser || user;
}

// User Profile Firestore Operations (/users/{uid})
export async function getUserProfileDoc(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, 'users', uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
  } catch (err) {
    console.warn('Error reading user profile document:', err);
  }
  return null;
}

export async function initializeNewUser(uid: string): Promise<void> {
  // 1. Initialize Biometry Profile (Zero State)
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
    console.warn('Failed to initialize biometry profile for new user:', err);
  }

  // 2. Initialize other base states (Paw Points, etc.) as zero if they don't exist
  // Note: pawPoints should ideally be set in createUserProfileDoc to avoid permission issues
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists() && !snap.data().pawPoints) {
      await updateDoc(userRef, {
          pawPoints: 0,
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
    
    // Call new user initialization
    await initializeNewUser(uid);
    
  } catch (err) {
    console.warn('Failed to write user profile to Firestore:', err);
  }

  return fullProfile;
}


export async function updateUserProfileDoc(
  uid: string,
  updates: Partial<UserProfile>
): Promise<boolean> {
  try {
    const docRef = doc(db, 'users', uid);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Date.now(),
    });
    return true;
  } catch (err) {
    console.warn('Failed to update user profile in Firestore:', err);
    // Fallback setDoc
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

// Authenticate anonymously or track auth state
export function initFirebaseAuth(onUserReady?: (user: User) => void) {
  return onAuthStateChanged(auth, (user) => {
    currentUser = user;
    if (user) {
      if (onUserReady) onUserReady(user);
    }
  });
}

// Load cached data from local storage for a specific UID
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
  return { ...INITIAL_HOUSEHOLD_DATA };
}

// Save data locally for a specific UID
export function cacheHouseholdData(data: HouseholdData, uid?: string) {
  const key = uid ? `${LOCAL_STORAGE_KEY_PREFIX}_${uid}` : LOCAL_STORAGE_KEY_PREFIX;
  try {
    safeStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('Local storage cache warning:', e);
  }
}

// Clear local cache for a UID on logout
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
  onError?: (err: Error) => void
) {
  if (!householdId || typeof householdId !== 'string' || !householdId.trim()) {
    console.warn('subscribeToHousehold skipped due to empty householdId:', householdId);
    return () => {};
  }
  const cleanId = householdId.trim();
  currentHouseholdId = cleanId;
  safeStorage.setItem('PAWdiCURE_HOUSEHOLD_ID', cleanId);

  const docRef = doc(db, 'households', cleanId);

  // Real-time sync listener across all devices
  const unsubscribe = onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const remoteData = snapshot.data() as HouseholdData;
        cacheHouseholdData(remoteData);
        onUpdate(remoteData);
      } else {
        // Document doesn't exist yet on Cloud Firestore, initialize clean empty structure
        const initial: HouseholdData = {
          ...INITIAL_EMPTY_HOUSEHOLD_DATA,
          householdId: cleanId,
          syncCode: `PAW-${Math.floor(1000 + Math.random() * 9000)}`,
          lastSyncedAt: Date.now(),
        };
        setDoc(docRef, initial).catch((err) => {
          console.warn('Failed to seed cloud household:', err);
        });
        cacheHouseholdData(initial);
        onUpdate(initial);
      }
    },
    (error) => {
      console.warn('Firestore real-time subscription note (falling back to local cache):', error);
      if (onError) onError(error);
      onUpdate(getCachedHouseholdData());
    }
  );

  return unsubscribe;
}

// Push local changes to Firestore Cloud & localStorage
export async function syncHouseholdToCloud(data: HouseholdData, uid?: string): Promise<boolean> {
  const updatedData: HouseholdData = {
    ...data,
    lastSyncedAt: Date.now(),
  };

  cacheHouseholdData(updatedData, uid);

  try {
    const targetId = (updatedData.householdId || currentHouseholdId || '').trim();
    if (!targetId) {
      console.warn('syncHouseholdToCloud skipped: empty targetId');
      return false;
    }
    const docRef = doc(db, 'households', targetId);
    await setDoc(docRef, updatedData, { merge: true });
    return true;
  } catch (err) {
    console.warn('Sync to Cloud Firestore pending or offline:', err);
    return false;
  }
}

// Device Pairing & Multi-device Sync Code:
export async function connectBySyncCode(
  syncCode: string
): Promise<{ success: boolean; data?: HouseholdData; message: string }> {
  const cleanCode = syncCode.trim().toUpperCase();

  try {
    // Look up household document with this sync code
    const q = query(
      collection(db, 'households'),
      where('syncCode', '==', cleanCode)
    );
    const snap = await getDocs(q);

    if (!snap.empty) {
      const docSnap = snap.docs[0];
      const data = docSnap.data() as HouseholdData;
      currentHouseholdId = docSnap.id;
      safeStorage.setItem('PAWdiCURE_HOUSEHOLD_ID', docSnap.id);
      cacheHouseholdData(data);
      return { success: true, data, message: `Connected to household: ${data.syncCode}!` };
    }
  } catch (err) {
    console.warn('Sync code lookup failed, trying local fallback:', err);
  }

  // Fallback: If matching the current code locally
  const local = getCachedHouseholdData();
  if (local.syncCode.toUpperCase() === cleanCode) {
    return { success: true, data: local, message: `Connected locally to ${cleanCode}` };
  }

  return { success: false, message: `No household found with code "${cleanCode}". Please verify code.` };
}

export function getCurrentHouseholdId() {
  return currentHouseholdId;
}
