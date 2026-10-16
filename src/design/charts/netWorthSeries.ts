import type { AnalyticsSummary, NetWorthPoint } from '@/types/analytics';
import { toDateString } from '@/utils/date';
import { round2 } from '@/utils/number';

/**
 * Build a short YYYY-MM-DD series for Lightweight Charts when true history
 * isn't available yet. Uses day change for the last step and invested→current
 * as a sparse path — labeled as estimated in the UI.
 */
export function buildEstimatedNetWorthSeries(
  summary: AnalyticsSummary | null | undefined,
  opts?: { days?: number },
): NetWorthPoint[] {
  const { days = 30 } = opts ?? {};
  if (!summary) return [];

  const end = Number(summary.totalValue) || 0;
  if (end <= 0) return [];

  const dayPct = (Number(summary.dayChangePercentage) || 0) / 100;
  const invested = Number(summary.totalInvested) || end;
  const start = Math.min(invested, end * 0.92);

  const out: NetWorthPoint[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const t = (days - 1 - i) / Math.max(days - 1, 1);
    let value = start + (end - start) * easeOutCubic(t);
    if (i === 1 && dayPct !== 0) {
      value = end / (1 + dayPct);
    }
    if (i === 0) {
      value = end;
    }
    out.push({
      time: toDateString(d),
      value: round2(value),
    });
  }

  return out;
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}
