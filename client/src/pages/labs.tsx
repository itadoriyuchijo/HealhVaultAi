import { useLabResults, useCreateLabResult, useInterpretLabResult } from "@/hooks/use-health-data";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLabResultSchema, type InsertLabResult } from "@shared/schema";
import { format } from "date-fns";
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
import { FileText, Plus, Search, ChevronRight } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LabResults() {
  const { data: labs } = useLabResults();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">Lab Results</h1>
          <p className="text-gray-500 mt-1">Store and interpret your medical test results</p>
        </div>
        <AddLabDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence>
          {labs?.map((lab: any) => (
            <LabResultCard key={lab.id} lab={lab} />
          ))}
        </AnimatePresence>
        
        {labs?.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
             <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
             <p className="text-gray-500">No lab results found.</p>
             <Button onClick={() => setIsDialogOpen(true)} variant="link" className="mt-2 text-blue-600">
               Add your first result
             </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function LabResultCard({ lab }: { lab: any }) {
  const interpretMutation = useInterpretLabResult();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
    >
      <Card className="border-none shadow-lg shadow-gray-200/50 hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col">
        <div className="h-2 w-full bg-teal-500" />
        <CardContent className="p-6 flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">{lab.testName}</h3>
              <p className="text-sm text-gray-500">{format(new Date(lab.date), "MMMM do, yyyy")}</p>
            </div>
            <div className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
              {lab.value} {lab.unit}
            </div>
          </div>
          
          <div className="space-y-4 mb-6 flex-1">
             {lab.referenceRange && (
               <div className="text-sm text-gray-500 bg-gray-50 p-2 rounded-lg inline-block">
                 Reference: <span className="font-medium text-gray-700">{lab.referenceRange}</span>
               </div>
             )}
             
             {lab.aiInterpretation ? (
               <div className="bg-teal-50/50 p-4 rounded-xl text-sm text-gray-700 leading-relaxed border border-teal-100/50">
                 <strong className="text-teal-800 block mb-1">Interpretation:</strong>
                 {lab.aiInterpretation}
               </div>
             ) : (
               <div className="flex items-center justify-center h-24 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-sm">
                 No interpretation yet
               </div>
             )}
          </div>

          {!lab.aiInterpretation && (
            <Button 
              className="w-full bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-500/20 rounded-xl"
              onClick={() => interpretMutation.mutate(lab.id)}
              disabled={interpretMutation.isPending}
            >
              {interpretMutation.isPending ? "Interpreting..." : "Interpret Result"}
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function AddLabDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const createMutation = useCreateLabResult();
  
  const form = useForm<InsertLabResult>({
    resolver: zodResolver(insertLabResultSchema),
    defaultValues: {
      testName: "",
      value: "",
      unit: "",
      referenceRange: "",
    },
  });

  function onSubmit(data: InsertLabResult) {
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
        <Button size="lg" className="bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-500/20 rounded-xl px-6">
          <Plus className="mr-2 h-5 w-5" /> Add Result
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add Lab Result</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="testName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Test Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Lipid Panel - LDL" {...field} className="rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Value</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 120" {...field} className="rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. mg/dL" {...field} className="rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="referenceRange"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reference Range (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. < 100 mg/dL" {...field} className="rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full rounded-xl mt-4 bg-teal-600 hover:bg-teal-700" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Adding..." : "Add Lab Result"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
