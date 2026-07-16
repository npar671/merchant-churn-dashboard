'use client';

import { useMerchantStore } from '@/store/useMerchantStore';
import { useIsMounted } from '@/hooks/useIsMounted';
import { calculateRiskBreakdown } from '@/utils/riskEngine';
import { businessCategories } from '@/utils/seedData';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar 
} from 'recharts';
import { 
  TrendingDown, 
  AlertTriangle, 
  Heart, 
  DollarSign, 
  TrendingUp, 
  Compass, 
  Activity, 
  PieChart 
} from 'lucide-react';

export default function AnalyticsPage() {
  const isMounted = useIsMounted();
  const merchants = useMerchantStore((state) => state.merchants);

  // If loading or empty
  if (!isMounted || merchants.length === 0) {
    return <div className="h-96 w-full rounded-xl border border-border bg-card animate-pulse" />;
  }

  const totalCount = merchants.length;
  const criticalCount = merchants.filter(m => m.riskLevel === 'Critical').length;
  const highCount = merchants.filter(m => m.riskLevel === 'High').length;
  const mediumCount = merchants.filter(m => m.riskLevel === 'Medium').length;
  const lowCount = merchants.filter(m => m.riskLevel === 'Low').length;
  const healthyCount = merchants.filter(m => m.riskLevel === 'Healthy').length;

  // 1. Predicted Churn Ratio (High & Critical Risk Tiers)
  const predictedChurnRate = ((criticalCount + highCount) / totalCount) * 100;

  // 2. Average GMV
  const totalGMV = merchants.reduce((sum, m) => sum + m.monthlyGMV, 0);
  const averageGMV = totalCount > 0 ? totalGMV / totalCount : 0;

  // 3. Total Revenue at Risk
  const revenueAtRisk = merchants
    .filter(m => m.riskLevel === 'High' || m.riskLevel === 'Critical')
    .reduce((sum, m) => sum + m.monthlyGMV, 0);

  // 4. Sentiment Average (NPS and Rating)
  const averageNPS = Math.round(merchants.reduce((sum, m) => sum + m.npsScore, 0) / totalCount);
  const averageRating = merchants.reduce((sum, m) => sum + m.customerRating, 0) / totalCount;

  // 5. Calculate Global Churn Drivers (Aggregate contributions of all 11 factors)
  const driverSums: Record<string, { sum: number; count: number }> = {};
  merchants.forEach((m) => {
    const breakdown = calculateRiskBreakdown(m);
    breakdown.drivers.forEach((drv) => {
      if (!driverSums[drv.factor]) {
        driverSums[drv.factor] = { sum: 0, count: 0 };
      }
      driverSums[drv.factor].sum += drv.score;
      driverSums[drv.factor].count += 1;
    });
  });

  const globalDriversData = Object.entries(driverSums).map(([name, d]) => ({
    name,
    AverageScore: Math.round(d.sum / d.count),
  })).sort((a, b) => b.AverageScore - a.AverageScore);

  // 6. Risk Heatmap: Category vs Risk Level Matrix
  const riskLevels = ['Healthy', 'Low', 'Medium', 'High', 'Critical'] as const;
  const heatmapData = businessCategories.map((category) => {
    const row: Record<string, any> = { category };
    riskLevels.forEach((lvl) => {
      row[lvl] = merchants.filter(m => m.businessCategory === category && m.riskLevel === lvl).length;
    });
    return row;
  });

  // 7. Merchant Category Deep Analysis
  const categorySummary = businessCategories.map((category) => {
    const catMerchants = merchants.filter(m => m.businessCategory === category);
    const count = catMerchants.length;
    const catGMV = catMerchants.reduce((sum, m) => sum + m.monthlyGMV, 0);
    const avgRisk = count > 0 
      ? Math.round(catMerchants.reduce((sum, m) => sum + m.riskScore, 0) / count)
      : 0;
    const avgRefund = count > 0
      ? catMerchants.reduce((sum, m) => sum + m.refundRate, 0) / count
      : 0;
    const atRiskCount = catMerchants.filter(m => m.riskLevel === 'High' || m.riskLevel === 'Critical').length;
    const riskRatio = count > 0 ? (atRiskCount / count) * 100 : 0;

    return {
      category,
      count,
      totalGMV: catGMV,
      avgRisk,
      avgRefund,
      riskRatio,
    };
  }).sort((a, b) => b.avgRisk - a.avgRisk); // sort by highest average risk first

  // Heatmap background color styling density check
  const getHeatmapColor = (count: number) => {
    if (count === 0) return 'bg-accent/20 text-muted-foreground/40';
    if (count <= 1) return 'bg-red-500/10 text-red-500 font-medium border border-red-500/10';
    if (count <= 3) return 'bg-red-500/30 text-red-600 font-bold border border-red-500/20';
    return 'bg-red-500/60 text-white font-extrabold border border-red-500/30';
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Introduction Header */}
      <div>
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">
          Churn Analytics & Deep Metrics
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Cohorted statistics, mathematical churn driver analysis, and category heatmaps.
        </p>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Churn Rate */}
        <div className="premium-card p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Predicted Churn Rate</span>
            <div className="p-2 rounded-xl bg-red-500/10 text-red-500">
              <TrendingDown size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">{predictedChurnRate.toFixed(1)}%</span>
            <span className="text-[10px] text-muted-foreground font-semibold">Cohort base</span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            % of merchants currently in High/Critical risk tiers
          </p>
        </div>

        {/* Total GMV */}
        <div className="premium-card p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Average Monthly GMV</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">{formatCurrency(averageGMV)}</span>
            <span className="text-[10px] text-muted-foreground font-semibold">Per merchant</span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            Total active monthly GMV is {formatCurrency(totalGMV)}
          </p>
        </div>

        {/* Revenue At Risk */}
        <div className="premium-card p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Revenue At Risk</span>
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">{formatCurrency(revenueAtRisk)}</span>
            <span className="text-[10px] text-red-500 font-bold">
              {((revenueAtRisk / totalGMV) * 100).toFixed(0)}% of GMV
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            GMV matching High & Critical risk merchants
          </p>
        </div>

        {/* Customer Sentiment */}
        <div className="premium-card p-5 border border-border flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Net Promoter Score (NPS)</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Heart size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">{averageNPS}</span>
            <span className="text-[10px] text-muted-foreground font-semibold">
              Rating: {averageRating.toFixed(1)}/5★
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            Average NPS sentiment score across cohort
          </p>
        </div>
      </div>

      {/* Grid: Global Drivers Radar & Risk Density Heatmap */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Radar: Global Churn Drivers */}
        <div className="premium-card p-6 lg:col-span-2 border border-border flex flex-col justify-between h-[360px]">
          <div>
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Compass size={16} className="text-indigo-500 animate-spin-slow" />
              Global Churn Drivers Severity
            </h3>
            <p className="text-xs text-muted-foreground">Average points contribution across the cohort (out of 100)</p>
          </div>
          <div className="flex-1 w-full mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={globalDriversData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="name" stroke="var(--muted)" fontSize={8} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={8} stroke="var(--muted)" />
                <Radar name="Severity" dataKey="AverageScore" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                <Tooltip
                  contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Heatmap: Category vs Risk Level density */}
        <div className="premium-card p-6 lg:col-span-3 border border-border flex flex-col justify-between h-[360px]">
          <div>
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Activity size={16} className="text-red-500" />
              Segment Vulnerability Density Heatmap
            </h3>
            <p className="text-xs text-muted-foreground">Grid density representing counts of merchants in category vs risk level</p>
          </div>

          <div className="flex-1 w-full mt-4 overflow-y-auto">
            <table className="w-full text-center border-collapse text-xs select-none">
              <thead>
                <tr className="border-b border-border bg-accent/20 text-[9px] font-bold text-muted-foreground uppercase">
                  <th className="p-2 text-left">Category</th>
                  {riskLevels.map((lvl) => (
                    <th key={lvl} className="p-2 w-16">{lvl}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {heatmapData.map((row) => (
                  <tr key={row.category} className="hover:bg-accent/10">
                    <td className="p-2 text-left font-semibold text-foreground">{row.category}</td>
                    {riskLevels.map((lvl) => {
                      const count = row[lvl] || 0;
                      return (
                        <td key={lvl} className="p-1">
                          <div className={`p-1.5 rounded-lg text-center ${getHeatmapColor(count)}`}>
                            {count}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Category Deep Summary Table */}
      <div className="premium-card p-6 border border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <PieChart size={16} className="text-primary" />
              Industry Segment Performance Details
            </h3>
            <p className="text-xs text-muted-foreground">Transactional revenue, refund rates, and risk indices by sector</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-accent/20 text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="p-3">Category</th>
                <th className="p-3 text-center">Merchants</th>
                <th className="p-3">Total Monthly Revenue</th>
                <th className="p-3 text-center">Avg Risk Index</th>
                <th className="p-3 text-center">Avg Refund Rate</th>
                <th className="p-3 text-center">Predicted Churn Ratio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {categorySummary.map((summary) => (
                <tr key={summary.category} className="hover:bg-accent/10">
                  <td className="p-3 font-semibold text-foreground">{summary.category}</td>
                  <td className="p-3 text-center font-semibold text-foreground">{summary.count}</td>
                  <td className="p-3 font-bold text-foreground">{formatCurrency(summary.totalGMV)}</td>
                  <td className="p-3 text-center font-bold">
                    <span className={`inline-block px-2 py-0.5 rounded-lg border ${
                      summary.avgRisk > 65 
                        ? 'bg-red-500/10 text-red-500 border-red-500/20' 
                        : summary.avgRisk > 40 
                          ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' 
                          : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                    }`}>
                      {summary.avgRisk} / 100
                    </span>
                  </td>
                  <td className="p-3 text-center font-medium text-foreground">{summary.avgRefund.toFixed(1)}%</td>
                  <td className="p-3 text-center font-bold">
                    <span className={`${summary.riskRatio > 40 ? 'text-red-500' : summary.riskRatio > 15 ? 'text-yellow-600' : 'text-emerald-500'}`}>
                      {summary.riskRatio.toFixed(0)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
