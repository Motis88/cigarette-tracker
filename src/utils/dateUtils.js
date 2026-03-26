export function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function getDayKey(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString('sv-SE'); // YYYY-MM-DD in local time
}

export function getTodayKey() {
  return new Date().toLocaleDateString('sv-SE');
}

export function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString('sv-SE');
}

export function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toLocaleDateString('sv-SE'));
  }
  return days;
}

export function getLast30Days() {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toLocaleDateString('sv-SE'));
  }
  return days;
}

// Grams of tobacco per hand-rolled cigarette (adjustable)
export const GRAMS_PER_ROLL = 0.7;

/**
 * Returns estimated number of cigarettes from a purchase entry.
 * - For tobacco: (quantity × grams) / GRAMS_PER_ROLL
 * - For packs: quantity × cigarettesPerPack
 */
export function estimateCigarettes(purchase) {
  if (purchase.type === 'tobacco') {
    const totalGrams = parseFloat(purchase.grams || 50) * parseInt(purchase.quantity);
    return totalGrams / GRAMS_PER_ROLL;
  }
  return parseInt(purchase.quantity) * parseInt(purchase.cigarettesPerPack || 20);
}

/**
 * Smart cost-per-cigarette:
 * Within the last `days` days, divide actual spend on purchases by actual
 * cigarettes smoked. This accounts for real consumption rate + recent prices.
 * Falls back to all-time purchase-based estimate if data is insufficient.
 */
export function calcSmartCostPerCig(purchases, cigarettes = [], days = 30) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  // Actual cigarettes smoked in the window
  const recentSmoked = cigarettes.filter(c => new Date(c.timestamp) >= cutoff).length;

  // Money spent on purchases bought in the window
  const recentSpend = purchases
    .filter(p => new Date(p.date) >= cutoff)
    .reduce((sum, p) => sum + parseFloat(p.price) * parseInt(p.quantity), 0);

  // Best case: we have both purchase spend and actual consumption in the window
  if (recentSmoked > 0 && recentSpend > 0) {
    return recentSpend / recentSmoked;
  }

  // Have consumption data but no recent purchases → use all-time price-per-cig
  // as the unit cost, scaled by actual daily rate vs purchase-estimated rate
  if (recentSmoked > 0 && purchases.length > 0) {
    const totalSpent = purchases.reduce((sum, p) => sum + parseFloat(p.price) * parseInt(p.quantity), 0);
    const totalEstCigs = purchases.reduce((sum, p) => sum + estimateCigarettes(p), 0);
    if (totalEstCigs > 0) return totalSpent / totalEstCigs;
  }

  // Fallback: pure purchase-based estimate (no consumption log yet)
  const totalSpent = purchases.reduce((sum, p) => sum + parseFloat(p.price) * parseInt(p.quantity), 0);
  const totalEstCigs = purchases.reduce((sum, p) => sum + estimateCigarettes(p), 0);
  return totalEstCigs > 0 ? totalSpent / totalEstCigs : 0;
}

export function groupByDay(items) {
  const groups = {};
  for (const item of items) {
    const key = getDayKey(item.timestamp);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return groups;
}
