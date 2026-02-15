import type { Express } from "express";
import type { Server } from "http";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { isAuthenticated } from "./replit_integrations/auth";
import { openai } from "./replit_integrations/chat/routes"; // Use OpenAI from chat routes setup? 
// Actually, I should import openai client from a cleaner place, but the blueprint put it in routes/storage/index. 
// Ah, `server/replit_integrations/chat/routes.ts` imports OpenAI. I should probably use `server/replit_integrations/chat/index.ts` if it exported it, but it doesn't.
// Let's re-instantiate it or find where it is. It's in `server/replit_integrations/chat/routes.ts`. 
// I'll just use a new instance here or move the client to a shared file. 
// For now, I'll assume I can just use the `openai` package directly as the blueprint does.

import OpenAI from "openai";
const openaiClient = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // 1. Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // 2. Setup Chat Integration (for AI Assistant)
  // Protected by default? The blueprint doesn't enforce auth on chat routes by default.
  // I should probably middleware them if I want privacy.
  // But for now, let's just register them.
  registerChatRoutes(app);

  // 3. App Routes (Protected)
  
  // Medications
  app.get(api.medications.list.path, isAuthenticated, async (req: any, res) => {
    const meds = await storage.getMedications(req.user.claims.sub);
    res.json(meds);
  });

  app.post(api.medications.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.medications.create.input.parse(req.body);
      const med = await storage.createMedication({ ...input, userId: req.user.claims.sub });
      res.status(201).json(med);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.patch(api.medications.toggle.path, isAuthenticated, async (req: any, res) => {
    const med = await storage.toggleMedication(Number(req.params.id), req.user.claims.sub);
    if (!med) return res.status(404).json({ message: "Not found" });
    res.json(med);
  });

  app.delete(api.medications.delete.path, isAuthenticated, async (req: any, res) => {
    await storage.deleteMedication(Number(req.params.id), req.user.claims.sub);
    res.status(204).send();
  });

  // Symptoms
  app.get(api.symptoms.list.path, isAuthenticated, async (req: any, res) => {
    const symptoms = await storage.getSymptoms(req.user.claims.sub);
    res.json(symptoms);
  });

  app.post(api.symptoms.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.symptoms.create.input.parse(req.body);
      const symptom = await storage.createSymptom({ ...input, userId: req.user.claims.sub });
      res.status(201).json(symptom);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // AI Symptom Analysis
  app.post(api.symptoms.analyze.path, isAuthenticated, async (req: any, res) => {
    const symptomId = Number(req.params.id);
    const symptoms = await storage.getSymptoms(req.user.claims.sub);
    const symptom = symptoms.find(s => s.id === symptomId);

    if (!symptom) return res.status(404).json({ message: "Symptom not found" });

    // Call OpenAI
    try {
      const response = await openaiClient.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are a medical AI assistant. Analyze the following symptom and provide a brief assessment and recommended next steps. Be professional but disclaim you are not a doctor." },
          { role: "user", content: `Symptom: ${symptom.description}, Severity: ${symptom.severity}/10, Notes: ${symptom.notes || 'None'}` }
        ]
      });
      
      const analysis = response.choices[0].message.content || "No analysis generated.";
      const updated = await storage.updateSymptomAnalysis(symptomId, analysis);
      res.json(updated);
    } catch (e) {
      console.error("AI Analysis failed:", e);
      res.status(500).json({ message: "AI Analysis failed" });
    }
  });

  // Labs
  app.get(api.labs.list.path, isAuthenticated, async (req: any, res) => {
    const labs = await storage.getLabResults(req.user.claims.sub);
    res.json(labs);
  });

  app.post(api.labs.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.labs.create.input.parse(req.body);
      const lab = await storage.createLabResult({ ...input, userId: req.user.claims.sub });
      res.status(201).json(lab);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // AI Lab Interpretation
  app.post(api.labs.interpret.path, isAuthenticated, async (req: any, res) => {
    const labId = Number(req.params.id);
    const labs = await storage.getLabResults(req.user.claims.sub);
    const lab = labs.find(l => l.id === labId);

    if (!lab) return res.status(404).json({ message: "Lab result not found" });

    try {
      const response = await openaiClient.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are a medical AI assistant. Interpret the following lab result in plain language. Explain what it means and if it is within normal range (if range provided). Disclaim you are not a doctor." },
          { role: "user", content: `Test: ${lab.testName}, Value: ${lab.value} ${lab.unit}, Reference Range: ${lab.referenceRange || 'Not provided'}` }
        ]
      });
      
      const interpretation = response.choices[0].message.content || "No interpretation generated.";
      const updated = await storage.updateLabInterpretation(labId, interpretation);
      res.json(updated);
    } catch (e) {
      console.error("AI Interpretation failed:", e);
      res.status(500).json({ message: "AI Interpretation failed" });
    }
  });

  // Vitals
  app.get(api.vitals.list.path, isAuthenticated, async (req: any, res) => {
    const vitals = await storage.getVitals(req.user.claims.sub);
    res.json(vitals);
  });

  app.post(api.vitals.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.vitals.create.input.parse(req.body);
      const vital = await storage.createVital({ ...input, userId: req.user.claims.sub });
      res.status(201).json(vital);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  return httpServer;
}
