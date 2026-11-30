import { useState, useEffect, useCallback } from 'react';
import FamilyNetWorth from '@/features/family/FamilyNetWorth';
import FamilyMemberCard from '@/features/family/FamilyMemberCard';
import FamilyAllocation from '@/features/family/FamilyAllocation';
import AddFamilyMemberModal from '@/features/family/AddFamilyMemberModal';
import { SkeletonCard } from '@/components/ui/LoadingSkeleton';
import { PageShell } from '@/design/PageShell';
import { AppIcon } from '@/design/Icons';
import { Button } from '@/components/ui/Button';
import type { FamilyData, NewFamilyMember } from '@/types/family';

const emptyFamilyData = (): FamilyData => ({
  totalNetWorth: { USD: 0, CAD: 0, INR: 0 },
  monthlyChange: 0,
  yearlyChange: 0,
  members: [],
  allocation: {
    byCurrency: [],
    bySector: [],
    byRisk: [],
  },
});

const FamilyPage = () => {
  const [familyData, setFamilyData] = useState<FamilyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  /**
   * Load family wealth data from API
   * 
   * Expected API Response Format:
   * {
   *   totalNetWorth: {
   *     USD: number,  // Total net worth in USD
   *     CAD: number,  // Total net worth in CAD
   *     INR: number   // Total net worth in INR
   *   },
   *   monthlyChange: number,  // Percentage change this month (e.g., 2.3 for 2.3%)
   *   yearlyChange: number,   // Percentage change this year (e.g., 12.5 for 12.5%)
   *   members: [
   *     {
   *       id: number | string,
   *       name: string,              // Full name (e.g., "John Doe")
   *       relation: string,          // Relation: 'self', 'spouse', 'child', 'parent', 'sibling', 'other'
   *       email: string,             // Email address
   *       totalValue: {
   *         USD: number,
   *         CAD: number,
   *         INR: number
   *       },
   *       portfolios: number,        // Number of portfolios
   *       holdings: number,          // Total number of holdings
   *       joinedDate: string,        // ISO date string (e.g., "2025-01-15")
   *       lastActive: string         // ISO datetime string (e.g., "2025-10-27T10:30:00Z")
   *     }
   *   ],
   *   allocation: {
   *     byCurrency: [
   *       { currency: string, value: number, percentage: number }  // e.g., { currency: 'USD', value: 127450, percentage: 60 }
   *     ],
   *     bySector: [
   *       { sector: string, percentage: number }  // e.g., { sector: 'Technology', percentage: 35 }
   *     ],
   *     byRisk: [
   *       { level: string, percentage: number }   // e.g., { level: 'Low', percentage: 30 }
   *     ]
   *   }
   * }
   */
  const loadFamilyData = useCallback(async (isActive: () => boolean = () => true) => {
    await Promise.resolve();
    if (!isActive()) return;
    setIsLoading(true);
    try {
      // TODO: Implement API call to fetch family data
      // Example: const response = await familyService.getFamilyData();
      // setFamilyData(response.data);
      if (!isActive()) return;
      setFamilyData(emptyFamilyData());
    } catch (error: unknown) {
      if (!isActive()) return;
      console.error('❌ Failed to load family data:', error);
      setFamilyData(emptyFamilyData());
    } finally {
      if (isActive()) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      await Promise.resolve();
      if (!active) return;
      await loadFamilyData(() => active);
    })();
    return () => {
      active = false;
    };
  }, [loadFamilyData]);

  const handleAddFamilyMember = async (memberData: NewFamilyMember) => {
    // TODO: Implement API call to add family member
    void memberData;
    await new Promise(resolve => setTimeout(resolve, 1000));
    await loadFamilyData();
  };

  return (
    <PageShell
      title="Family Wealth"
      description="Overview of your family's combined portfolio"
      actions={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void loadFamilyData();
            }}
            disabled={isLoading}
            icon={
              <AppIcon
                name="sync"
                size={16}
                color="currentColor"
                className={isLoading ? 'animate-spin' : ''}
              />
            }
          >
            Refresh
          </Button>
          {(familyData?.members.length ?? 0) > 0 ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAddModal(true)}
              icon={<AppIcon name="plus" size={16} color="currentColor" />}
            >
              Add Member
            </Button>
          ) : null}
        </>
      }
    >
      <div className="mb-8">
        {isLoading ? (
          <SkeletonCard />
        ) : (familyData?.members.length ?? 0) === 0 ? (
          <div className="bg-cp-card border border-cp-border rounded-cp-md p-8 text-center">
            <p className="text-cp-muted">Add a family member to see combined wealth</p>
            <Button
              className="mt-4"
              size="sm"
              onClick={() => setShowAddModal(true)}
              icon={<AppIcon name="plus" size={16} color="currentColor" />}
            >
              Add Member
            </Button>
          </div>
        ) : (
          <FamilyNetWorth familyData={familyData} />
        )}
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-medium text-cp-text tracking-tight mb-4">
          Family Members ({familyData?.members?.length || 0})
        </h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {familyData?.members?.map((member) => (
              <FamilyMemberCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>

      {isLoading || (familyData?.members.length ?? 0) > 0 ? (
        <div>
          {isLoading ? (
            <SkeletonCard />
          ) : (
            <FamilyAllocation familyData={familyData} />
          )}
        </div>
      ) : null}

      <AddFamilyMemberModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddFamilyMember}
      />
    </PageShell>
  );
};

export default FamilyPage;
