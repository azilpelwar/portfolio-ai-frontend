import * as kite from '@/services/broker/kite';
import * as plaid from '@/services/broker/plaid';
import * as status from '@/services/broker/status';

/** Facade matching the pre-split `brokerService` object shape. */
export const brokerService = {
  initiateKiteAuth: kite.initiateKiteAuth,
  handleKiteCallback: kite.handleKiteCallback,
  syncKiteHoldings: kite.syncKiteHoldings,
  disconnectKite: kite.disconnectKite,
  getBrokerStatus: status.getBrokerStatus,
  createPlaidLinkToken: plaid.createPlaidLinkToken,
  exchangePlaidPublicToken: plaid.exchangePlaidPublicToken,
  getPlaidInstitutions: plaid.getPlaidInstitutions,
  syncPlaidHoldings: plaid.syncPlaidHoldings,
  syncAllPlaidHoldings: plaid.syncAllPlaidHoldings,
  disconnectPlaidInstitution: plaid.disconnectPlaidInstitution,
};

export { kite, plaid, status };
