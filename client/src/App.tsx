import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { LayoutShell } from "@/components/layout-shell";
import { Loader2 } from "lucide-react";

import Dashboard from "@/pages/dashboard";
import LandingPage from "@/pages/landing-page";
import Medications from "@/pages/medications";
import Symptoms from "@/pages/symptoms";
import LabResults from "@/pages/labs";
import Trends from "@/pages/trends";
import AIAssistant from "@/pages/ai-assistant";
import NotFound from "@/pages/not-found";

// Wrapper for protected routes
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F8FAFB]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/landing" />;
  }

  return (
    <LayoutShell>
      <Component />
    </LayoutShell>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/landing" component={LandingPage} />
      
      {/* Protected Routes */}
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/medications">
        <ProtectedRoute component={Medications} />
      </Route>
      <Route path="/symptoms">
        <ProtectedRoute component={Symptoms} />
      </Route>
      <Route path="/labs">
        <ProtectedRoute component={LabResults} />
      </Route>
      <Route path="/trends">
        <ProtectedRoute component={Trends} />
      </Route>
      <Route path="/ai-assistant">
        <ProtectedRoute component={AIAssistant} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
