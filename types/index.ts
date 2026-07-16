export type SubscriptionPlan = 'Basic' | 'Professional' | 'Enterprise';
export type IntegrationHealth = 'Good' | 'Fair' | 'Poor';
export type RiskLevel = 'Healthy' | 'Low' | 'Medium' | 'High' | 'Critical';
export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Merchant {
  id: string;
  merchantName: string;
  businessCategory: string;
  ownerName: string;
  city: string;
  state: string;
  onboardingDate: string;
  lastActiveDate: string;
  monthlyGMV: number;
  previousMonthGMV: number;
  ordersThisMonth: number;
  ordersPreviousMonth: number;
  refundRate: number; // 0 - 100 %
  failedPayments: number;
  supportTickets: number;
  customerRating: number; // 1 - 5
  marketingCampaignParticipation: boolean;
  subscriptionPlan: SubscriptionPlan;
  loginFrequency: number; // logins per month
  integrationHealth: IntegrationHealth;
  daysSinceLastLogin: number;
  featureAdoptionScore: number; // 0 - 100
  npsScore: number; // -100 to 100
  contractRenewalDate: string;
  accountManager: string;
  riskScore: number; // 0 - 100 calculated dynamically
  riskLevel: RiskLevel; // calculated dynamically
  recommendedAction: string; // calculated dynamically
  notes: string;
}

export interface ChurnDriver {
  factor: string;
  score: number;
  weight: number;
  contribution: number;
  detail: string;
}

export interface RiskBreakdown {
  score: number;
  level: RiskLevel;
  drivers: ChurnDriver[];
}

export interface Recommendation {
  action: string;
  reason: string;
  priority: PriorityLevel;
  expectedImpact: string;
}

export interface DashboardFilters {
  search: string;
  riskLevel: string; // 'all' or specific
  businessCategory: string; // 'all' or specific
  state: string; // 'all' or specific
  accountManager: string; // 'all' or specific
  subscriptionPlan: string; // 'all' or specific
  minRevenue: number;
  maxRevenue: number;
  sortBy: 'merchantName' | 'riskScore' | 'monthlyGMV' | 'lastActiveDate' | 'ordersThisMonth' | 'refundRate';
  sortOrder: 'asc' | 'desc';
}

export interface AppSettings {
  theme: 'light' | 'dark';
  enableNotifications: boolean;
}
