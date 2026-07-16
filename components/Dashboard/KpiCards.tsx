'use client';

import { useMerchantStore } from '../../store/useMerchantStore';
import { 
  Users, 
  AlertOctagon, 
  Activity, 
  DollarSign, 
  ShieldAlert, 
  TrendingUp, 
  TrendingDown, 
  Heart 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useIsMounted } from '../../hooks/useIsMounted';

export default function KpiCards() {
  const isMounted = useIsMounted();
  const merchants = useMerchantStore((state) => state.merchants);

  if (!isMounted || merchants.length === 0) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-28 rounded-xl border border-border bg-card animate-pulse" />
        ))}
      </div>
    );
  }

  // Metric calculations
  const totalCount = merchants.length;
  
  const highRiskCount = merchants.filter(
    (m) => m.riskLevel === 'High' || m.riskLevel === 'Critical'
  ).length;

  const healthyCount = merchants.filter(
    (m) => m.riskLevel === 'Healthy'
  ).length;

  const totalRiskScore = merchants.reduce((sum, m) => sum + m.riskScore, 0);
  const avgRiskScore = totalCount > 0 ? Math.round(totalRiskScore / totalCount) : 0;

  const currentGMV = merchants.reduce((sum, m) => sum + m.monthlyGMV, 0);
  const previousGMV = merchants.reduce((sum, m) => sum + m.previousMonthGMV, 0);
  
  // MoM growth
  let gmvGrowthPct = 0;
  if (previousGMV > 0) {
    gmvGrowthPct = ((currentGMV - previousGMV) / previousGMV) * 100;
  }

  // Revenue Lost At Risk (GMV of High/Critical merchants)
  const revenueAtRisk = merchants
    .filter((m) => m.riskLevel === 'High' || m.riskLevel === 'Critical')
    .reduce((sum, m) => sum + m.monthlyGMV, 0);

  // Formatting helpers
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const cardsData = [
    {
      title: 'Total Merchants',
      value: totalCount,
      icon: Users,
      color: 'bg-indigo-500/10 text-indigo-500',
      description: 'Active on platform',
      trend: null,
    },
    {
      title: 'High/Critical Risk',
      value: highRiskCount,
      icon: ShieldAlert,
      color: 'bg-red-500/10 text-red-500',
      description: `${Math.round((highRiskCount / totalCount) * 100)}% of total cohort`,
      trend: highRiskCount > 5 ? 'bad' : 'good',
    },
    {
      title: 'Average Risk Score',
      value: `${avgRiskScore}/100`,
      icon: Activity,
      color: avgRiskScore > 50 ? 'bg-orange-500/10 text-orange-500' : 'bg-emerald-500/10 text-emerald-500',
      description: avgRiskScore > 50 ? 'Needs attention' : 'Generally healthy',
      trend: null,
    },
    {
      title: 'Monthly Revenue',
      value: formatCurrency(currentGMV),
      icon: DollarSign,
      color: 'bg-emerald-500/10 text-emerald-500',
      description: `${gmvGrowthPct >= 0 ? '+' : ''}${gmvGrowthPct.toFixed(1)}% MoM`,
      trend: gmvGrowthPct >= 0 ? 'up' : 'down',
    },
    {
      title: 'Revenue At Risk',
      value: formatCurrency(revenueAtRisk),
      icon: AlertOctagon,
      color: 'bg-orange-500/10 text-orange-500',
      description: `${Math.round((revenueAtRisk / currentGMV) * 100)}% of total GMV`,
      trend: revenueAtRisk > 0.3 * currentGMV ? 'bad' : 'good',
    },
    {
      title: 'Healthy Merchants',
      value: healthyCount,
      icon: Heart,
      color: 'bg-emerald-500/10 text-emerald-500',
      description: `${Math.round((healthyCount / totalCount) * 100)}% retention base`,
      trend: null,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
    >
      {cardsData.map((card, idx) => {
        const Icon = card.icon;

        return (
          <motion.div
            key={idx}
            variants={itemVariants}
            className="premium-card p-5 flex flex-col justify-between border border-border"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl ${card.color}`}>
                <Icon size={18} />
              </div>
            </div>
            
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground tracking-tight">
                {card.value}
              </span>
              {card.trend === 'up' && (
                <span className="flex items-center text-[10px] font-semibold text-emerald-500">
                  <TrendingUp size={10} className="mr-0.5" />
                  Growth
                </span>
              )}
              {card.trend === 'down' && (
                <span className="flex items-center text-[10px] font-semibold text-red-500">
                  <TrendingDown size={10} className="mr-0.5" />
                  Decline
                </span>
              )}
            </div>

            <div className="mt-1 flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground font-medium">
                {card.description}
              </span>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
