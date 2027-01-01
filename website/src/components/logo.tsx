import { cn } from '@/lib/utils';

/** Public assets are served under Vite's base path. */
export const logoSrc = (): string => `${import.meta.env.BASE_URL}logo.svg`;

type LogoMarkProps = {
  className?: string;
  alt?: string;
};

function LogoMark({ className, alt = 'express-beginner-starter logo' }: LogoMarkProps) {
  return (
    <img
      src={logoSrc()}
      alt={alt}
      width={128}
      height={128}
      className={cn('size-10 shrink-0', className)}
      decoding="async"
    />
  );
}

type LogoProps = {
  className?: string;
  imageClassName?: string;
  wordmarkClassName?: string;
};

function Logo({ className, imageClassName, wordmarkClassName }: LogoProps) {
  return (
    <a
      href="#top"
      className={cn(
        'group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className
      )}
      aria-label="express-beginner-starter, back to top"
    >
      <LogoMark
        className={cn(
          'size-9 rounded-[0.7rem] shadow-sm transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105',
          imageClassName
        )}
      />
      <span
        className={cn(
          'text-[0.98rem] font-semibold tracking-tight text-foreground sm:text-[1.05rem]',
          wordmarkClassName
        )}
      >
        express-beginner-starter
      </span>
    </a>
  );
}

export { Logo, LogoMark };
