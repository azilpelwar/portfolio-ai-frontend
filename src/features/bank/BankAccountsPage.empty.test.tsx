import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import BankAccountsPage from '@/features/bank/BankAccountsPage';

const bankData = {
  gmailConnected: false,
  setGmailConnected: vi.fn(),
  gmailStatus: null,
  gmailLoading: false,
  accounts: [],
  transactions: [],
  loadingAccounts: false,
  loadingTransactions: false,
  error: null,
  fetchAllData: vi.fn(),
  handleSyncComplete: vi.fn(),
};
vi.mock('@/features/bank/useBankData', () => ({ useBankData: () => bankData }));
vi.mock('@/features/bank/GmailConnectionCard', () => ({ default: () => <div data-testid="gmail-card" /> }));

describe('BankAccountsPage before Gmail is connected', () => {
  it('explains what bank tracking reads and stores', () => {
    render(<BankAccountsPage />);
    const how = screen.getByTestId('bank-how-it-works');
    expect(how).toHaveTextContent('How bank tracking works');
    expect(how).toHaveTextContent(/read-only/i);
    expect(how).toHaveTextContent(/last 4 digits/i);
  });

  it('hides the explainer once Gmail is connected', () => {
    bankData.gmailConnected = true;
    render(<BankAccountsPage />);
    expect(screen.queryByTestId('bank-how-it-works')).not.toBeInTheDocument();
    bankData.gmailConnected = false;
  });
});
