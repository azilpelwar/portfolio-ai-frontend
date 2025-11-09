import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import FamilyNetWorth from './FamilyNetWorth';
import FamilyMemberCard from './FamilyMemberCard';
import FamilyAllocation from './FamilyAllocation';
import AddFamilyMemberModal from './AddFamilyMemberModal';
import LoadingSkeleton, { SkeletonCard } from '../Common/LoadingSkeleton';

const FamilyPage = () => {
  const [familyData, setFamilyData] = useState(null);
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
  const loadFamilyData = async () => {
    setIsLoading(true);
    try {
      // TODO: Implement API call to fetch family data
      // Example: const response = await familyService.getFamilyData();
      // setFamilyData(response.data);
      
      // For now, set empty structure matching expected format
      setFamilyData({
        totalNetWorth: { USD: 0, CAD: 0, INR: 0 },
        monthlyChange: 0,
        yearlyChange: 0,
        members: [],
        allocation: {
          byCurrency: [],
          bySector: [],
          byRisk: []
        }
      });
    } catch (error) {
      console.error('❌ Failed to load family data:', error);
      setFamilyData({
        totalNetWorth: { USD: 0, CAD: 0, INR: 0 },
        monthlyChange: 0,
        yearlyChange: 0,
        members: [],
        allocation: {
          byCurrency: [],
          bySector: [],
          byRisk: []
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFamilyData();
  }, []);

  const handleAddFamilyMember = async (memberData) => {
    // TODO: Implement API call to add family member
    await new Promise(resolve => setTimeout(resolve, 1000));
    await loadFamilyData();
  };

  return (
    <div className="min-h-screen bg-neutral-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Family Wealth</h1>
              <p className="mt-1 text-sm text-neutral-500">
                Overview of your family's combined portfolio
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={loadFamilyData}
                disabled={isLoading}
                className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
              >
                <Plus size={16} />
                Add Member
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Family Net Worth Card */}
        <div className="mb-8">
          {isLoading ? (
            <SkeletonCard />
          ) : (
            <FamilyNetWorth familyData={familyData} />
          )}
        </div>

        {/* Family Members */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-neutral-900 mb-4">
            Family Members ({familyData?.members?.length || 0})
          </h2>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {familyData?.members?.map((member) => (
                <FamilyMemberCard key={member.id} member={member} />
              ))}
            </div>
          )}
        </div>

        {/* Family Allocation */}
        <div>
          {isLoading ? (
            <SkeletonCard />
          ) : (
            <FamilyAllocation familyData={familyData} />
          )}
        </div>
      </div>

      {/* Add Family Member Modal */}
      <AddFamilyMemberModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddFamilyMember}
      />
    </div>
  );
};

export default FamilyPage;

