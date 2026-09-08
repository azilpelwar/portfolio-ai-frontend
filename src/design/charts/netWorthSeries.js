/**
 * Build a short YYYY-MM-DD series for Lightweight Charts when true history
 * isn't available yet. Uses day change for the last step and invested→current
 * as a sparse path — labeled as estimated in the UI.
 */
export function buildEstimatedNetWorthSeries(summary, { days = 30 } = {}) {
  if (!summary) return [];

  const end = Number(summary.totalValue) || 0;
  if (end <= 0) return [];

  const dayPct = (Number(summary.dayChangePercentage) || 0) / 100;
  const invested = Number(summary.totalInvested) || end;
  const start = Math.min(invested, end * 0.92);

  const out = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const t = (days - 1 - i) / Math.max(days - 1, 1);
    // Ease toward current value; last point respects day change vs prior.
    let value = start + (end - start) * easeOutCubic(t);
    if (i === 1 && dayPct !== 0) {
      value = end / (1 + dayPct);
    }
    if (i === 0) {
      value = end;
    }
    out.push({
      time: toDateString(d),
      value: roundMoney(value),
    });
  }

  return out;
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function roundMoney(n) {
  return Math.round(n * 100) / 100;
}
