import assert from 'node:assert/strict';
import test from 'node:test';
import autoTitle from '../index.ts';

function session({ mode = 'tui', branch = [], name } = {}) {
  const handlers = {};
  const names = [];
  autoTitle({
    on: (event, fn) => { handlers[event] = fn; },
    getSessionName: () => name,
    setSessionName: value => { names.push(value); name = value; },
  });
  const ctx = { mode, sessionManager: { getBranch: () => branch } };
  handlers.session_start({}, ctx);
  return { names, send: content => handlers.message_start({ message: { role: 'user', content } }, ctx) };
}

test('uses the first usable prompt, strips terminal controls, and ignores follow-ups', () => {
  const { send, names } = session();
  send([{ type: 'image' }]);
  send('  \n ');
  send([{ type: 'text', text: 'Fix\x07\n' }, { type: 'text', text: '\x1b[31mred\x1b[0m tests' }]);
  send('thanks');
  assert.deepEqual(names, ['Fix red tests']);
});

test('restores unnamed sessions from user text only and respects existing names and non-TUI modes', () => {
  const branch = ['assistant', 'user'].map(role => ({ type: 'message', message: { role, content: role } }));
  assert.deepEqual(session({ branch }).names, ['user']);
  for (const options of [{ name: 'Manual' }, { mode: 'print' }, { mode: 'rpc' }]) {
    const { send, names } = session({ branch, ...options });
    send('new prompt');
    assert.deepEqual(names, []);
  }
});

test('shortens long topics at word boundaries without splitting surrogate pairs', () => {
  for (const [prompt, expected] of [
    ['Fix ' + 'pagination '.repeat(6), 'Fix pagination pagination pagination pagination…'],
    ['🦊'.repeat(60), '🦊'.repeat(47) + '…'],
  ]) {
    const { send, names } = session();
    send(prompt);
    assert.deepEqual(names, [expected]);
  }
});
