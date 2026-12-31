import {
  Check,
  Database as DatabaseIcon,
  KeyRound,
  LockKeyhole,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { CodeBlock } from '@/components/code-block';
import { SectionHeading } from '@/components/section-heading';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AUTH_FLOW, DATABASE_DETAILS } from '@/data/site';
import { cn } from '@/lib/utils';

/** The connect step from src/templates/database.ts, trimmed to the essentials. */
const STARTUP_CODE: Record<(typeof DATABASE_DETAILS)[number]['id'], string> = {
  mongodb: `// src/config/database.js
export const connectDatabase = async () => {
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
};`,
  postgres: `// src/config/database.js (dialect: 'postgres')
export const connectDatabase = async () => {
  await sequelize.authenticate();
  // Creates missing tables. It never alters existing ones.
  await sequelize.sync();
};`,
  mysql: `// src/config/database.js (dialect: 'mysql')
export const connectDatabase = async () => {
  await sequelize.authenticate();
  // Creates missing tables. It never alters existing ones.
  await sequelize.sync();
};`,
};

function DatabaseAuth() {
  return (
    <section
      id="database-auth"
      aria-labelledby="database-auth-heading"
      className="scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <SectionHeading
          id="database-auth-heading"
          align="center"
          eyebrow="Under the hood"
          title="A data layer and auth flow you can actually follow."
          description="No hidden wrappers or magic registries. Every generated file has one job, and the defaults are spelled out in .env so you always know what is talking to what."
          className="max-w-3xl"
        />

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          {/* Database layer + the database-free path */}
          <div className="flex min-w-0 flex-col gap-6">
          <Card className="min-w-0 gap-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="tone-green flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <DatabaseIcon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    Database layer
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    One flag swaps the driver, the model and the env keys.
                  </p>
                </div>
              </div>
              <Badge variant="muted" className="font-mono text-[0.66rem]">
                models + routes
              </Badge>
            </div>

            <div className="p-5 sm:p-7">
              <Tabs defaultValue="postgres">
                <TabsList
                  aria-label="Choose a database to inspect"
                  className="grid h-10 w-full grid-cols-3"
                >
                  {DATABASE_DETAILS.map((database) => (
                    <TabsTrigger
                      key={database.id}
                      value={database.id}
                      className="text-xs sm:text-sm"
                    >
                      {database.name}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {DATABASE_DETAILS.map((database) => (
                  <TabsContent
                    key={database.id}
                    value={database.id}
                    className="mt-6 space-y-5 focus-visible:rounded-xl"
                  >
                    <div>
                      <p className="text-lg font-semibold tracking-tight text-foreground">
                        {database.tagline}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {database.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="gap-1.5 font-mono text-[0.66rem]">
                        <span
                          className={cn(
                            'size-1.5 rounded-full',
                            database.tone === 'green' && 'bg-primary',
                            database.tone === 'yellow' && 'bg-secondary',
                            database.tone === 'sky' && 'bg-chart-4'
                          )}
                          aria-hidden="true"
                        />
                        {database.driver}
                      </Badge>
                      <Badge variant="muted" className="font-mono text-[0.66rem]">
                        {database.image}
                      </Badge>
                      <Badge variant="muted" className="font-mono text-[0.66rem]">
                        port {database.port}
                      </Badge>
                      {database.packages.map((name) => (
                        <span key={name} className="chip">
                          {name}
                        </span>
                      ))}
                    </div>

                    <ul className="space-y-2.5">
                      {database.points.map((point) => (
                        <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                          <span className="tone-green mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                            <Check aria-hidden="true" className="size-3" strokeWidth={2.75} />
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        .env defaults
                      </h4>
                      <dl className="mt-2.5 flex flex-wrap gap-1.5">
                        {database.env.map((entry) => (
                          <div key={entry.key} className="chip max-w-full">
                            <dt className="text-muted-foreground">{entry.key}=</dt>
                            <dd className="truncate font-medium text-foreground">{entry.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <CodeBlock
                      code={STARTUP_CODE[database.id]}
                      label="src/config/database.js"
                      copyLabel={`${database.name} database setup`}
                      wrap
                      codeClassName="text-[0.72rem] sm:text-[0.76rem]"
                    />
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </Card>

          <Card className="min-w-0 gap-0 p-5 shadow-none sm:p-6">
            <div className="flex items-start gap-3">
              <span className="tone-yellow flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Server aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  Running without a database
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Choose <span className="font-semibold text-foreground">None</span> and you still
                  get a complete Express 5 API. You keep:
                </p>
              </div>
            </div>

            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {[
                '/api/health, JSON 404s and one error handler',
                'helmet, cors, morgan and dotenv wired in app.js',
                'ESLint, Prettier and .env files ready to edit',
                'No database driver, models or auth routes installed',
              ].map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-relaxed text-foreground/90">
                  <span className="tone-green mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                    <Check aria-hidden="true" className="size-3" strokeWidth={2.75} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              JWT auth is skipped automatically because there is nowhere to store users. Re-run the
              CLI with <code className="font-mono text-[0.86em] font-medium text-foreground">--db</code>{' '}
              whenever you want a database and auth.
            </p>
          </Card>
          </div>

          {/* Auth layer */}
          <Card className="min-w-0 gap-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="tone-sky flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <KeyRound aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    JWT authentication
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Register, log in, then call protected routes.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="gap-1.5 font-mono text-[0.66rem]">
                <LockKeyhole aria-hidden="true" />
                needs a database
              </Badge>
            </div>

            <div className="p-5 sm:p-7">
              <ol className="relative space-y-7">
                {AUTH_FLOW.map((step, index) => {
                  const isLast = index === AUTH_FLOW.length - 1;
                  return (
                    <li key={step.id} className="relative sm:pl-11">
                      {!isLast ? (
                        <span
                          aria-hidden="true"
                          className="absolute left-[0.9rem] top-9 hidden h-[calc(100%+0.55rem)] w-px bg-border sm:block"
                        />
                      ) : null}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <span
                          aria-hidden="true"
                          className="tone-sky flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold sm:absolute sm:left-0 sm:top-0"
                        >
                          {index + 1}
                        </span>
                        <h4 className="text-base font-semibold tracking-tight text-foreground">
                          {step.title}
                        </h4>
                        <Badge variant="accent" className="px-2 py-0.5 font-mono text-[0.64rem]">
                          {step.status}
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>

                      <CodeBlock
                        code={step.code}
                        label="curl"
                        copyLabel={`${step.title} curl request`}
                        wrap
                        className="mt-3"
                        codeClassName="p-3.5 text-[0.68rem] leading-[1.7] sm:text-[0.73rem]"
                      />

                      <div className="mt-2.5 rounded-lg border border-border bg-muted/50 px-3.5 py-2.5">
                        <span className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          Response body
                        </span>
                        <code className="mt-1 block break-all font-mono text-[0.7rem] leading-relaxed text-foreground">
                          {step.response}
                        </code>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-7 flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                <p>
                  Passwords are hashed with bcrypt before they reach the database. Import{' '}
                  <code className="font-mono text-[0.86em] font-medium text-foreground">
                    requireAuth
                  </code>{' '}
                  on any route that needs a signed-in user. Tokens live for{' '}
                  <code className="font-mono text-[0.86em] font-medium text-foreground">
                    JWT_EXPIRES_IN
                  </code>
                  , one day by default, and never travel in the response body after login.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

export { DatabaseAuth };
