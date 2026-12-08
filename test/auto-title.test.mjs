import assert from 'node:assert/strict';
import test from 'node:test';
import autoTitle from '../index.ts';

function session({ mode = 'tui', name } = {}) {
  let tool, beforeStart;
  autoTitle({
    registerTool: value => { tool = value; },
    on: (event, fn) => { assert.equal(event, 'before_agent_start'); beforeStart = fn; },
    getSessionName: () => name,
    setSessionName: value => { name = value; },
  });
  return {
    get name() { return name; },
    prepare(selectedTools = ['read', tool.name]) {
      const options = { selectedTools, promptGuidelines: ['Existing guideline'] };
      beforeStart({ systemPromptOptions: options }, { mode });
      return options;
    },
    set: title => tool.execute('id', { title }, undefined, undefined, { mode }),
  };
}

test('offers a summary instruction until the model sets a title', async () => {
  const s = session();
  for (let i = 0; i < 2; i++) {
    const { selectedTools, promptGuidelines } = s.prepare();
    assert.deepEqual(selectedTools, ['read', 'set_session_title']);
    assert.equal(promptGuidelines[0], 'Existing guideline');
    assert.match(promptGuidelines[1], /set_session_title/);
  }
  await assert.rejects(s.set('\x07\n'), /nonempty/);
  await s.set('Debug\n\x1b[31mpagination\x1b[0m retries');
  assert.equal(s.name, 'Debug pagination retries');
  assert.deepEqual(s.prepare(), { selectedTools: ['read'], promptGuidelines: ['Existing guideline'] });
  await s.set('Overwrite');
  assert.equal(s.name, 'Debug pagination retries');
});

test('preserves manual names and leaves noninteractive sessions alone', async () => {
  for (const options of [{ name: 'Manual' }, { mode: 'print' }, { mode: 'json' }, { mode: 'rpc' }]) {
    const s = session(options);
    assert.deepEqual(s.prepare(), { selectedTools: ['read'], promptGuidelines: ['Existing guideline'] });
    await s.set('Unexpected');
    assert.equal(s.name, options.name);
  }
});

test('does not ask for a disabled tool; truncation preserves Unicode code points', async () => {
  const s = session();
  assert.deepEqual(s.prepare(['read']), { selectedTools: ['read'], promptGuidelines: ['Existing guideline'] });
  await s.set('🦊'.repeat(60));
  assert.equal(s.name, '🦊'.repeat(47) + '…');
});
