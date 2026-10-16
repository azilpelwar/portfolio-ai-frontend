import { AppIcon } from '@/design/Icons';

interface ErrorNoteProps {
  error: string;
  shrinkIcon?: boolean;
}

export function ErrorNote({ error, shrinkIcon = false }: ErrorNoteProps) {
  return (
    <div className="mb-4 p-3 bg-cp-canvas border border-cp-border rounded-cp">
      <div className="flex items-center gap-2">
        <AppIcon
          name="comment"
          size={16}
          className={shrinkIcon ? 'text-cp-loss flex-shrink-0' : 'text-cp-loss'}
        />
        <p className={`text-sm text-cp-loss ${shrinkIcon ? '' : 'font-medium'}`.trim()}>{error}</p>
      </div>
    </div>
  );
}
