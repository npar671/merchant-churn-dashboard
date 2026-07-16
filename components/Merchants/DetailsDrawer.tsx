'use client';

import { useMerchantStore } from '../../store/useMerchantStore';
import { calculateRiskBreakdown, generateRecommendation } from '../../utils/riskEngine';
import { 
  X, 
  User, 
  Calendar, 
  MapPin, 
  Activity, 
  ShieldAlert, 
  TrendingDown, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  CheckCircle, 
  AlertTriangle,
  Info,
  Save,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useIsMounted } from '../../hooks/useIsMounted';

export default function DetailsDrawer() {
  const isMounted = useIsMounted();
  const selectedId = useMerchantStore((state) => state.selectedMerchantId);
  const setSelectedMerchantId = useMerchantStore((state) => state.setSelectedMerchantId);
  const merchants = useMerchantStore((state) => state.merchants);
  const updateMerchant = useMerchantStore((state) => state.updateMerchant);

  const merchant = merchants.find((m) => m.id === selectedId);

  // Note local state to allow fast editing before save
  const [localNote, setLocalNote] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);

  useEffect(() => {
    if (merchant) {
      setLocalNote(merchant.notes || '');
    }
  }, [merchant]);

  if (!isMounted || !selectedId || !merchant) return null;

  // Run the calculations for transparent reporting
  const riskBreakdown = calculateRiskBreakdown(merchant);
  const recommendation = generateRecommendation(merchant, riskBreakdown.score);

  const handleSaveNote = () => {
    setIsSavingNote(true);
    updateMerchant(merchant.id, { notes: localNote });
    setTimeout(() => {
      setIsSavingNote(false);
    }, 400);
  };

  // Generate fake timeline based on dates
  const timelineEvents = [
    {
      date: merchant.lastActiveDate,
      title: 'Last Activity Recorded',
      desc: `Merchant performed actions with login frequency: ${merchant.loginFrequency} logins/mo.`,
      icon: Activity,
      color: 'bg-indigo-500 text-white',
    },
    {
      date: merchant.contractRenewalDate,
      title: 'Contract Renewal Horizon',
      desc: `Subscription tier [${merchant.subscriptionPlan}] contract renewal scheduled.`,
      icon: Calendar,
      color: 'bg-emerald-500 text-white',
    },
    {
      date: '2026-05-10',
      title: 'Health Rating Evaluated',
      desc: `System analyzed customer rating of ${merchant.customerRating} stars and NPS ${merchant.npsScore}.`,
      icon: Info,
      color: 'bg-yellow-500 text-white',
    },
    {
      date: merchant.onboardingDate,
      title: 'Merchant Onboarded',
      desc: `Onboarding completed successfully. Account owner: ${merchant.ownerName}.`,
      icon: CheckCircle,
      color: 'bg-indigo-600 text-white',
    },
  ];

  // Colors for risk badges
  const badgeColors = {
    Healthy: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Low: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    Medium: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
    High: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    Critical: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedMerchantId(null)}
          className="absolute inset-0 bg-black backdrop-blur-xs"
        />

        {/* Slide-out Panel */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 180 }}
          className="relative flex h-full w-full max-w-2xl flex-col bg-card border-l border-border shadow-2xl text-foreground"
        >
          {/* Header */}
          <div className="flex h-16 items-center justify-between border-b border-border px-6">
            <div>
              <h3 className="text-base font-bold text-foreground truncate max-w-[400px]">
                {merchant.merchantName}
              </h3>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">
                ID: {merchant.id} • Owner: {merchant.ownerName}
              </p>
            </div>
            <button
              onClick={() => setSelectedMerchantId(null)}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-accent/50 text-muted hover:text-foreground hover:bg-accent focus:outline-none"
            >
              <X size={16} />
            </button>
          </div>

          {/* Drawer Body Scroll */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Risk Overview Segment */}
            <div className="p-5 rounded-2xl border border-border bg-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`h-16 w-16 rounded-2xl flex flex-col items-center justify-center border font-extrabold ${badgeColors[riskBreakdown.level]}`}>
                  <span className="text-2xl">{riskBreakdown.score}</span>
                  <span className="text-[8px] uppercase tracking-wider text-muted-foreground">Risk</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-extrabold text-foreground">Risk Level:</h4>
                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeColors[riskBreakdown.level]}`}>
                      {riskBreakdown.level}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Based on dynamic activity, billing, and sentiment calculations.
                  </p>
                </div>
              </div>
              
              <div className="text-left sm:text-right border-t sm:border-t-0 pt-4 sm:pt-0 border-border">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Account Manager</p>
                <p className="text-xs font-bold text-foreground">{merchant.accountManager}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Subscription: <span className="font-semibold text-foreground">{merchant.subscriptionPlan}</span></p>
              </div>
            </div>

            {/* Profile Grid */}
            <div>
              <h4 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-3">Merchant Profile</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Category</span>
                  <span className="text-xs font-bold text-foreground">{merchant.businessCategory}</span>
                </div>
                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block flex items-center gap-1">
                    <MapPin size={10} /> Location
                  </span>
                  <span className="text-xs font-bold text-foreground">{merchant.city}, {merchant.state}</span>
                </div>
                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Onboarded</span>
                  <span className="text-xs font-bold text-foreground">{merchant.onboardingDate}</span>
                </div>
                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Integration</span>
                  <span className={`text-xs font-bold ${
                    merchant.integrationHealth === 'Good' ? 'text-emerald-500' : merchant.integrationHealth === 'Fair' ? 'text-yellow-500' : 'text-red-500'
                  }`}>{merchant.integrationHealth}</span>
                </div>
              </div>
            </div>

            {/* Transactional Metrics */}
            <div>
              <h4 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-3">Transactional Statistics</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Monthly GMV</span>
                  <span className="text-xs font-bold text-foreground">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(merchant.monthlyGMV)}
                  </span>
                  <span className={`text-[9px] font-bold block mt-1 ${
                    merchant.monthlyGMV >= merchant.previousMonthGMV ? 'text-emerald-500' : 'text-red-500'
                  }`}>
                    {merchant.monthlyGMV >= merchant.previousMonthGMV ? '+' : ''}
                    {merchant.previousMonthGMV > 0 
                      ? (((merchant.monthlyGMV - merchant.previousMonthGMV) / merchant.previousMonthGMV) * 100).toFixed(0)
                      : 0}% MoM
                  </span>
                </div>

                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Orders (Mo)</span>
                  <span className="text-xs font-bold text-foreground">{merchant.ordersThisMonth}</span>
                  <span className={`text-[9px] font-bold block mt-1 ${
                    merchant.ordersThisMonth >= merchant.ordersPreviousMonth ? 'text-emerald-500' : 'text-red-500'
                  }`}>
                    {merchant.ordersThisMonth >= merchant.ordersPreviousMonth ? '+' : ''}
                    {merchant.ordersPreviousMonth > 0 
                      ? (((merchant.ordersThisMonth - merchant.ordersPreviousMonth) / merchant.ordersPreviousMonth) * 100).toFixed(0)
                      : 0}% MoM
                  </span>
                </div>

                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Refund Rate</span>
                  <span className={`text-xs font-bold ${merchant.refundRate > 5.0 ? 'text-red-500' : 'text-foreground'}`}>
                    {merchant.refundRate.toFixed(1)}%
                  </span>
                  <span className="text-[9px] text-muted-foreground block mt-1">Target: &lt; 2.0%</span>
                </div>

                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Failed Payments</span>
                  <span className={`text-xs font-bold ${merchant.failedPayments > 0 ? 'text-red-500' : 'text-foreground'}`}>
                    {merchant.failedPayments}
                  </span>
                  <span className="text-[9px] text-muted-foreground block mt-1">This month</span>
                </div>
              </div>
            </div>

            {/* Engagement & Sentiment */}
            <div>
              <h4 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-3">Engagement & Sentiment</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Days Offline</span>
                  <span className={`text-xs font-bold ${merchant.daysSinceLastLogin > 14 ? 'text-red-500' : 'text-foreground'}`}>
                    {merchant.daysSinceLastLogin} days
                  </span>
                </div>

                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Logins / Mo</span>
                  <span className="text-xs font-bold text-foreground">{merchant.loginFrequency}</span>
                </div>

                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">Feature Adoption</span>
                  <span className="text-xs font-bold text-foreground">{merchant.featureAdoptionScore}%</span>
                </div>

                <div className="p-3 border border-border rounded-xl bg-card">
                  <span className="text-[10px] text-muted-foreground block">NPS Score</span>
                  <span className={`text-xs font-bold ${
                    merchant.npsScore > 40 ? 'text-emerald-500' : merchant.npsScore < 0 ? 'text-red-500' : 'text-yellow-500'
                  }`}>{merchant.npsScore}</span>
                </div>
              </div>
            </div>

            {/* Risk Calculation Breakdown (Transparent Weighted Formula) */}
            <div className="premium-card p-5 border border-border bg-card">
              <h4 className="text-xs font-extrabold text-foreground flex items-center gap-1.5 mb-2">
                <Info size={16} className="text-indigo-500" />
                Transparent Risk Scoring Math
              </h4>
              <p className="text-[11px] text-muted-foreground mb-4">
                Risk score calculated as a weighted sum of operational vectors totaling 100% weight.
              </p>
              
              <div className="space-y-3">
                {riskBreakdown.drivers.map((driver) => (
                  <div key={driver.factor} className="flex flex-col gap-1 border-b border-border/40 pb-2 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{driver.factor}</span>
                      <span className="font-bold text-muted-foreground">
                        Contribution: {driver.contribution.toFixed(1)} pts
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-accent rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            driver.score > 75 
                              ? 'bg-red-500' 
                              : driver.score > 40 
                                ? 'bg-orange-500' 
                                : 'bg-indigo-500'
                          }`}
                          style={{ width: `${driver.score}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground font-medium w-16 text-right">
                        (w:{(driver.weight * 100).toFixed(0)}% • sc:{driver.score.toFixed(0)})
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground italic pl-1">
                      → {driver.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendation Engine */}
            <div className="p-5 rounded-2xl border border-indigo-500/20 bg-indigo-500/5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-indigo-500 flex items-center gap-1.5">
                  <ShieldAlert size={16} />
                  Automated Success Recommendation
                </h4>
                <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
                  recommendation.priority === 'Critical' 
                    ? 'bg-red-500/10 text-red-500 border-red-500/20' 
                    : recommendation.priority === 'High' 
                      ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' 
                      : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
                }`}>
                  {recommendation.priority} Priority
                </span>
              </div>
              <div className="mt-3">
                <p className="text-sm font-extrabold text-foreground">{recommendation.action}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  <span className="font-semibold text-foreground">Trigger Reason:</span> {recommendation.reason}
                </p>
                <p className="text-xs text-indigo-500 mt-2 font-medium">
                  <span className="font-semibold text-foreground">Expected Impact:</span> {recommendation.expectedImpact}
                </p>
              </div>
            </div>

            {/* Editable Notes Section */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <MessageSquare size={12} />
                Success Agent Internal Notes
              </label>
              <textarea
                value={localNote}
                onChange={(e) => setLocalNote(e.target.value)}
                rows={3}
                placeholder="Log customer discussions, integration setbacks, or meeting summaries..."
                className="w-full rounded-xl border border-border bg-card p-3 text-xs focus:border-indigo-500 focus:outline-none placeholder:text-muted-foreground/60"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleSaveNote}
                  disabled={isSavingNote}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary/95 disabled:bg-indigo-300 text-primary-foreground text-xs font-bold rounded-xl transition-all shadow-md shadow-primary/10"
                >
                  <Save size={12} />
                  {isSavingNote ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>

            {/* Activity History Timeline */}
            <div>
              <h4 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider mb-4">Audit Timeline & Logs</h4>
              <div className="relative border-l border-border pl-6 ml-3 space-y-6">
                {timelineEvents.map((evt, idx) => {
                  const Icon = evt.icon;

                  return (
                    <div key={idx} className="relative">
                      <span className={`absolute -left-[37px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-card ${evt.color}`}>
                        <Icon size={12} />
                      </span>
                      <div>
                        <span className="text-[10px] text-muted-foreground font-semibold">{evt.date}</span>
                        <h5 className="text-xs font-bold text-foreground mt-0.5">{evt.title}</h5>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{evt.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
