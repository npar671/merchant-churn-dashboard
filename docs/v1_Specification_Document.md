# v1 Specification Document: Merchant Churn Risk Dashboard

This document details the functional specifications, architecture, and mathematical risk model for **ChurnGuard: Merchant Churn Risk Dashboard**, a premium SaaS dashboard designed for Customer Success teams.

---

## 1. Project Overview
Customer Success teams need a unified cockpit to monitor merchant health, track transaction trends, inspect churn drivers, and deploy proactive retention playbooks. ChurnGuard provides this cockpit as a highly responsive, modern, client-side application.

---

## 2. Technical Stack
- **Framework**: Next.js v16.2.10 (App Router)
- **Language**: TypeScript v5
- **Styling**: Tailwind CSS v4.0.0 (using `@import "tailwindcss"` and standard `@theme` config variables)
- **State Management**: Zustand v5 (synced with LocalStorage via `persist` middleware)
- **Data Visualizations**: Recharts v2 (using responsive, client-side rendering)
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Database**: Simulated client-side cohort (40 mock merchants, 10 industries) persisted in browser LocalStorage.

---

## 3. Core Database Model
Each merchant record contains the following telemetry and profile attributes:
- `id` (string): Unique identifier.
- `merchantName` (string): Business registry name.
- `businessCategory` (string): Sector (Fashion, Electronics, Food, Beauty, Pharmacy, Home Decor, Sports, Furniture, Education, Healthcare).
- `ownerName` (string): Account owner.
- `city` / `state` (string): Geographic location.
- `onboardingDate` / `lastActiveDate` / `contractRenewalDate` (string): Key account milestones.
- `monthlyGMV` / `previousMonthGMV` (number): Gross Merchandise Volume ($).
- `ordersThisMonth` / `ordersPreviousMonth` (number): Order volumes.
- `refundRate` (number): Percentage of refunds (0-100%).
- `failedPayments` (number): Count of billing failures this month.
- `supportTickets` (number): Count of open support issues.
- `customerRating` (number): Review rating (1.0 - 5.0).
- `npsScore` (number): Net Promoter Score (-100 to 100).
- `loginFrequency` (number): Logins per month.
- `daysSinceLastLogin` (number): Days offline.
- `featureAdoptionScore` (number): Product utilization rate (0-100%).
- `integrationHealth` (string): API integration status (Good, Fair, Poor).
- `marketingCampaignParticipation` (boolean): Marketing campaign engagement.
- `accountManager` (string): Designated Success Manager.
- `riskScore` (number): Dynamic calculated index (0-100).
- `riskLevel` (string): Vulnerability classification (Healthy, Low, Medium, High, Critical).
- `recommendedAction` (string): AI recommended action playbook.
- `notes` (string): Internal CS agent audit logs.

---

## 4. Churn Risk Model (11 Weighted Factors)
The engine calculates a dynamic risk index from `0` to `100` based on a multi-factor weighted sum (weights sum to exactly 1.00).

```
Risk Score = Sum(Score_i * Weight_i)
```

| Vector | Weight | Score Formula | Explanation |
| :--- | :---: | :--- | :--- |
| **Days Since Last Login** | 15% | `min(100, daysOffline * 5)` | 20+ days offline contributes max points (100). |
| **Revenue Decline (GMV)** | 15% | `Decline % = max(0, (Prev - Curr)/Prev * 100)`<br>`Score = min(100, Decline * 2)` | Reaches 100 points at a 50% MoM revenue drop. |
| **Order Volume Decline** | 10% | `Decline % = max(0, (Prev - Curr)/Prev * 100)`<br>`Score = min(100, Decline * 2)` | Reaches 100 points at a 50% MoM order volume drop. |
| **Refund Rate** | 10% | `min(100, refundRate * 10)` | Reaches 100 points at a 10%+ refund rate. |
| **Customer Rating** | 10% | `(5.0 - rating) * 25` | 5.0 stars = 0 points; 1.0 star = 100 points. |
| **Support Load** | 10% | `min(100, tickets * 16.6)` | Reaches 100 points at 6+ open support tickets. |
| **Feature Adoption** | 10% | `100 - featureAdoptionScore` | Low tool adoption represents lack of product stickiness. |
| **Login Frequency** | 5% | `max(0, 100 - loginsPerMonth * 4)` | Reaches 100 points at 0 logins; 0 points at 25+ logins/mo. |
| **Failed Payments** | 5% | `min(100, failedPayments * 25)` | Reaches 100 points at 4+ failed payments (billing failure risk). |
| **Detractor NPS** | 5% | `(100 - npsScore) / 2` | NPS +100 = 0 points; NPS -100 = 100 points. |
| **Renewal Horizon Risk** | 5% | `daysToRenewal < 90 && adoption < 40 ? 100 : (daysToRenewal < 90 ? 50 : 0)` | Near-term contract renewal combined with poor engagement. |

### Classification Tiers
- **Healthy** (`0 - 25`): Minimal churn likelihood. Styled in Green.
- **Low** (`26 - 45`): Stable; moderate engagement. Styled in Blue/Indigo.
- **Medium** (`46 - 65`): Showing minor friction. Styled in Yellow/Orange.
- **High** (`66 - 85`): Active operational decay. Styled in Red/Orange.
- **Critical** (`86 - 100`): Abandonment imminent. Styled in Dark Red.

---

## 5. Automated Playbook Recommendations
The recommendation engine evaluates merchant thresholds to supply immediate action playbooks:
1. **Executive Outreach** (Critical Priority): Approaching renewal (within 90 days) with high risk score (&gt; 50).
2. **Priority Support Escalation** (Critical Priority): Having 5+ active support tickets.
3. **Technical Health Check** (High Priority): Having 2+ failed payments this month.
4. **Schedule Success Call** (High Priority): Days offline &gt; 14, or NPS &lt; -20, or Rating &lt; 3.0.
5. **Offer Retention Discount** (High Priority): MoM GMV drop exceeds 20%.
6. **Provide Product Training** (Medium Priority): Feature adoption score &lt; 40%.
7. **Renewal Reminder** (Medium Priority): Renewal &lt; 90 days with stable engagement.
8. **Upsell Opportunity** (Low Priority): Stable account (risk &lt; 20%) with &gt; 5% GMV growth.
9. **Feature Adoption Campaign** (Low Priority): Standard automated nurturing campaign.

---

## 6. Page Specifications
- **Dashboard (`/`)**: Main landing page with 6 high-level KPI cards, 5 Recharts data widgets, prioritized critical action items, and CS mitigation playbook guidelines.
- **Merchant Registry (`/merchants`)**: Tabular grid listing merchants with custom column sorting, pagination (8 rows/page), expanding filter widgets (plan, manager, state, revenue ranges), checkbox selectors, bulk delete, bulk risk refresh, duplicate clones, and a form dialog for CRUD modifications.
- **Details Drawer (Slide-out)**: Slides from the right using Framer Motion. Contains complete merchant profile summaries, revenue histories, NPS gauges, a transparent risk calculator table, AI recommendations, edit notes forms, and audit logs.
- **Analytics (`/analytics`)**: Visualizes cohorted churn rates, total revenue at risk, global churn drivers radar charts, category summary tables, and a dense category vs. risk heatmap.
- **Settings (`/settings`)**: Controls color themes, reset seed defaults, localStorage purges, JSON exports, and JSON file imports.

---

## 7. QA Verification
- **Compilation Status**: Zero TypeScript type errors, zero ESLint warnings, and zero Turbopack build exceptions.
- **Hydration Safety**: Complete mount validation checks using the `useIsMounted` client hook, eliminating Next.js SSR mismatch warnings.
- **Data Persistence**: LocalStorage sync maintains notes, theme toggles, search bars, and table filters across browser refreshes.
