import { useNavigate } from 'react-router-dom';
import { useCurrency } from '@/contexts/useCurrency';
import { formatCurrency } from '@/utils/formatters';
import { AppIcon } from '@/design/Icons';
import { IconWell } from '@/design/IconWell';
import { lightPalette } from '@/design/tokens';
import { Button } from '@/components/ui/Button';
import type { FamilyMember } from '@/types/family';
import type { ConvertAmount, CurrencyCode } from '@/types/currency';

interface FamilyMemberCardProps {
  member: FamilyMember;
}

const RELATION_LABELS: Record<string, string> = {
  self: 'You',
  spouse: 'Spouse',
  child: 'Child',
  parent: 'Parent',
  sibling: 'Sibling',
  other: 'Family Member',
};

function convertMemberTotal(
  totalValue: FamilyMember['totalValue'] | undefined,
  displayCurrency: CurrencyCode,
  convertAmount: ConvertAmount,
): number {
  if (!totalValue) {
    return 0;
  }

  let total = 0;
  for (const [currency, amount] of Object.entries(totalValue)) {
    if (amount > 0) {
      total += convertAmount(amount, currency, displayCurrency);
    }
  }
  return total;
}

const FamilyMemberCard = ({ member }: FamilyMemberCardProps) => {
  const navigate = useNavigate();
  const { displayCurrency, convertAmount } = useCurrency();
  const convertedTotal = convertMemberTotal(member.totalValue, displayCurrency, convertAmount);

  const getRelationLabel = (relation: string) => {
    return RELATION_LABELS[relation] || relation;
  };

  const getRelationChipClass = (relation: string) => {
    if (relation === 'self') {
      return 'bg-cp-accent-soft text-cp-accent border-cp-accent-border';
    }
    return 'bg-cp-canvas text-cp-muted border-cp-border';
  };

  return (
    <div className="bg-cp-card border border-cp-border rounded-cp-md p-6 hover:border-primary-300 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <IconWell palette={lightPalette} tone="accent" size={40} radius={10}>
            <AppIcon name="user" color={lightPalette.accent} size={18} />
          </IconWell>
          <div>
            <h3 className="text-lg font-medium text-cp-text tracking-tight">{member.name}</h3>
            <span
              className={`inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-[6px] border ${getRelationChipClass(member.relation)}`}
            >
              {getRelationLabel(member.relation)}
            </span>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-3xl font-medium text-cp-text tabular-nums tracking-tight">
          {formatCurrency(convertedTotal, displayCurrency)}
        </p>
        <p className="text-sm text-cp-muted mt-1">
          Total portfolio value ({displayCurrency})
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-2xl font-medium text-cp-text tabular-nums">{member.portfolios}</p>
          <p className="text-xs text-cp-muted">
            Portfolio{member.portfolios !== 1 ? 's' : ''}
          </p>
        </div>
        <div>
          <p className="text-2xl font-medium text-cp-text tabular-nums">{member.holdings}</p>
          <p className="text-xs text-cp-muted">
            Holding{member.holdings !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <Button
        variant="secondary"
        size="sm"
        className="w-full"
        onClick={() => navigate('/portfolio')}
      >
        View Details
        <AppIcon name="arrowRight" size={16} color="currentColor" />
      </Button>
    </div>
  );
};

export default FamilyMemberCard;
