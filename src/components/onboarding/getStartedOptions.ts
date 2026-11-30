import type { AppIconName } from '@/design/Icons';

export interface GetStartedOption {
  icon: AppIconName;
  title: string;
  description: string;
  cta: string;
  to: string;
}

export const GET_STARTED_OPTIONS: GetStartedOption[] = [
  {
    icon: 'plus',
    title: 'Add holdings yourself',
    description:
      'Enter a symbol, quantity and buy price. Works for stocks and ETFs listed in the US, Canada and India.',
    cta: 'Add a holding',
    to: '/portfolio?add=1',
  },
  {
    icon: 'brokers',
    title: 'Connect a broker',
    description:
      'Read-only sync from Zerodha (Kite) or US and Canadian brokerages (via Plaid). We never see your password and cannot trade.',
    cta: 'Connect a broker',
    to: '/brokers',
  },
  {
    icon: 'bank',
    title: 'Track bank spending',
    description:
      "Connect Gmail (read-only) and we'll pick up transactions from your bank's alert emails.",
    cta: 'Connect Gmail',
    to: '/bank-accounts',
  },
];
