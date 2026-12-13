import type { ProjectOptions } from '../options.js';
import type { GeneratedFile } from '../render.js';

const appTest = (auth: boolean): string => `import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

describe('app', () => {
  it('reports that it is healthy', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('answers 404 for an unknown route', async () => {
    const response = await request(app).get('/api/unknown');
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Not found' });
  });

  it('answers 400 for a malformed JSON body', async () => {
    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: expect.any(String) });
  });
${
  auth
    ? `
  it('answers 401 for the current user without a token', async () => {
    const response = await request(app).get('/api/auth/me');
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Unauthorized' });
  });
`
    : ''
}});
`;

export const renderTests = ({ auth, tests }: ProjectOptions): GeneratedFile[] =>
  tests ? [{ path: 'tests/app.test.js', content: appTest(auth) }] : [];
