// src/db/users.ts
import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { petRecords, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getPetRecordsForUid(uid: string) {
  try {
    return await db
      .select({
        id: petRecords.id,
        petName: petRecords.petName,
        recordType: petRecords.recordType,
        data: petRecords.data,
        date: petRecords.date,
        createdAt: petRecords.createdAt,
      })
      .from(petRecords)
      .innerJoin(users, eq(petRecords.userId, users.id))
      .where(eq(users.uid, uid));
  } catch (error) {
    console.error('Database query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createPetRecord(uid: string, email: string, petName: string, recordType: string, data: string, date: string) {
  try {
    const user = await getOrCreateUser(uid, email);
    const result = await db
      .insert(petRecords)
      .values({
        userId: user.id,
        petName,
        recordType,
        data,
        date,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Insert pet record failed:', error);
    throw new Error('Failed to save pet record.', { cause: error });
  }
}
