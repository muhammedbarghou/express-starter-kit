import { ArrowUp, Package } from 'lucide-react';
import { GithubIcon } from '@/components/icons';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { NAV_LINKS, SITE } from '@/data/site';

const RESOURCE_LINKS = [
  { label: 'GitHub repository', href: SITE.github, external: true },
  { label: 'npm package', href: SITE.npm, external: true },
  { label: 'Report an issue', href: SITE.issues, external: true },
  { label: `License (${SITE.licenseName})`, href: SITE.license, external: true },
];

function Footer() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)_minmax(0,0.7fr)] lg:gap-12">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              A beginner-friendly Express 5 starter kit and project generator. Pick a database,
              add JWT auth, choose your tooling, and get a project that runs on the first try.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <a href={SITE.github} target="_blank" rel="noreferrer">
                  <GithubIcon aria-hidden="true" />
                  GitHub
                </a>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <a href={SITE.npm} target="_blank" rel="noreferrer">
                  <Package aria-hidden="true" />
                  npm
                </a>
              </Button>
            </div>
          </div>

          <nav aria-label="Footer sections">
            <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              On this page
            </h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="rounded-md text-sm font-medium text-foreground/85 outline-none transition-colors hover:text-brand-ink focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#database-auth"
                  className="rounded-md text-sm font-medium text-foreground/85 outline-none transition-colors hover:text-brand-ink focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  Database &amp; auth
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Resources
            </h2>
            <ul className="mt-4 space-y-2.5">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md text-sm font-medium text-foreground/85 outline-none transition-colors hover:text-brand-ink focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-muted-foreground">
            © {new Date().getFullYear()} {SITE.name} · v{SITE.version} · Built by {SITE.author} ·{' '}
            {SITE.licenseName}
          </p>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 self-start rounded-md text-xs font-semibold text-muted-foreground outline-none transition-colors hover:text-brand-ink focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:self-auto"
          >
            Back to top
            <ArrowUp aria-hidden="true" className="size-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
