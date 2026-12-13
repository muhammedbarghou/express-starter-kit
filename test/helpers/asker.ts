import { vi } from 'vitest';
import type { Asker } from '../../src/prompts.js';

const unexpected = (): never => {
  throw new Error('unexpected prompt');
};

/** An asker for runs that must not prompt at all. */
export const never: Asker = {
  name: unexpected,
  database: unexpected,
  auth: unexpected,
  tests: unexpected,
  git: unexpected,
  install: unexpected,
};

type Answers = { [Question in keyof Asker]: Awaited<ReturnType<Asker[Question]>> };

export const askerReturning = (answers: Partial<Answers>) => {
  const all: Answers = {
    name: 'asked-name',
    database: 'postgres',
    auth: true,
    tests: true,
    git: true,
    install: true,
    ...answers,
  };
  return {
    name: vi.fn(async () => all.name),
    database: vi.fn(async () => all.database),
    auth: vi.fn(async () => all.auth),
    tests: vi.fn(async () => all.tests),
    git: vi.fn(async () => all.git),
    install: vi.fn(async () => all.install),
  } satisfies Asker;
};
