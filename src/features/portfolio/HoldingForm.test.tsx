import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HoldingForm from '@/features/portfolio/HoldingForm';
import type { Holding } from '@/types/portfolio';

const holding: Holding = {
  symbol: 'AAPL',
  companyName: 'Apple Inc.',
  shares: 10,
  averagePurchasePrice: 150,
  currency: 'USD',
  broker: 'Zerodha',
  totalInvested: 1500,
  notes: 'core',
};

describe('HoldingForm', () => {
  it('seeds empty fields in add mode when opened', () => {
    render(
      <HoldingForm
        isOpen
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        mode="add"
      />,
    );

    expect(screen.getByPlaceholderText('AAPL')).toHaveValue('');
    expect(screen.getByPlaceholderText('Apple Inc.')).toHaveValue('');
    expect(screen.getByPlaceholderText('100')).toHaveValue(null);
    expect(screen.getByPlaceholderText('150.00')).toHaveValue(null);
    expect(screen.getByRole('button', { name: 'Add Holding' })).toBeInTheDocument();
  });

  it('seeds fields from initialValues in edit mode', () => {
    render(
      <HoldingForm
        isOpen
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        mode="edit"
        initialValues={holding}
      />,
    );

    expect(screen.getByDisplayValue('AAPL')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Apple Inc.')).toBeInTheDocument();
    expect(screen.getByDisplayValue('10')).toBeInTheDocument();
    expect(screen.getByDisplayValue('150')).toBeInTheDocument();
    expect(screen.getByDisplayValue('core')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Update Holding' })).toBeInTheDocument();
    expect(screen.getByDisplayValue('AAPL')).toBeDisabled();
  });

  it('submits normalized holding data in add mode', async () => {
    const onSubmit = vi.fn();

    render(
      <HoldingForm
        isOpen
        onClose={vi.fn()}
        onSubmit={onSubmit}
        mode="add"
      />,
    );

    await userEvent.type(screen.getByPlaceholderText('AAPL'), 'msft');
    await userEvent.type(screen.getByPlaceholderText('100'), '5');
    await userEvent.type(screen.getByPlaceholderText('150.00'), '200');
    await userEvent.click(screen.getByRole('button', { name: 'Add Holding' }));

    expect(onSubmit).toHaveBeenCalledWith({
      symbol: 'MSFT',
      companyName: undefined,
      shares: 5,
      averagePurchasePrice: 200,
      currency: 'USD',
      broker: 'Manual',
      totalInvested: 1000,
      notes: undefined,
    });
  });
});
