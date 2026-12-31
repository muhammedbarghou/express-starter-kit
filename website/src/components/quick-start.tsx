import { ArrowRight, Check, Info, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { CodeBlock } from '@/components/code-block';
import { SectionHeading } from '@/components/section-heading';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DATABASE_DETAILS } from '@/data/site';
import { getDockerSetup, type Database } from '@/lib/command';

const QUICK_START_NAME = 'my-api';

const STEPS = [
  {
    title: 'Create the project',
    description:
      'Run the generator and answer six quick questions. Not sure what to pick? The builder above writes the command for you.',
    code: `npx express-beginner-starter create ${QUICK_START_NAME}`,
    copyLabel: 'create command',
    label: 'bash',
  },
  {
    title: 'Step inside',
    description: 'Everything lives in the new folder. The CLI prints these same next steps when it finishes.',
    code: `cd ${QUICK_START_NAME}`,
    copyLabel: 'cd command',
    label: 'bash',
  },
  {
    title: 'Start the server',
    description:
      "Node's built-in watcher restarts the server when a file changes. If you picked a database, start it before this step.",
    code: 'npm run dev',
    copyLabel: 'dev server command',
    label: 'bash',
  },
  {
    title: 'Check the health route',
    description:
      'Open the URL in a browser or run this curl. Once it answers, you have a working Express 5 API.',
    code: 'curl http://localhost:3000/api/health',
    copyLabel: 'curl health check',
    label: 'bash',
  },
];

type DockerTab = Exclude<Database, 'none'>;

function QuickStart() {
  const [dockerTab, setDockerTab] = useState<DockerTab>('postgres');

  return (
    <section
      id="quick-start"
      aria-labelledby="quick-start-heading"
      className="scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <SectionHeading
          id="quick-start-heading"
          eyebrow="Quick start"
          title="From zero to /api/health in about a minute."
          description="No database is required for the first request. Create the project, start it, and check the health route. Add Docker only if you picked a database."
        />

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-2 lg:gap-7">
          {/* Numbered steps */}
          <div className="min-w-0">
            <Card className="min-w-0 gap-0 p-6 sm:p-8">
              <ol className="space-y-7">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="tone-green mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold tracking-tight text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                      <CodeBlock
                        code={step.code}
                        copyLabel={step.copyLabel}
                        label={step.label}
                        className="mt-3.5"
                        wrap
                      />

                      {index === STEPS.length - 1 ? (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="accent" className="gap-1 px-2.5 py-0.5 text-[0.66rem]">
                            <Check aria-hidden="true" />
                            200 OK
                          </Badge>
                          <span>Expected body:</span>
                          <code className="font-mono text-[0.7rem] font-medium text-foreground">
                            {'{ "status": "ok" }'}
                          </code>
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                <p>
                  Using pnpm? Swap in{' '}
                  <code className="font-mono text-[0.82em] font-medium text-foreground">
                    pnpm dlx express-beginner-starter create my-api
                  </code>{' '}
                  and{' '}
                  <code className="font-mono text-[0.82em] font-medium text-foreground">
                    pnpm run dev
                  </code>
                  . The CLI installs with pnpm and writes pnpm commands into your README.
                </p>
              </div>
            </Card>
          </div>

          {/* One-liner + Docker */}
          <div className="flex min-w-0 flex-col gap-6">
            <Card className="relative gap-0 overflow-hidden border-primary/25 bg-gradient-to-br from-accent via-card to-secondary/25 p-6 dark:border-primary/20 dark:to-card sm:p-7">
              <div className="flex items-center gap-2">
                <Badge variant="accent" className="gap-1.5 px-3 py-1">
                  <Sparkles aria-hidden="true" />
                  No questions asked
                </Badge>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
                Skip the prompts with one command.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every choice can be a flag. With <code className="font-mono text-[0.86em] font-medium text-foreground">--yes</code>{' '}
                anything you leave out uses its default, so the command never waits for an answer.
              </p>
              <CodeBlock
                className="mt-5 border-primary/15 bg-card/90 shadow-sm"
                code={`npx express-beginner-starter create ${QUICK_START_NAME} --yes --db postgres`}
                label="One-line create"
                copyLabel="non-interactive create command"
                wrap
                codeClassName="text-[0.74rem] sm:text-[0.78rem]"
              />
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <ArrowRight aria-hidden="true" className="size-3.5 text-brand-ink" />
                  With --db postgres, JWT auth is on by default
                </span>
              </div>
            </Card>

            <Card className="min-w-0 gap-0 overflow-hidden">
              <CardHeader className="pb-5">
                <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
                  <span className="tone-yellow flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-[0.62rem] font-bold">
                    DB
                  </span>
                  Start a database with Docker
                </CardTitle>
                <CardDescription>
                  Optional. If you picked a database, the generated README includes these exact
                  commands with your project name. Docker must be installed and running.
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-6">
                <Tabs value={dockerTab} onValueChange={(value) => setDockerTab(value as DockerTab)}>
                  <TabsList
                    aria-label="Choose a database for Docker commands"
                    className="grid h-10 w-full grid-cols-3"
                  >
                    {DATABASE_DETAILS.map((detail) => (
                      <TabsTrigger key={detail.id} value={detail.id} className="text-xs sm:text-sm">
                        {detail.name}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {DATABASE_DETAILS.map((detail) => {
                    const setup = getDockerSetup(detail.id, QUICK_START_NAME);
                    return (
                      <TabsContent key={detail.id} value={detail.id} className="mt-4">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <Badge variant="muted" className="font-mono">
                            {detail.image}
                          </Badge>
                          <Badge variant="muted" className="font-mono">
                            port {detail.port}
                          </Badge>
                        </div>
                        <p className="text-sm leading-relaxed text-muted-foreground">{setup.note}</p>
                        <CodeBlock
                          className="mt-3.5"
                          code={setup.commands.join('\n')}
                          label={`Docker · ${detail.name}`}
                          copyLabel={`${detail.name} Docker commands`}
                          wrap
                          codeClassName="text-[0.73rem] sm:text-[0.77rem]"
                        />
                      </TabsContent>
                    );
                  })}
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

export { QuickStart };
