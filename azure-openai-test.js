require('dotenv').config({ quiet: true });
const { createAzureClient, formatErrorForCli, getAzureConfig } = require('./gherkin-generator');

async function testAzureOpenAI() {
  const config = getAzureConfig();
  const client = createAzureClient(config);

  console.log('Testing Azure OpenAI connection...');
  console.log(`Endpoint: ${new URL(config.endpoint).host}`);
  console.log(`Deployment: ${config.deployment}`);
  console.log(`API version: ${config.apiVersion}`);

  const response = await client.chat.completions.create({
    model: config.deployment,
    messages: [
      {
        role: 'user',
        content: 'Reply with exactly: Azure OpenAI OK',
      },
    ],
    temperature: 0,
    max_tokens: 20,
  });

  const content = response.choices[0]?.message?.content?.trim();
  console.log(`Response: ${content}`);
  console.log('Azure OpenAI connection test passed.');
}

if (require.main === module) {
  testAzureOpenAI().catch((err) => {
    console.error(formatErrorForCli('Azure OpenAI connection test failed', err));
    process.exit(1);
  });
}

module.exports = { testAzureOpenAI };
