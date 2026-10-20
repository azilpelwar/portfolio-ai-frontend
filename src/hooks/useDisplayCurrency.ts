import { useCurrency } from '@/contexts/useCurrency';
import type { ConvertAmount, CurrencyCode } from '@/types/currency';

export function useDisplayCurrency(override?: CurrencyCode): {
  displayCurrency: CurrencyCode;
  convertAmount: ConvertAmount;
} {
  const { displayCurrency: contextCurrency, convertAmount } = useCurrency();
  return {
    displayCurrency: override || contextCurrency,
    convertAmount,
  };
}
