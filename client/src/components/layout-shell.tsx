import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Pill, 
  Activity, 
  FileText, 
  LineChart, 
  Bot, 
  LogOut, 
  Settings, 
  Menu,
  ShieldCheck,
  User as UserIcon
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface LayoutShellProps {
  children: React.ReactNode;
}

export function LayoutShell({ children }: LayoutShellProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Medications', href: '/medications', icon: Pill },
    { name: 'Symptoms', href: '/symptoms', icon: Activity },
    { name: 'Lab Results', href: '/labs', icon: FileText },
    { name: 'Trends', href: '/trends', icon: LineChart },
    { name: 'AI Assistant', href: '/ai-assistant', icon: Bot },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full bg-[#1A2332] text-white">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/20 p-2 rounded-lg">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg tracking-tight">HealthVault</h1>
            <p className="text-xs text-blue-200/60 font-medium">AI POWERED</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                    : "text-blue-100/60 hover:bg-white/5 hover:text-white"
                )}
                onClick={() => setIsMobileOpen(false)}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-blue-100/40 group-hover:text-white")} />
                <span className="font-medium">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto space-y-4">
        <div className="bg-white/5 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2 text-blue-200">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-semibold">NEAR Backup</span>
          </div>
          <p className="text-xs text-blue-200/50 mb-3">Secure your health data on the blockchain.</p>
          <Button size="sm" variant="outline" className="w-full bg-transparent border-blue-500/30 text-blue-300 hover:bg-blue-500/10 hover:text-blue-200 h-8 text-xs">
            Connect Wallet
          </Button>
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-400/20">
              <UserIcon className="h-4 w-4 text-blue-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.firstName || 'User'}</p>
              <p className="text-xs text-blue-300/50 truncate">Free Plan</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-blue-200/60 hover:text-white hover:bg-white/5"
            onClick={() => logout()}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFB] flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-64 fixed inset-y-0 z-50">
        <NavContent />
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-40 flex items-center px-4 justify-between">
        <div className="flex items-center gap-2">
           <ShieldCheck className="h-6 w-6 text-blue-600" />
           <span className="font-display font-bold text-gray-900">HealthVault</span>
        </div>
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6 text-gray-600" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r-0">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
}
