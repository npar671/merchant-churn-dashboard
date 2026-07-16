'use client';

import MerchantTable from '@/components/Merchants/MerchantTable';
import DetailsDrawer from '@/components/Merchants/DetailsDrawer';

export default function MerchantsPage() {
  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div>
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">
          Merchant Registry
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Perform actions like search, sort, filter, add, edit, or recalculate churn risk scores in bulk.
        </p>
      </div>

      {/* Main Table Grid */}
      <MerchantTable />

      {/* Slide-out details drawer */}
      <DetailsDrawer />
    </div>
  );
}
