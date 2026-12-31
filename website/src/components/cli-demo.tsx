import { Check } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { SectionHeading } from '@/components/section-heading';
import { SITE } from '@/data/site';
import { cn } from '@/lib/utils';

/** Inner box width in characters, matching the terminal drawing in src/ui.ts. */
const INNER = 46;
const TOP = `╭${'─'.repeat(INNER + 2)}╮`;
const BOTTOM = `╰${'─'.repeat(INNER + 2)}╯`;
const LABEL_WIDTH = 13;

const HIGHLIGHTS = [
  {
    title: 'Answers stay visible',
    text: 'Every prompt collapses to a neat label and answer, so you can check your choices at a glance.',
  },
  {
    title: 'Progress you can read',
    text: 'Files, dependencies and the first commit each report on their own line as they finish.',
  },
  {
    title: 'A clear next step',
    text: 'The session ends with a framed box: cd into the project, start it, and how to launch your database.',
  },
];

function topWithTitle(title: string): ReactNode {
  return (
    <>
      <span className="terminal-muted">╭─ </span>
      <span className="terminal-green">{title}</span>
      <span className="terminal-muted">
        {' '}
        {'─'.repeat(INNER + 2 - title.length - 3)}╮
      </span>
    </>
  );
}

/** One row of a box: "│ " + content padded to INNER + " │". */
function boxRow(key: string, content: ReactNode, plain: string): ReactNode {
  const padding = ' '.repeat(Math.max(0, INNER - plain.length));
  return (
    <div key={key} className="terminal-line whitespace-pre">
      <span className="terminal-muted">│</span>
      <span>
        {' '}
        {content}
        {padding}{' '}
      </span>
      <span className="terminal-muted">│</span>
    </div>
  );
}

function promptRow(label: string, answer: string): ReactNode {
  const padded = label.padEnd(LABEL_WIDTH);
  return (
    <div key={label} className="terminal-line whitespace-pre">
      <span className="terminal-muted">{`❯ ${padded}`}</span> <span className="terminal-green">{answer}</span>
    </div>
  );
}

function plainLine(key: string, content: ReactNode): ReactNode {
  return (
    <div key={key} className="terminal-line whitespace-pre">
      {content}
    </div>
  );
}

function Spacer({ id }: { id: string }) {
  return (
    <div key={id} className="terminal-line whitespace-pre" aria-hidden="true">
      {'\u00A0'}
    </div>
  );
}

function CliDemo() {
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReady(true);
    const node = terminalRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const lines: ReactNode[] = [
    plainLine('top', <span className="terminal-muted">{TOP}</span>),
    boxRow(
      'welcome-title',
      <>
        <span className="terminal-green">✻</span> express-beginner-starter{'  '}
        <span className="terminal-muted">v{SITE.version}</span>
      </>,
      `✻ express-beginner-starter  v${SITE.version}`
    ),
    boxRow(
      'welcome-pitch',
      <>{'  '}Let&apos;s create your Express project.</>,
      "  Let's create your Express project."
    ),
    plainLine('welcome-bottom', <span className="terminal-muted">{BOTTOM}</span>),
    Spacer({ id: 'gap-1' }),
    promptRow('Project name', 'my-api'),
    promptRow('Database', 'PostgreSQL'),
    promptRow('JWT auth', 'Yes'),
    promptRow('Tests', 'Yes'),
    promptRow('Git', 'Yes'),
    promptRow('Install', 'Yes'),
    Spacer({ id: 'gap-2' }),
    plainLine(
      'step-files',
      <>
        <span className="terminal-green">●</span> Created 24 files
      </>,
    ),
    plainLine(
      'step-install',
      <>
        <span className="terminal-green">●</span> Installed dependencies (7s)
      </>,
    ),
    plainLine(
      'step-git',
      <>
        <span className="terminal-green">●</span> Created the first commit
      </>,
    ),
    Spacer({ id: 'gap-3' }),
    plainLine('next-top', <span className="terminal-muted">{topWithTitle('Next steps')}</span>),
    boxRow('next-cd', <>cd my-api</>, 'cd my-api'),
    boxRow('next-dev', <>npm run dev</>, 'npm run dev'),
    boxRow('next-gap', <span aria-hidden="true" />, ''),
    boxRow(
      'next-db',
      <>Start PostgreSQL first: see README.md</>,
      'Start PostgreSQL first: see README.md'
    ),
    plainLine('next-bottom', <span className="terminal-muted">{BOTTOM}</span>),
  ];

  return (
    <section
      id="cli-preview"
      aria-labelledby="cli-preview-heading"
      className="section-tint relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14">
          <div>
            <SectionHeading
              id="cli-preview-heading"
              eyebrow="The first minute"
              title={
                <>
                  From empty folder to running API, without the setup homework.
                </>
              }
              description="Six quick answers. A framed welcome, one green accent and live progress steps, then a project that starts on the first try."
            />

            <ul className="mt-8 space-y-5">
              {HIGHLIGHTS.map((highlight) => (
                <li key={highlight.title} className="flex gap-3.5">
                  <span className="tone-green mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full">
                    <Check aria-hidden="true" className="size-3.5" strokeWidth={2.75} />
                  </span>
                  <div>
                    <p className="text-[0.95rem] font-semibold text-foreground">{highlight.title}</p>
                    <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                      {highlight.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <div
              ref={terminalRef}
              data-ready={ready ? 'true' : 'false'}
              className={cn(
                'terminal terminal-surface relative mx-auto max-w-[34rem] overflow-hidden rounded-[1.75rem] shadow-2xl lg:mx-0',
                visible && 'is-visible'
              )}
              role="group"
              aria-label="Example terminal session of the create command"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[var(--terminal-border)] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-[var(--terminal-red)]/85" />
                  <span className="size-2.5 rounded-full bg-[var(--terminal-yellow)]/90" />
                  <span className="size-2.5 rounded-full bg-[var(--terminal-green)]/90" />
                </div>
                <span className="truncate font-mono text-[0.62rem] font-medium uppercase tracking-[0.15em] text-[var(--terminal-muted)] sm:text-[0.66rem]">
                  create · my-api
                </span>
                <span className="hidden items-center gap-1.5 font-mono text-[0.64rem] text-[var(--terminal-muted)] sm:flex">
                  <span className="size-1.5 rounded-full bg-[var(--terminal-green)]" aria-hidden="true" />
                  interactive
                </span>
              </div>

              <div className="no-scrollbar overflow-x-auto p-3 sm:p-6 lg:p-7">
                <div className="w-max font-mono text-[10px] leading-[1.72] sm:text-[12.5px] lg:text-[13.5px]">
                  {lines.map((line, index) => (
                    <div
                      key={index}
                      style={{ '--line-delay': `${index * 55}ms` } as CSSProperties}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <p className="mx-auto mt-4 max-w-[34rem] text-center text-xs leading-relaxed text-muted-foreground lg:mx-0 lg:text-left">
              Real session, real wording: PostgreSQL, JWT auth, tests, git and install all chosen.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export { CliDemo };
