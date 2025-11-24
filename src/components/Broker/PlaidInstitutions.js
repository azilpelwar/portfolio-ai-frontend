import React, { useState, useEffect, useRef } from 'react';
import { Building2, RefreshCw, Trash2, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { brokerService } from '../../services/broker';

/**
 * PlaidInstitutions Component - Displays connected Plaid institutions
 * @param {boolean} refreshTrigger - Toggle to trigger refresh of institutions list
 * @param {function} onHoldingsSynced - Callback when holdings are synced
 */
const PlaidInstitutions = ({ refreshTrigger, onHoldingsSynced }) => {
  const [institutions, setInstitutions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncingItemId, setSyncingItemId] = useState(null);
  const [disconnectingItemId, setDisconnectingItemId] = useState(null);

  const isLoadingRef = useRef(false);
  const lastRefreshTrigger = useRef(null);

  // Fetch connected institutions
  const fetchInstitutions = async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingRef.current) {
      return;
    }

    isLoadingRef.current = true;
    try {
      setIsLoading(true);
      setError(null);
      const response = await brokerService.getPlaidInstitutions();
      
      if (response.institutions) {
        setInstitutions(response.institutions);
      } else {
        setInstitutions([]);
      }
    } catch (err) {
      console.error('Failed to fetch Plaid institutions:', err);
      setError(err.message || 'Failed to load connected institutions');
      setInstitutions([]);
    } finally {
      setIsLoading(false);
      isLoadingRef.current = false;
    }
  };

  // Fetch on mount and when refreshTrigger changes
  useEffect(() => {
    // Only fetch if refreshTrigger actually changed or on initial mount
    if (lastRefreshTrigger.current !== refreshTrigger) {
      lastRefreshTrigger.current = refreshTrigger;
      fetchInstitutions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  // Handle sync holdings for specific institution
  const handleSync = async (itemId, institutionName) => {
    try {
      setSyncingItemId(itemId);
      setError(null);
      
      const response = await brokerService.syncPlaidHoldings(itemId);
      
      if (response.success) {
        // Calculate holdings count
        const holdingsCount = response.holdings ? (Array.isArray(response.holdings) ? response.holdings.length : response.holdingsSynced || 0) : 0;
        
        // Create syncResult object
        const syncResult = {
          holdingsSynced: holdingsCount,
          message: response.message || (holdingsCount > 0 ? `Synced ${holdingsCount} holding(s)` : 'No holdings found'),
          holdings: response.holdings
        };
        
        onHoldingsSynced?.(response.holdings, institutionName, syncResult);
        
        // Update last sync time in local state
        setInstitutions(prev => 
          prev.map(inst => 
            inst.item_id === itemId 
              ? { ...inst, last_sync: new Date().toISOString() }
              : inst
          )
        );
      } else {
        throw new Error(response.message || 'Failed to sync holdings');
      }
    } catch (err) {
      console.error('Failed to sync holdings:', err);
      setError(`Failed to sync ${institutionName}: ${err.message}`);
    } finally {
      setSyncingItemId(null);
    }
  };

  // Handle sync all institutions
  const handleSyncAll = async () => {
    try {
      setSyncingItemId('all');
      setError(null);
      
      const response = await brokerService.syncAllPlaidHoldings();
      
      if (response.success) {
        // Calculate holdings count
        const holdingsCount = response.holdings ? (Array.isArray(response.holdings) ? response.holdings.length : response.holdingsSynced || 0) : 0;
        
        // Create syncResult object
        const syncResult = {
          holdingsSynced: holdingsCount,
          message: response.message || (holdingsCount > 0 ? `Synced ${holdingsCount} holding(s) from all institutions` : 'No holdings found'),
          holdings: response.holdings
        };
        
        onHoldingsSynced?.(response.holdings, 'All Institutions', syncResult);
        
        // Refresh institutions list to update sync times
        await fetchInstitutions();
      } else {
        throw new Error(response.message || 'Failed to sync all holdings');
      }
    } catch (err) {
      console.error('Failed to sync all holdings:', err);
      setError(`Failed to sync all institutions: ${err.message}`);
    } finally {
      setSyncingItemId(null);
    }
  };

  // Handle disconnect institution
  const handleDisconnect = async (itemId, institutionName) => {
    if (!window.confirm(`Are you sure you want to disconnect ${institutionName}?`)) {
      return;
    }

    try {
      setDisconnectingItemId(itemId);
      setError(null);
      
      const response = await brokerService.disconnectPlaidInstitution(itemId);
      
      if (response.success) {
        // Remove from local state
        setInstitutions(prev => prev.filter(inst => inst.item_id !== itemId));
      } else {
        throw new Error(response.message || 'Failed to disconnect institution');
      }
    } catch (err) {
      console.error('Failed to disconnect institution:', err);
      setError(`Failed to disconnect ${institutionName}: ${err.message}`);
    } finally {
      setDisconnectingItemId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (institutions.length === 0) {
    return (
      <div className="text-center p-6 bg-gray-50 rounded-lg border border-gray-200">
        <Building2 className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600">No institutions connected</p>
        <p className="text-xs text-gray-500 mt-1">
          Click "Connect US/Canadian Broker" above to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center">
            <AlertCircle className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Sync All Button */}
      {institutions.length > 1 && (
        <button
          onClick={handleSyncAll}
          disabled={syncingItemId !== null}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
        >
          {syncingItemId === 'all' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Syncing All...</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>Sync All Institutions</span>
            </>
          )}
        </button>
      )}

      {/* Connected Institutions List */}
      <div className="space-y-3">
        {institutions.map((institution) => (
          <div
            key={institution.item_id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">
                    {institution.institution_name}
                  </h4>
                  {institution.accounts && (
                    <p className="text-xs text-gray-500">
                      {institution.accounts.length} account{institution.accounts.length !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-xs text-green-600 font-medium">Connected</span>
              </div>
            </div>

            {/* Last Sync Info */}
            {institution.last_sync && (
              <div className="mb-3 p-2 bg-gray-50 rounded text-xs text-gray-600">
                Last synced: {new Date(institution.last_sync).toLocaleString()}
              </div>
            )}

            {/* Account Details */}
            {institution.accounts && institution.accounts.length > 0 && (
              <div className="mb-3 space-y-1">
                {institution.accounts.map((account, idx) => {
                  // Log full account object for debugging
                  console.log(`Account ${idx} full object:`, JSON.stringify(account, null, 2));
                  
                  // Handle different possible field names for account name
                  // Plaid typically uses: name, official_name
                  // Backend might transform to: account_name, accountName
                  const accountName = account.name || 
                                     account.official_name || 
                                     account.account_name || 
                                     account.accountName ||
                                     account.display_name ||
                                     'Account';
                  
                  // Handle account type - Plaid uses: type and subtype
                  // Backend might use: account_type, accountType
                  const accountType = account.type || 
                                      account.account_type || 
                                      account.accountType ||
                                      account.subtype || 
                                      null; // Don't show "Unknown", just omit if not available
                  
                  // Log for debugging if name is missing
                  if (!accountName || accountName === 'Account') {
                    console.warn('Account missing name field. Available fields:', Object.keys(account));
                    console.warn('Full account object:', account);
                  }
                  
                  return (
                    <div key={idx} className="text-xs text-gray-600 flex items-center justify-between">
                      <span>
                        {accountName}{accountType ? ` (${accountType})` : ''}
                      </span>
                      {account.mask && (
                        <span className="text-gray-400">****{account.mask}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-2">
              <button
                onClick={() => handleSync(institution.item_id, institution.institution_name)}
                disabled={syncingItemId !== null || disconnectingItemId !== null}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white text-sm font-medium py-2 px-3 rounded-md transition-all duration-200 flex items-center justify-center space-x-1"
              >
                {syncingItemId === institution.item_id ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Syncing...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3 h-3" />
                    <span>Sync</span>
                  </>
                )}
              </button>
              
              <button
                onClick={() => handleDisconnect(institution.item_id, institution.institution_name)}
                disabled={syncingItemId !== null || disconnectingItemId !== null}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white text-sm font-medium py-2 px-3 rounded-md transition-all duration-200 flex items-center justify-center space-x-1"
              >
                {disconnectingItemId === institution.item_id ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Disconnecting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3 h-3" />
                    <span>Disconnect</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlaidInstitutions;

