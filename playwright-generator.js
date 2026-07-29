require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');
const { AzureOpenAI } = require('openai');
const {
  getAzureConfig,
  createAzureClient,
  getLlmProvider,
  getOllamaConfig,
} = require('./gherkin-generator');

const SYSTEM_PROMPT = `
You are an expert QA Automation Engineer specializing in Playwright with TypeScript.
Your task is to take a Gherkin .feature file and convert its BDD scenarios into clean, executable Playwright TypeScript test code.

Rules:
1. Use standard '@playwright/test' syntax: import { test, expect } from '@playwright/test'.
2. Map each Scenario or Scenario Outline to a Playwright test block (e.g., test('Scenario Title', async ({ page }) => { ... })).
3. For Scenario Outline, create test iterations or use test.describe with test.each / array loop.
4. Use realistic Playwright selectors and assertions (e.g., page.fill(), page.click(), expect(page).toHaveURL(), expect(page.locator()).toBeVisible()).
5. Return ONLY executable TypeScript code. Do not include markdown code block fences (no \`\`\`typescript), comments before the code, or explanations.
`.trim();

const FEW_SHOT_EXAMPLE = `
Example Gherkin Input:
Feature: User Authentication

  Scenario: Successful login
    Given the user is on the login page
    When the user enters email "user@example.com" and password "Secret123"
    And clicks submit
    Then the user should see confirmation

Example Output Code:
import { test, expect } from '@playwright/test';

test.describe('Feature: User Authentication', () => {
  test('Successful login', async ({ page }) => {
    // Given the user is on the login page
    await page.goto('/user/login').catch(() => page.goto('/login'));

    // When the user enters email and password
    await page.fill('input[placeholder="Email"], input[name="email"], input[name="username"]', 'user@example.com');
    await page.fill('input[placeholder="Mot de passe"], input[type="password"], input[name="password"]', 'Secret123');

    // And clicks submit
    await page.click('button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")');

    // Then confirmation is verified
    await expect(page.locator('.alert, body')).toBeVisible();
  });
});
`.trim();

function buildPlaywrightMessages(featureContent, ticketKey = 'Feature') {
  const userPrompt = `
Convert the following Gherkin feature into TypeScript Playwright test code.

Feature Content:
${featureContent}
`.trim();

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: FEW_SHOT_EXAMPLE },
    { role: 'user', content: userPrompt },
  ];
}

function buildOllamaPlaywrightMessages(featureContent, ticketKey = 'Feature') {
  return [
    {
      role: 'user',
      content: `
You are a senior QA automation engineer writing Playwright TypeScript test code.

Strict Rules:
- Return ONLY valid executable TypeScript code using @playwright/test.
- Start with: import { test, expect } from '@playwright/test';
- Surround all tests with: test.describe('Feature Name', () => { ... });
- Each scenario must be inside the describe block as: test('Scenario Name', async ({ page }) => { ... });
- For login navigation, use: await page.goto('/user/login').catch(() => page.goto('/login'));
- ALWAYS wrap locator strings in quotes inside Playwright method calls, e.g. page.click('button.btn_full') or page.fill('input[name="email"]', 'text').
- For input selectors, use string fallbacks: 'input[placeholder="Email"], input[name="email"], input[name="username"]'
- For buttons, use string fallbacks: 'button.btn_full, button[type="submit"], button:has-text("SE CONNECTER")'
- For error message assertions, check: await expect(page.locator('body')).toContainText('...');
- Do NOT wrap code in markdown fences.

Gherkin Feature:
${featureContent}
`.trim(),
    },
  ];
}

function buildOllamaRepairMessages(featureContent, invalidCode, validationError) {
  return [
    {
      role: 'user',
      content: `
Fix and rewrite this into valid Playwright TypeScript test code.

Strict Syntax Template to follow:
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test('Scenario Name', async ({ page }) => {
    // Given / When / Then steps
    await page.goto('/login');
    await page.fill('#username', 'user');
    await page.click('button[type="submit"]');
    await expect(page.locator('.message')).toHaveText('Expected text');
  });
});

Validation Error to Fix:
${validationError.message}

Original Feature:
${featureContent}

Invalid Code:
${invalidCode}
`.trim(),
    },
  ];
}

async function generatePlaywrightCode(featureContent, options = {}) {
  if (!featureContent || typeof featureContent !== 'string') {
    throw new Error('Valid Gherkin feature content is required to generate Playwright code.');
  }

  const provider = getLlmProvider(options);

  if (provider === 'mock') {
    const mockCode = generateMockPlaywrightCode(featureContent);
    validatePlaywrightCode(mockCode);
    return mockCode;
  }

  if (provider === 'ollama') {
    return generatePlaywrightWithOllama(featureContent, options);
  }

  const config = options.config || getAzureConfig();
  const client = options.client || createAzureClient(config);
  const messages = buildPlaywrightMessages(featureContent);

  const response = await client.chat.completions.create({
    model: config.deployment,
    messages,
    temperature: 0.2,
  });

  const code = cleanPlaywrightCode(response.choices[0]?.message?.content);
  validatePlaywrightCode(code);
  return code;
}

async function generatePlaywrightWithOllama(featureContent, options = {}) {
  const config = getOllamaConfig(options.ollamaConfig || options);
  const fetchImpl = options.fetchImpl || fetch;
  const messages = buildOllamaPlaywrightMessages(featureContent);

  const response = await callOllamaChat(fetchImpl, config, messages);
  const firstCode = cleanPlaywrightCode(response);

  try {
    validatePlaywrightCode(firstCode);
    return firstCode;
  } catch (err) {
    const repairMessages = buildOllamaRepairMessages(featureContent, firstCode, err);
    const repairedResponse = await callOllamaChat(fetchImpl, config, repairMessages);
    const repairedCode = cleanPlaywrightCode(repairedResponse);
    validatePlaywrightCode(repairedCode);
    return repairedCode;
  }
}

async function callOllamaChat(fetchImpl, config, messages) {
  const response = await fetchImpl(`${config.baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: false,
      options: {
        temperature: 0.1,
        num_ctx: 4096,
        num_predict: 1500,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Ollama error: ${response.status} ${response.statusText} - ${body}`);
  }

  const data = await response.json();
  return data.message?.content || data.response || '';
}

function generateMockPlaywrightCode(featureContent) {
  const featureMatch = featureContent.match(/Feature:\s*(.*)/i);
  const featureTitle = featureMatch ? featureMatch[1].trim() : 'Jira User Story Feature';

  return `import { test, expect } from '@playwright/test';

// MOCK MODE: Generated Playwright test script for ${featureTitle}

test.describe('${escapeString(featureTitle)}', () => {
  test('Execute generated scenarios from feature file', async ({ page }) => {
    // Given the system is ready for testing
    await page.goto('/');

    // When scenarios from feature are executed
    expect(page).toBeDefined();

    // Then assertions verify business compliance
    expect(true).toBe(true);
  });
});
`;
}

function cleanPlaywrightCode(content) {
  let text = String(content || '').trim();

  const fencedBlock = text.match(/```(?:typescript|ts|js|javascript)?\s*([\s\S]*?)```/i);
  if (fencedBlock) {
    text = fencedBlock[1].trim();
  }

  const importIndex = text.search(/import\s+[\s\S]*?from\s+['"]@playwright\/test['"]/i);
  if (importIndex > 0) {
    text = text.slice(importIndex).trim();
  }

  text = text
    .replace(/^```(?:typescript|ts|js|javascript)?\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  // Fix unescaped single quotes inside test('...') and test.describe('...')
  text = text.replace(/\b(test|test\.describe)\(\s*'([^']*)'/, (match, fn, title) => {
    return `${fn}('${title.replace(/'/g, "\\'")}'`;
  });

  // Fix locator('.alert, body') strict mode violations
  text = text.replace(/page\.locator\(['"]\.alert,\s*body['"]\)/g, "page.locator('body')");

  return text;
}

function validatePlaywrightCode(code) {
  if (!code) {
    throw new Error('LLM returned empty Playwright code.');
  }

  const hasImport = /import\s+.*from\s+['"]@playwright\/test['"]/i.test(code);
  const hasTest = /\b(test|test\.describe|test\.extend)\b/.test(code);

  if (!hasImport && !hasTest) {
    throw new Error('Generated output does not look like valid Playwright TypeScript test code.');
  }

  if (/test\.describe\([^)]*\)\s*\.test\(/i.test(code)) {
    throw new Error('Invalid syntax: test.describe() cannot be chained directly with .test(). Enclose test() inside test.describe() body arrow function.');
  }
}

function escapeString(str) {
  return String(str).replace(/'/g, "\\'");
}

/**
  * Reads a .feature file, generates Playwright TypeScript test code, and saves it to output directory.
  *
  * @param {string} ticketKey - e.g. "SCRUM-1"
  * @param {string} [featuresDir] - Directory containing .feature files
  * @param {string} [testsOutputDir] - Directory path to save .spec.ts files
  */
async function generateAndSavePlaywrightSpec(ticketKey, featuresDir = './features', testsOutputDir = './tests', options = {}) {
  const provider = getLlmProvider(options);
  const absoluteFeaturesDir = path.resolve(process.cwd(), featuresDir);
  const featurePath = path.join(absoluteFeaturesDir, `${ticketKey}.feature`);

  if (!fs.existsSync(featurePath)) {
    throw new Error(`Feature file not found at: ${featurePath}. Generate the Gherkin feature file first.`);
  }

  const featureContent = fs.readFileSync(featurePath, 'utf-8');

  console.log(`[Step 4 - LLM #2] Generating Playwright test script for ${ticketKey} (${provider})...`);
  const specCode = await generatePlaywrightCode(featureContent, { ...options, provider });

  const absoluteOutputDir = path.resolve(process.cwd(), testsOutputDir);
  if (!fs.existsSync(absoluteOutputDir)) {
    fs.mkdirSync(absoluteOutputDir, { recursive: true });
  }

  const specPath = path.join(absoluteOutputDir, `${ticketKey}.spec.ts`);
  fs.writeFileSync(specPath, specCode, 'utf-8');

  console.log(`[Step 4 - LLM #2] Playwright test script saved to: ${specPath}`);

  return {
    ticketKey,
    featurePath,
    specPath,
    specCode,
  };
}

module.exports = {
  buildOllamaPlaywrightMessages,
  buildPlaywrightMessages,
  cleanPlaywrightCode,
  generateAndSavePlaywrightSpec,
  generateMockPlaywrightCode,
  generatePlaywrightCode,
  generatePlaywrightWithOllama,
  validatePlaywrightCode,
};

if (require.main === module) {
  const args = process.argv.slice(2);
  const provider = parseProviderArg(args);
  const ticketKey = args.find((arg) => !arg.startsWith('--')) || 'SCRUM-1';

  generateAndSavePlaywrightSpec(ticketKey, './features', './tests', { provider })
    .then((result) => {
      console.log('\n--- Generated Playwright Spec (.spec.ts) ---\n');
      console.log(result.specCode);
    })
    .catch((err) => {
      console.error(`Error generating Playwright code: ${err.message}`);
      process.exit(1);
    });
}

function parseProviderArg(args) {
  if (args.includes('--mock')) return 'mock';
  if (args.includes('--ollama')) return 'ollama';

  const providerArg = args.find((arg) => arg.startsWith('--provider='));
  if (providerArg) return providerArg.split('=')[1];

  return undefined;
}
