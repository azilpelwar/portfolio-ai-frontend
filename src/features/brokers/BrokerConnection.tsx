import type {
  BrokerId,
  BrokerStatusResponse,
  OnConnectionChange,
  OnHoldingsSynced,
} from '@/types/broker';
import KiteConnectionCard from '@/features/brokers/KiteConnectionCard';
import PlaidConnectionCard from '@/features/brokers/PlaidConnectionCard';

interface BrokerConnectionProps {
  brokerId?: BrokerId;
  brokerStatus?: BrokerStatusResponse | null;
  onHoldingsSynced?: OnHoldingsSynced;
  onConnectionChange?: OnConnectionChange;
}

/** Dispatcher: maps broker config id → connection card (R3). */
const BrokerConnection = ({
  brokerId = 'kite',
  brokerStatus = null,
  onHoldingsSynced,
  onConnectionChange,
}: BrokerConnectionProps) => {
  switch (brokerId) {
    case 'plaid':
      return (
        <PlaidConnectionCard
          onHoldingsSynced={onHoldingsSynced}
          onConnectionChange={onConnectionChange}
        />
      );
    case 'kite':
      return (
        <KiteConnectionCard
          brokerStatus={brokerStatus}
          onHoldingsSynced={onHoldingsSynced}
          onConnectionChange={onConnectionChange}
        />
      );
    default: {
      const _exhaustive: never = brokerId;
      console.error(`Invalid broker ID: ${_exhaustive}`);
      return null;
    }
  }
};

export default BrokerConnection;
