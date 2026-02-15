import { useVitals, useCreateVital } from "@/hooks/use-health-data";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertVitalSchema, type InsertVital } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp } from "lucide-react";
import { useState, useMemo } from "react";

export default function Trends() {
  const { data: vitals } = useVitals();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Group vitals by type for charts
  const groupedVitals = useMemo(() => {
    if (!vitals) return {};
    const groups: Record<string, any[]> = {};
    vitals.forEach((v: any) => {
      if (!groups[v.type]) groups[v.type] = [];
      groups[v.type].push({
        ...v,
        displayDate: format(new Date(v.date), 'MM/dd'),
        numericValue: parseFloat(v.value) // Simplified, handles basic numbers
      });
    });
    // Sort by date
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });
    return groups;
  }, [vitals]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">Health Trends</h1>
          <p className="text-gray-500 mt-1">Visualize your vital signs over time</p>
        </div>
        <AddVitalDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {Object.keys(groupedVitals).length === 0 && (
           <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
             <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
             <p className="text-gray-500">No vital data logged yet.</p>
             <Button onClick={() => setIsDialogOpen(true)} variant="link" className="mt-2 text-blue-600">
               Log your first vital
             </Button>
           </div>
        )}

        {Object.entries(groupedVitals).map(([type, data]) => (
          <Card key={type} className="border-none shadow-lg shadow-gray-200/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-display text-lg">{type}</CardTitle>
              <span className="text-xs font-semibold bg-gray-100 px-2 py-1 rounded text-gray-500">{data[0]?.unit}</span>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="displayDate" 
                      tick={{fontSize: 12, fill: '#9ca3af'}} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{fontSize: 12, fill: '#9ca3af'}} 
                      axisLine={false}
                      tickLine={false}
                      width={30}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="numericValue" 
                      stroke="#0066CC" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#0066CC", strokeWidth: 2, stroke: "#fff" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AddVitalDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const createMutation = useCreateVital();
  
  const form = useForm<InsertVital>({
    resolver: zodResolver(insertVitalSchema),
    defaultValues: {
      type: "Weight",
      value: "",
      unit: "lbs",
    },
  });

  const vitalTypes = [
    { type: "Weight", unit: "lbs" },
    { type: "Heart Rate", unit: "bpm" },
    { type: "Blood Pressure", unit: "mmHg" },
    { type: "Glucose", unit: "mg/dL" },
    { type: "Temperature", unit: "°F" },
  ];

  function onSubmit(data: InsertVital) {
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
        <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 rounded-xl px-6">
          <Plus className="mr-2 h-5 w-5" /> Log Vital
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Log Vital</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select 
                    onValueChange={(val) => {
                      field.onChange(val);
                      const unit = vitalTypes.find(t => t.type === val)?.unit;
                      if(unit) form.setValue('unit', unit);
                    }} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {vitalTypes.map(t => (
                        <SelectItem key={t.type} value={t.type}>{t.type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                      <Input placeholder="e.g. 150" {...field} className="rounded-xl" />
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
                      <Input {...field} className="rounded-xl" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full rounded-xl mt-4 bg-indigo-600 hover:bg-indigo-700" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Logging..." : "Log Vital"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
