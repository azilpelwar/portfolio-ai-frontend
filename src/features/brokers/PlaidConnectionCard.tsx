import { useState } from 'react';
import { AppIcon } from '@/design/Icons';
import { getBrokerConfig } from '@/config/brokers';
import type {
  OnConnectionChange,
  OnHoldingsSynced,
  SuccessResponse,
} from '@/types/broker';
import type { PlaidLinkOnExit, PlaidLinkOnSuccessMetadata } from 'react-plaid-link';
import PlaidLink from '@/features/brokers/PlaidLink';
import PlaidInstitutions from '@/features/brokers/PlaidInstitutions';
import { BrokerCardHeader } from '@/features/brokers/BrokerCardHeader';
import { ErrorNote } from '@/features/brokers/ErrorNote';

interface PlaidConnectionCardProps {
  onHoldingsSynced?: OnHoldingsSynced;
  onConnectionChange?: OnConnectionChange;
}

const PlaidConnectionCard = ({
  onHoldingsSynced,
  onConnectionChange,
}: PlaidConnectionCardProps) => {
  const [error, setError] = useState<string | null>(null);
  const [showPlaidLink, setShowPlaidLink] = useState(false);
  const [plaidRefreshTrigger, setPlaidRefreshTrigger] = useState(0);

  const brokerConfig = getBrokerConfig('plaid');
  if (!brokerConfig) {
    console.error('Invalid broker ID: plaid');
    return null;
  }

  const handlePlaidSuccess = (_response: SuccessResponse, _metadata: PlaidLinkOnSuccessMetadata) => {
    void _response;
    void _metadata;
    setShowPlaidLink(false);
    setError(null);
    setPlaidRefreshTrigger((prev) => prev + 1);
    onConnectionChange?.(true, 'plaid');
  };

  const handlePlaidExit: PlaidLinkOnExit = (err, _metadata) => {
    void _metadata;
    setShowPlaidLink(false);
    if (err) {
      setError('Plaid connection was cancelled or failed');
    }
  };

  const handlePlaidHoldingsSynced: OnHoldingsSynced = (holdings, institutionName, syncResult) => {
    onHoldingsSynced?.(holdings, `Plaid - ${institutionName}`, syncResult);
  };

  return (
    <div className="bg-cp-card rounded-cp-md border border-cp-border p-6">
      <BrokerCardHeader brokerConfig={brokerConfig} />

      {error && <ErrorNote error={error} />}

      {!showPlaidLink && (
        <button
          onClick={() => setShowPlaidLink(true)}
          className={`w-full ${brokerConfig.colors.primary} ${brokerConfig.colors.primaryHover} text-white font-medium py-3 px-4 rounded-cp transition-opacity duration-200 flex items-center justify-center gap-2 mb-4`}
        >
          <AppIcon name="plus" size={16} />
          <span>Connect US/Canadian Broker</span>
        </button>
      )}

      {showPlaidLink && (
        <div className="mb-4 p-4 border border-cp-border rounded-cp bg-cp-canvas">
          <PlaidLink onSuccess={handlePlaidSuccess} onExit={handlePlaidExit} />
        </div>
      )}

      <PlaidInstitutions
        refreshTrigger={plaidRefreshTrigger}
        onHoldingsSynced={handlePlaidHoldingsSynced}
      />

      <div className="mt-4 pt-4 border-t border-cp-border">
        <p className="text-xs text-cp-muted text-center">
          Connect your US/Canadian investment accounts including TD Ameritrade, Charles Schwab, Wealthsimple, Questrade, and many more.
        </p>
      </div>
    </div>
  );
};

export default PlaidConnectionCard;
