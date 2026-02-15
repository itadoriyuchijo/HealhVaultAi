import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { InsertMedication, InsertSymptom, InsertLabResult, InsertVital } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// ==========================================
// MEDICATIONS
// ==========================================
export function useMedications() {
  return useQuery({
    queryKey: [api.medications.list.path],
    queryFn: async () => {
      const res = await fetch(api.medications.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch medications");
      return await res.json();
    },
  });
}

export function useCreateMedication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: InsertMedication) => {
      const res = await fetch(api.medications.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create medication");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medications.list.path] });
      toast({ title: "Medication Added", description: "Successfully added to your schedule." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add medication.", variant: "destructive" });
    }
  });
}

export function useToggleMedication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.medications.toggle.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to toggle medication");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medications.list.path] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  });
}

export function useDeleteMedication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.medications.delete.path, { id });
      const res = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete medication");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medications.list.path] });
      toast({ title: "Deleted", description: "Medication removed." });
    },
  });
}

// ==========================================
// SYMPTOMS
// ==========================================
export function useSymptoms() {
  return useQuery({
    queryKey: [api.symptoms.list.path],
    queryFn: async () => {
      const res = await fetch(api.symptoms.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch symptoms");
      return await res.json();
    },
  });
}

export function useCreateSymptom() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertSymptom) => {
      const res = await fetch(api.symptoms.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to log symptom");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.symptoms.list.path] });
      toast({ title: "Symptom Logged", description: "Added to your health record." });
    },
  });
}

export function useAnalyzeSymptom() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.symptoms.analyze.path, { id });
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to analyze symptom");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.symptoms.list.path] });
      toast({ title: "Analysis Complete", description: "AI has analyzed your symptom." });
    },
  });
}

// ==========================================
// LAB RESULTS
// ==========================================
export function useLabResults() {
  return useQuery({
    queryKey: [api.labs.list.path],
    queryFn: async () => {
      const res = await fetch(api.labs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch lab results");
      return await res.json();
    },
  });
}

export function useCreateLabResult() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertLabResult) => {
      const res = await fetch(api.labs.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add lab result");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.labs.list.path] });
      toast({ title: "Lab Result Added", description: "Successfully stored." });
    },
  });
}

export function useInterpretLabResult() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.labs.interpret.path, { id });
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to interpret result");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.labs.list.path] });
      toast({ title: "Interpretation Ready", description: "AI has reviewed your result." });
    },
  });
}

// ==========================================
// VITALS
// ==========================================
export function useVitals() {
  return useQuery({
    queryKey: [api.vitals.list.path],
    queryFn: async () => {
      const res = await fetch(api.vitals.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch vitals");
      return await res.json();
    },
  });
}

export function useCreateVital() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertVital) => {
      const res = await fetch(api.vitals.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to log vital");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.vitals.list.path] });
      toast({ title: "Vital Logged", description: "Health trend updated." });
    },
  });
}
