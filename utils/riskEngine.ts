import { Merchant, RiskLevel, RiskBreakdown, Recommendation, ChurnDriver } from '../types';

/**
 * Calculates a detailed risk breakdown for a merchant based on 11 weighted factors.
 * The total weights sum to 100% (1.00).
 */
export function calculateRiskBreakdown(merchant: Omit<Merchant, 'riskScore' | 'riskLevel' | 'recommendedAction'>): RiskBreakdown {
  const drivers: ChurnDriver[] = [];

  // 1. Days Since Last Login (Weight: 15%)
  // Rationale: High inactivity is a very strong churn indicator.
  // Formula: 20+ days since last login = 100 points, linearly scaling down to 0 days = 0 points.
  const inactivityScore = Math.min(100, merchant.daysSinceLastLogin * 5);
  drivers.push({
    factor: 'Inactivity',
    score: inactivityScore,
    weight: 0.15,
    contribution: inactivityScore * 0.15,
    detail: `${merchant.daysSinceLastLogin} days since last login`,
  });

  // 2. Revenue Drop (GMV Decline) (Weight: 15%)
  // Rationale: Decreasing transactional volume signifies business contraction or service dissatisfaction.
  // Formula: Revenue decline percentage compared to previous month, 50%+ drop = 100 points, growth = 0 points.
  let gmvDeclinePct = 0;
  if (merchant.previousMonthGMV > 0) {
    gmvDeclinePct = Math.max(0, ((merchant.previousMonthGMV - merchant.monthlyGMV) / merchant.previousMonthGMV) * 100);
  }
  const revenueDropScore = Math.min(100, gmvDeclinePct * 2);
  drivers.push({
    factor: 'Revenue Decline',
    score: revenueDropScore,
    weight: 0.15,
    contribution: revenueDropScore * 0.15,
    detail: gmvDeclinePct > 0 ? `GMV dropped by ${gmvDeclinePct.toFixed(1)}% MoM` : 'GMV is stable or growing',
  });

  // 3. Order Decline (Weight: 10%)
  // Rationale: Operational drop is a precursor to churn.
  // Formula: Order count decline percentage, 50%+ drop = 100 points.
  let orderDeclinePct = 0;
  if (merchant.ordersPreviousMonth > 0) {
    orderDeclinePct = Math.max(0, ((merchant.ordersPreviousMonth - merchant.ordersThisMonth) / merchant.ordersPreviousMonth) * 100);
  }
  const orderDeclineScore = Math.min(100, orderDeclinePct * 2);
  drivers.push({
    factor: 'Order Decline',
    score: orderDeclineScore,
    weight: 0.10,
    contribution: orderDeclineScore * 0.10,
    detail: orderDeclinePct > 0 ? `Orders dropped by ${orderDeclinePct.toFixed(1)}% MoM` : 'Orders are stable or growing',
  });

  // 4. Refund Rate (Weight: 10%)
  // Rationale: High refunds point to unhappy customers or logistics friction.
  // Formula: Refund rate of 10%+ = 100 points.
  const refundScore = Math.min(100, merchant.refundRate * 10);
  drivers.push({
    factor: 'Refund Rate',
    score: refundScore,
    weight: 0.10,
    contribution: refundScore * 0.10,
    detail: `Refund rate is ${merchant.refundRate.toFixed(1)}% (Target: < 2%)`,
  });

  // 5. Customer Rating (Weight: 10%)
  // Rationale: A low rating is a direct indicator of dissatisfaction.
  // Formula: Rating of 5 = 0 points, 1 = 100 points. (5 - Rating) * 25.
  const ratingScore = Math.max(0, Math.min(100, (5 - merchant.customerRating) * 25));
  drivers.push({
    factor: 'Customer Rating',
    score: ratingScore,
    weight: 0.10,
    contribution: ratingScore * 0.10,
    detail: `Rating is ${merchant.customerRating.toFixed(1)} / 5.0 stars`,
  });

  // 6. Support Tickets (Weight: 10%)
  // Rationale: High support volume suggests technical blockers or unresolved frustration.
  // Formula: 6+ tickets = 100 points.
  const supportScore = Math.min(100, merchant.supportTickets * 16.6); // 6 * 16.6 ~ 100
  drivers.push({
    factor: 'Support Overload',
    score: supportScore,
    weight: 0.10,
    contribution: supportScore * 0.10,
    detail: `${merchant.supportTickets} active support tickets`,
  });

  // 7. Feature Adoption (Weight: 10%)
  // Rationale: Low tool utilization means low product stickiness.
  // Formula: 100 - Feature Adoption Score.
  const featureAdoptionScore = 100 - merchant.featureAdoptionScore;
  drivers.push({
    factor: 'Low Feature Adoption',
    score: featureAdoptionScore,
    weight: 0.10,
    contribution: featureAdoptionScore * 0.10,
    detail: `Feature adoption score is ${merchant.featureAdoptionScore}%`,
  });

  // 8. Login Frequency (Weight: 5%)
  // Rationale: Infrequent logging in indicates secondary usage.
  // Formula: 0 logins = 100 points, 25+ logins/mo = 0 points.
  const loginFrequencyScore = Math.max(0, Math.min(100, 100 - merchant.loginFrequency * 4));
  drivers.push({
    factor: 'Login Frequency',
    score: loginFrequencyScore,
    weight: 0.05,
    contribution: loginFrequencyScore * 0.05,
    detail: `${merchant.loginFrequency} logins this month`,
  });

  // 9. Failed Payments (Weight: 5%)
  // Rationale: Card expirations or lack of funds lead to involuntary churn.
  // Formula: 4+ failed payments = 100 points.
  const failedPaymentsScore = Math.min(100, merchant.failedPayments * 25);
  drivers.push({
    factor: 'Failed Payments',
    score: failedPaymentsScore,
    weight: 0.05,
    contribution: failedPaymentsScore * 0.05,
    detail: `${merchant.failedPayments} failed payments this month`,
  });

  // 10. NPS Score (Weight: 5%)
  // Rationale: Net Promoter Score is an industry standard indicator of brand loyalty.
  // Formula: NPS ranges -100 to +100. (100 - NPS) / 2. NPS of -100 = 100 points.
  const npsScoreCalculated = Math.max(0, Math.min(100, (100 - merchant.npsScore) / 2));
  drivers.push({
    factor: 'Detractor NPS',
    score: npsScoreCalculated,
    weight: 0.05,
    contribution: npsScoreCalculated * 0.05,
    detail: `NPS score is ${merchant.npsScore}`,
  });

  // 11. Contract Renewal & Engagement (Weight: 5%)
  // Rationale: Customers close to renewal with low feature adoption are extremely vulnerable.
  // Formula: If renewal within 90 days and adoption < 40%, 100 points. If renewal within 90 days, 50 points. Otherwise 0.
  let daysToRenewal = 180; // default
  if (merchant.contractRenewalDate) {
    const renewal = new Date(merchant.contractRenewalDate);
    const today = new Date();
    const diffTime = renewal.getTime() - today.getTime();
    daysToRenewal = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  let contractRenewalScore = 0;
  if (daysToRenewal > 0 && daysToRenewal < 90) {
    contractRenewalScore = merchant.featureAdoptionScore < 40 ? 100 : 50;
  }
  drivers.push({
    factor: 'Renewal Risk',
    score: contractRenewalScore,
    weight: 0.05,
    contribution: contractRenewalScore * 0.05,
    detail: daysToRenewal > 0 ? `Renewal in ${daysToRenewal} days` : 'Contract expired',
  });

  // Calculate final score
  const totalScore = Math.round(
    drivers.reduce((acc, driver) => acc + driver.contribution, 0)
  );

  // Assign Level
  let level: RiskLevel = 'Healthy';
  if (totalScore > 85) level = 'Critical';
  else if (totalScore > 65) level = 'High';
  else if (totalScore > 45) level = 'Medium';
  else if (totalScore > 25) level = 'Low';

  return {
    score: totalScore,
    level,
    drivers,
  };
}

/**
 * Generates an actionable recommendation based on the merchant's metrics and risk score.
 */
export function generateRecommendation(
  merchant: Omit<Merchant, 'riskScore' | 'riskLevel' | 'recommendedAction'>,
  riskScore: number
): Recommendation {
  // Critical Renewal Risk
  let daysToRenewal = 180;
  if (merchant.contractRenewalDate) {
    const renewal = new Date(merchant.contractRenewalDate);
    const today = new Date();
    const diffTime = renewal.getTime() - today.getTime();
    daysToRenewal = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  if (daysToRenewal > 0 && daysToRenewal < 90 && riskScore > 50) {
    return {
      action: 'Executive Outreach',
      reason: `Contract renewal is in ${daysToRenewal} days with high churn risk (${riskScore}%).`,
      priority: 'Critical',
      expectedImpact: 'Prevent contract cancellation by directly engaging key leadership.',
    };
  }

  // Active Support Issues
  if (merchant.supportTickets >= 5) {
    return {
      action: 'Priority Support Escalation',
      reason: `Merchant has ${merchant.supportTickets} open support tickets, creating friction.`,
      priority: 'Critical',
      expectedImpact: 'Unblock operations and resolve service frustrations immediately.',
    };
  }

  // Failed Payments
  if (merchant.failedPayments >= 2) {
    return {
      action: 'Technical Health Check',
      reason: `Detected ${merchant.failedPayments} failed payments this month, risking involuntary churn.`,
      priority: 'High',
      expectedImpact: 'Restore payment credentials and review billing integration settings.',
    };
  }

  // High Inactivity
  if (merchant.daysSinceLastLogin > 14) {
    return {
      action: 'Schedule Success Call',
      reason: `Merchant has not logged in for ${merchant.daysSinceLastLogin} days.`,
      priority: 'High',
      expectedImpact: 'Re-establish contact, understand roadblocks, and drive platform re-engagement.',
    };
  }

  // GMV drop
  let gmvDeclinePct = 0;
  if (merchant.previousMonthGMV > 0) {
    gmvDeclinePct = Math.max(0, ((merchant.previousMonthGMV - merchant.monthlyGMV) / merchant.previousMonthGMV) * 100);
  }
  if (gmvDeclinePct > 20) {
    return {
      action: 'Offer Retention Discount',
      reason: `GMV has declined by ${gmvDeclinePct.toFixed(1)}% MoM, indicating loss of transaction volume.`,
      priority: 'High',
      expectedImpact: 'Mitigate financial distress and buy time to deliver additional product value.',
    };
  }

  // Negative Customer Rating or NPS
  if (merchant.customerRating < 3.0 || merchant.npsScore < -20) {
    return {
      action: 'Schedule Success Call',
      reason: `Customer satisfaction is low (Rating: ${merchant.customerRating}, NPS: ${merchant.npsScore}).`,
      priority: 'High',
      expectedImpact: 'Identify specific complaints, resolve product gaps, and rebuild trust.',
    };
  }

  // Low Feature Adoption
  if (merchant.featureAdoptionScore < 40) {
    return {
      action: 'Provide Product Training',
      reason: `Feature adoption score is low (${merchant.featureAdoptionScore}%), indicating poor value capture.`,
      priority: 'Medium',
      expectedImpact: 'Educate the merchant on advanced features to lock in long-term stickiness.',
    };
  }

  // Near Renewal (Healthy/Low/Medium risk)
  if (daysToRenewal > 0 && daysToRenewal < 90) {
    return {
      action: 'Renewal Reminder',
      reason: `Contract renewal is approaching in ${daysToRenewal} days. Engagement is stable.`,
      priority: 'Medium',
      expectedImpact: 'Proactively issue renewal quotes and lock in contract renewal.',
    };
  }

  // Healthy & Growing -> Upsell
  if (riskScore < 20 && merchant.monthlyGMV > merchant.previousMonthGMV * 1.05) {
    return {
      action: 'Upsell Opportunity',
      reason: 'Merchant is highly active, growing, and has a very low churn risk.',
      priority: 'Low',
      expectedImpact: 'Introduce premium subscription tier, add-on features, or enterprise modules.',
    };
  }

  // Default Action
  return {
    action: 'Feature Adoption Campaign',
    reason: 'Merchant exhibits healthy operational metrics and stable engagement.',
    priority: 'Low',
    expectedImpact: 'Promote newly released features via automated marketing sequence.',
  };
}

/**
 * Enriches a raw merchant object with computed risk calculations and recommended actions.
 */
export function enrichMerchant(
  merchant: Omit<Merchant, 'riskScore' | 'riskLevel' | 'recommendedAction'>
): Merchant {
  const breakdown = calculateRiskBreakdown(merchant);
  const recommendation = generateRecommendation(merchant, breakdown.score);

  return {
    ...merchant,
    riskScore: breakdown.score,
    riskLevel: breakdown.level,
    recommendedAction: recommendation.action,
  };
}
