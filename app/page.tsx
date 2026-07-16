'use client';

import KpiCards from '@/components/Dashboard/KpiCards';
import Charts from '@/components/Dashboard/Charts';
import { useMerchantStore } from '@/store/useMerchantStore';
import { useIsMounted } from '@/hooks/useIsMounted';
import { 
  ShieldAlert, 
  ArrowRight, 
  Sparkles, 
  ExternalLink,
  BookOpen,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import DetailsDrawer from '@/components/Merchants/DetailsDrawer';

export default function Home() {
  const isMounted = useIsMounted();
  const merchants = useMerchantStore((state) => state.merchants);
  const setSelectedMerchantId = useMerchantStore((state) => state.setSelectedMerchantId);

  // Filter high/critical merchants
  const atRiskMerchants = merchants
    .filter((m) => m.riskLevel === 'Critical' || m.riskLevel === 'High')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent p-6 rounded-2xl border border-indigo-500/15">
        <div>
          <h2 className="text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            Welcome Back, Success Agent
            <Sparkles size={20} className="text-indigo-500 animate-pulse" />
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Here is your operational snapshot of merchant health, billing updates, and action playbooks.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/merchants"
            className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold rounded-xl transition-all shadow-md shadow-primary/10"
          >
            Manage Registry
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <KpiCards />

      {/* Recharts Analytics Charts */}
      <Charts />

      {/* Bottom Layout - Priority Actions & Retention Playbooks */}
      <div className="grid gap-6 lg:grid-cols-5 mt-6">
        {/* Left Column: High Risk Merchants */}
        <div className="premium-card p-6 lg:col-span-3 border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <ShieldAlert size={18} className="text-red-500" />
                Critical Churn Action Items
              </h3>
              <Link href="/merchants" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                View all at-risk
                <ExternalLink size={12} />
              </Link>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Top prioritized merchants showing severe operational decline.
            </p>
          </div>

          <div className="mt-4 space-y-3 flex-1">
            {!isMounted ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="h-16 rounded-xl bg-accent/40 animate-pulse" />
              ))
            ) : atRiskMerchants.length === 0 ? (
              <div className="h-44 border border-dashed border-border rounded-xl flex flex-col items-center justify-center text-muted-foreground">
                <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
                <p className="text-xs font-medium">All merchants are currently stable!</p>
              </div>
            ) : (
              atRiskMerchants.map((merchant) => (
                <div
                  key={merchant.id}
                  onClick={() => setSelectedMerchantId(merchant.id)}
                  className="flex items-center justify-between p-4 rounded-xl border border-border bg-card/50 hover:bg-accent/40 cursor-pointer transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      merchant.riskLevel === 'Critical' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-orange-500/10 text-orange-500'
                    }`}>
                      {merchant.riskScore}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">{merchant.merchantName}</h4>
                      <p className="text-[10px] text-muted-foreground">
                        {merchant.businessCategory} • {merchant.city}, {merchant.state}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-2.5 py-0.5 text-[9px] font-semibold rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
                      {merchant.recommendedAction}
                    </span>
                    <p className="text-[10px] text-muted-foreground mt-1 font-medium">
                      GMV: {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(merchant.monthlyGMV)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: CS Playbooks */}
        <div className="premium-card p-6 lg:col-span-2 border border-border">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <BookOpen size={18} className="text-primary" />
            CS Churn Mitigation Playbooks
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Standard operating procedures to recover declining accounts.
          </p>

          <div className="mt-4 space-y-4">
            <div className="p-3.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
              <h4 className="text-xs font-bold text-indigo-500">Playbook: Executive Outreach</h4>
              <p className="text-[11px] text-muted-foreground mt-1">
                For merchants facing major business drop approaching renewal. CS manager schedules a direct sync with the owner.
              </p>
              <div className="mt-2 flex items-center justify-between text-[9px] font-bold text-indigo-400">
                <span>Impact: High Retention</span>
                <span>Goal: Secure Renewal</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
              <h4 className="text-xs font-bold text-emerald-500">Playbook: Feature Adoption Drive</h4>
              <p className="text-[11px] text-muted-foreground mt-1">
                For merchants with low adoption score (&lt; 40%). CS coordinates training webinars focusing on integration value.
              </p>
              <div className="mt-2 flex items-center justify-between text-[9px] font-bold text-emerald-500">
                <span>Impact: Medium Sticky</span>
                <span>Goal: Increase Engagement</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/10">
              <h4 className="text-xs font-bold text-red-500">Playbook: Technical Health Review</h4>
              <p className="text-[11px] text-muted-foreground mt-1">
                Triggered automatically by billing failures or API integration health issues. Resolves involuntary billing churn.
              </p>
              <div className="mt-2 flex items-center justify-between text-[9px] font-bold text-red-400">
                <span>Impact: High Recovery</span>
                <span>Goal: Payment Stability</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details side drawer */}
      <DetailsDrawer />
    </div>
  );
}
