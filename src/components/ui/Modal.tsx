import type { ReactNode, MouseEvent } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Backdrop class — AddHoldingForm uses neutral-900/50; Family uses black/50. */
  backdropClassName?: string;
  /** Panel wrapper class. */
  panelClassName?: string;
}

/**
 * Modal shell reproducing existing overlay class strings.
 * AddHoldingForm: fixed inset-0 z-40 bg-neutral-900/50 + z-50 flex center.
 * AddFamilyMemberModal: fixed inset-0 bg-black/50 flex center z-50 p-4.
 */
export function Modal({
  open,
  onClose,
  children,
  backdropClassName = 'fixed inset-0 z-40 bg-neutral-900/50 animate-fade-in',
  panelClassName = 'fixed inset-0 z-50 flex items-center justify-center p-4 animate-scale-in',
}: ModalProps) {
  if (!open) return null;

  const stop = (e: MouseEvent) => e.stopPropagation();

  return (
    <>
      <div className={backdropClassName} onClick={onClose} aria-hidden />
      <div className={panelClassName} onClick={onClose} role="presentation">
        <div onClick={stop} role="dialog" aria-modal="true">
          {children}
        </div>
      </div>
    </>
  );
}
