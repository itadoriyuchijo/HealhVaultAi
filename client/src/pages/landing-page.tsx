import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Activity, Brain, Lock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user) {
    return <Redirect to="/" />;
  }

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-display font-bold text-gray-900">HealthVault</span>
          </div>
          <Button 
            className="rounded-full px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            onClick={() => window.location.href = '/api/login'}
          >
            Sign In / Join
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            <div className="inline-block px-4 py-2 rounded-full bg-blue-100 text-blue-700 font-semibold text-sm mb-6">
              ✨ Intelligent Health Management
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-extrabold text-gray-900 leading-tight mb-6">
              Your Health, <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                Securely Managed.
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-lg">
              Track medications, analyze symptoms with AI, and securely store your lab results—all in one encrypted vault.
            </p>
            <div className="flex gap-4">
              <Button 
                size="lg" 
                className="h-14 px-8 rounded-full text-lg bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/25"
                onClick={() => window.location.href = '/api/login'}
              >
                Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="relative"
          >
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl animate-pulse" />
            
            <div className="relative bg-white rounded-3xl shadow-2xl shadow-blue-900/10 border border-gray-100 p-6 rotate-2 hover:rotate-0 transition-transform duration-500">
               <div className="flex items-center gap-4 mb-6 border-b border-gray-100 pb-4">
                 <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                   <Activity className="h-6 w-6 text-blue-600" />
                 </div>
                 <div>
                   <h3 className="font-bold text-gray-900">Health Dashboard</h3>
                   <p className="text-sm text-gray-500">Real-time vitals & meds</p>
                 </div>
               </div>
               
               <div className="space-y-4">
                 <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                   <div className="flex items-center gap-3">
                     <div className="h-2 w-2 rounded-full bg-green-500" />
                     <span className="font-medium text-gray-700">Lisinopril Taken</span>
                   </div>
                   <span className="text-xs text-green-700 font-bold">08:00 AM</span>
                 </div>
                 <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-xl">
                   <div className="flex items-center gap-3">
                     <Brain className="h-4 w-4 text-indigo-500" />
                     <span className="font-medium text-gray-700">AI Symptom Analysis</span>
                   </div>
                   <span className="text-xs text-indigo-700 font-bold">Ready</span>
                 </div>
                 <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                   <div className="flex items-center gap-3">
                     <Lock className="h-4 w-4 text-gray-500" />
                     <span className="font-medium text-gray-700">Backup Verified</span>
                   </div>
                   <span className="text-xs text-gray-600 font-bold">Encrypted</span>
                 </div>
               </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { 
                icon: Brain, 
                title: "AI-Powered Insights", 
                desc: "Get instant analysis of your symptoms and lab results using advanced AI models.",
                color: "text-indigo-600",
                bg: "bg-indigo-50"
              },
              { 
                icon: ShieldCheck, 
                title: "Secure & Private", 
                desc: "Your health data is encrypted and secure. Option to backup to NEAR blockchain.",
                color: "text-blue-600",
                bg: "bg-blue-50"
              },
              { 
                icon: Activity, 
                title: "Holistic Tracking", 
                desc: "Monitor medications, vitals, and trends all in one beautiful dashboard.",
                color: "text-green-600",
                bg: "bg-green-50"
              },
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-3xl bg-gray-50 hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-gray-100">
                <div className={`h-14 w-14 ${feature.bg} ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
