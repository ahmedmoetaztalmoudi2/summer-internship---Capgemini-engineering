const assert = require('assert');
const {
  cleanPlaywrightCode,
  validatePlaywrightCode,
  generateMockPlaywrightCode,
  generatePlaywrightCode,
} = require('./playwright-generator');

async function runTests() {
  console.log('Testing Playwright code generator module (LLM #2)...');

  // Test 1: Mock mode output generation
  const sampleFeature = `Feature: User Login
    Scenario: Valid login
      Given the user is on the login page
      When the user enters credentials
      Then user is logged in`;

  const mockCode = await generatePlaywrightCode(sampleFeature, { provider: 'mock' });
  assert.ok(mockCode.includes("import { test, expect } from '@playwright/test';"), 'Mock code should include Playwright import');
  assert.ok(mockCode.includes("User Login"), 'Mock code should include feature title');
  console.log('✔ Test 1 passed: Mock mode generates valid Playwright TypeScript code.');

  // Test 2: Cleaning markdown fences
  const fencedContent = `\`\`\`typescript
import { test, expect } from '@playwright/test';
test('Login test', async ({ page }) => {
  await page.goto('/login');
});
\`\`\``;
  const cleaned = cleanPlaywrightCode(fencedContent);
  assert.strictEqual(cleaned.startsWith('import { test'), true, 'Cleaner should remove markdown code fences');
  console.log('✔ Test 2 passed: Clean code helper strips markdown fences correctly.');

  // Test 3: Validation catches invalid code
  assert.throws(
    () => {
      validatePlaywrightCode('const x = 10;');
    },
    /does not look like valid Playwright TypeScript test code/,
    'Validator should reject non-Playwright code'
  );
  // Test 4: Validation rejects chained test.describe().test syntax
  assert.throws(
    () => {
      validatePlaywrightCode("import { test } from '@playwright/test'; test.describe('Feature').test('Scenario', async () => {});");
    },
    /Invalid syntax: test.describe\(\) cannot be chained directly with \.test\(\)/,
    'Validator should reject chained test.describe().test()'
  );
  console.log('✔ Test 4 passed: Validation rejects chained test.describe().test() syntax.');

  console.log('\nAll Playwright generator unit tests passed successfully!');
}

runTests().catch((err) => {
  console.error('Playwright generator test failed:', err);
  process.exit(1);
});
