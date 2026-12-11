// Regression tests for BB-202: a target's source that arrives after the
// selection moved on must not replace the source on screen, or the editor opens
// on the old target's text and Save writes it into the new target.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const apiGetMock = vi.fn();
const apiSendMock = vi.fn();
vi.mock('../client', () => ({
  USE_MOCKS: false,
  apiGet: (path: string) => apiGetMock(path),
  apiSend: (method: string, path: string, body?: unknown) => apiSendMock(method, path, body),
  registerReconnectCallback: vi.fn(),
  isNetworkError: () => false,
  API_BASE: '/api',
  authHeaders: () => ({}),
  ApiError: class ApiError extends Error {},
}));

import { loadAuthoringSource, saveAuthoringSource } from './authoring';
import { useStore } from '../../store/store';
import type { AuthTarget, DiffLine } from '../types';

const INITIAL = useStore.getState();

const TARGETS: AuthTarget[] = [
  { name: 'a.og', path: 'a.og', kind: 'skill', dirty: false },
  { name: 'b.og', path: 'b.og', kind: 'skill', dirty: false },
];

const B_SOURCE: DiffLine[] = [['', 'node b']];

/** A promise the test settles by hand, to answer a request after the selection moved. */
function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

beforeEach(() => {
  apiGetMock.mockReset();
  apiSendMock.mockReset();
  useStore.setState({ authTargets: TARGETS, authSel: 'a.og', authSource: [] });
});

afterEach(() => {
  useStore.setState(INITIAL, true);
});

describe('loadAuthoringSource (BB-202)', () => {
  it("shows the selected target's source", async () => {
    apiGetMock.mockResolvedValue({ name: 'a.og', source: 'node a\n  pass: 3' });
    await loadAuthoringSource('a.og');
    expect(useStore.getState().authSource).toEqual([
      ['', 'node a'],
      ['', '  pass: 3'],
    ]);
  });

  it('keeps the source on screen when the answer is for a target you left', async () => {
    const slow = deferred<{ name: string; source: string }>();
    apiGetMock.mockReturnValue(slow.promise);
    const loading = loadAuthoringSource('a.og');
    useStore.setState({ authSel: 'b.og', authSource: B_SOURCE });
    slow.resolve({ name: 'a.og', source: 'node a' });
    const result = await loading;
    expect(useStore.getState().authSource).toEqual(B_SOURCE);
    expect(result.source).toBe('node a');
  });

  it('keeps the source on screen when a save finishes after you switched targets', async () => {
    const slow = deferred<{ ok: boolean }>();
    apiSendMock.mockReturnValue(slow.promise);
    apiGetMock.mockResolvedValue({ name: 'a.og', source: 'node a, edited' });
    const saving = saveAuthoringSource('a.og', 'node a, edited');
    useStore.setState({ authSel: 'b.og', authSource: B_SOURCE });
    slow.resolve({ ok: true });
    expect(await saving).toEqual({ ok: true });
    expect(useStore.getState().authSource).toEqual(B_SOURCE);
  });
});
