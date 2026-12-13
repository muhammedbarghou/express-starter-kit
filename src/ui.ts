import { stripVTControlCharacters, styleText } from 'node:util';

export type Tone = 'success' | 'warning' | 'error';

/** Everything the CLI draws, apart from the prompts. */
export type Ui = {
  box: (lines: string[], title?: string) => void;
  /** Shows a running step and returns a function that clears it. */
  start: (text: string) => () => void;
  report: (tone: Tone, text: string) => void;
  raw: (text: string) => void;
};

export type Output = { write: (text: string) => unknown; isTTY?: boolean; columns?: number };

const TONE_COLORS = { success: 'green', warning: 'yellow', error: 'red' } as const;
const FRAMES = ['·', '✢', '✳', '✻', '✽', '✻', '✳', '✢'];
const FRAME_MS = 120;
const CLEAR_LINE = '\r\u001b[2K';

export const accent = (text: string): string => styleText('green', text);

export const muted = (text: string): string => styleText('gray', text);

const widthOf = (text: string): number => stripVTControlCharacters(text).length;

export const renderBox = (
  lines: string[],
  { title, columns }: { title?: string; columns: number }
): string => {
  const heading = title === undefined ? '' : `─ ${title} `;
  const inner = Math.max(40, heading.length, ...lines.map(widthOf));
  if (inner + 4 > columns) {
    return [...(title === undefined ? [] : [accent(title)]), ...lines].join('\n');
  }

  const rule = '─'.repeat(inner + 2 - heading.length);
  const top =
    title === undefined
      ? muted(`╭${rule}╮`)
      : `${muted('╭─')} ${accent(title)} ${muted(`${rule}╮`)}`;
  const rows = lines.map(
    (line) => `${muted('│')} ${line}${' '.repeat(inner - widthOf(line))} ${muted('│')}`
  );
  return [top, ...rows, muted(`╰${'─'.repeat(inner + 2)}╯`)].join('\n');
};

export const createUi = (stdout: Output = process.stdout, stderr: Output = process.stderr): Ui => ({
  box: (lines, title) => {
    stdout.write(`\n${renderBox(lines, { title, columns: stdout.columns ?? 80 })}\n\n`);
  },
  start: (text) => {
    if (!stdout.isTTY || process.env.TERM === 'dumb') {
      stdout.write(`${text}\n`);
      return () => {};
    }
    let frame = 0;
    const draw = (): void => {
      stdout.write(`${CLEAR_LINE}${accent(FRAMES[frame % FRAMES.length] ?? '')} ${text}`);
      frame += 1;
    };
    draw();
    const timer = setInterval(draw, FRAME_MS);
    return () => {
      clearInterval(timer);
      stdout.write(CLEAR_LINE);
    };
  },
  report: (tone, text) => {
    const isSuccess = tone === 'success';
    const stream = isSuccess ? process.stdout : process.stderr;
    const bullet = styleText(TONE_COLORS[tone], '●', { stream });
    (isSuccess ? stdout : stderr).write(`${bullet} ${text}\n`);
  },
  raw: (text) => {
    stderr.write(text);
  },
});
