'use client';

import { useState, useEffect } from 'react';
import { useMerchantStore } from '../../store/useMerchantStore';
import { Merchant, SubscriptionPlan, IntegrationHealth } from '../../types';
import { 
  X, 
  Save, 
  Plus, 
  Info,
  DollarSign,
  TrendingUp,
  Activity,
  Heart
} from 'lucide-react';
import { 
  businessCategories, 
  accountManagers, 
  subscriptionPlans, 
  usStates 
} from '../../utils/seedData';

interface MerchantFormProps {
  isOpen: boolean;
  onClose: () => void;
  merchantId?: string | null; // if provided, we are in Edit mode
}

const emptyMerchant = {
  merchantName: '',
  businessCategory: 'Fashion',
  ownerName: '',
  city: '',
  state: 'CA',
  onboardingDate: new Date().toISOString().split('T')[0],
  lastActiveDate: new Date().toISOString().split('T')[0],
  monthlyGMV: 15000,
  previousMonthGMV: 15000,
  ordersThisMonth: 150,
  ordersPreviousMonth: 150,
  refundRate: 1.0,
  failedPayments: 0,
  supportTickets: 0,
  customerRating: 4.5,
  marketingCampaignParticipation: false,
  subscriptionPlan: 'Basic' as SubscriptionPlan,
  loginFrequency: 10,
  integrationHealth: 'Good' as IntegrationHealth,
  daysSinceLastLogin: 1,
  featureAdoptionScore: 60,
  npsScore: 50,
  contractRenewalDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  accountManager: 'Alex Mercer',
  notes: '',
};

export default function MerchantForm({ isOpen, onClose, merchantId }: MerchantFormProps) {
  const addMerchant = useMerchantStore((state) => state.addMerchant);
  const updateMerchant = useMerchantStore((state) => state.updateMerchant);
  const merchants = useMerchantStore((state) => state.merchants);

  const [formData, setFormData] = useState(emptyMerchant);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'general' | 'revenue' | 'sentiment'>('general');

  // Load existing merchant data on edit mode
  useEffect(() => {
    if (merchantId) {
      const existing = merchants.find((m) => m.id === merchantId);
      if (existing) {
        setFormData({
          merchantName: existing.merchantName,
          businessCategory: existing.businessCategory,
          ownerName: existing.ownerName,
          city: existing.city,
          state: existing.state,
          onboardingDate: existing.onboardingDate,
          lastActiveDate: existing.lastActiveDate,
          monthlyGMV: existing.monthlyGMV,
          previousMonthGMV: existing.previousMonthGMV,
          ordersThisMonth: existing.ordersThisMonth,
          ordersPreviousMonth: existing.ordersPreviousMonth,
          refundRate: existing.refundRate,
          failedPayments: existing.failedPayments,
          supportTickets: existing.supportTickets,
          customerRating: existing.customerRating,
          marketingCampaignParticipation: existing.marketingCampaignParticipation,
          subscriptionPlan: existing.subscriptionPlan,
          loginFrequency: existing.loginFrequency,
          integrationHealth: existing.integrationHealth,
          daysSinceLastLogin: existing.daysSinceLastLogin,
          featureAdoptionScore: existing.featureAdoptionScore,
          npsScore: existing.npsScore,
          contractRenewalDate: existing.contractRenewalDate,
          accountManager: existing.accountManager,
          notes: existing.notes || '',
        });
      }
    } else {
      setFormData(emptyMerchant);
    }
    setFormErrors({});
    setActiveTab('general');
  }, [merchantId, merchants, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    let parsedValue: any = value;
    if (type === 'number') {
      parsedValue = parseFloat(value);
      if (isNaN(parsedValue)) parsedValue = 0;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: parsedValue,
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.merchantName.trim()) errors.merchantName = 'Merchant Name is required';
    if (!formData.ownerName.trim()) errors.ownerName = 'Owner Name is required';
    if (!formData.city.trim()) errors.city = 'City is required';
    if (formData.monthlyGMV < 0) errors.monthlyGMV = 'GMV cannot be negative';
    if (formData.refundRate < 0 || formData.refundRate > 100) errors.refundRate = 'Refund rate must be between 0% and 100%';
    if (formData.customerRating < 1.0 || formData.customerRating > 5.0) errors.customerRating = 'Rating must be between 1.0 and 5.0';
    if (formData.npsScore < -100 || formData.npsScore > 100) errors.npsScore = 'NPS must be between -100 and 100';
    if (formData.featureAdoptionScore < 0 || formData.featureAdoptionScore > 100) errors.featureAdoptionScore = 'Adoption score must be between 0 and 100';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      // Focus tab with error if appropriate
      if (formErrors.merchantName || formErrors.ownerName || formErrors.city) {
        setActiveTab('general');
      } else if (formErrors.monthlyGMV || formErrors.refundRate) {
        setActiveTab('revenue');
      } else if (formErrors.customerRating || formErrors.npsScore || formErrors.featureAdoptionScore) {
        setActiveTab('sentiment');
      }
      return;
    }

    if (merchantId) {
      updateMerchant(merchantId, formData);
    } else {
      addMerchant(formData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop overlay */}
      <div onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-xs" />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h3 className="text-base font-extrabold text-foreground">
              {merchantId ? 'Modify Merchant Profile' : 'Register New Merchant'}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {merchantId ? 'Update telemetry metrics and contract details' : 'Register basic profiles and initialize CS tracking'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-accent/50 text-muted hover:text-foreground hover:bg-accent focus:outline-none"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-border bg-accent/20 px-4">
          <button
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'general'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Plus size={14} /> Profile & General
          </button>
          <button
            onClick={() => setActiveTab('revenue')}
            className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'revenue'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <DollarSign size={14} /> Revenue & Operations
          </button>
          <button
            onClick={() => setActiveTab('sentiment')}
            className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'sentiment'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Heart size={14} /> Sentiment & Support
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* TAB 1: GENERAL PROFILE */}
          {activeTab === 'general' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Merchant Name *</label>
                <input
                  type="text"
                  name="merchantName"
                  value={formData.merchantName}
                  onChange={handleChange}
                  placeholder="e.g. Atlas Retail Group"
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.merchantName && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.merchantName}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Owner Name *</label>
                <input
                  type="text"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleChange}
                  placeholder="e.g. Richard Hendricks"
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.ownerName && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.ownerName}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Business Category</label>
                <select
                  name="businessCategory"
                  value={formData.businessCategory}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                >
                  {businessCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Account Manager</label>
                <select
                  name="accountManager"
                  value={formData.accountManager}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                >
                  {accountManagers.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Redwood City"
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.city && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.city}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">State</label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                >
                  {usStates.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Subscription Plan</label>
                <select
                  name="subscriptionPlan"
                  value={formData.subscriptionPlan}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                >
                  {subscriptionPlans.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Onboarding Date</label>
                <input
                  type="date"
                  name="onboardingDate"
                  value={formData.onboardingDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Contract Renewal Date</label>
                <input
                  type="date"
                  name="contractRenewalDate"
                  value={formData.contractRenewalDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* TAB 2: REVENUE & OPERATIONS */}
          {activeTab === 'revenue' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Monthly GMV ($) *</label>
                <input
                  type="number"
                  name="monthlyGMV"
                  value={formData.monthlyGMV}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.monthlyGMV && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.monthlyGMV}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Previous Month GMV ($) *</label>
                <input
                  type="number"
                  name="previousMonthGMV"
                  value={formData.previousMonthGMV}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Orders This Month *</label>
                <input
                  type="number"
                  name="ordersThisMonth"
                  value={formData.ordersThisMonth}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Orders Previous Month *</label>
                <input
                  type="number"
                  name="ordersPreviousMonth"
                  value={formData.ordersPreviousMonth}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Refund Rate (%) *</label>
                <input
                  type="number"
                  step="0.1"
                  name="refundRate"
                  value={formData.refundRate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.refundRate && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.refundRate}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Failed Payments *</label>
                <input
                  type="number"
                  name="failedPayments"
                  value={formData.failedPayments}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Integration Health</label>
                <select
                  name="integrationHealth"
                  value={formData.integrationHealth}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                >
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
            </div>
          )}

          {/* TAB 3: SENTIMENT & ENGAGEMENT */}
          {activeTab === 'sentiment' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Customer Rating (1.0 - 5.0) *</label>
                <input
                  type="number"
                  step="0.1"
                  name="customerRating"
                  value={formData.customerRating}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.customerRating && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.customerRating}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">NPS Score (-100 to 100) *</label>
                <input
                  type="number"
                  name="npsScore"
                  value={formData.npsScore}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.npsScore && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.npsScore}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Feature Adoption Score (0 - 100) *</label>
                <input
                  type="number"
                  name="featureAdoptionScore"
                  value={formData.featureAdoptionScore}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
                {formErrors.featureAdoptionScore && (
                  <p className="text-[10px] text-red-500 font-bold">{formErrors.featureAdoptionScore}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Days Since Last Login *</label>
                <input
                  type="number"
                  name="daysSinceLastLogin"
                  value={formData.daysSinceLastLogin}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Logins This Month *</label>
                <input
                  type="number"
                  name="loginFrequency"
                  value={formData.loginFrequency}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-foreground">Open Support Tickets *</label>
                <input
                  type="number"
                  name="supportTickets"
                  value={formData.supportTickets}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="col-span-1 sm:col-span-2 flex items-center gap-3 p-3 border border-border rounded-xl bg-accent/20">
                <input
                  type="checkbox"
                  id="marketingCampaignParticipation"
                  name="marketingCampaignParticipation"
                  checked={formData.marketingCampaignParticipation}
                  onChange={handleCheckboxChange}
                  className="h-4.5 w-4.5 rounded-md border-border bg-card focus:outline-none text-primary"
                />
                <label htmlFor="marketingCampaignParticipation" className="text-xs font-bold text-foreground cursor-pointer select-none">
                  Participating in active marketing campaigns
                </label>
              </div>

              <div className="col-span-1 sm:col-span-2 space-y-1">
                <label className="text-xs font-bold text-foreground">Customer Success Manager Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Record customer status highlights..."
                  className="w-full rounded-xl border border-border bg-card p-3 text-xs focus:border-primary focus:outline-none placeholder:text-muted-foreground/60"
                />
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border p-5 bg-accent/20 rounded-b-2xl">
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-medium">
            <Info size={12} className="text-indigo-500" />
            <span>Form values will automatically recalculate the risk tier.</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-border hover:bg-accent text-foreground text-xs font-semibold rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold rounded-xl transition-all shadow-md shadow-primary/10"
            >
              <Save size={14} />
              Save Merchant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
