import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import test from 'node:test';
import autoTitle from '../index.ts';

function session() {
  const hooks = {}, requests = [];
  let name;
  const setName = value => { name = value; };
  autoTitle({ on: (event, fn) => { hooks[event] = fn; }, getSessionName: () => name, setSessionName: setName });
  const ctx = {
    mode: 'tui', model: { id: 'active' }, modelRegistry: {
      streamSimple(model, context, { signal }) {
        const { promise, resolve, reject } = Promise.withResolvers();
        requests.push({ model, context, signal, resolve, reject });
        return { result: () => promise };
      },
    },
  };
  return { requests, ctx, setName, get name() { return name; },
    start: (event = {}) => hooks.before_agent_start({ messageType: 'user', prompt: 'Verbose user request', ...event }, ctx),
    shutdown: () => hooks.session_shutdown(),
  };
}

const reply = (text, stopReason = 'stop') => ({ stopReason, content: [{ type: 'text', text }] });

test('starts one nonblocking request with only the prompt and applies the result directly', async () => {
  const s = session();
  assert.equal(s.start({ images: [{}] }), undefined);
  s.start();
  assert.equal(s.requests.length, 1);
  const [r] = s.requests;
  assert.equal(r.model, s.ctx.model);
  assert.deepEqual(r.context.messages.map(m => [m.role, m.content]), [['user', 'Verbose user request']]);
  r.resolve(reply('Fix\n\x1b[31mpagination\x1b[0m retries'));
  await setImmediate();
  assert.equal(s.name, 'Fix pagination retries');
  s.start();
  assert.equal(s.requests.length, 1);
});

test('respects manual names and discards results after session shutdown', async () => {
  const s = session();
  s.start();
  s.shutdown();
  assert.equal(s.requests[0].signal.aborted, true);
  s.start();
  s.requests[0].resolve(reply('Stale title'));
  await setImmediate();
  assert.equal(s.name, undefined);
  s.start();
  assert.equal(s.requests.length, 2);
  s.setName('Manual');
  s.requests[1].resolve(reply('Generated title'));
  await setImmediate();
  assert.equal(s.name, 'Manual');
});

test('only submits interactive user text and retries failed or empty responses on later turns', async () => {
  const s = session();
  for (const mode of ['rpc', 'json', 'print']) { s.ctx.mode = mode; s.start(); }
  s.ctx.mode = 'tui';
  s.start({ messageType: 'custom' });
  s.start({ prompt: '  ' });
  assert.equal(s.requests.length, 0);
  for (const finish of [r => r.reject(new Error('offline')), r => r.resolve(reply('partial', 'error')), r => r.resolve(reply('\x07'))]) {
    s.start();
    finish(s.requests.at(-1));
    await setImmediate();
    assert.equal(s.name, undefined);
  }
  s.start();
  s.requests.at(-1).resolve(reply('🦊'.repeat(60)));
  await setImmediate();
  assert.equal(s.name, '🦊'.repeat(47) + '…');
});
