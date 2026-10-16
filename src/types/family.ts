import type { CurrencyAmounts } from '@/types/currency';

/** From the contract comment in FamilyPage — backend stub, unverified. */
export type FamilyRelation = 'self' | 'spouse' | 'child' | 'parent' | 'sibling' | 'other';
export interface FamilyMember {
  id: number | string;
  name: string;
  relation: FamilyRelation | (string & {});
  email: string;
  totalValue: CurrencyAmounts;
  portfolios: number;
  holdings: number;
  joinedDate?: string;
  lastActive?: string;
}
export interface FamilyAllocationData {
  byCurrency: { currency: string; value?: number; percentage: number }[];
  bySector: { sector: string; percentage: number }[];
  byRisk: { level: string; percentage: number }[];
}
export interface FamilyData {
  totalNetWorth: CurrencyAmounts;
  monthlyChange: number;
  yearlyChange: number;
  members: FamilyMember[];
  allocation: FamilyAllocationData;
}
export interface NewFamilyMember {
  name: string;
  email: string;
  relation: Exclude<FamilyRelation, 'self'>;
}
