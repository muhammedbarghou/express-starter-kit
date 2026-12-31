import { Fragment } from 'react';
import {
  Check,
  CircleAlert,
  FileCode2,
  FlaskConical,
  FolderOpen,
  GitBranch,
  Info,
  KeyRound,
  ListChecks,
  Package,
  PackageCheck,
  RotateCcw,
  Route,
  type LucideIcon,
} from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Switch } from '@/components/ui/switch';
import {
  DATABASE_LABELS,
  DATABASES,
  DEFAULT_OPTIONS,
  PACKAGE_MANAGERS,
  buildCommand,
  getIncluded,
  hasAuth,
  hasDatabase,
  validateProjectName,
  withDatabase,
  type BuilderOptions,
  type Database,
  type HttpMethod,
  type PackageManager,
} from '@/lib/command';
import type { AccentTone } from '@/data/site';
import { cn } from '@/lib/utils';

type CommandBuilderProps = {
  options: BuilderOptions;
  onChange: (next: BuilderOptions) => void;
};

type ToggleKey = 'auth' | 'tests' | 'git' | 'install';

const TONES: Record<AccentTone, string> = {
  green: 'tone-green',
  yellow: 'tone-yellow',
  sky: 'tone-sky',
};

/**
 * Keeps each argument whole so commands wrap between flags, never inside a
 * flag or package name. A single argument wider than the panel (the CLI
 * allows project names up to 214 characters) breaks inside instead of
 * overflowing.
 */
function CommandTokens({ command }: { command: string }) {
  return (
    <>
      {command.split(' ').map((part, index) => (
        <Fragment key={`${part}-${index}`}>
          {index > 0 ? ' ' : null}
          <span className="inline-block max-w-full wrap-anywhere">{part}</span>
        </Fragment>
      ))}
    </>
  );
}

const METHOD_TONES: Record<HttpMethod, string> = {
  GET: 'tone-green',
  POST: 'tone-yellow',
  PUT: 'tone-sky',
  DELETE: 'tone-red',
};

const TOGGLES: readonly {
  key: ToggleKey;
  label: string;
  description: string;
  disabledDescription?: string;
  icon: LucideIcon;
  tone: AccentTone;
}[] = [
  {
    key: 'auth',
    label: 'JWT auth',
    description: 'Register, login and /me routes with bcrypt password hashing.',
    disabledDescription: 'Needs a database. Pick one above to turn JWT auth on.',
    icon: KeyRound,
    tone: 'sky',
  },
  {
    key: 'tests',
    label: 'Tests',
    description: 'Vitest + Supertest tests for health, 404, bad JSON and auth guards.',
    icon: FlaskConical,
    tone: 'green',
  },
  {
    key: 'git',
    label: 'Git',
    description: 'Initialise a repository and create the first commit.',
    icon: GitBranch,
    tone: 'yellow',
  },
  {
    key: 'install',
    label: 'Install',
    description: 'Install dependencies before the CLI prints the next steps.',
    icon: PackageCheck,
    tone: 'green',
  },
];

function CommandBuilder({ options, onChange }: CommandBuilderProps) {
  const nameError = validateProjectName(options.name);
  const command = buildCommand(options);
  const included = getIncluded(options);
  const databaseSelected = hasDatabase(options);
  const authEnabled = hasAuth(options);
  const copyDisabled = Boolean(nameError);
  const sqlDatabase = options.database === 'postgres' || options.database === 'mysql';

  const fileHighlights = [
    'src/server.js',
    'src/app.js',
    'src/routes/index.js',
    ...(databaseSelected ? ['src/config/database.js', 'src/models/sample.model.js'] : []),
    ...(authEnabled ? ['src/models/user.model.js', 'src/middleware/require-auth.js'] : []),
    ...(options.tests ? ['tests/app.test.js'] : []),
    ...(options.packageManager === 'pnpm' && sqlDatabase ? ['pnpm-workspace.yaml'] : []),
    '.env',
    'README.md',
  ];

  return (
    <section
      id="builder"
      aria-labelledby="builder-heading"
      className="relative scroll-mt-20 overflow-hidden py-20 sm:py-24 lg:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-20 h-[30rem] w-[52rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/[0.07]" />
        <div className="absolute bottom-10 right-[-12rem] size-[24rem] rounded-full bg-secondary/15 blur-3xl dark:bg-secondary/[0.05]" />
      </div>

      <div className="container-page relative">
        <SectionHeading
          id="builder-heading"
          align="center"
          eyebrow="Command builder"
          title="Build your create command in real time."
          description="Choose a database, flip the options you want, and copy a command that runs without a single follow-up question. It follows the same rules as the CLI."
          className="max-w-3xl"
        />

        <div className="relative mt-12 overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl">
          <div
            aria-hidden="true"
            className="absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
          />
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)]">
            {/* Controls */}
            <div className="flex min-w-0 flex-col gap-6 p-5 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="project-name"
                    className="text-sm font-semibold text-foreground"
                  >
                    Project name
                  </label>
                  <span
                    className={cn(
                      'font-mono text-[0.68rem]',
                      options.name.length > 214 ? 'text-error-ink' : 'text-muted-foreground'
                    )}
                    aria-hidden="true"
                  >
                    {options.name.length} / 214
                  </span>
                </div>

                <div className="relative mt-2.5">
                  <FolderOpen
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="project-name"
                    name="project-name"
                    type="text"
                    value={options.name}
                    onChange={(event) => onChange({ ...options, name: event.target.value })}
                    placeholder="my-api"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    autoComplete="off"
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? 'project-name-error' : 'project-name-help'}
                    className={cn(
                      'h-12 w-full rounded-xl border bg-background pl-10 pr-4 font-mono text-sm text-foreground shadow-xs outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted-foreground focus-visible:ring-[3px]',
                      nameError
                        ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20'
                        : 'border-input focus-visible:border-ring focus-visible:ring-ring/25'
                    )}
                  />
                </div>

                <div className="mt-2.5 min-h-10 text-xs leading-relaxed">
                  {nameError ? (
                    <p
                      id="project-name-error"
                      role="alert"
                      className="flex items-start gap-1.5 font-medium text-error-ink"
                    >
                      <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                      <span>{nameError}</span>
                    </p>
                  ) : (
                    <p
                      id="project-name-help"
                      className="flex items-start gap-1.5 text-muted-foreground"
                    >
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-brand-ink"
                        strokeWidth={2.5}
                      />
                      <span>
                        Lowercase letters, digits, &quot;-&quot;, &quot;_&quot; and &quot;.&quot;
                        only. It must start with a letter or digit, just like the CLI.
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <p id="database-label" className="text-sm font-semibold text-foreground">
                    Database
                  </p>
                  <span className="text-xs text-muted-foreground">
                    JWT auth follows this choice
                  </span>
                </div>
                <SegmentedControl
                  labelledBy="database-label"
                  value={options.database}
                  options={DATABASES.map((database) => ({
                    value: database,
                    label: DATABASE_LABELS[database],
                  }))}
                  onChange={(value) => onChange(withDatabase(options, value as Database))}
                  className="mt-2.5 h-auto w-full grid-cols-2 rounded-xl p-1 sm:grid-cols-4"
                  optionClassName="h-9 px-2 text-[0.82rem]"
                />
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-border bg-background/65 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p id="package-manager-label" className="text-sm font-semibold text-foreground">
                    Package manager
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Used for the create command, the install and the generated README.
                  </p>
                </div>
                <SegmentedControl
                  labelledBy="package-manager-label"
                  value={options.packageManager}
                  options={PACKAGE_MANAGERS.map((packageManager) => ({
                    value: packageManager,
                    label: packageManager,
                  }))}
                  onChange={(value) =>
                    onChange({ ...options, packageManager: value as PackageManager })
                  }
                  className="h-9 w-full shrink-0 grid-cols-2 sm:w-[10.5rem]"
                  optionClassName="font-mono text-xs"
                />
              </div>

              <div className="grid gap-2.5">
                {TOGGLES.map((toggle) => {
                  const Icon = toggle.icon;
                  const disabled = toggle.key === 'auth' && !databaseSelected;
                  const checked =
                    toggle.key === 'auth'
                      ? authEnabled
                      : Boolean(options[toggle.key]);
                  const description =
                    disabled && toggle.disabledDescription
                      ? toggle.disabledDescription
                      : toggle.description;

                  return (
                    <div
                      key={toggle.key}
                      className={cn(
                        'flex items-center justify-between gap-4 rounded-xl border border-border bg-background/65 p-3.5 transition-colors duration-200',
                        !disabled && 'hover:border-primary/30'
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            'flex size-9 shrink-0 items-center justify-center rounded-xl',
                            TONES[toggle.tone],
                            disabled && 'grayscale'
                          )}
                          aria-hidden="true"
                        >
                          <Icon className="size-[1.05rem]" />
                        </span>
                        <div className="min-w-0">
                          <label
                            htmlFor={`toggle-${toggle.key}`}
                            className={cn(
                              'block text-sm font-semibold text-foreground',
                              disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                            )}
                          >
                            {toggle.label}
                          </label>
                          <p
                            id={`toggle-${toggle.key}-help`}
                            className="mt-0.5 text-xs leading-relaxed text-muted-foreground"
                          >
                            {description}
                          </p>
                        </div>
                      </div>
                      <Switch
                        id={`toggle-${toggle.key}`}
                        checked={checked}
                        disabled={disabled}
                        onCheckedChange={(next) => onChange({ ...options, [toggle.key]: next })}
                        aria-describedby={`toggle-${toggle.key}-help`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onChange(DEFAULT_OPTIONS)}
                  className="-ml-2 text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw aria-hidden="true" />
                  Reset to defaults
                </Button>
                <span className="hidden font-mono text-[0.66rem] text-muted-foreground sm:block">
                  Same rules as src/options.ts
                </span>
              </div>
            </div>

            {/* Output */}
            <div className="flex min-w-0 flex-col gap-5 border-t border-border bg-muted/45 p-5 sm:p-8 lg:border-l lg:border-t-0">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Your command
                  </h3>
                  <Badge variant="accent" className="px-2.5 py-0.5 text-[0.66rem]">
                    Runs with --yes
                  </Badge>
                </div>

                <div className="terminal-surface mt-3 rounded-2xl p-4 shadow-lg">
                  <div className="flex items-start justify-between gap-3">
                    <code className="min-w-0 font-mono text-[0.79rem] leading-[1.8] terminal-text">
                      <span className="terminal-green">$</span> <CommandTokens command={command} />
                    </code>
                    <CopyButton
                      value={command}
                      label="generated create command"
                      showLabel
                      labelClassName="hidden sm:inline"
                      variant="secondary"
                      size="sm"
                      className="shrink-0 rounded-lg"
                      disabled={copyDisabled}
                    />
                  </div>
                </div>

                {nameError ? (
                  <p className="mt-2.5 flex items-start gap-1.5 text-xs font-medium leading-relaxed text-error-ink">
                    <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                    Fix the project name above to copy this command.
                  </p>
                ) : (
                  <p className="mt-2.5 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                    <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                    Flags only encode what differs from the defaults. Paste it into a terminal and
                    the project is ready.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ListChecks aria-hidden="true" className="size-4 text-brand-ink" />
                    <h3 className="text-sm font-semibold text-foreground">What&apos;s included</h3>
                  </div>
                  <span className="font-mono text-[0.68rem] text-muted-foreground">
                    {included.fileCount} files
                  </span>
                </div>

                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        <Route aria-hidden="true" className="size-3.5" />
                        Routes
                      </h4>
                      <span className="font-mono text-xs font-semibold text-foreground">
                        {included.routes.length}
                      </span>
                    </div>
                    <ul
                      className="mt-2.5 flex flex-wrap gap-1.5"
                      aria-label={`${included.routes.length} routes`}
                    >
                      {included.routes.map((route, index) => (
                        <li key={`${route.method}-${route.path}-${index}`} className="chip">
                          <span
                            className={cn(
                              'rounded px-1 py-px text-[0.58rem] font-bold tracking-wide',
                              METHOD_TONES[route.method]
                            )}
                          >
                            {route.method}
                          </span>
                          {route.path}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="h-px bg-border" />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        <FileCode2 aria-hidden="true" className="size-3.5" />
                        Files
                      </h4>
                      <span className="font-mono text-xs font-semibold text-foreground">
                        {included.fileCount}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      Generated with dotfiles, package.json and a README for your exact choices.
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Key generated files">
                      {fileHighlights.map((file) => (
                        <li key={file} className="chip">
                          {file}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="h-px bg-border" />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        <Package aria-hidden="true" className="size-3.5" />
                        Packages
                      </h4>
                      <span className="font-mono text-xs font-semibold text-foreground">
                        {included.packages.total}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {included.packages.dependencies.length} dependencies and{' '}
                      {included.packages.devDependencies.length} devDependencies, pinned in
                      package.json.
                    </p>

                    <div className="mt-3 space-y-2.5">
                      <div>
                        <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          dependencies
                        </p>
                        <ul
                          className="mt-1.5 flex flex-wrap gap-1.5"
                          aria-label="Runtime dependencies"
                        >
                          {included.packages.dependencies.map((name) => (
                            <li key={name} className="chip">
                              {name}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          devDependencies
                        </p>
                        <ul
                          className="mt-1.5 flex flex-wrap gap-1.5"
                          aria-label="Development dependencies"
                        >
                          {included.packages.devDependencies.map((name) => (
                            <li key={name} className="chip">
                              {name}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export { CommandBuilder };
