const assert = require('assert');
const { adfToText } = require('./adf-to-text');

const sampleAdf = {
  type: 'doc',
  version: 1,
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'User story' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'As a ' },
        { type: 'text', text: 'customer', marks: [{ type: 'strong' }] },
        { type: 'text', text: ', I want to book a trip.' },
      ],
    },
    {
      type: 'bulletList',
      content: [
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Trip can be paid online' }] }],
        },
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Confirmation email is sent' }] }],
        },
      ],
    },
    {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Input' }] }] },
            { type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Expected' }] }] },
          ],
        },
        {
          type: 'tableRow',
          content: [
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'valid card' }] }] },
            { type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'booking confirmed' }] }] },
          ],
        },
      ],
    },
    {
      type: 'panel',
      attrs: { panelType: 'info' },
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Acceptance criteria are mandatory.' }] }],
    },
    {
      type: 'taskList',
      content: [
        {
          type: 'taskItem',
          attrs: { state: 'DONE' },
          content: [{ type: 'text', text: 'Reviewed by QA' }],
        },
      ],
    },
  ],
};

const expected = [
  '## User story',
  '',
  'As a **customer**, I want to book a trip.',
  '',
  '- Trip can be paid online',
  '- Confirmation email is sent',
  '',
  '| Input | Expected |',
  '| --- | --- |',
  '| valid card | booking confirmed |',
  '',
  'Panel (info):',
  'Acceptance criteria are mandatory.',
  '',
  '- [x] Reviewed by QA',
].join('\n');

assert.strictEqual(adfToText(sampleAdf), expected);
assert.strictEqual(adfToText(JSON.stringify(sampleAdf)), expected);
assert.strictEqual(adfToText('Already plain text'), 'Already plain text');
assert.strictEqual(adfToText(null), '');

console.log('ADF converter tests passed.');
