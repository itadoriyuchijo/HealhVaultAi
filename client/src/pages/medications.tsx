import { useMedications, useCreateMedication, useToggleMedication, useDeleteMedication } from "@/hooks/use-health-data";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMedicationSchema, type InsertMedication } from "@shared/schema";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pill, Plus, Trash2, Clock, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Medications() {
  const { data: meds, isLoading } = useMedications();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">Medications</h1>
          <p className="text-gray-500 mt-1">Manage your daily prescriptions and supplements</p>
        </div>
        <AddMedicationDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {meds?.map((med: any) => (
            <MedicationCard key={med.id} med={med} />
          ))}
        </AnimatePresence>
        
        {meds?.length === 0 && !isLoading && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <div className="bg-blue-50 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Pill className="h-8 w-8 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No medications yet</h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">Add your first medication to start tracking your schedule and dosage.</p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
              Add Medication
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function MedicationCard({ med }: { med: any }) {
  const toggleMutation = useToggleMedication();
  const deleteMutation = useDeleteMedication();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
    >
      <Card className={`border-none shadow-lg transition-all duration-300 overflow-hidden ${med.takenToday ? 'bg-green-50/50 shadow-green-900/5' : 'bg-white shadow-gray-200/50 hover:shadow-xl hover:-translate-y-1'}`}>
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${med.takenToday ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
              <Pill className="h-6 w-6" />
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-gray-400 hover:text-red-500 hover:bg-red-50"
              onClick={() => deleteMutation.mutate(med.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          
          <h3 className="font-display font-bold text-lg text-gray-900 mb-1">{med.name}</h3>
          <p className="text-sm text-gray-500 mb-6 font-medium">{med.dosage}</p>
          
          <div className="flex items-center gap-4 text-xs font-medium text-gray-500 mb-6">
            <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-md">
              <Clock className="h-3 w-3" />
              {med.time || med.frequency}
            </div>
          </div>

          <Button 
            className={`w-full h-12 rounded-xl font-semibold transition-all duration-300 ${
              med.takenToday 
                ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-500/20' 
                : 'bg-white border-2 border-blue-100 text-blue-600 hover:border-blue-200 hover:bg-blue-50'
            }`}
            onClick={() => toggleMutation.mutate(med.id)}
            disabled={toggleMutation.isPending}
          >
            {med.takenToday ? (
              <>
                <Check className="mr-2 h-4 w-4" /> Taken Today
              </>
            ) : (
              "Mark as Taken"
            )}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function AddMedicationDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const createMutation = useCreateMedication();
  
  const form = useForm<InsertMedication>({
    resolver: zodResolver(insertMedicationSchema),
    defaultValues: {
      name: "",
      dosage: "",
      frequency: "Daily",
      time: "08:00",
    },
  });

  function onSubmit(data: InsertMedication) {
    createMutation.mutate(data, {
      onSuccess: () => {
        onOpenChange(false);
        form.reset();
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 rounded-xl px-6">
          <Plus className="mr-2 h-5 w-5" /> Add Medication
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add Medication</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medication Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Lisinopril" {...field} className="rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dosage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dosage</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 10mg" {...field} className="rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frequency</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Daily" {...field} className="rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} className="rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full rounded-xl mt-4" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Adding..." : "Add Medication"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
