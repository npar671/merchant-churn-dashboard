# ChurnGuard: Merchant Churn Risk Dashboard

ChurnGuard is a premium, production-quality SaaS dashboard designed for Customer Success (CS) teams. It enables success managers to identify merchants vulnerable to churn, explore transactional declines, evaluate engagement health, view transparent risk score calculations, and execute targeted retention playbooks.

This application is fully client-side and requires no server backend. It persists merchant registry updates, agent notes, filters, and display preferences locally in the browser (`LocalStorage`).

---

## 🚀 Key Features

- **Executive Snapshots & KPIs**: Displays active merchants count, high/critical risk count, average risk score, monthly GMV, vulnerable revenue at risk, and healthy customer baselines.
- **Dynamic Recharts Data Visualizations**: Renders risk levels, MoM revenue trends, merchant industry category split, Top GMV declines, and historical cohort risk indexes.
- **Interactive Registry Grid**: Complete search, filter (by risk tier, industry, manager, state, subscription, revenue ranges), column sorting, and pagination.
- **AI-Powered Recommendation Engine**: Generates real-time, priority-tiered playbooks (e.g., Executive Outreach, Priority Support Escalation, Technical Health Check) with trigger reasons and expected retention impact.
- **Full CRUD & Bulk Operations**: Register new merchants, edit metrics, duplicate existing accounts, delete records, select multiple rows for bulk deletion, or recalculate risk indexes in bulk.
- **Transparent Mathematical Calculator**: Displays a comprehensive mathematical breakdown showing the exact points contributed by each of the 11 risk vectors.
- **Data Portability**: Supports theme toggles, database resets to original seed values, JSON file exports, and custom JSON imports.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js v16 (App Router)](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) (with `persist` middleware for LocalStorage synchronization)

---

## 🧮 Churn Risk Scoring Engine

The formula calculates a dynamic score between `0` and `100` based on 11 distinct metrics.

| Factor | Weight | Score Calculation | Explanation |
| :--- | :---: | :--- | :--- |
| **Days Since Last Login** | 15% | `min(100, days * 5)` | Long periods of inactivity are highly correlated with churn. |
| **Revenue Drop (GMV)** | 15% | `Decline % = max(0, (Prev - Curr)/Prev * 100)`<br>`Score = min(100, Decline * 2)` | Dropping GMV shows decreasing engagement/value from the platform. |
| **Order Decline** | 10% | `Decline % = max(0, (Prev - Curr)/Prev * 100)`<br>`Score = min(100, Decline * 2)` | Fewer orders indicate lower operational utilization. |
| **Refund Rate** | 10% | `min(100, refundRate * 10)` | Refund rates above 10% indicate product/service quality issues. |
| **Customer Rating** | 10% | `(5 - rating) * 25` | Low ratings (< 3 stars) show major customer dissatisfaction. |
| **Support Tickets** | 10% | `min(100, tickets * 16.6)` | High support load (6+ tickets) indicates severe user friction. |
| **Feature Adoption** | 10% | `100 - featureAdoptionScore` | Low feature adoption is a leading indicator of lack of stickiness. |
| **Login Frequency** | 5% | `max(0, 100 - loginsPerMonth * 4)` | Low monthly login count indicates passive usage. |
| **Failed Payments** | 5% | `min(100, failedPayments * 25)` | Repeated credit card or payment failures (4+) lead to involuntary churn. |
| **NPS Score** | 5% | `(100 - npsScore) / 2` | Net Promoter Score indicates active promoters vs. detractors. |
| **Contract Renewal & Engagement** | 5% | `daysToRenewal < 90 && featureAdoption < 40 ? 100 : (daysToRenewal < 90 ? 50 : 0)` | Approaching renewal with low engagement poses immediate renewal risk. |

### Risk Level Tiers
- `0 - 25`: **Healthy** (Green)
- `26 - 45`: **Low** (Indigo)
- `46 - 65`: **Medium** (Yellow/Orange)
- `66 - 85`: **High** (Red/Orange)
- `86 - 100`: **Critical** (Dark Red)

---

## 📁 Folder Structure

```
├── app/
│   ├── layout.tsx             # Root layout with HTML headers and body wrappers
│   ├── page.tsx               # Dashboard Home page (KPI cards, charts, priority actions)
│   ├── merchants/             # Merchant registry list with table, forms, and search controls
│   │   └── page.tsx
│   ├── analytics/             # Detailed churn analytics, heatmaps, and radar charts
│   │   └── page.tsx
│   └── settings/              # Color theme settings, LocalStorage purge, import/export controls
│       └── page.tsx
├── components/
│   ├── Layout/                # Sidebar, Navbar, and LayoutWrapper layout components
│   ├── Dashboard/             # KpiCards and Charts widgets
│   └── Merchants/             # MerchantTable, DetailsDrawer, and MerchantForm components
├── hooks/
│   └── useIsMounted.ts        # Client mount tracker to prevent SSR hydration mismatches
├── store/
│   └── useMerchantStore.ts    # Zustand store synchronizing app states to LocalStorage
├── types/
│   └── index.ts               # TypeScript interfaces for Merchant, Recommendation, and Filters
└── utils/
    ├── riskEngine.ts          # Transparent weighted risk scoring math and AI outputs
    └── seedData.ts            # Believable initial cohort database (40 merchants, 10 industries)
```

---

## 🛠️ Installation & Run Guide

To run this application locally, ensure you have [Node.js (LTS)](https://nodejs.org/) installed.

1. **Navigate to the dashboard directory**:
   ```bash
   cd merchant-churn-dashboard
   ```

2. **Install project dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

5. **Build for production**:
   ```bash
   npm run build
   ```

---

## 🔮 Future Enhancements

- **Integration Webhooks**: Automatically consume real-time billing failures or login events from external APIs.
- **Alert Dispatchers**: Connect SMS/Slack triggers directly to the recommendation engine to alert success managers when a merchant transitions to Critical risk.
- **Playbook Workspace**: Introduce interactive checkbox list tasks for playbooks directly inside the Details Drawer to track success execution.
- **Custom Weight Model Customizer**: Introduce sliders on the settings page allowing administrators to redefine the mathematical weights (e.g., increase Support Tickets weight to 20%).
