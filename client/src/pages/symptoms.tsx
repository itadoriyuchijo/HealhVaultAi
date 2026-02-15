import { useSymptoms, useCreateSymptom, useAnalyzeSymptom } from "@/hooks/use-health-data";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSymptomSchema, type InsertSymptom } from "@shared/schema";
import { format } from "date-fns";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Activity, Sparkles, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Symptoms() {
  const { data: symptoms } = useSymptoms();
  const createMutation = useCreateSymptom();
  
  const form = useForm<InsertSymptom>({
    resolver: zodResolver(insertSymptomSchema),
    defaultValues: {
      description: "",
      severity: 5,
      notes: "",
    },
  });

  function onSubmit(data: InsertSymptom) {
    createMutation.mutate(data, {
      onSuccess: () => form.reset()
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Log Form */}
      <div className="lg:col-span-1">
        <div className="sticky top-8">
           <h2 className="text-2xl font-display font-bold text-gray-900 mb-6">Log New Symptom</h2>
           <Card className="border-none shadow-xl shadow-gray-200/50">
             <CardContent className="p-6">
               <Form {...form}>
                 <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                   <FormField
                     control={form.control}
                     name="description"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>What are you feeling?</FormLabel>
                         <FormControl>
                           <Input placeholder="e.g. Headache, Nausea" {...field} className="rounded-xl" />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
                   
                   <FormField
                     control={form.control}
                     name="severity"
                     render={({ field }) => (
                       <FormItem>
                         <div className="flex justify-between mb-2">
                           <FormLabel>Severity (1-10)</FormLabel>
                           <span className="text-sm font-bold text-blue-600">{field.value}</span>
                         </div>
                         <FormControl>
                           <Slider
                             min={1}
                             max={10}
                             step={1}
                             defaultValue={[field.value]}
                             onValueChange={(vals) => field.onChange(vals[0])}
                             className="py-4"
                           />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />

                   <FormField
                     control={form.control}
                     name="notes"
                     render={({ field }) => (
                       <FormItem>
                         <FormLabel>Additional Notes</FormLabel>
                         <FormControl>
                           <Textarea 
                             placeholder="Any context? Triggers?" 
                             {...field} 
                             className="rounded-xl resize-none h-24" 
                           />
                         </FormControl>
                         <FormMessage />
                       </FormItem>
                     )}
                   />

                   <Button type="submit" className="w-full h-12 rounded-xl bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-500/20" disabled={createMutation.isPending}>
                     {createMutation.isPending ? "Logging..." : "Log Symptom"}
                   </Button>
                 </form>
               </Form>
             </CardContent>
           </Card>
        </div>
      </div>

      {/* History List */}
      <div className="lg:col-span-2 space-y-6">
        <h2 className="text-2xl font-display font-bold text-gray-900 mb-6">Symptom History</h2>
        
        {symptoms?.length === 0 && (
          <div className="text-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl">
             <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
             <p>No symptoms logged yet.</p>
          </div>
        )}

        {symptoms?.map((symptom: any) => (
          <SymptomItem key={symptom.id} symptom={symptom} />
        ))}
      </div>
    </div>
  );
}

function SymptomItem({ symptom }: { symptom: any }) {
  const analyzeMutation = useAnalyzeSymptom();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group"
    >
      <Card className="border-none shadow-md shadow-gray-200/50 hover:shadow-xl transition-all duration-300 overflow-hidden">
        <CardContent className="p-0 flex flex-col md:flex-row">
          {/* Severity Indicator */}
          <div className={`w-full md:w-24 p-4 flex flex-col items-center justify-center text-white ${
            symptom.severity >= 8 ? 'bg-red-500' :
            symptom.severity >= 5 ? 'bg-orange-500' :
            'bg-yellow-500'
          }`}>
             <span className="text-3xl font-bold">{symptom.severity}</span>
             <span className="text-xs uppercase tracking-wider opacity-80">Severity</span>
          </div>
          
          <div className="p-6 flex-1">
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
              <div>
                <h3 className="font-display font-bold text-xl text-gray-900">{symptom.description}</h3>
                <p className="text-sm text-gray-500">{format(new Date(symptom.date), "PPP 'at' p")}</p>
              </div>
              
              {!symptom.aiAnalysis && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="gap-2 border-blue-200 text-blue-600 hover:bg-blue-50"
                  onClick={() => analyzeMutation.mutate(symptom.id)}
                  disabled={analyzeMutation.isPending}
                >
                  <Sparkles className="h-4 w-4" /> 
                  {analyzeMutation.isPending ? "Analyzing..." : "Analyze with AI"}
                </Button>
              )}
            </div>

            {symptom.notes && (
              <p className="text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg text-sm">{symptom.notes}</p>
            )}

            {symptom.aiAnalysis && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 mt-4">
                 <div className="flex items-center gap-2 mb-2 text-blue-800 font-semibold text-sm">
                   <Sparkles className="h-4 w-4 text-blue-600" /> AI Insight
                 </div>
                 <p className="text-sm text-gray-700 leading-relaxed">{symptom.aiAnalysis}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
