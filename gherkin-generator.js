require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');
const { AzureOpenAI } = require('openai');
const { getTicket } = require('./jira-fetcher');

const DEFAULT_AZURE_API_VERSION = '2024-02-01';
const DEFAULT_OLLAMA_BASE_URL = 'http://localhost:11434';
const DEFAULT_OLLAMA_MODEL = 'llama3.2:3b';

/**
 * Validates and retrieves Azure OpenAI environment variables.
 */
function getAzureConfig() {
  const endpoint = getOptionalEnv('AZURE_OPENAI_ENDPOINT');
  const apiKey = getOptionalEnv('AZURE_OPENAI_API_KEY');
  const deployment = getOptionalEnv('AZURE_OPENAI_DEPLOYMENT_NAME');
  const apiVersion = getOptionalEnv('AZURE_OPENAI_API_VERSION') || DEFAULT_AZURE_API_VERSION;

  if (!endpoint || !apiKey || !deployment) {
    throw new Error(
      'Missing Azure OpenAI credentials in .env!\n' +
        'Please set AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, and AZURE_OPENAI_DEPLOYMENT_NAME.'
    );
  }

  validateAzureConfig({ endpoint, deployment, apiVersion });

  return { endpoint, apiKey, deployment, apiVersion };
}

function getOptionalEnv(name) {
  return process.env[name]?.trim();
}

function validateAzureConfig(config) {
  let url;

  try {
    url = new URL(config.endpoint);
  } catch {
    throw new Error('AZURE_OPENAI_ENDPOINT must be a valid URL, for example https://my-resource.openai.azure.com/');
  }

  if (url.protocol !== 'https:') {
    throw new Error('AZURE_OPENAI_ENDPOINT must start with https://');
  }

  if (url.hostname.includes('your-resource-name') || url.hostname.includes('<')) {
    throw new Error(
      'AZURE_OPENAI_ENDPOINT still contains the placeholder resource name. Replace it with your real Azure OpenAI resource endpoint from Azure Portal.'
    );
  }

  if (!url.hostname.endsWith('.openai.azure.com')) {
    throw new Error('AZURE_OPENAI_ENDPOINT should look like https://<resource-name>.openai.azure.com/');
  }

  if (config.deployment.includes('<') || config.deployment.includes('your-deployment-name')) {
    throw new Error('AZURE_OPENAI_DEPLOYMENT_NAME still contains a placeholder. Use your Azure deployment name.');
  }
}

/**
 * Initializes the Azure OpenAI client from the OpenAI Node SDK.
 */
function createAzureClient(config = getAzureConfig()) {
  return new AzureOpenAI({
    endpoint: config.endpoint,
    apiKey: config.apiKey,
    apiVersion: config.apiVersion,
    deployment: config.deployment,
  });
}

const SYSTEM_PROMPT = `
You are an expert QA Automation Engineer and BDD (Behavior-Driven Development) specialist.
Your goal is to extract business rules from a Jira user story and convert them into a clean Gherkin .feature file.

Rules:
1. Match the input ticket language. If the ticket is French, use French Gherkin wording. If it is English, use English Gherkin wording.
2. Start with "Feature:" or "Fonctionnalite:" followed by a short title.
3. Cover every acceptance criterion with at least one scenario.
4. Include happy path, edge cases, invalid inputs, and boundary cases when the ticket gives enough information.
5. Use "Scenario Outline:" and "Examples:" when one behavior must be tested with multiple data rows.
6. Write business behavior, not UI implementation. Do not invent selectors, screens, buttons, fields, roles, or APIs that are not present in the ticket.
7. Output raw Gherkin only. Do not wrap the answer in markdown fences.
`.trim();

const FEW_SHOT_FEATURE_EXAMPLE = `
Example Input:
Ticket: SCRUM-4
Summary: Authentication with Email and Password
Description:
As a registered user, I want to log in using my email and password so that I can access my dashboard.
Acceptance Criteria:
- Successful login redirects to dashboard.
- Display error "Invalid credentials" when email or password is wrong.
- Lock account after 5 consecutive failed attempts.

Example Output:
Feature: User Authentication

  Background:
    Given the user is on the login page

  Scenario: Successful login with valid credentials
    Given the user enters a valid email "user@example.com"
    And the user enters a valid password "Secret123!"
    When the user submits the login form
    Then the user should be redirected to the dashboard
    And a welcome message should be displayed

  Scenario Outline: Failed login with invalid credentials
    Given the user enters "<email>"
    And the user enters "<password>"
    When the user submits the login form
    Then an error message "<error_message>" should be displayed

    Examples:
      | email            | password   | error_message       |
      | wrong@test.com   | Secret123! | Invalid credentials |
      | user@example.com | WrongPass  | Invalid credentials |

  Scenario: Account lockout after 5 consecutive failed attempts
    Given the user has failed 4 previous login attempts
    When the user enters invalid password "WrongPass" for the 5th time
    Then the account should be locked
    And an error message "Account locked due to multiple failed attempts" should be displayed
`.trim();

function buildGherkinMessages(ticket) {
  validateTicket(ticket);

  const userPrompt = `
Jira Ticket Key: ${ticket.key}
Summary: ${ticket.summary}

Clean Description and Acceptance Criteria:
${ticket.description || 'No description provided.'}

Extract all business rules and acceptance criteria, then produce the complete Gherkin .feature document.
`.trim();

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: FEW_SHOT_FEATURE_EXAMPLE },
    { role: 'user', content: userPrompt },
  ];
}

function buildOllamaMessages(ticket) {
  validateTicket(ticket);

  return [
    {
      role: 'user',
      content: `
You are a QA engineer writing BDD Gherkin for a Jira user story.

Return only raw Gherkin. Do not include explanations, markdown fences, notes, or the Jira ticket text after the feature.
Use the same language as the Jira ticket.
Start with Feature: or Fonctionnalite:.
Include at least one Scenario with a title after the colon.
Do not put Given/When/Then/And/But steps before a Scenario.
Do not use bullet lists inside scenarios.
If you use Scenario Outline, write an Examples: section with a Gherkin pipe table.
Use Scenario Outline and Examples only when needed.

Jira Ticket Key: ${ticket.key}
Summary: ${ticket.summary}

Description and acceptance criteria:
${ticket.description || 'No description provided.'}
`.trim(),
    },
  ];
}

function buildOllamaRepairMessages(ticket, invalidGherkin, validationError) {
  return [
    {
      role: 'user',
      content: `
Rewrite this into valid raw Gherkin only.

Strict rules:
- Start with Feature: or Fonctionnalite:
- Every Scenario or Scenario Outline must have a title after the colon.
- Given/When/Then/And/But steps must appear only inside a Scenario or Scenario Outline.
- Do not use bullet lists.
- CRITICAL: If you use "Scenario Outline" or "Plan du scénario", you MUST include an "Examples:" or "Exemples:" section with a valid pipe table (e.g., | param |). If you do not have tabular data, change "Scenario Outline:" to "Scenario:".
- Do not append Jira metadata or explanations.

Validation error to fix:
${validationError.message}

Jira Ticket:
${ticket.key} - ${ticket.summary}

Description:
${ticket.description || 'No description provided.'}

Invalid output:
${invalidGherkin}
`.trim(),
    },
  ];
}

async function generateGherkin(ticket, options = {}) {
  validateTicket(ticket);

  const provider = getLlmProvider(options);

  if (provider === 'mock') {
    const gherkinContent = generateMockGherkin(ticket);
    validateGherkinContent(gherkinContent);
    return gherkinContent;
  }

  if (provider === 'ollama') {
    return generateGherkinWithOllama(ticket, options);
  }

  const config = options.config || getAzureConfig();
  const client = options.client || createAzureClient(config);
  const messages = buildGherkinMessages(ticket);

  const response = await client.chat.completions.create({
    model: config.deployment,
    messages,
    temperature: 0.2,
  });

  const gherkinContent = cleanGherkinContent(response.choices[0]?.message?.content);
  validateGherkinContent(gherkinContent);

  return gherkinContent;
}

function getLlmProvider(options = {}) {
  return (options.provider || getOptionalEnv('LLM_PROVIDER') || 'azure').toLowerCase();
}

function getOllamaConfig(options = {}) {
  const baseUrl = (options.baseUrl || getOptionalEnv('OLLAMA_BASE_URL') || DEFAULT_OLLAMA_BASE_URL).replace(/\/+$/, '');
  const model = options.model || getOptionalEnv('OLLAMA_MODEL') || DEFAULT_OLLAMA_MODEL;

  return { baseUrl, model };
}

async function generateGherkinWithOllama(ticket, options = {}) {
  const config = getOllamaConfig(options.ollamaConfig || options);
  const fetchImpl = options.fetchImpl || fetch;
  const messages = buildOllamaMessages(ticket);

  const response = await callOllamaChat(fetchImpl, config, messages);
  const firstContent = cleanGherkinContent(response);

  try {
    validateGherkinContent(firstContent);
    return firstContent;
  } catch (err) {
    const repairMessages = buildOllamaRepairMessages(ticket, firstContent, err);
    const repairedResponse = await callOllamaChat(fetchImpl, config, repairMessages);
    const repairedContent = cleanGherkinContent(repairedResponse);
    validateGherkinContent(repairedContent);
    return repairedContent;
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
        num_predict: 1200,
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

function generateMockGherkin(ticket) {
  const title = sanitizeGherkinText(ticket.summary || ticket.key);
  const criteria = extractAcceptanceCriteria(ticket.description);

  const lines = [
    `Feature: ${title}`,
    '',
    `  # MOCK MODE: generated locally because Azure OpenAI deployment is not available yet.`,
    `  # Source ticket: ${ticket.key}`,
    '',
    '  Scenario: Main business behavior from the Jira story',
    '    Given the Jira user story is ready for test design',
    `    When the behavior "${title}" is analyzed`,
    '    Then at least one BDD scenario should be produced',
  ];

  if (criteria.length > 0) {
    lines.push('', '  Scenario Outline: Acceptance criteria coverage');
    lines.push('    Given the acceptance criterion "<criterion>"');
    lines.push('    When the generated test scenarios are reviewed');
    lines.push('    Then the criterion should be covered by at least one scenario');
    lines.push('', '    Examples:', '      | criterion |');

    for (const criterion of criteria) {
      lines.push(`      | ${escapeGherkinTableCell(criterion)} |`);
    }
  }

  return lines.join('\n');
}

function extractAcceptanceCriteria(description = '') {
  return String(description)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => sanitizeGherkinText(line.replace(/^[-*]\s+/, '')))
    .filter(Boolean)
    .slice(0, 10);
}

function sanitizeGherkinText(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\|/g, '/')
    .trim();
}

function escapeGherkinTableCell(value) {
  return sanitizeGherkinText(value).replace(/\\/g, '\\\\');
}

function validateTicket(ticket) {
  if (!ticket || typeof ticket !== 'object') {
    throw new Error('A Jira ticket object is required to generate Gherkin.');
  }

  if (!ticket.key || !ticket.summary) {
    throw new Error('Ticket must include key and summary.');
  }
}

function cleanGherkinContent(content) {
  let text = String(content || '').trim();

  const fencedBlock = text.match(/```(?:gherkin|feature)?\s*([\s\S]*?)```/i);
  if (fencedBlock) {
    text = fencedBlock[1].trim();
  }

  const featureIndex = text.search(/^\s*(Feature|Fonctionnalite|Fonctionnalité)\s*:/im);
  if (featureIndex > 0) {
    text = text.slice(featureIndex).trim();
  }

  text = text
    .replace(/^```(?:gherkin|feature)?\s*/i, '')
    .replace(/```$/i, '')
    .replace(/\n+\s*(Jira Ticket Key|Summary|Clean Description|Description and acceptance criteria)\s*:[\s\S]*$/i, '')
    .trim();

  // Auto-heal orphaned Scenario Outlines without Examples table
  const hasExamples = /^\s*(Examples|Exemples)\s*:/im.test(text);
  if (!hasExamples) {
    text = text.replace(/^\s*(Scenario Outline|Plan du Scenario|Plan du scénario)\s*:/gim, 'Scenario:');
  }

  return text;
}

function validateGherkinContent(content) {
  if (!content) {
    throw new Error('LLM returned an empty Gherkin response.');
  }

  const hasFeature = /^\s*(Feature|Fonctionnalite|Fonctionnalité)\s*:/im.test(content);
  const hasScenario = /^\s*(Scenario Outline|Scenario Template|Scenario|Scénario|Plan du Scenario|Plan du scénario)\s*:/im.test(
    content
  );

  if (!hasFeature || !hasScenario) {
    throw new Error('LLM response does not look like a valid Gherkin feature.');
  }

  validateGherkinStructure(content);
}

function validateGherkinStructure(content) {
  const lines = String(content).split(/\r?\n/);
  let insideScenario = false;
  let examplesIndex = -1;
  let hasScenarioOutline = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line || line.startsWith('#')) continue;

    const scenarioMatch = line.match(
      /^(Scenario Outline|Scenario Template|Scenario|Sc\u00e9nario|Plan du Scenario|Plan du sc\u00e9nario)\s*:\s*(.*)$/i
    );
    if (scenarioMatch) {
      if (!scenarioMatch[2].trim()) {
        throw new Error(`Gherkin scenario at line ${index + 1} must have a title.`);
      }
      if (/^(Scenario Outline|Scenario Template|Plan du Scenario|Plan du sc\u00e9nario)/i.test(line)) {
        hasScenarioOutline = true;
      }
      insideScenario = true;
      continue;
    }

    if (/^[-*]\s+/.test(line) && insideScenario) {
      throw new Error(`Gherkin scenario at line ${index + 1} contains a bullet list instead of steps.`);
    }

    if (/^(Given|When|Then|And|But|Etant donne|Etant donn\u00e9|Quand|Alors|Et|Mais)\b/i.test(line) && !insideScenario) {
      throw new Error(`Gherkin step at line ${index + 1} appears before any scenario.`);
    }

    if (/^(Examples|Exemples)\s*:/i.test(line)) {
      examplesIndex = index;
    }
  }

  if (hasScenarioOutline && examplesIndex < 0) {
    throw new Error('Gherkin Scenario Outline must include an Examples table.');
  }

  if (examplesIndex >= 0) {
    const nextContentLine = lines.slice(examplesIndex + 1).find((line) => line.trim());
    if (!nextContentLine || !nextContentLine.trim().startsWith('|')) {
      throw new Error('Gherkin Examples section must contain a pipe table.');
    }
  }
}

/**
 * Fetches a Jira ticket by key, generates its Gherkin feature file, and saves it.
 *
 * @param {string} ticketKey - e.g. "SCRUM-1"
 * @param {string} [outputDir] - Directory path to save feature files.
 * @returns {Promise<{ ticketKey: string, summary: string, featurePath: string, gherkinContent: string }>}
 */
async function generateAndSaveFeature(ticketKey, outputDir = './features', options = {}) {
  const provider = getLlmProvider(options);
  console.log(`[Step 3 - LLM #1] Fetching ticket ${ticketKey} from Jira...`);
  const ticket = await getTicket(ticketKey);

  if (provider === 'mock') {
    console.log(`[Step 3 - LLM #1] Generating mock Gherkin locally for ${ticketKey}...`);
  } else if (provider === 'ollama') {
    console.log(`[Step 3 - LLM #1] Generating Gherkin scenarios via local Ollama for ${ticketKey}...`);
  } else {
    console.log(`[Step 3 - LLM #1] Generating Gherkin scenarios via Azure OpenAI for ${ticketKey}...`);
  }

  const gherkinContent = await generateGherkin(ticket, { ...options, provider });

  const absoluteOutputDir = path.resolve(process.cwd(), outputDir);
  if (!fs.existsSync(absoluteOutputDir)) {
    fs.mkdirSync(absoluteOutputDir, { recursive: true });
  }

  const featurePath = path.join(absoluteOutputDir, `${ticketKey}.feature`);
  fs.writeFileSync(featurePath, gherkinContent, 'utf-8');

  console.log(`[Step 3 - LLM #1] Feature file successfully saved to: ${featurePath}`);

  return {
    ticketKey,
    summary: ticket.summary,
    featurePath,
    gherkinContent,
  };
}

module.exports = {
  buildGherkinMessages,
  buildOllamaMessages,
  cleanGherkinContent,
  createAzureClient,
  formatErrorForCli,
  generateAndSaveFeature,
  generateGherkin,
  generateMockGherkin,
  generateGherkinWithOllama,
  getAzureConfig,
  getLlmProvider,
  getOllamaConfig,
  validateAzureConfig,
  validateGherkinContent,
  validateGherkinStructure,
};

if (require.main === module) {
  const args = process.argv.slice(2);
  const provider = parseProviderArg(args);
  const ticketKey = args.find((arg) => !arg.startsWith('--')) || 'SCRUM-1';

  generateAndSaveFeature(ticketKey, './features', { provider })
    .then((result) => {
      console.log('\n--- Generated Gherkin (.feature) ---\n');
      console.log(result.gherkinContent);
    })
    .catch((err) => {
      console.error(formatErrorForCli('Error generating Gherkin', err, provider));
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

function formatErrorForCli(label, err, provider = getOptionalEnv('LLM_PROVIDER') || 'azure') {
  const lines = [`${label}: ${err.message}`];

  if (err.status) lines.push(`HTTP status: ${err.status}`);
  if (err.code) lines.push(`Error code: ${err.code}`);
  if (err.type) lines.push(`Error type: ${err.type}`);
  if (err.cause?.message) lines.push(`Cause: ${err.cause.message}`);
  if (err.cause?.code) lines.push(`Cause code: ${err.cause.code}`);

  try {
    if (provider === 'ollama') {
      const config = getOllamaConfig();
      lines.push(`Ollama base URL: ${config.baseUrl}`);
      lines.push(`Ollama model: ${config.model}`);
    } else {
      const endpoint = getOptionalEnv('AZURE_OPENAI_ENDPOINT');
      const deployment = getOptionalEnv('AZURE_OPENAI_DEPLOYMENT_NAME');
      const apiVersion = getOptionalEnv('AZURE_OPENAI_API_VERSION') || DEFAULT_AZURE_API_VERSION;

      if (endpoint) {
        const host = new URL(endpoint).host;
        lines.push(`Azure endpoint host: ${host}`);
      }
      if (deployment) lines.push(`Azure deployment: ${deployment}`);
      lines.push(`Azure API version: ${apiVersion}`);
    }
  } catch {
    // The original error already explains invalid endpoint formatting.
  }

  return lines.join('\n');
}
