export type BankAccountType = 'checking' | 'savings' | 'credit_card';
export type BankAccountSource = 'email' | 'plaid' | 'manual';
export interface BankAccount {
  id: string;
  bank_name: string;
  account_type: BankAccountType | (string & {});
  currency?: string;
  /** CashDashboard parseFloats it — backend shape unconfirmed. */
  current_balance?: number | string;
  account_number_last4?: string;
  last_synced?: string;
  source?: BankAccountSource | (string & {});
}
export interface BankTransaction {
  id: string;
  bank_account_id: string;
  bank_name?: string;
  description?: string;
  transaction_type: 'credit' | 'debit';
  amount: number;
  currency?: string;
  transaction_date: string;
  confidence_score?: number;
  balance_after?: number;
}
export interface GmailStatus {
  connected: boolean;
  isActive: boolean;
  email?: string;
  lastSync?: string;
}
export interface GmailAuthUrlResponse {
  authUrl: string;
}
export interface TransactionFilters {
  accountId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}
export interface BankSyncResponse {
  transactionsCreated?: number;
  emailsProcessed?: number;
}
export type BankAccountsResponse = BankAccount[] | { accounts?: BankAccount[] };
export type BankTransactionsResponse = BankTransaction[] | { transactions?: BankTransaction[] };
export interface GmailOAuthMessage {
  type: 'GMAIL_OAUTH_CALLBACK';
  success: boolean;
  email?: string;
  error?: string;
}
