import {
  ArrowUp,
  Boxes,
  Database as DatabaseIcon,
  FolderTree,
  Route,
  Sparkles,
  SquareTerminal,
} from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DATABASE_LABELS,
  getIncluded,
  getProjectTree,
  hasAuth,
  hasDatabase,
  validateProjectName,
  type BuilderOptions,
  type HttpMethod,
} from '@/lib/command';
import {
  DATABASE_DETAILS,
  PACKAGE_VERSIONS,
  SCRIPTS,
  type AccentTone,
} from '@/data/site';
import { cn } from '@/lib/utils';

type WhatYouGetProps = {
  options: BuilderOptions;
};

const METHOD_TONES: Record<HttpMethod, string> = {
  GET: 'tone-green',
  POST: 'tone-yellow',
  PUT: 'tone-sky',
  DELETE: 'tone-red',
};

const TONES: Record<AccentTone, string> = {
  green: 'tone-green',
  yellow: 'tone-yellow',
  sky: 'tone-sky',
};

function WhatYouGet({ options }: WhatYouGetProps) {
  const included = getIncluded(options);
  const routes = included.routes;
  const databaseSelected = hasDatabase(options);
  const authEnabled = hasAuth(options);
  const database = databaseSelected
    ? DATABASE_DETAILS.find((detail) => detail.id === options.database)
    : undefined;

  const nameIsValid = !validateProjectName(options.name);
  const displayName = nameIsValid ? options.name : 'my-api';
  const databaseName = displayName.replace(/[^a-z0-9_]/g, '_');
  const tree = getProjectTree({ ...options, name: displayName });
  const scripts = SCRIPTS.filter((script) => !script.requiresTests || options.tests);
  const packages = included.packages;

  const databaseEnv = database?.env.map((entry) => {
    if (entry.key === 'DB_NAME') return { ...entry, value: databaseName };
    if (entry.key === 'MONGODB_URI') {
      return { ...entry, value: `mongodb://127.0.0.1:27017/${databaseName}` };
    }
    return entry;
  });

  const summary = [
    displayName,
    DATABASE_LABELS[options.database],
    authEnabled ? 'JWT auth' : 'No JWT auth',
    options.tests ? 'Tests' : 'No tests',
    options.packageManager,
  ];

  const routeNudge = !databaseSelected
    ? 'Sample CRUD routes are off. Pick a database to add five /api/samples routes and a Sample model.'
    : !authEnabled
      ? 'JWT auth is off. Add register, login and /me routes, a User model and requireAuth middleware.'
      : null;

  return (
    <section
      id="what-you-get"
      aria-labelledby="what-you-get-heading"
      className="section-tint relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="what-you-get-heading"
            eyebrow="What you get"
            title="A project you can read in one sitting."
            description="Plain JavaScript ES modules, each file with one clear job. This preview follows the choices in the builder, so change a toggle and watch the project change with it."
          />

          <div className="flex max-w-xl flex-wrap items-center gap-2 lg:max-w-md lg:justify-end">
            <Badge variant="accent" className="gap-1.5 px-3 py-1">
              <Sparkles aria-hidden="true" />
              Live preview
            </Badge>
            {summary.map((item) => (
              <span key={item} className="chip">
                {item}
              </span>
            ))}
            <a
              href="#builder"
              className="ml-1 inline-flex items-center gap-1 rounded-md text-sm font-semibold text-brand-ink underline-offset-4 outline-none transition-colors hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Change choices
              <ArrowUp aria-hidden="true" className="size-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-10 grid items-start gap-5 lg:grid-cols-12">
          {/* Left column: tree + routes */}
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-7">
            <div className="terminal-surface overflow-hidden rounded-xl shadow-md">
              <div className="flex min-w-0 items-center justify-between gap-3 border-b border-[var(--terminal-border)] px-5 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="terminal-green flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
                    <FolderTree aria-hidden="true" className="size-[1.05rem]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[var(--terminal-text)]">
                      Project tree
                    </h3>
                    <p className="break-all font-mono text-[0.68rem] text-[var(--terminal-muted)]">
                      {displayName}/ · {included.fileCount} files
                    </p>
                  </div>
                </div>
                <Badge className="shrink-0 border border-white/10 bg-white/[0.07] px-2.5 py-1 font-mono text-[0.66rem] font-medium text-[var(--terminal-text)]">
                  {options.packageManager}
                </Badge>
              </div>
              <div className="no-scrollbar overflow-x-auto px-5 py-5 sm:px-6">
                <pre className="w-max font-mono text-[0.72rem] leading-[1.78] text-[var(--terminal-text)] sm:text-[0.76rem]">
                  <code>{tree}</code>
                </pre>
              </div>
            </div>

            <Card className="gap-0 overflow-hidden">
              <CardHeader className="flex-row items-start justify-between gap-3 pb-5">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Route aria-hidden="true" className="size-4 text-brand-ink" />
                    Routes
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Everything lives under /api and speaks JSON.
                  </CardDescription>
                </div>
                <Badge variant="muted" className="shrink-0 font-mono">
                  {routes.length} {routes.length === 1 ? 'route' : 'routes'}
                </Badge>
              </CardHeader>

              <div className="hidden overflow-x-auto border-t border-border md:block">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">
                    Routes generated for {displayName} with the current builder options
                  </caption>
                  <thead className="bg-muted/50 text-[0.66rem] uppercase tracking-[0.12em] text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-6 py-3 font-semibold">
                        Method
                      </th>
                      <th scope="col" className="px-3 py-3 font-semibold">
                        Endpoint
                      </th>
                      <th scope="col" className="px-6 py-3 font-semibold">
                        What it does
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {routes.map((route, index) => (
                      <tr
                        key={`${route.method}-${route.path}-${index}`}
                        className="transition-colors hover:bg-muted/30"
                      >
                        <td className="whitespace-nowrap px-6 py-3.5 align-top">
                          <span
                            className={cn(
                              'inline-flex min-w-[3.6rem] items-center justify-center rounded-md px-2 py-1 font-mono text-[0.64rem] font-bold tracking-wide',
                              METHOD_TONES[route.method]
                            )}
                          >
                            {route.method}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          <code className="font-mono text-[0.76rem] font-medium text-foreground">
                            {route.path}
                          </code>
                          <span className="mt-1 block text-[0.66rem] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                            {route.needs}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 align-top text-[0.86rem] leading-relaxed text-muted-foreground">
                          {route.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-border border-t border-border md:hidden">
                {routes.map((route, index) => (
                  <li key={`${route.method}-${route.path}-${index}`} className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex min-w-[3.6rem] justify-center rounded-md px-2 py-1 font-mono text-[0.62rem] font-bold tracking-wide',
                          METHOD_TONES[route.method]
                        )}
                      >
                        {route.method}
                      </span>
                      <code className="font-mono text-[0.78rem] font-medium text-foreground">
                        {route.path}
                      </code>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {route.description}
                    </p>
                    <p className="mt-1.5 font-mono text-[0.64rem] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                      Needs: {route.needs}
                    </p>
                  </li>
                ))}
              </ul>

              {routeNudge ? (
                <div className="mx-5 mb-5 mt-5 flex flex-col gap-3 rounded-xl border border-dashed border-border bg-muted/40 p-4 sm:mx-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm leading-relaxed text-muted-foreground">{routeNudge}</p>
                  <a
                    href="#builder"
                    className="inline-flex shrink-0 items-center gap-1 self-start rounded-md text-sm font-semibold text-brand-ink underline-offset-4 outline-none transition-colors hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:self-auto"
                  >
                    Open builder
                    <ArrowUp aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              ) : null}

              <div className="border-t border-border bg-muted/30 px-6 py-4 text-xs leading-relaxed text-muted-foreground">
                Unknown paths return a JSON 404. Thrown errors, async ones included, pass through
                one error handler that hides stack details in production.
              </div>
            </Card>
          </div>

          {/* Right column: scripts + packages/database */}
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
            <Card className="gap-0 overflow-hidden">
              <CardHeader className="flex-row items-start justify-between gap-3 pb-5">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <SquareTerminal aria-hidden="true" className="size-4 text-brand-ink" />
                    Scripts
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Matches the commands in the generated README.
                  </CardDescription>
                </div>
                <Badge variant="muted" className="shrink-0 font-mono">
                  {scripts.length} scripts
                </Badge>
              </CardHeader>

              <div className="hidden border-t border-border sm:block">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">
                    npm scripts in package.json for {options.packageManager}
                  </caption>
                  <thead className="bg-muted/50 text-[0.66rem] uppercase tracking-[0.12em] text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-semibold">
                        Command
                      </th>
                      <th scope="col" className="px-3 py-3 pr-5 font-semibold">
                        What it does
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {scripts.map((script) => (
                      <tr key={script.id} className="transition-colors hover:bg-muted/30">
                        <td className="whitespace-nowrap px-5 py-3 align-top">
                          <code className="font-mono text-[0.71rem] font-medium text-foreground">
                            {script.command(options.packageManager)}
                          </code>
                        </td>
                        <td className="px-3 py-3 pr-5 align-top text-[0.82rem] leading-relaxed text-muted-foreground">
                          {script.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="divide-y divide-border border-t border-border sm:hidden">
                {scripts.map((script) => (
                  <li key={script.id} className="px-5 py-3.5">
                    <code className="font-mono text-[0.74rem] font-medium text-foreground">
                      {script.command(options.packageManager)}
                    </code>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {script.description}
                    </p>
                  </li>
                ))}
              </ul>

              {!options.tests ? (
                <div className="mx-5 mb-5 mt-5 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-sm leading-relaxed text-muted-foreground sm:mx-5">
                  Tests are off, so <code className="font-mono text-[0.82em]">test</code> and{' '}
                  <code className="font-mono text-[0.82em]">test:watch</code> are left out of
                  package.json. Turn Tests on in the builder to include Vitest and Supertest.
                </div>
              ) : null}
            </Card>

            <Card className="gap-0 overflow-hidden">
              <CardHeader className="flex-row items-start justify-between gap-3 pb-5">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Boxes aria-hidden="true" className="size-4 text-brand-ink" />
                    Database &amp; packages
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {database
                      ? `${database.name} with ${database.driver}.`
                      : 'No database driver is installed.'}{' '}
                    {packages.total} packages in total.
                  </CardDescription>
                </div>
                <Badge variant="muted" className="shrink-0 font-mono">
                  {packages.total}
                </Badge>
              </CardHeader>

              <div className="border-t border-border p-5 sm:p-6">
                {database && databaseEnv ? (
                  <div className="rounded-xl border border-border bg-muted/35 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'flex size-10 shrink-0 items-center justify-center rounded-xl',
                            TONES[database.tone]
                          )}
                        >
                          <DatabaseIcon aria-hidden="true" className="size-[1.15rem]" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{database.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {database.driver} · port {database.port}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="shrink-0 font-mono text-[0.64rem]">
                        {database.image}
                      </Badge>
                    </div>

                    <dl className="mt-4 space-y-1.5 rounded-lg border border-border/80 bg-card px-3 py-2.5 font-mono text-[0.68rem]">
                      {databaseEnv.map((entry) => (
                        <div
                          key={entry.key}
                          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"
                        >
                          <dt className="text-muted-foreground">{entry.key}</dt>
                          <dd className="break-all text-right font-medium text-foreground">
                            {entry.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      {authEnabled
                        ? 'JWT_SECRET (a fresh 64-character hex secret) and JWT_EXPIRES_IN=1d are added to .env while auth is on.'
                        : 'JWT auth is off, so .env only holds NODE_ENV, PORT and the connection settings above.'}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-border bg-muted/35 p-4">
                    <div className="flex gap-3">
                      <span className="tone-green flex size-10 shrink-0 items-center justify-center rounded-xl">
                        <DatabaseIcon aria-hidden="true" className="size-[1.15rem]" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          No database, by design
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          The API starts with /api/health and nothing else to configure. Pick a
                          database in the builder to add a model, CRUD routes and connection
                          settings.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Packages
                    </h4>
                    <span className="font-mono text-[0.68rem] text-muted-foreground">
                      {packages.dependencies.length} runtime ·{' '}
                      {packages.devDependencies.length} dev
                    </span>
                  </div>

                  <div className="mt-3 space-y-4">
                    <div>
                      <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        dependencies
                      </p>
                      <ul className="mt-2 overflow-hidden rounded-xl border border-border bg-background/50">
                        {packages.dependencies.map((name) => (
                          <li
                            key={name}
                            className="flex items-center justify-between gap-3 border-b border-border/70 px-3 py-1.5 font-mono text-[0.7rem] last:border-b-0"
                          >
                            <span className="font-medium text-foreground">{name}</span>
                            <span className="text-muted-foreground">
                              {PACKAGE_VERSIONS[name]}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        devDependencies
                      </p>
                      <ul className="mt-2 overflow-hidden rounded-xl border border-border bg-background/50">
                        {packages.devDependencies.map((name) => (
                          <li
                            key={name}
                            className="flex items-center justify-between gap-3 border-b border-border/70 px-3 py-1.5 font-mono text-[0.7rem] last:border-b-0"
                          >
                            <span className="font-medium text-foreground">{name}</span>
                            <span className="text-muted-foreground">
                              {PACKAGE_VERSIONS[name]}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

export { WhatYouGet };
