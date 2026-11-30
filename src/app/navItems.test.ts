import { describe, expect, it } from 'vitest';
import { navIdFromPathname, navItems } from '@/app/navItems';

describe('navItems (launch)', () => {
  it('keeps working destinations and hides Family (LAUNCH-HIDDEN)', () => {
    expect(navItems.map((item) => item.id)).toEqual([
      'overview',
      'portfolio',
      'brokers',
      'bank-accounts',
      'chat',
      'settings',
    ]);
  });

  it('maps the old /family path to overview', () => {
    expect(navIdFromPathname('/family')).toBe('overview');
  });
});
