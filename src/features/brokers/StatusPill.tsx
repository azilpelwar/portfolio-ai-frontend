import { AppIcon } from '@/design/Icons';
import type { ConnectionStatus } from '@/types/broker';

interface StatusPillProps {
  status: ConnectionStatus;
  /** Connected label — Kite uses "Connected to Kite" historically. */
  connectedLabel?: string;
}

export function StatusPill({ status, connectedLabel = 'Connected' }: StatusPillProps) {
  const icon = (() => {
    switch (status) {
      case 'connected':
        return <AppIcon name="check" size={16} className="text-cp-gain" />;
      case 'connecting':
        return <AppIcon name="spinner" size={16} className="text-cp-accent animate-spin" />;
      case 'error':
        return <AppIcon name="comment" size={16} className="text-cp-loss" />;
      case 'disconnected':
        return <AppIcon name="brokers" size={16} className="text-cp-muted" />;
      default: {
        const _exhaustive: never = status;
        return _exhaustive;
      }
    }
  })();

  const text = (() => {
    switch (status) {
      case 'connected':
        return connectedLabel;
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Connection Error';
      case 'disconnected':
        return 'Not Connected';
      default: {
        const _exhaustive: never = status;
        return _exhaustive;
      }
    }
  })();

  const color = (() => {
    switch (status) {
      case 'connected':
        return 'text-cp-gain bg-cp-canvas border-cp-border';
      case 'connecting':
        return 'text-cp-accent bg-cp-canvas border-cp-border';
      case 'error':
        return 'text-cp-loss bg-cp-canvas border-cp-border';
      case 'disconnected':
        return 'text-cp-muted bg-cp-canvas border-cp-border';
      default: {
        const _exhaustive: never = status;
        return _exhaustive;
      }
    }
  })();

  return (
    <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-medium tracking-wide border ${color}`}>
      {icon}
      <span>{text}</span>
    </div>
  );
}
