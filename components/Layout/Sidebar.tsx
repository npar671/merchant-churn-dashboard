'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  BarChart3, 
  Settings, 
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Merchants', href: '/merchants', icon: Users },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen border-r border-border bg-card transition-all duration-300 ${
        isOpen ? 'w-64' : 'w-20'
      } flex flex-col`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        <Link href="/" className="flex items-center gap-2 font-semibold text-primary">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <ShieldAlert size={20} className="animate-pulse" />
          </div>
          {isOpen && (
            <span className="text-lg font-bold bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
              ChurnGuard
            </span>
          )}
        </Link>
        {isOpen && (
          <button
            onClick={() => setIsOpen(false)}
            className="hidden md:flex h-6 w-6 items-center justify-center rounded-md border border-border bg-card text-muted hover:text-foreground hover:bg-accent"
          >
            <ChevronLeft size={14} />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              <Icon
                size={20}
                className={`${
                  isActive ? 'text-primary-foreground' : 'text-muted group-hover:text-primary'
                } transition-colors`}
              />
              {isOpen && <span className="font-medium text-sm">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Toggle Switch */}
      <div className="p-4 border-t border-border flex items-center justify-between">
        {!isOpen ? (
          <button
            onClick={() => setIsOpen(true)}
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-accent text-muted hover:text-foreground"
          >
            <ChevronRight size={16} />
          </button>
        ) : (
          <div className="w-full flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <TrendingDown size={16} className="text-emerald-500" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold truncate">CS Control Room</p>
              <p className="text-[10px] text-muted-foreground truncate">v1.0.0 (Production)</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
