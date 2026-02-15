import { useAuth } from "@/hooks/use-auth";
import { useMedications, useSymptoms, useLabResults } from "@/hooks/use-health-data";
import { format } from "date-fns";
import { 
  Pill, 
  Activity, 
  FileText, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Bot
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: meds } = useMedications();
  const { data: symptoms } = useSymptoms();
  const { data: labs } = useLabResults();

  const medsTakenCount = meds?.filter((m: any) => m.takenToday).length || 0;
  const totalMeds = meds?.length || 0;
  const pendingLabs = labs?.filter((l: any) => l.status === 'pending').length || 0;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="show"
      variants={container}
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={item} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Good Morning, {user?.firstName || 'User'}
          </h1>
          <p className="text-gray-500 mt-1">
            {format(new Date(), "EEEE, MMMM do, yyyy")}
          </p>
        </div>
        <Link href="/ai-assistant">
          <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/25 rounded-xl h-12 px-6">
            Ask AI Assistant <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={item}>
          <Card className="border-none shadow-lg shadow-blue-900/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Pill className="h-24 w-24 text-blue-600" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Medications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-gray-900">{medsTakenCount}</span>
                <span className="text-gray-400">/ {totalMeds} taken</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
                <div 
                  className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${totalMeds ? (medsTakenCount / totalMeds) * 100 : 0}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="border-none shadow-lg shadow-green-900/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Activity className="h-24 w-24 text-green-600" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Recent Symptoms</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-gray-900">{symptoms?.length || 0}</span>
                <span className="text-gray-400">logged</span>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                Latest: {symptoms?.[0]?.description || "No recent symptoms"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="border-none shadow-lg shadow-purple-900/5 bg-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <FileText className="h-24 w-24 text-purple-600" />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wider">Pending Labs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-bold text-gray-900">{pendingLabs}</span>
                <span className="text-gray-400">results</span>
              </div>
              <Link href="/labs">
                <Button variant="link" className="px-0 mt-2 text-purple-600 h-auto font-semibold">
                  View Results <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Schedule */}
        <motion.div variants={item}>
          <Card className="border-none shadow-lg shadow-gray-200/50 h-full">
            <CardHeader>
              <CardTitle className="font-display text-xl flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                Today's Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {meds?.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">No medications scheduled.</div>
                ) : (
                  meds?.map((med: any) => (
                    <div key={med.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-blue-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${med.takenToday ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                          <Pill className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{med.name}</p>
                          <p className="text-xs text-gray-500">{med.dosage} • {med.time || 'Anytime'}</p>
                        </div>
                      </div>
                      {med.takenToday ? (
                        <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">TAKEN</span>
                      ) : (
                        <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">PENDING</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Insight Teaser */}
        <motion.div variants={item}>
          <Card className="border-none shadow-lg shadow-indigo-500/10 h-full bg-gradient-to-br from-indigo-50 to-white border-l-4 border-l-indigo-500">
            <CardHeader>
              <CardTitle className="font-display text-xl flex items-center gap-2 text-indigo-900">
                <Bot className="h-5 w-5 text-indigo-600" />
                Latest Health Insight
              </CardTitle>
            </CardHeader>
            <CardContent>
              {symptoms?.[0]?.aiAnalysis ? (
                <div className="space-y-4">
                   <div className="bg-white p-4 rounded-xl shadow-sm text-gray-700 text-sm leading-relaxed border border-indigo-100">
                    "{symptoms[0].aiAnalysis.substring(0, 150)}..."
                   </div>
                   <Link href="/symptoms">
                    <Button variant="outline" className="w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                      Read Full Analysis
                    </Button>
                   </Link>
                </div>
              ) : (
                <div className="text-center py-8 text-indigo-400/60">
                  <AlertCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Log a symptom to get AI insights.</p>
                  <Link href="/symptoms">
                    <Button className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white">Log Symptom</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
