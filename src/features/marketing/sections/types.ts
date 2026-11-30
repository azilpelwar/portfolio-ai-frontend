import type { CSSProperties, Dispatch, SetStateAction } from 'react';
import type { Palette } from '@/design/tokens';

export interface LandingChromeProps {
  p: Palette;
  isDark: boolean;
  mounted: boolean;
  openFaqIndex: number | null;
  setOpenFaqIndex: Dispatch<SetStateAction<number | null>>;
  handleJoinWaitlist: () => void;
  scrollToHow: () => void;
  btnPrimary: CSSProperties;
  btnSecondary: CSSProperties;
}
