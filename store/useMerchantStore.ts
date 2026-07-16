import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Merchant, DashboardFilters, AppSettings } from '../types';
import { seedMerchants } from '../utils/seedData';
import { enrichMerchant } from '../utils/riskEngine';

interface MerchantState {
  merchants: Merchant[];
  filters: DashboardFilters;
  settings: AppSettings;
  selectedMerchantId: string | null;
  
  // Merchant CRUD Actions
  addMerchant: (merchant: Omit<Merchant, 'id' | 'riskScore' | 'riskLevel' | 'recommendedAction'>) => void;
  updateMerchant: (id: string, merchant: Partial<Omit<Merchant, 'riskScore' | 'riskLevel' | 'recommendedAction'>>) => void;
  deleteMerchant: (id: string) => void;
  duplicateMerchant: (id: string) => void;
  bulkDeleteMerchants: (ids: string[]) => void;
  bulkRiskRefresh: () => void;
  resetSeedData: () => void;
  clearAllData: () => void;
  importMerchants: (imported: Merchant[]) => void;
  
  // State Actions
  setFilters: (filters: Partial<DashboardFilters>) => void;
  resetFilters: () => void;
  setSettings: (settings: Partial<AppSettings>) => void;
  setSelectedMerchantId: (id: string | null) => void;
}

const initialFilters: DashboardFilters = {
  search: '',
  riskLevel: 'all',
  businessCategory: 'all',
  state: 'all',
  accountManager: 'all',
  subscriptionPlan: 'all',
  minRevenue: 0,
  maxRevenue: 200000,
  sortBy: 'riskScore',
  sortOrder: 'desc',
};

const initialSettings: AppSettings = {
  theme: 'light',
  enableNotifications: true,
};

export const useMerchantStore = create<MerchantState>()(
  persist(
    (set, get) => ({
      merchants: seedMerchants,
      filters: initialFilters,
      settings: initialSettings,
      selectedMerchantId: null,

      // Add new merchant (auto-enriched)
      addMerchant: (rawMerchant) => {
        const id = `mch_${Date.now()}`;
        const newMerchant = enrichMerchant({
          ...rawMerchant,
          id,
        });
        set((state) => ({
          merchants: [newMerchant, ...state.merchants],
        }));
      },

      // Update merchant (auto-recomputed risk)
      updateMerchant: (id, updatedFields) => {
        set((state) => {
          const updatedMerchants = state.merchants.map((mch) => {
            if (mch.id === id) {
              // Merge existing and new fields
              const merged = { ...mch, ...updatedFields };
              // Strip calculated fields so enrichMerchant can recalculate them cleanly
              const { riskScore: _, riskLevel: __, recommendedAction: ___, ...raw } = merged;
              return enrichMerchant(raw);
            }
            return mch;
          });
          return { merchants: updatedMerchants };
        });
      },

      // Delete merchant
      deleteMerchant: (id) => {
        set((state) => ({
          merchants: state.merchants.filter((mch) => mch.id !== id),
          selectedMerchantId: state.selectedMerchantId === id ? null : state.selectedMerchantId,
        }));
      },

      // Duplicate merchant (auto-enriched copy)
      duplicateMerchant: (id) => {
        const merchantToCopy = get().merchants.find((mch) => mch.id === id);
        if (!merchantToCopy) return;

        const newId = `mch_${Date.now()}`;
        // Strip calculated fields
        const { id: _, riskScore: __, riskLevel: ___, recommendedAction: ____, ...raw } = merchantToCopy;
        
        const duplicatedMerchant = enrichMerchant({
          ...raw,
          id: newId,
          merchantName: `${merchantToCopy.merchantName} (Copy)`,
        });

        set((state) => {
          // Find original index to insert duplicated right after the original
          const index = state.merchants.findIndex((mch) => mch.id === id);
          const newMerchants = [...state.merchants];
          newMerchants.splice(index + 1, 0, duplicatedMerchant);
          return { merchants: newMerchants };
        });
      },

      // Bulk Delete
      bulkDeleteMerchants: (ids) => {
        set((state) => ({
          merchants: state.merchants.filter((mch) => !ids.includes(mch.id)),
          selectedMerchantId: state.selectedMerchantId && ids.includes(state.selectedMerchantId) ? null : state.selectedMerchantId,
        }));
      },

      // Bulk recalculate risk score (e.g. if formulas updated or dynamic time elapsed)
      bulkRiskRefresh: () => {
        set((state) => ({
          merchants: state.merchants.map((mch) => {
            const { riskScore: _, riskLevel: __, recommendedAction: ___, ...raw } = mch;
            return enrichMerchant(raw);
          }),
        }));
      },

      // Reset to 40 seeds
      resetSeedData: () => {
        set({
          merchants: seedMerchants,
          filters: initialFilters,
        });
      },

      // Clear all merchants
      clearAllData: () => {
        set({
          merchants: [],
          selectedMerchantId: null,
        });
      },

      // Import merchants from JSON
      importMerchants: (imported) => {
        // Enrich imported data to guarantee computed metrics align with engine
        const enriched = imported.map((item) => {
          const { riskScore: _, riskLevel: __, recommendedAction: ___, ...raw } = item;
          // Ensure we have a valid ID
          const id = item.id || `mch_${Math.random().toString(36).substr(2, 9)}`;
          return enrichMerchant({ ...raw, id });
        });
        set((state) => ({
          merchants: [...enriched, ...state.merchants],
        }));
      },

      // Filters
      setFilters: (newFilters) => {
        set((state) => ({
          filters: { ...state.filters, ...newFilters },
        }));
      },

      resetFilters: () => {
        set({ filters: initialFilters });
      },

      // Settings
      setSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      setSelectedMerchantId: (id) => {
        set({ selectedMerchantId: id });
      },
    }),
    {
      name: 'merchant-churn-dashboard-storage', // key in LocalStorage
    }
  )
);
