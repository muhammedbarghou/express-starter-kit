import { styleText, stripVTControlCharacters } from 'node:util';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createUi, renderBox } from '../src/ui.js';

const ESCAPE = '\u001b';

const output = (isTTY: boolean) => {
  let text = '';
  return {
    isTTY,
    columns: 80,
    write: (chunk: string) => {
      text += chunk;
    },
    text: () => text,
  };
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv('TERM', 'xterm');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it.each([undefined, 'Next steps', 'A title longer than every line in the box'])(
  'draws every box line at the same width, title: %s',
  (title) => {
    const colored = styleText('green', 'npm run dev', { validateStream: false });
    const lines = renderBox(['cd api', '', colored], { title, columns: 80 }).split('\n');
    const widths = lines.map((line) => stripVTControlCharacters(line).length);
    expect(new Set(widths).size).toBe(1);
    expect(lines).toHaveLength(5);
    if (title) expect(lines[0]).toContain(title);
  }
);

it('drops the frame when the terminal is too narrow', () => {
  const box = renderBox([`cd ${'x'.repeat(100)}`], { title: 'Next steps', columns: 80 });
  expect(box).not.toContain('│');
  expect(box).toContain('Next steps');
  expect(box).toContain('x'.repeat(100));
});

it('writes plain text when the output is not a terminal', () => {
  const stdout = output(false);
  const ui = createUi(stdout, output(false));
  const stop = ui.start('Installing dependencies…');
  vi.advanceTimersByTime(1000);
  stop();
  ui.report('success', 'Installed dependencies');
  expect(stdout.text()).toContain('Installing dependencies…\n');
  expect(stdout.text().match(/Installing/g)).toHaveLength(1);
  expect(stdout.text()).not.toContain(ESCAPE);
});

it('animates a running step on a terminal, then clears it', () => {
  const stdout = output(true);
  const stop = createUi(stdout, output(true)).start('Installing dependencies…');
  const firstFrame = stdout.text();
  expect(firstFrame).toContain('Installing dependencies…');
  vi.advanceTimersByTime(1000);
  const animated = stdout.text();
  expect(animated.length).toBeGreaterThan(firstFrame.length);
  stop();
  expect(stdout.text().endsWith(`\r${ESCAPE}[2K`)).toBe(true);
  const stopped = stdout.text();
  vi.advanceTimersByTime(1000);
  expect(stdout.text()).toBe(stopped);
  // A hidden cursor would stay hidden after Ctrl+C.
  expect(stopped).not.toContain(`${ESCAPE}[?25l`);
});

it('sends warnings and errors to stderr', () => {
  const stdout = output(false);
  const stderr = output(false);
  const ui = createUi(stdout, stderr);
  ui.report('success', 'fine');
  ui.report('warning', 'careful');
  ui.report('error', 'broken');
  expect(stdout.text()).toBe('● fine\n');
  expect(stderr.text()).toBe('● careful\n● broken\n');
});
