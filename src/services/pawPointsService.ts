import { db, auth, OperationType, handleFirestoreError } from '../lib/firebase';
import {
  doc,
  collection,
  runTransaction,
  query,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
} from 'firebase/firestore';
import { getPointsForActivity } from '../data/pointRules';

export interface PawPointTransaction {
  transactionId: string;
  userId: string;
  type: 'EARN' | 'SPEND';
  source: string;
  sourceRecordId: string;
  points: number;
  balanceAfter: number;
  description: string;
  createdAt: number;
  dateKey: string;
}

export interface AwardPointsResult {
  success: boolean;
  pointsAwarded: number;
  balance: number;
  code?: string;
  message?: string;
  error?: string;
}

export interface RedeemResult {
  success: boolean;
  code?: string;
  balance?: number;
  error?: string;
}

const LOCAL_STORAGE_TX_KEY = 'PAWdiCURE_LOCAL_POINT_TXS';

function getLocalTransactions(userId: string): PawPointTransaction[] {
  try {
    const raw = localStorage.getItem(`${LOCAL_STORAGE_TX_KEY}_${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore storage parse failure
  }
  return [];
}

function saveLocalTransaction(userId: string, tx: PawPointTransaction) {
  try {
    const existing = getLocalTransactions(userId);
    const updated = [tx, ...existing.filter((t) => t.transactionId !== tx.transactionId)].slice(0, 100);
    localStorage.setItem(`${LOCAL_STORAGE_TX_KEY}_${userId}`, JSON.stringify(updated));
  } catch (e) {
    console.warn('Local transaction storage error:', e);
  }
}

export const pawPointsService = {
  /**
   * Award points with Firestore transaction atomicity & idempotency.
   * Starts at 0 and increases strictly by registered rule values, persisted to Firebase.
   */
  async awardPoints(
    userId: string,
    activityType: string,
    sourceRecordId: string,
    description?: string
  ): Promise<AwardPointsResult> {
    if (!userId || !activityType || !sourceRecordId) {
      return { success: false, pointsAwarded: 0, balance: 0, error: 'Missing required parameters' };
    }

    const normalizedType = activityType.toUpperCase().trim();
    const points = Math.max(1, Math.round(getPointsForActivity(normalizedType)));
    const todayDateKey = new Date().toISOString().slice(0, 10);

    const sanitizedRecordId = sourceRecordId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
    const transactionId = `tx_${normalizedType}_${sanitizedRecordId}`.slice(0, 128);

    const isFirebaseSession = Boolean(auth.currentUser && auth.currentUser.uid === userId);

    if (isFirebaseSession) {
      const userRef = doc(db, 'users', userId);
      const txRef = doc(db, 'users', userId, 'pawPointTransactions', transactionId);

      try {
        let updatedBalance = 0;
        let alreadyAwarded = false;

        await runTransaction(db, async (transaction) => {
          const txDoc = await transaction.get(txRef);
          const userDoc = await transaction.get(userRef);
          const currentPoints = userDoc.exists() ? Math.max(0, Math.round(Number(userDoc.data()?.pawPoints || 0))) : 0;

          if (txDoc.exists()) {
            alreadyAwarded = true;
            updatedBalance = currentPoints;
            return;
          }

          updatedBalance = currentPoints + points;

          transaction.set(
            userRef,
            {
              uid: userId,
              pawPoints: updatedBalance,
              updatedAt: Date.now(),
            },
            { merge: true }
          );

          const txRecord: PawPointTransaction = {
            transactionId,
            userId,
            type: 'EARN',
            source: normalizedType,
            sourceRecordId,
            points,
            balanceAfter: updatedBalance,
            description: (description || `Completed ${normalizedType.toLowerCase()} activity`).slice(0, 300),
            createdAt: Date.now(),
            dateKey: todayDateKey,
          };

          transaction.set(txRef, txRecord);
        });

        if (alreadyAwarded) {
          return {
            success: false,
            code: 'ALREADY_AWARDED',
            pointsAwarded: 0,
            balance: updatedBalance,
            message: 'Points have already been awarded for this activity.',
          };
        }

        saveLocalTransaction(userId, {
          transactionId,
          userId,
          type: 'EARN',
          source: normalizedType,
          sourceRecordId,
          points,
          balanceAfter: updatedBalance,
          description: (description || `Completed ${normalizedType.toLowerCase()} activity`).slice(0, 300),
          createdAt: Date.now(),
          dateKey: todayDateKey,
        });

        return {
          success: true,
          pointsAwarded: points,
          balance: updatedBalance,
        };
      } catch (firestoreErr: any) {
        const msg = firestoreErr instanceof Error ? firestoreErr.message : String(firestoreErr);
        if (msg.toLowerCase().includes('permission')) {
          handleFirestoreError(firestoreErr, OperationType.WRITE, `users/${userId}/pawPointTransactions/${transactionId}`);
        }
        console.warn('Firestore awardPoints offline/deferred, recording cleanly in local queue:', firestoreErr?.message);
      }
    }

    // Local guest/offline fallback starting cleanly from registered balance (0 if none)
    const existingTxs = getLocalTransactions(userId);
    const isDupe = existingTxs.some((t) => t.transactionId === transactionId);
    const currentLocalBalance = existingTxs.length > 0 ? existingTxs[0].balanceAfter : 0;

    if (isDupe) {
      return { success: false, code: 'ALREADY_AWARDED', pointsAwarded: 0, balance: currentLocalBalance };
    }

    const nextBalance = currentLocalBalance + points;
    const txRecord: PawPointTransaction = {
      transactionId,
      userId,
      type: 'EARN',
      source: normalizedType,
      sourceRecordId,
      points,
      balanceAfter: nextBalance,
      description: (description || `Completed ${normalizedType.toLowerCase()}`).slice(0, 300),
      createdAt: Date.now(),
      dateKey: todayDateKey,
    };
    saveLocalTransaction(userId, txRecord);

    return { success: true, pointsAwarded: points, balance: nextBalance };
  },

  /**
   * Redeem reward with atomic deduction and unique code generation
   */
  async redeemReward(
    userId: string,
    rewardId: string,
    title: string,
    pointsSpent: number
  ): Promise<RedeemResult> {
    const cleanCost = Math.max(0, Math.round(pointsSpent));
    if (!userId || !rewardId || cleanCost <= 0) {
      return { success: false, error: 'Missing required redemption parameters' };
    }

    const redemptionId = `red_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const redemptionCode = `PAW-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const todayDateKey = new Date().toISOString().slice(0, 10);

    const isFirebaseSession = Boolean(auth.currentUser && auth.currentUser.uid === userId);

    if (isFirebaseSession) {
      const userRef = doc(db, 'users', userId);
      const txRef = doc(db, 'users', userId, 'pawPointTransactions', redemptionId);

      try {
        let finalBalance = 0;

        await runTransaction(db, async (transaction) => {
          const userDoc = await transaction.get(userRef);
          const currentPoints = userDoc.exists() ? Math.max(0, Math.round(Number(userDoc.data()?.pawPoints || 0))) : 0;

          if (currentPoints < cleanCost) {
            throw new Error('INSUFFICIENT_FUNDS');
          }

          finalBalance = currentPoints - cleanCost;

          transaction.set(
            userRef,
            {
              uid: userId,
              pawPoints: finalBalance,
              updatedAt: Date.now(),
            },
            { merge: true }
          );

          const txRecord: PawPointTransaction = {
            transactionId: redemptionId,
            userId,
            type: 'SPEND',
            source: 'REWARD_REDEMPTION',
            sourceRecordId: rewardId,
            points: -cleanCost,
            balanceAfter: finalBalance,
            description: `Redeemed: ${title} (${redemptionCode})`.slice(0, 300),
            createdAt: Date.now(),
            dateKey: todayDateKey,
          };

          transaction.set(txRef, txRecord);
        });

        saveLocalTransaction(userId, {
          transactionId: redemptionId,
          userId,
          type: 'SPEND',
          source: 'REWARD_REDEMPTION',
          sourceRecordId: rewardId,
          points: -cleanCost,
          balanceAfter: finalBalance,
          description: `Redeemed: ${title} (${redemptionCode})`.slice(0, 300),
          createdAt: Date.now(),
          dateKey: todayDateKey,
        });

        return { success: true, code: redemptionCode, balance: finalBalance };
      } catch (err: any) {
        if (err.message === 'INSUFFICIENT_FUNDS') {
          return { success: false, error: 'Not enough Paw Points in your balance' };
        }
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes('permission')) {
          handleFirestoreError(err, OperationType.WRITE, `users/${userId}/pawPointTransactions/${redemptionId}`);
        }
        return { success: false, error: err.message || 'Failed to complete reward redemption' };
      }
    }

    // Guest / offline clean fallback
    const existingTxs = getLocalTransactions(userId);
    const currentLocalBalance = existingTxs.length > 0 ? existingTxs[0].balanceAfter : 0;
    if (currentLocalBalance < cleanCost) {
      return { success: false, error: 'Not enough Paw Points in your balance' };
    }
    const finalBalance = currentLocalBalance - cleanCost;
    saveLocalTransaction(userId, {
      transactionId: redemptionId,
      userId,
      type: 'SPEND',
      source: 'REWARD_REDEMPTION',
      sourceRecordId: rewardId,
      points: -cleanCost,
      balanceAfter: finalBalance,
      description: `Redeemed: ${title} (${redemptionCode})`.slice(0, 300),
      createdAt: Date.now(),
      dateKey: todayDateKey,
    });
    return { success: true, code: redemptionCode, balance: finalBalance };
  },

  /**
   * Fetch real point transactions ordered chronologically (newest first)
   */
  async getTransactions(userId: string): Promise<PawPointTransaction[]> {
    if (!userId) return [];

    if (auth.currentUser && auth.currentUser.uid === userId) {
      try {
        const txsRef = collection(db, 'users', userId, 'pawPointTransactions');
        const q = query(txsRef, orderBy('createdAt', 'desc'), limit(50));
        const snap = await getDocs(q);
        return snap.docs.map((d) => d.data() as PawPointTransaction);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes('permission')) {
          handleFirestoreError(err, OperationType.LIST, `users/${userId}/pawPointTransactions`);
        }
        console.warn('Could not read transactions from Firestore, using local cache:', err);
      }
    }

    return getLocalTransactions(userId);
  },

  /**
   * Real-time listener for Firestore point transactions (returns [] when user has 0 transactions)
   */
  subscribeTransactions(
    userId: string,
    onUpdate: (txs: PawPointTransaction[]) => void,
    onError?: (err: any) => void
  ): () => void {
    if (!userId) {
      onUpdate([]);
      return () => {};
    }

    if (!auth.currentUser || auth.currentUser.uid !== userId) {
      onUpdate(getLocalTransactions(userId));
      return () => {};
    }

    try {
      const txsRef = collection(db, 'users', userId, 'pawPointTransactions');
      const q = query(txsRef, orderBy('createdAt', 'desc'), limit(50));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const docs = snapshot.docs.map((d) => d.data() as PawPointTransaction);
          onUpdate(docs);
        },
        (error) => {
          console.warn('Firestore transaction snapshot error:', error);
          if (onError) onError(error);
          onUpdate(getLocalTransactions(userId));
        }
      );

      return unsubscribe;
    } catch (err) {
      console.warn('Could not setup Firestore onSnapshot listener:', err);
      onUpdate(getLocalTransactions(userId));
      return () => {};
    }
  },
};
