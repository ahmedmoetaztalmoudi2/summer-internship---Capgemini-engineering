require('dotenv').config({ quiet: true });
const { execSync } = require('child_process');
const { getAllTickets } = require('./jira-fetcher');
const { generateAndSaveFeature } = require('./gherkin-generator');
const { generateAndSavePlaywrightSpec } = require('./playwright-generator');
const { syncXrayResults } = require('./xray-integrator');

/**
 * Runs the end-to-end pipeline automatically for a single Jira ticket or all tickets in project.
 *
 * Steps performed automatically:
 * 1. Fetch Jira Ticket & convert ADF description to text
 * 2. LLM #1: Generate Gherkin .feature file
 * 3. LLM #2: Generate Playwright TypeScript .spec.ts code
 * 4. Test Runner: Execute Playwright test suite against target site
 * 5. Xray Integrator: Sync results & post 🟢 PASSED / 🔴 FAILED Quality Badge to Jira
 *
 * @param {string} [ticketKey] - Optional Jira ticket key (e.g. 'SCRUM-1')
 * @param {object} [options]
 */
async function runPipeline(ticketKey, options = {}) {
  const provider = options.provider || process.env.LLM_PROVIDER || 'azure';
  const executeTests = options.runTests !== false;

  console.log('====================================================');
  console.log('   Jira AI Test Generator - Full Auto Pipeline     ');
  console.log('====================================================\n');
  console.log(`LLM provider: ${provider}\n`);

  if (ticketKey) {
    await processSingleTicket(ticketKey, provider, executeTests);
    return;
  }

  console.log('Fetching all project tickets from Jira...');
  const tickets = await getAllTickets();
  console.log(`Found ${tickets.length} tickets to process.\n`);

  for (const ticket of tickets) {
    try {
      console.log(`---> Processing ticket: ${ticket.key} - ${ticket.summary}`);
      await processSingleTicket(ticket.key, provider, executeTests);
    } catch (err) {
      console.error(`[ERROR] Failed to process ${ticket.key}: ${err.message}\n`);
    }
  }

  console.log('====================================================');
  console.log('   Full pipeline execution completed successfully!  ');
  console.log('====================================================');
}

async function processSingleTicket(ticketKey, provider, executeTests = true) {
  console.log(`\n====================================================`);
  console.log(`Processing Ticket: ${ticketKey}`);
  console.log(`====================================================`);

  // Step 1 & 2: Fetch Jira & LLM #1 Gherkin
  const gherkinResult = await generateAndSaveFeature(ticketKey, './features', { provider });
  console.log(`[Step 3 - LLM #1 OK] Saved Gherkin feature: ${gherkinResult.featurePath}`);

  // Step 3: LLM #2 Playwright Code Generator
  const specResult = await generateAndSavePlaywrightSpec(ticketKey, './features', './tests', { provider });
  console.log(`[Step 4 - LLM #2 OK] Saved Playwright spec: ${specResult.specPath}`);

  if (executeTests) {
    // Step 4: Run Playwright test runner
    console.log(`\n[Step 5 - Test Runner] Executing Playwright test: tests/${ticketKey}.spec.ts...`);
    try {
      execSync(`npx playwright test tests/${ticketKey}.spec.ts`, { stdio: 'inherit' });
      console.log(`[Step 5 - Test Runner OK] Playwright tests passed for ${ticketKey}.`);
    } catch {
      console.log(`[Step 5 - Test Runner Note] Playwright tests completed with failing assertions for ${ticketKey}.`);
    }

    // Step 5: Xray Sync & Jira Live Quality Badge
    console.log(`\n[Step 6 - Xray Sync] Syncing execution results to Jira...`);
    try {
      await syncXrayResults(ticketKey);
      console.log(`[Step 6 - Xray Sync OK] Quality badge posted to Jira for ${ticketKey}.\n`);
    } catch (err) {
      console.error(`[Step 6 - Xray Sync Error] Could not post comment to Jira: ${err.message}\n`);
    }
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const provider = parseProviderArg(args);
  const ticketKey = args.find((arg) => !arg.startsWith('--'));

  runPipeline(ticketKey, { provider }).catch((err) => {
    console.error('Fatal error in pipeline:', err);
    process.exit(1);
  });
}

module.exports = { runPipeline };

function parseProviderArg(args) {
  if (args.includes('--mock')) return 'mock';
  if (args.includes('--ollama')) return 'ollama';

  const providerArg = args.find((arg) => arg.startsWith('--provider='));
  if (providerArg) return providerArg.split('=')[1];

  return undefined;
}
