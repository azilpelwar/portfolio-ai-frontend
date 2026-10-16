import type { PlaidAccount } from '@/types/broker';

/** Normalize Plaid account display fields (extracted from PlaidInstitutions). */
export function normalizePlaidAccount(account: PlaidAccount): {
  name: string;
  type: string | null;
  mask?: string;
} {
  const name =
    account.name ||
    account.official_name ||
    account.account_name ||
    account.accountName ||
    account.display_name ||
    'Account';

  // Don't show "Unknown" — omit if not available (pre-R3 behaviour)
  const type =
    account.type ||
    account.account_type ||
    account.accountType ||
    account.subtype ||
    null;

  return { name, type, mask: account.mask };
}
