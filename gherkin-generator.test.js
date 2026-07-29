const assert = require('assert');
const {
  buildGherkinMessages,
  cleanGherkinContent,
  generateMockGherkin,
  generateGherkin,
  generateGherkinWithOllama,
  getLlmProvider,
  getOllamaConfig,
  validateGherkinContent,
} = require('./gherkin-generator');

const ticket = {
  key: 'SCRUM-7',
  summary: 'Reset password',
  description: [
    'As a registered user, I want to reset my password so that I can recover access to my account.',
    '',
    'Acceptance Criteria:',
    '- User receives a reset email for a known email address.',
    '- Unknown email addresses do not reveal whether the account exists.',
  ].join('\n'),
};

const generatedFeature = `
\`\`\`gherkin
Feature: Reset password

  Scenario: Request password reset for a known email
    Given a registered user exists with email "user@example.com"
    When the user requests a password reset for "user@example.com"
    Then a password reset email should be sent

  Scenario: Request password reset for an unknown email
    Given no user exists with email "missing@example.com"
    When the user requests a password reset for "missing@example.com"
    Then the response should not reveal whether the account exists
\`\`\`
`;

const calls = [];
const mockClient = {
  chat: {
    completions: {
      create: async (payload) => {
        calls.push(payload);
        return {
          choices: [
            {
              message: {
                content: generatedFeature,
              },
            },
          ],
        };
      },
    },
  },
};

(async () => {
  const messages = buildGherkinMessages(ticket);
  assert.strictEqual(messages.length, 3);
  assert.match(messages[2].content, /SCRUM-7/);
  assert.match(messages[2].content, /Reset password/);
  assert.match(messages[2].content, /Acceptance Criteria/);

  const cleaned = cleanGherkinContent(generatedFeature);
  assert.match(cleaned, /^Feature: Reset password/);
  assert.doesNotMatch(cleaned, /```/);
  assert.doesNotThrow(() => validateGherkinContent(cleaned));

  const result = await generateGherkin(ticket, {
    client: mockClient,
    config: { deployment: 'test-deployment' },
    provider: 'azure',
  });

  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].model, 'test-deployment');
  assert.strictEqual(calls[0].temperature, 0.2);
  assert.strictEqual(result, cleaned);

  const mockResult = await generateGherkin(ticket, { provider: 'mock' });
  assert.match(mockResult, /^Feature: Reset password/);
  assert.match(mockResult, /MOCK MODE/);
  assert.match(mockResult, /User receives a reset email/);
  assert.doesNotThrow(() => validateGherkinContent(mockResult));
  assert.strictEqual(generateMockGherkin(ticket), mockResult);
  assert.strictEqual(getLlmProvider({ provider: 'mock' }), 'mock');
  assert.strictEqual(getLlmProvider({ provider: 'ollama' }), 'ollama');
  assert.deepStrictEqual(getOllamaConfig({ baseUrl: 'http://localhost:11434/', model: 'test-model' }), {
    baseUrl: 'http://localhost:11434',
    model: 'test-model',
  });

  const ollamaCalls = [];
  const ollamaResult = await generateGherkinWithOllama(ticket, {
    ollamaConfig: { baseUrl: 'http://ollama.test', model: 'llama3.2:3b' },
    fetchImpl: async (url, payload) => {
      ollamaCalls.push({ url, payload: JSON.parse(payload.body) });
      return {
        ok: true,
        json: async () => ({
          message: {
            content: generatedFeature,
          },
        }),
      };
    },
  });

  assert.strictEqual(ollamaCalls.length, 1);
  assert.strictEqual(ollamaCalls[0].url, 'http://ollama.test/api/chat');
  assert.strictEqual(ollamaCalls[0].payload.model, 'llama3.2:3b');
  assert.strictEqual(ollamaCalls[0].payload.stream, false);
  assert.strictEqual(ollamaResult, cleaned);

  const repairCalls = [];
  const repairedFeature = [
    'Feature: Reset password',
    '',
    '  Scenario: Request a password reset',
    '    Given a registered user exists',
    '    When the user requests a password reset',
    '    Then a reset email should be sent',
  ].join('\n');

  const repairedResult = await generateGherkinWithOllama(ticket, {
    ollamaConfig: { baseUrl: 'http://ollama.test', model: 'llama3.2:1b' },
    fetchImpl: async (url, payload) => {
      repairCalls.push({ url, payload: JSON.parse(payload.body) });
      return {
        ok: true,
        json: async () => ({
          message: {
            content: repairCalls.length === 1 ? 'Feature: Bad\n\nScenario Outline:\n- broken bullet' : repairedFeature,
          },
        }),
      };
    },
  });

  assert.strictEqual(repairCalls.length, 2);
  assert.strictEqual(repairedResult, repairedFeature);

  assert.throws(() => validateGherkinContent('Not a feature'), /valid Gherkin/);

  console.log('Gherkin generator tests passed.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
