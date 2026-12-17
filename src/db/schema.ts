// src/db/schema.ts
import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const petRecords = pgTable('pet_records', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  petName: text('pet_name').notNull(),
  recordType: text('record_type').notNull(),
  data: text('data').notNull(),
  date: text('date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  petRecords: many(petRecords),
}));

export const petRecordsRelations = relations(petRecords, ({ one }) => ({
  author: one(users, {
    fields: [petRecords.userId],
    references: [users.id],
  }),
}));
