import { cn } from '@/lib/utils';
import { CopyButton } from '@/components/ui/copy-button';

type CodeBlockProps = {
  code: string;
  /** Human name of the code, used by the copy button: "Copy {copyLabel}". */
  copyLabel: string;
  label?: string;
  className?: string;
  codeClassName?: string;
  /** Let long commands wrap at spaces instead of scrolling sideways. */
  wrap?: boolean;
};

function CodeBlock({
  code,
  copyLabel,
  label,
  className,
  codeClassName,
  wrap = false,
}: CodeBlockProps) {
  return (
    <div
      className={cn(
        'group/code overflow-hidden rounded-xl border border-border bg-card shadow-xs',
        className
      )}
    >
      <div className="flex min-h-10 items-center justify-between gap-2 border-b border-border bg-muted/55 py-1 pl-4 pr-1.5">
        <span className="truncate font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label ?? 'shell'}
        </span>
        <CopyButton
          value={code}
          label={copyLabel}
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground"
        />
      </div>
      <pre
        className={cn(
          'overflow-x-auto p-4 font-mono text-[0.78rem] leading-[1.75] text-foreground sm:text-[0.8rem]',
          wrap && 'whitespace-pre-wrap break-words',
          codeClassName
        )}
        tabIndex={0}
        role="group"
        aria-label={`${copyLabel} code sample`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

export { CodeBlock };
