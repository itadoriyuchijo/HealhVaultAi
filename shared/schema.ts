import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Import Auth and Chat models to aggregate them
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// Medications
export const medications = pgTable("medications", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id), // Auth uses string IDs (uuid)
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(), // e.g., "Daily", "Twice a day"
  time: text("time"), // e.g. "08:00"
  takenToday: boolean("taken_today").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  createdAt: true,
  takenToday: true
});

// Symptoms
export const symptoms = pgTable("symptoms", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  description: text("description").notNull(),
  severity: integer("severity").notNull(), // 1-10
  date: timestamp("date").defaultNow(),
  notes: text("notes"),
  aiAnalysis: text("ai_analysis"), // AI insights
});

export const insertSymptomSchema = createInsertSchema(symptoms).omit({
  id: true,
  date: true,
  aiAnalysis: true
});

// Lab Results
export const labResults = pgTable("lab_results", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  testName: text("test_name").notNull(),
  value: text("value").notNull(),
  unit: text("unit"),
  date: timestamp("date").defaultNow(),
  referenceRange: text("reference_range"),
  aiInterpretation: text("ai_interpretation"),
  status: text("status").default("pending"), // pending, normal, abnormal
});

export const insertLabResultSchema = createInsertSchema(labResults).omit({
  id: true,
  date: true,
  aiInterpretation: true,
  status: true
});

// Vitals (Health Trends)
export const vitals = pgTable("vitals", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'Blood Pressure', 'Heart Rate', 'Weight', 'Glucose'
  value: text("value").notNull(), // Store as text to handle "120/80"
  unit: text("unit").notNull(),
  date: timestamp("date").defaultNow(),
});

export const insertVitalSchema = createInsertSchema(vitals).omit({
  id: true,
  date: true
});

// Types
export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;

export type Symptom = typeof symptoms.$inferSelect;
export type InsertSymptom = z.infer<typeof insertSymptomSchema>;

export type LabResult = typeof labResults.$inferSelect;
export type InsertLabResult = z.infer<typeof insertLabResultSchema>;

export type Vital = typeof vitals.$inferSelect;
export type InsertVital = z.infer<typeof insertVitalSchema>;
