'use client';

import { useMerchantStore } from '../../store/useMerchantStore';
import { 
  Bell, 
  Sun, 
  Moon, 
  Menu, 
  Search, 
  ShieldAlert, 
  AlertTriangle 
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useIsMounted } from '../../hooks/useIsMounted';

interface NavbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Navbar({ sidebarOpen, setSidebarOpen }: NavbarProps) {
  const pathname = usePathname();
  const isMounted = useIsMounted();
  const merchants = useMerchantStore((state) => state.merchants);
  const settings = useMerchantStore((state) => state.settings);
  const setSettings = useMerchantStore((state) => state.setSettings);

  // Get count of critical merchants
  const criticalCount = merchants.filter(m => m.riskLevel === 'Critical').length;
  const highCount = merchants.filter(m => m.riskLevel === 'High').length;

  // Determine page title
  let pageTitle = 'Dashboard';
  if (pathname === '/merchants') pageTitle = 'Merchant Registry';
  else if (pathname === '/analytics') pageTitle = 'Churn Analytics';
  else if (pathname === '/settings') pageTitle = 'System Settings';

  const toggleTheme = () => {
    const nextTheme = settings.theme === 'light' ? 'dark' : 'light';
    setSettings({ theme: nextTheme });
    
    // Apply class to html element for Tailwind selector
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Safe styling rendering for SSR hydration
  const currentTheme = isMounted ? settings.theme : 'light';

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/80 backdrop-blur-md px-6">
      {/* Mobile Toggle & Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-muted hover:text-foreground hover:bg-accent focus:outline-none"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-xl font-bold text-foreground tracking-tight hidden sm:block">
          {pageTitle}
        </h1>
      </div>

      {/* Center Alert Banner (If critical risk merchants exist) */}
      {isMounted && (criticalCount > 0 || highCount > 0) && (
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-medium animate-pulse">
          <AlertTriangle size={14} />
          <span>
            Attention: {criticalCount} Critical & {highCount} High risk merchants require immediate action.
          </span>
        </div>
      )}

      {/* Right Side Controls */}
      <div className="flex items-center gap-3">
        {/* Quick Stats Search or Label */}
        <div className="relative hidden md:block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Global search placeholder..."
            disabled
            className="w-56 h-9 rounded-xl border border-border bg-accent/50 pl-9 pr-4 text-xs focus:outline-none opacity-60 cursor-not-allowed"
          />
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted hover:text-foreground hover:bg-accent transition-colors"
          aria-label="Toggle theme"
        >
          {currentTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Alerts Notification Badge */}
        <div className="relative">
          <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted hover:text-foreground hover:bg-accent transition-colors">
            <Bell size={18} />
          </button>
          {isMounted && (criticalCount > 0) && (
            <span className="absolute top-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-card animate-bounce">
              {criticalCount}
            </span>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-2 border-l border-border pl-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
            CS
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-semibold text-foreground">Customer Success</p>
            <p className="text-[10px] text-muted">Manager</p>
          </div>
        </div>
      </div>
    </header>
  );
}
