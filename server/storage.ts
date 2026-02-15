import { db } from "./db";
import { 
  medications, symptoms, labResults, vitals,
  type InsertMedication, type Medication,
  type InsertSymptom, type Symptom,
  type InsertLabResult, type LabResult,
  type InsertVital, type Vital
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Medications
  getMedications(userId: string): Promise<Medication[]>;
  createMedication(med: InsertMedication & { userId: string }): Promise<Medication>;
  toggleMedication(id: number, userId: string): Promise<Medication | undefined>;
  deleteMedication(id: number, userId: string): Promise<void>;

  // Symptoms
  getSymptoms(userId: string): Promise<Symptom[]>;
  createSymptom(symptom: InsertSymptom & { userId: string }): Promise<Symptom>;
  updateSymptomAnalysis(id: number, analysis: string): Promise<Symptom | undefined>;

  // Labs
  getLabResults(userId: string): Promise<LabResult[]>;
  createLabResult(result: InsertLabResult & { userId: string }): Promise<LabResult>;
  updateLabInterpretation(id: number, interpretation: string): Promise<LabResult | undefined>;

  // Vitals
  getVitals(userId: string): Promise<Vital[]>;
  createVital(vital: InsertVital & { userId: string }): Promise<Vital>;
}

export class DatabaseStorage implements IStorage {
  // Medications
  async getMedications(userId: string): Promise<Medication[]> {
    return await db.select().from(medications).where(eq(medications.userId, userId));
  }

  async createMedication(med: InsertMedication & { userId: string }): Promise<Medication> {
    const [newMed] = await db.insert(medications).values(med).returning();
    return newMed;
  }

  async toggleMedication(id: number, userId: string): Promise<Medication | undefined> {
    const [med] = await db.select().from(medications).where(and(eq(medications.id, id), eq(medications.userId, userId)));
    if (!med) return undefined;

    const [updated] = await db.update(medications)
      .set({ takenToday: !med.takenToday })
      .where(eq(medications.id, id))
      .returning();
    return updated;
  }

  async deleteMedication(id: number, userId: string): Promise<void> {
    await db.delete(medications).where(and(eq(medications.id, id), eq(medications.userId, userId)));
  }

  // Symptoms
  async getSymptoms(userId: string): Promise<Symptom[]> {
    return await db.select().from(symptoms).where(eq(symptoms.userId, userId)).orderBy(desc(symptoms.date));
  }

  async createSymptom(symptom: InsertSymptom & { userId: string }): Promise<Symptom> {
    const [newSymptom] = await db.insert(symptoms).values(symptom).returning();
    return newSymptom;
  }

  async updateSymptomAnalysis(id: number, analysis: string): Promise<Symptom | undefined> {
    const [updated] = await db.update(symptoms)
      .set({ aiAnalysis: analysis })
      .where(eq(symptoms.id, id))
      .returning();
    return updated;
  }

  // Labs
  async getLabResults(userId: string): Promise<LabResult[]> {
    return await db.select().from(labResults).where(eq(labResults.userId, userId)).orderBy(desc(labResults.date));
  }

  async createLabResult(result: InsertLabResult & { userId: string }): Promise<LabResult> {
    const [newResult] = await db.insert(labResults).values(result).returning();
    return newResult;
  }

  async updateLabInterpretation(id: number, interpretation: string): Promise<LabResult | undefined> {
    const [updated] = await db.update(labResults)
      .set({ aiInterpretation: interpretation, status: 'analyzed' })
      .where(eq(labResults.id, id))
      .returning();
    return updated;
  }

  // Vitals
  async getVitals(userId: string): Promise<Vital[]> {
    return await db.select().from(vitals).where(eq(vitals.userId, userId)).orderBy(desc(vitals.date));
  }

  async createVital(vital: InsertVital & { userId: string }): Promise<Vital> {
    const [newVital] = await db.insert(vitals).values(vital).returning();
    return newVital;
  }
}

export const storage = new DatabaseStorage();
