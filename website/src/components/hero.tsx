import { ArrowRight, ArrowUpRight, Check, ShieldCheck, Terminal } from 'lucide-react';
import { useState } from 'react';
import { GithubIcon } from '@/components/icons';
import { LogoMark } from '@/components/logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SITE } from '@/data/site';
import type { PackageManager } from '@/lib/command';

const CREATE_COMMANDS: Record<PackageManager, string> = {
  npm: 'npx express-beginner-starter create my-api',
  pnpm: 'pnpm dlx express-beginner-starter create my-api',
};

function CommandBox({ packageManager }: { packageManager: PackageManager }) {
  const command = CREATE_COMMANDS[packageManager];

  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl bg-muted/75 py-1.5 pl-3 pr-1">
      <Terminal aria-hidden="true" className="size-4 shrink-0 text-brand-ink" />
      <code className="min-w-0 flex-1 whitespace-pre-wrap break-words py-1 font-mono text-[0.74rem] font-medium text-foreground sm:overflow-x-auto sm:whitespace-nowrap sm:text-[0.8rem]">
        {command}
      </code>
      <CopyButton
        value={command}
        label={`${packageManager} create command`}
        variant="ghost"
        size="icon-sm"
        className="shrink-0 rounded-lg text-muted-foreground hover:bg-card hover:text-foreground"
      />
    </div>
  );
}

const PROOF_POINTS = [
  'Node 22.22+, 24.15+ or 26+',
  'npm or pnpm',
  'MPL-2.0 license',
];

function HeroIllustration() {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[23rem] sm:max-w-[28rem] lg:max-w-[30rem]"
      aria-hidden="true"
    >
      <div className="absolute inset-[3%] rounded-full border border-dashed border-primary/25" />
      <div className="pulse-ring absolute inset-[15%] rounded-full border border-primary/30" />
      <div className="dot-grid absolute inset-[8%] rounded-full opacity-80 [mask-image:radial-gradient(circle,black,transparent_72%)]" />
      <div className="absolute inset-[21%] rounded-full bg-primary/20 blur-3xl dark:bg-primary/15" />

      {/* Logo card */}
      <div className="absolute inset-[20%] -rotate-[5deg] rounded-[2.1rem] border border-border bg-card p-2.5 shadow-2xl sm:rounded-[2.7rem] sm:p-3">
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-[1.6rem] bg-gradient-to-br from-accent via-card to-secondary/30 p-4 text-center sm:gap-5 sm:rounded-[2.1rem] dark:from-accent dark:via-card dark:to-card">
          <LogoMark
            className="size-24 rounded-[1.5rem] shadow-xl sm:size-32 sm:rounded-[1.9rem] xl:size-36"
          />
          <div>
            <p className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-brand-ink sm:text-[0.66rem]">
              express-beginner-starter
            </p>
            <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
              v{SITE.version} · Express 5
            </p>
          </div>
        </div>
      </div>

      {/* Floating live route card */}
      <div className="float-soft absolute right-0 top-[3%] w-[11.5rem] sm:w-[15rem]">
        <div className="rotate-[3deg] rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur sm:p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[0.58rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground sm:text-[0.64rem]">
              Live route
            </span>
            <Badge variant="accent" className="px-2 py-0.5 text-[0.6rem]">
              200 OK
            </Badge>
          </div>
          <div className="mt-2 flex items-center gap-1.5 font-mono text-[0.66rem] sm:gap-2 sm:text-[0.72rem]">
            <span className="tone-green rounded-md px-1.5 py-0.5 text-[0.58rem] font-bold sm:text-[0.64rem]">
              GET
            </span>
            <span className="font-medium text-foreground">/api/health</span>
          </div>
          <pre className="mt-2 rounded-lg bg-muted/75 px-2.5 py-1.5 font-mono text-[0.62rem] leading-relaxed text-foreground sm:py-2 sm:text-[0.68rem]">
            {'{ "status": "ok" }'}
          </pre>
        </div>
      </div>

      {/* Floating auth card */}
      <div className="float-soft-delayed absolute bottom-[5%] left-0 w-[12rem] sm:w-[15.5rem]">
        <div className="flex rotate-[-3deg] items-center gap-2.5 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur sm:gap-3 sm:p-3.5">
          <span className="tone-sky flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-10">
            <ShieldCheck className="size-4.5 sm:size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground sm:text-sm">JWT auth, ready</p>
            <p className="truncate font-mono text-[0.58rem] text-muted-foreground sm:text-[0.66rem]">
              register · login · /me
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const [packageManager, setPackageManager] = useState<PackageManager>('npm');

  return (
    <section className="relative overflow-hidden pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="hero-grid absolute inset-0" />
        <div className="absolute -right-40 -top-40 size-[34rem] rounded-full bg-primary/15 blur-3xl dark:bg-primary/10" />
        <div className="absolute -left-48 top-[24rem] size-[28rem] rounded-full bg-secondary/20 blur-3xl dark:bg-secondary/[0.07]" />
      </div>

      <div className="container-page relative">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-8 xl:gap-12">
          <div className="flex min-w-0 flex-col items-start">
            <Badge
              variant="outline"
              className="gap-2 border-primary/25 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs backdrop-blur"
            >
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60 [animation-duration:2.4s] motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Express 5 starter kit · Zero config
            </Badge>

            {/* Fixed max-width (not `ch`) so the font fallback and Outfit wrap the
                heading on the same lines while the web font loads. */}
            <h1 className="mt-6 max-w-[38rem] text-balance text-[2.75rem] font-semibold leading-[0.97] tracking-[-0.055em] text-foreground sm:text-[3.9rem] lg:text-[4.1rem] xl:text-[4.75rem]">
              Ship an Express 5 API that{' '}
              <span className="relative inline-block whitespace-nowrap text-brand-ink">
                just works.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 22"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-3 w-full text-secondary sm:-bottom-2 sm:h-3.5"
                >
                  <path
                    d="M5 14 C 58 5, 108 17, 158 10 S 252 5, 295 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-7 max-w-[35rem] text-pretty text-base leading-relaxed text-muted-foreground sm:text-[1.08rem]">
              Pick a database, add JWT auth, choose your tooling. This Express 5 starter kit
              scaffolds a clean Node.js API that installs, starts, lints and tests on the first try.
            </p>

            <div className="mt-8 w-full max-w-[37rem] rounded-[1.4rem] border border-border bg-card/95 p-2.5 shadow-lg backdrop-blur">
              <Tabs
                value={packageManager}
                onValueChange={(value) => setPackageManager(value as PackageManager)}
                className="gap-2 sm:flex-row sm:items-center"
              >
                <TabsList
                  aria-label="Choose a package manager for the create command"
                  className="h-9 w-full sm:w-auto"
                >
                  <TabsTrigger value="npm" className="px-5 font-mono text-xs">
                    npm
                  </TabsTrigger>
                  <TabsTrigger value="pnpm" className="px-5 font-mono text-xs">
                    pnpm
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="npm" className="min-w-0 sm:flex-1">
                  <CommandBox packageManager="npm" />
                </TabsContent>
                <TabsContent value="pnpm" className="min-w-0 sm:flex-1">
                  <CommandBox packageManager="pnpm" />
                </TabsContent>
              </Tabs>
            </div>

            <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <Button asChild size="lg" className="rounded-full px-7">
                <a href="#builder">
                  Build your command
                  <ArrowRight aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-6">
                <a href={SITE.github} target="_blank" rel="noreferrer">
                  <GithubIcon aria-hidden="true" />
                  View on GitHub
                  <ArrowUpRight aria-hidden="true" className="opacity-60" />
                </a>
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[0.82rem] font-medium text-muted-foreground">
              {PROOF_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-1.5">
                  <Check aria-hidden="true" className="size-3.5 text-brand-ink" strokeWidth={2.5} />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 lg:mt-0">
            <HeroIllustration />
          </div>
        </div>
      </div>
    </section>
  );
}

export { Hero };
