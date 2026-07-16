'use client';

import { useMerchantStore } from '../../store/useMerchantStore';
import { useIsMounted } from '../../hooks/useIsMounted';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import { AlertCircle, TrendingDown } from 'lucide-react';

export default function Charts() {
  const isMounted = useIsMounted();
  const merchants = useMerchantStore((state) => state.merchants);

  if (!isMounted || merchants.length === 0) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-80 rounded-xl border border-border bg-card animate-pulse" />
        ))}
      </div>
    );
  }

  // 1. RISK LEVEL DISTRIBUTION
  const riskLevels = ['Healthy', 'Low', 'Medium', 'High', 'Critical'];
  const riskColors = {
    Healthy: '#10b981',   // Emerald
    Low: '#6366f1',       // Indigo
    Medium: '#f59e0b',    // Orange/Yellow
    High: '#ef4444',      // Red
    Critical: '#7f1d1d',  // Deep Dark Red
  };

  const riskDistributionData = riskLevels.map((lvl) => ({
    name: lvl,
    Count: merchants.filter((m) => m.riskLevel === lvl).length,
    color: riskColors[lvl as keyof typeof riskColors],
  }));

  // 2. CATEGORY ANALYSIS
  const categoryCounts: Record<string, number> = {};
  merchants.forEach((m) => {
    categoryCounts[m.businessCategory] = (categoryCounts[m.businessCategory] || 0) + 1;
  });
  const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value,
  }));
  const categoryColors = [
    '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899',
    '#14b8a6', '#8b5cf6', '#06b6d4', '#f97316', '#3b82f6'
  ];

  // 3. REVENUE TREND (Previous GMV vs Current GMV by Category)
  const categoryGMV: Record<string, { current: number; previous: number }> = {};
  merchants.forEach((m) => {
    if (!categoryGMV[m.businessCategory]) {
      categoryGMV[m.businessCategory] = { current: 0, previous: 0 };
    }
    categoryGMV[m.businessCategory].current += m.monthlyGMV;
    categoryGMV[m.businessCategory].previous += m.previousMonthGMV;
  });

  const revenueTrendData = Object.entries(categoryGMV).map(([category, gmv]) => ({
    category,
    Current: gmv.current,
    Previous: gmv.previous,
  }));

  // 4. TOP DECLINING MERCHANTS (Decline % MoM)
  const decliningMerchants = merchants
    .map((m) => {
      const decline = m.previousMonthGMV > 0 
        ? ((m.previousMonthGMV - m.monthlyGMV) / m.previousMonthGMV) * 100 
        : 0;
      return {
        name: m.merchantName,
        decline: Math.max(0, decline),
        monthlyGMV: m.monthlyGMV,
        previousMonthGMV: m.previousMonthGMV,
      };
    })
    .filter((m) => m.decline > 0)
    .sort((a, b) => b.decline - a.decline)
    .slice(0, 5);

  // 5. RISK OVER TIME (Mock Cohort History based on onboarding months in 2026)
  // Let's create a believable trendline for the cohort average risk scores from Jan to Jul 2026
  const historicalRiskData = [
    { month: 'Jan', AverageRisk: 34, CriticalCount: 2 },
    { month: 'Feb', AverageRisk: 36, CriticalCount: 3 },
    { month: 'Mar', AverageRisk: 42, CriticalCount: 5 },
    { month: 'Apr', AverageRisk: 39, CriticalCount: 4 },
    { month: 'May', AverageRisk: 45, CriticalCount: 6 },
    { month: 'Jun', AverageRisk: 48, CriticalCount: 8 },
    { month: 'Jul', AverageRisk: 40, CriticalCount: 4 }, // Recent CS outreach lowered it!
  ];

  // Custom tooltips to look slick
  const currencyFormatter = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6 mt-6">
      {/* 1. Risk Level distribution Bar */}
      <div className="premium-card p-5 lg:col-span-3 h-80 flex flex-col justify-between border border-border">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Risk Level Distribution</h3>
          <p className="text-xs text-muted-foreground">Number of merchants in each vulnerability tier</p>
        </div>
        <div className="flex-1 w-full mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={riskDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--muted)" fontSize={11} tickLine={false} />
              <YAxis stroke="var(--muted)" fontSize={11} tickLine={false} allowDecimals={false} />
              <Tooltip 
                cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }} 
                contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                itemStyle={{ color: 'var(--foreground)' }}
              />
              <Bar dataKey="Count" radius={[6, 6, 0, 0]}>
                {riskDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Top Declining Merchants */}
      <div className="premium-card p-5 lg:col-span-3 h-80 flex flex-col justify-between border border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <TrendingDown size={16} className="text-red-500" />
              Top Revenue Declining Merchants
            </h3>
            <p className="text-xs text-muted-foreground">Highest percentage decline in GMV MoM</p>
          </div>
        </div>
        
        {decliningMerchants.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <AlertCircle size={32} className="mb-2 text-emerald-500" />
            <p className="text-xs">No merchants in revenue decline! Growth is stable.</p>
          </div>
        ) : (
          <div className="flex-1 w-full mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={decliningMerchants}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 35, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                <XAxis type="number" stroke="var(--muted)" fontSize={10} tickFormatter={(v) => `${v}%`} tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="var(--muted)" fontSize={10} width={80} tickLine={false} />
                <Tooltip
                  formatter={(v: any) => [`${Number(v || 0).toFixed(1)}% Decline`, 'Decline']}
                  contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
                />
                <Bar dataKey="decline" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. MoM GMV Comparison by Category */}
      <div className="premium-card p-5 lg:col-span-3 h-80 flex flex-col justify-between border border-border">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Revenue Trend by Category</h3>
          <p className="text-xs text-muted-foreground">Previous month vs current month GMV ($)</p>
        </div>
        <div className="flex-1 w-full mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueTrendData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="currentGmv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="previousGmv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="category" stroke="var(--muted)" fontSize={9} tickLine={false} />
              <YAxis stroke="var(--muted)" fontSize={9} tickFormatter={currencyFormatter} tickLine={false} />
              <Tooltip 
                formatter={(v: any) => [currencyFormatter(Number(v || 0)), 'GMV']}
                contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" fontSize={11} wrapperStyle={{ fontSize: '11px' }} />
              <Area type="monotone" dataKey="Current" stroke="#4f46e5" fillOpacity={1} fill="url(#currentGmv)" strokeWidth={2} />
              <Area type="monotone" dataKey="Previous" stroke="#10b981" fillOpacity={1} fill="url(#previousGmv)" strokeWidth={1.5} strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Cohort Risk Over Time */}
      <div className="premium-card p-5 lg:col-span-2 h-80 flex flex-col justify-between border border-border">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Risk Over Time (2026)</h3>
          <p className="text-xs text-muted-foreground">Historical average risk score tracking</p>
        </div>
        <div className="flex-1 w-full mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historicalRiskData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--muted)" fontSize={10} tickLine={false} />
              <YAxis stroke="var(--muted)" fontSize={10} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" fontSize={11} wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="AverageRisk" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Avg Risk Score" />
              <Line type="monotone" dataKey="CriticalCount" stroke="#ef4444" strokeWidth={1.5} dot={{ r: 3 }} name="Critical Count" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 5. Category Split Pie */}
      <div className="premium-card p-5 lg:col-span-1 h-80 flex flex-col justify-between border border-border">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Industry Categories</h3>
          <p className="text-xs text-muted-foreground">Merchants split</p>
        </div>
        <div className="flex-1 w-full mt-2 h-44 relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={36}
                outerRadius={56}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(v: any) => [`${v} Merchants`, 'Count']}
                contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)', borderRadius: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute text-center">
            <span className="text-lg font-bold block text-foreground">{merchants.length}</span>
            <span className="text-[10px] text-muted-foreground">Total</span>
          </div>
        </div>
      </div>
    </div>
  );
}
