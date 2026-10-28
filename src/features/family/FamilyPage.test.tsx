import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import FamilyPage from '@/features/family/FamilyPage';

vi.mock('@/features/family/FamilyNetWorth', () => ({
  default: () => <div data-testid="family-net-worth" />,
}));

vi.mock('@/features/family/FamilyMemberCard', () => ({
  default: () => <div data-testid="family-member-card" />,
}));

vi.mock('@/features/family/FamilyAllocation', () => ({
  default: () => <div data-testid="family-allocation" />,
}));

vi.mock('@/features/family/AddFamilyMemberModal', () => ({
  default: () => null,
}));

describe('FamilyPage', () => {
  it('loads empty family data and renders the overview sections', async () => {
    render(<FamilyPage />);

    expect(screen.getByText('Family Wealth')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Add a family member to see combined wealth')).toBeInTheDocument();
    });

    expect(screen.queryByTestId('family-net-worth')).not.toBeInTheDocument();

    expect(screen.getByText('Family Members (0)')).toBeInTheDocument();
    expect(screen.queryByTestId('family-allocation')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /add member/i })).toHaveLength(1);
    expect(screen.queryByTestId('family-member-card')).not.toBeInTheDocument();
  });
});
