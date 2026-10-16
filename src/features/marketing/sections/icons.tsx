import { AppIcon, type AppIconName } from '@/design/Icons';

interface FeatureIconProps {
  type: AppIconName;
  accent: string;
}

export function FeatureIcon({ type, accent }: FeatureIconProps) {
  return <AppIcon name={type} color={accent} size={18} />;
}

interface CheckIconProps {
  accent: string;
}

export function CheckIcon({ accent }: CheckIconProps) {
  return <AppIcon name="check" color={accent} size={16} style={{ flexShrink: 0, marginTop: 3 }} />;
}
