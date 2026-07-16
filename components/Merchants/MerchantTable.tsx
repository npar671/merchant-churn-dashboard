'use client';

import { useState, useMemo } from 'react';
import { useMerchantStore } from '../../store/useMerchantStore';
import { Merchant, RiskLevel, SubscriptionPlan } from '../../types';
import { 
  Search, 
  ChevronUp, 
  ChevronDown, 
  Trash2, 
  Copy, 
  Edit3, 
  Eye, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  Filter, 
  Plus, 
  X,
  SlidersHorizontal,
  FolderOpen
} from 'lucide-react';
import { 
  businessCategories, 
  accountManagers, 
  subscriptionPlans, 
  usStates 
} from '../../utils/seedData';
import { useIsMounted } from '../../hooks/useIsMounted';
import MerchantForm from './MerchantForm';

const ITEMS_PER_PAGE = 8;

export default function MerchantTable() {
  const isMounted = useIsMounted();
  const merchants = useMerchantStore((state) => state.merchants);
  const filters = useMerchantStore((state) => state.filters);
  const setFilters = useMerchantStore((state) => state.setFilters);
  const resetFilters = useMerchantStore((state) => state.resetFilters);
  const deleteMerchant = useMerchantStore((state) => state.deleteMerchant);
  const duplicateMerchant = useMerchantStore((state) => state.duplicateMerchant);
  const bulkDeleteMerchants = useMerchantStore((state) => state.bulkDeleteMerchants);
  const bulkRiskRefresh = useMerchantStore((state) => state.bulkRiskRefresh);
  const setSelectedMerchantId = useMerchantStore((state) => state.setSelectedMerchantId);

  // Local Table States
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Filter & Search Logic
  const filteredMerchants = useMemo(() => {
    return merchants.filter((mch) => {
      // 1. Search Query (Matches name, owner, city, manager)
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesName = mch.merchantName.toLowerCase().includes(query);
        const matchesOwner = mch.ownerName.toLowerCase().includes(query);
        const matchesCity = mch.city.toLowerCase().includes(query);
        const matchesManager = mch.accountManager.toLowerCase().includes(query);
        
        if (!matchesName && !matchesOwner && !matchesCity && !matchesManager) {
          return false;
        }
      }

      // 2. Risk Level Filter
      if (filters.riskLevel !== 'all' && mch.riskLevel !== filters.riskLevel) {
        return false;
      }

      // 3. Business Category Filter
      if (filters.businessCategory !== 'all' && mch.businessCategory !== filters.businessCategory) {
        return false;
      }

      // 4. Account Manager Filter
      if (filters.accountManager !== 'all' && mch.accountManager !== filters.accountManager) {
        return false;
      }

      // 5. Subscription Plan Filter
      if (filters.subscriptionPlan !== 'all' && mch.subscriptionPlan !== filters.subscriptionPlan) {
        return false;
      }

      // 6. State Filter
      if (filters.state !== 'all' && mch.state !== filters.state) {
        return false;
      }

      // 7. GMV range filter
      if (mch.monthlyGMV < filters.minRevenue || mch.monthlyGMV > filters.maxRevenue) {
        return false;
      }

      return true;
    });
  }, [merchants, filters]);

  // Sorting Logic
  const sortedMerchants = useMemo(() => {
    const sorted = [...filteredMerchants];
    const { sortBy, sortOrder } = filters;

    sorted.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      // Date comparison logic
      if (sortBy === 'lastActiveDate') {
        valA = new Date(a.lastActiveDate).getTime();
        valB = new Date(b.lastActiveDate).getTime();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredMerchants, filters]);

  // Pagination Slice
  const paginatedMerchants = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedMerchants.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedMerchants, currentPage]);

  const totalPages = Math.ceil(sortedMerchants.length / ITEMS_PER_PAGE) || 1;

  // Reset pagination if filters change
  useMemo(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [filters]);

  // Checkbox Selection
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const pageIds = paginatedMerchants.map((m) => m.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageIds = paginatedMerchants.map((m) => m.id);
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((rowId) => rowId !== id));
    }
  };

  const handleSort = (column: typeof filters.sortBy) => {
    if (filters.sortBy === column) {
      setFilters({ sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' });
    } else {
      setFilters({ sortBy: column, sortOrder: 'desc' });
    }
  };

  // Bulk Operations
  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete the ${selectedIds.length} selected merchants?`)) {
      bulkDeleteMerchants(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleBulkRiskRefresh = () => {
    bulkRiskRefresh();
    alert('Risk scores recalculated based on latest parameters.');
  };

  // Render sorting arrows
  const renderSortIndicator = (column: typeof filters.sortBy) => {
    if (filters.sortBy !== column) return null;
    return filters.sortOrder === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  // Row Colors
  const riskBadgeColors = {
    Healthy: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Low: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    Medium: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
    High: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
    Critical: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  if (!isMounted) {
    return <div className="h-96 w-full rounded-xl border border-border bg-card animate-pulse" />;
  }

  const isAllPageSelected = paginatedMerchants.length > 0 && paginatedMerchants.every((m) => selectedIds.includes(m.id));

  return (
    <div className="space-y-4">
      {/* Search and Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Search input & Toggle panel */}
        <div className="flex items-center gap-2 flex-1 max-w-lg">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground/80">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search by merchant name, owner, city, manager..."
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              className="w-full h-10 rounded-xl border border-border bg-card pl-10 pr-4 text-xs focus:border-primary focus:outline-none placeholder:text-muted-foreground/60 shadow-xs"
            />
            {filters.search && (
              <button
                onClick={() => setFilters({ search: '' })}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex h-10 items-center gap-1.5 px-3.5 rounded-xl border border-border text-xs font-semibold shadow-xs ${
              showFilters ? 'bg-accent text-primary' : 'bg-card text-muted hover:bg-accent'
            }`}
          >
            <Filter size={14} />
            <span>Filters</span>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1 bg-accent border border-border rounded-xl">
              <span className="text-[10px] font-bold text-muted-foreground">
                {selectedIds.length} Selected
              </span>
              <button
                onClick={handleBulkDelete}
                className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"
                title="Bulk Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
          
          <button
            onClick={handleBulkRiskRefresh}
            className="flex h-10 items-center gap-1.5 px-3.5 border border-border bg-card hover:bg-accent text-xs font-semibold rounded-xl transition-all shadow-xs"
            title="Bulk Churn Refresh"
          >
            <RotateCw size={14} className="text-muted" />
            <span>Recalculate Risk</span>
          </button>

          <button
            onClick={() => {
              setEditingId(null);
              setFormOpen(true);
            }}
            className="flex h-10 items-center gap-1.5 px-4 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold rounded-xl transition-all shadow-md shadow-primary/10"
          >
            <Plus size={14} />
            <span>Register Merchant</span>
          </button>
        </div>
      </div>

      {/* Expandable Filtering Panel */}
      {showFilters && (
        <div className="premium-card p-5 border border-border bg-card/65 backdrop-blur-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Risk Tier</label>
            <select
              value={filters.riskLevel}
              onChange={(e) => setFilters({ riskLevel: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:outline-none"
            >
              <option value="all">All Risk Tiers</option>
              <option value="Healthy">Healthy</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Category</label>
            <select
              value={filters.businessCategory}
              onChange={(e) => setFilters({ businessCategory: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:outline-none"
            >
              <option value="all">All Categories</option>
              {businessCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Account Manager</label>
            <select
              value={filters.accountManager}
              onChange={(e) => setFilters({ accountManager: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:outline-none"
            >
              <option value="all">All Managers</option>
              {accountManagers.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">Billing Tier</label>
            <select
              value={filters.subscriptionPlan}
              onChange={(e) => setFilters({ subscriptionPlan: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:outline-none"
            >
              <option value="all">All Subscriptions</option>
              {subscriptionPlans.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase">US State</label>
            <select
              value={filters.state}
              onChange={(e) => setFilters({ state: e.target.value })}
              className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs focus:outline-none"
            >
              <option value="all">All States</option>
              {usStates.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* GMV Range Control */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-muted-foreground uppercase flex items-center justify-between">
              <span>Monthly GMV Range</span>
              <span className="font-semibold text-primary">${Math.round(filters.maxRevenue/1000)}k</span>
            </label>
            <input
              type="range"
              min="0"
              max="200000"
              step="5000"
              value={filters.maxRevenue}
              onChange={(e) => setFilters({ maxRevenue: parseInt(e.target.value) })}
              className="w-full accent-primary h-1.5 bg-accent rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[8px] text-muted-foreground font-semibold">
              <span>$0</span>
              <span>$200k+</span>
            </div>
          </div>

          <div className="col-span-1 sm:col-span-2 md:col-span-3 lg:col-span-6 flex justify-end">
            <button
              onClick={resetFilters}
              className="text-[10px] font-bold text-red-500 hover:underline flex items-center gap-0.5"
            >
              <X size={10} /> Clear Filter Panel
            </button>
          </div>
        </div>
      )}

      {/* Main Table */}
      <div className="premium-card overflow-hidden border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-b border-border bg-accent/30 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={isAllPageSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="h-4 w-4 rounded-sm border-border text-primary cursor-pointer focus:outline-none"
                  />
                </th>
                <th 
                  className="p-4 cursor-pointer hover:text-foreground select-none"
                  onClick={() => handleSort('merchantName')}
                >
                  <span className="flex items-center gap-1.5">
                    Merchant {renderSortIndicator('merchantName')}
                  </span>
                </th>
                <th className="p-4">Category</th>
                <th 
                  className="p-4 cursor-pointer hover:text-foreground select-none"
                  onClick={() => handleSort('monthlyGMV')}
                >
                  <span className="flex items-center gap-1.5">
                    Revenue (GMV) {renderSortIndicator('monthlyGMV')}
                  </span>
                </th>
                <th 
                  className="p-4 cursor-pointer hover:text-foreground select-none"
                  onClick={() => handleSort('riskScore')}
                >
                  <span className="flex items-center gap-1.5">
                    Risk Index {renderSortIndicator('riskScore')}
                  </span>
                </th>
                <th 
                  className="p-4 cursor-pointer hover:text-foreground select-none"
                  onClick={() => handleSort('ordersThisMonth')}
                >
                  <span className="flex items-center gap-1.5">
                    Orders {renderSortIndicator('ordersThisMonth')}
                  </span>
                </th>
                <th 
                  className="p-4 cursor-pointer hover:text-foreground select-none"
                  onClick={() => handleSort('refundRate')}
                >
                  <span className="flex items-center gap-1.5">
                    Refunds {renderSortIndicator('refundRate')}
                  </span>
                </th>
                <th className="p-4">Rating</th>
                <th 
                  className="p-4 cursor-pointer hover:text-foreground select-none"
                  onClick={() => handleSort('lastActiveDate')}
                >
                  <span className="flex items-center gap-1.5">
                    Days Offline {renderSortIndicator('lastActiveDate')}
                  </span>
                </th>
                <th className="p-4">Recommended Playbook</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-border/60 text-xs">
              {paginatedMerchants.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-16 text-center text-muted-foreground">
                    <FolderOpen size={48} className="mx-auto mb-3 text-muted/60" />
                    <p className="font-semibold text-sm">No matching merchants found</p>
                    <p className="text-xs text-muted-foreground mt-1">Try loosening search queries or filters.</p>
                    <button
                      onClick={resetFilters}
                      className="mt-3 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-semibold rounded-lg hover:bg-primary/95 transition-all"
                    >
                      Reset All Filters
                    </button>
                  </td>
                </tr>
              ) : (
                paginatedMerchants.map((mch) => {
                  const isChecked = selectedIds.includes(mch.id);

                  // GMV comparison MoM
                  const gmvPct = mch.previousMonthGMV > 0
                    ? ((mch.monthlyGMV - mch.previousMonthGMV) / mch.previousMonthGMV) * 100
                    : 0;

                  return (
                    <tr 
                      key={mch.id}
                      className={`hover:bg-accent/20 transition-all ${
                        isChecked ? 'bg-indigo-500/5' : ''
                      }`}
                    >
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleSelectRow(mch.id, e.target.checked)}
                          className="h-4 w-4 rounded-sm border-border text-primary cursor-pointer focus:outline-none"
                        />
                      </td>

                      {/* Merchant details */}
                      <td className="p-4">
                        <div className="font-bold text-foreground hover:text-primary cursor-pointer" onClick={() => setSelectedMerchantId(mch.id)}>
                          {mch.merchantName}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {mch.ownerName} • {mch.city}, {mch.state}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-lg border border-border bg-accent/40 text-muted-foreground">
                          {mch.businessCategory}
                        </span>
                      </td>

                      {/* Revenue (GMV) */}
                      <td className="p-4">
                        <div className="font-bold text-foreground">
                          {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(mch.monthlyGMV)}
                        </div>
                        <div className={`text-[9px] font-semibold flex items-center ${
                          gmvPct >= 0 ? 'text-emerald-500' : 'text-red-500'
                        }`}>
                          {gmvPct >= 0 ? '+' : ''}{gmvPct.toFixed(0)}% MoM
                        </div>
                      </td>

                      {/* Risk Score */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs border ${
                            riskBadgeColors[mch.riskLevel]
                          }`}>
                            {mch.riskScore}
                          </div>
                          <span className="text-[10px] text-muted-foreground font-semibold">
                            {mch.riskLevel}
                          </span>
                        </div>
                      </td>

                      {/* Orders */}
                      <td className="p-4">
                        <div className="font-semibold text-foreground">{mch.ordersThisMonth}</div>
                        <div className="text-[9px] text-muted-foreground">This month</div>
                      </td>

                      {/* Refund Rate */}
                      <td className="p-4">
                        <span className={`font-semibold ${
                          mch.refundRate > 5.0 ? 'text-red-500' : 'text-foreground'
                        }`}>
                          {mch.refundRate.toFixed(1)}%
                        </span>
                      </td>

                      {/* Rating */}
                      <td className="p-4 font-semibold text-foreground">
                        {mch.customerRating.toFixed(1)} ★
                      </td>

                      {/* Days Since Last Login */}
                      <td className="p-4">
                        <span className={`font-semibold ${
                          mch.daysSinceLastLogin > 14 ? 'text-red-500' : 'text-foreground'
                        }`}>
                          {mch.daysSinceLastLogin} days
                        </span>
                      </td>

                      {/* Recommended Action */}
                      <td className="p-4">
                        <span className="inline-block px-2 py-0.5 text-[9px] font-bold rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                          {mch.recommendedAction}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedMerchantId(mch.id)}
                            className="p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground rounded-lg transition-colors"
                            title="Open Details Drawer"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(mch.id);
                              setFormOpen(true);
                            }}
                            className="p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={() => duplicateMerchant(mch.id)}
                            className="p-1.5 hover:bg-accent text-muted-foreground hover:text-foreground rounded-lg transition-colors"
                            title="Duplicate"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete ${mch.merchantName} registry permanently?`)) {
                                deleteMerchant(mch.id);
                              }
                            }}
                            className="p-1.5 hover:bg-accent hover:text-red-500 text-muted-foreground rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between border-t border-border p-4 bg-accent/10">
          <span className="text-[10px] text-muted-foreground font-semibold uppercase">
            Showing {filteredMerchants.length > 0 ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} to{' '}
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredMerchants.length)} of{' '}
            {filteredMerchants.length} entries
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 border border-border rounded-lg bg-card text-muted hover:text-foreground disabled:opacity-50 disabled:pointer-events-none transition-all"
            >
              <ChevronLeft size={14} />
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`w-7 h-7 flex items-center justify-center rounded-lg border text-xs font-bold transition-all ${
                  currentPage === i + 1
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border bg-card text-muted hover:text-foreground'
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 border border-border rounded-lg bg-card text-muted hover:text-foreground disabled:opacity-50 disabled:pointer-events-none transition-all"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Form Modal */}
      <MerchantForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingId(null);
        }}
        merchantId={editingId}
      />
    </div>
  );
}
