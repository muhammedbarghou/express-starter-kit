import { Check, Copy, TriangleAlert } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useCopy } from '@/hooks/use-copy';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type CopyButtonProps = {
  /** The exact text placed on the clipboard. */
  value: string;
  /** Names what is being copied, for the accessible label: "Copy {label}". */
  label: string;
  showLabel?: boolean;
  /** Extra classes for the visible label, e.g. to hide it on narrow screens. */
  labelClassName?: string;
  copiedText?: string;
  variant?: ComponentProps<typeof Button>['variant'];
  size?: ComponentProps<typeof Button>['size'];
  className?: string;
  disabled?: boolean;
};

function CopyButton({
  value,
  label,
  showLabel = false,
  labelClassName,
  copiedText = 'Copied',
  variant = 'ghost',
  size = 'icon-sm',
  className,
  disabled = false,
}: CopyButtonProps) {
  const { state, copy } = useCopy();
  const copied = state === 'copied';
  const failed = state === 'error';
  const accessibleLabel = copied
    ? `${label} copied to clipboard`
    : `Copy ${label}`;

  return (
    <Button
      type="button"
      variant={variant}
      size={showLabel ? (size === 'icon-sm' ? 'sm' : size) : size}
      className={cn(showLabel && 'gap-1.5', className)}
      onClick={() => void copy(value)}
      disabled={disabled}
      aria-label={accessibleLabel}
      title={accessibleLabel}
    >
      {copied ? (
        <Check aria-hidden="true" className="text-brand-ink" />
      ) : failed ? (
        <TriangleAlert aria-hidden="true" className="text-destructive" />
      ) : (
        <Copy aria-hidden="true" />
      )}
      {showLabel ? (
        <span aria-hidden="true" className={labelClassName}>
          {copied ? copiedText : failed ? 'Press Ctrl+C' : 'Copy'}
        </span>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {copied
          ? 'Copied to clipboard.'
          : failed
            ? 'Copy failed. Select the text and copy it manually.'
            : ''}
      </span>
    </Button>
  );
}

export { CopyButton };
