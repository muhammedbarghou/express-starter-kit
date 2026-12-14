import { expect, it } from 'vitest';
import {
  detectPackageManager,
  parseDatabase,
  toDatabaseName,
  UserError,
  validateProjectName,
} from '../src/options.js';

it('accepts valid names', () => {
  for (const name of ['my-api', 'api.v2_x', '2fa']) {
    expect(validateProjectName(name)).toBeUndefined();
  }
});

it('rejects invalid names', () => {
  for (const name of ['', 'My App', '-api', '.api', 'a/b', 'x'.repeat(215)]) {
    expect(validateProjectName(name)).toEqual(expect.any(String));
  }
});

it('parses databases', () => {
  expect(parseDatabase('postgres')).toBe('postgres');
});

it('rejects unknown databases listing allowed values', () => {
  expect(() => parseDatabase('oracle')).toThrow(UserError);
  expect(() => parseDatabase('oracle')).toThrow('none, mongodb, postgres, mysql');
});

it('derives db names', () => {
  expect(toDatabaseName('my-api.v2')).toBe('my_api_v2');
});

it('follows the package manager that started the CLI', () => {
  expect(detectPackageManager('pnpm/12.29.0 npm/? node/v24.16.0 linux x64')).toBe('pnpm');
  expect(detectPackageManager('npm/11.13.0 node/v24.16.0 linux x64 workspaces/false')).toBe('npm');
  expect(detectPackageManager('yarn/1.22.22 npm/? node/v24.16.0 linux x64')).toBe('npm');
  expect(detectPackageManager(undefined)).toBe('npm');
});
