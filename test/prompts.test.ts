import { stripVTControlCharacters } from 'node:util';
import { expect, it } from 'vitest';
import { questionTheme } from '../src/prompts.js';

it('shows the question while asking and an aligned label once answered', () => {
  const question = 'Add tests with Vitest?';
  const { message } = questionTheme('Tests').style;
  expect(stripVTControlCharacters(message(question, 'idle'))).toBe(question);
  expect(stripVTControlCharacters(message(question, 'done'))).toBe('Tests        ');
});
