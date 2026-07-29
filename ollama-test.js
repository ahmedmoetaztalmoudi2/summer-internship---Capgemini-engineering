require('dotenv').config({ quiet: true });
const { cleanGherkinContent, getOllamaConfig, validateGherkinContent } = require('./gherkin-generator');
const fetch = require('node-fetch');

async function testOllama() {
  const config = getOllamaConfig();

  console.log('Testing local Ollama connection...');
  console.log(`Base URL: ${config.baseUrl}`);
  console.log(`Model: ${config.model}`);

  const response = await fetch(`${config.baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.model,
      stream: false,
      messages: [
        {
          role: 'user',
          content: [
            'Generate a tiny valid Gherkin feature.',
            'Output raw Gherkin only.',
            'Use this exact feature name: Ollama health check',
          ].join('\n'),
        },
      ],
      options: {
        temperature: 0,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Ollama error: ${response.status} ${response.statusText} - ${body}`);
  }

  const data = await response.json();
  const content = cleanGherkinContent(data.message?.content || data.response || '');
  validateGherkinContent(content);

  console.log('Ollama connection test passed.');
  console.log(content);
}

if (require.main === module) {
  testOllama().catch((err) => {
    console.error(`Ollama connection test failed: ${err.message}`);
    console.error('Make sure Ollama is installed, running, and the model is pulled.');
    process.exit(1);
  });
}

module.exports = { testOllama };
