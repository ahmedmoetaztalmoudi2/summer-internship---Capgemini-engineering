# Jira AI Test Generator (Capgemini Engineering Internship)

Automated end-to-end testing pipeline converting Jira User Stories into Gherkin BDD scenarios using Azure OpenAI & local Ollama fallback, and converting Gherkin scenarios into TypeScript Playwright test scripts for execution & Xray management.

## 🚀 Pipeline Architecture

1. **Jira REST API v3**: Fetch user story title, summary, and ADF description.
2. **ADF Converter**: Transform Atlassian Document Format JSON into structured Markdown.
3. **LLM #1 (Gherkin Generator)**: Extract business rules and generate standardized BDD Gherkin (`.feature`) files.
4. **LLM #2 (Playwright Code Gen)**: Convert Gherkin scenarios into TypeScript Playwright test scripts (`.spec.ts`).
5. **Xray Integration**: Synchronize Gherkin features & execution results into Jira Xray.

---

## 🛠️ Environment Configuration (`.env`)

Add the following credentials to `.env`:

```env
# Jira API Credentials
JIRA_DOMAIN=your_domain
JIRA_EMAIL=your_email@domain.com
JIRA_API_TOKEN=your_jira_api_token

# Azure OpenAI Credentials (LLM #1 & LLM #2)
AZURE_OPENAI_ENDPOINT=https://<your-real-resource-name>.openai.azure.com/
AZURE_OPENAI_API_KEY=<your-azure-openai-api-key>
AZURE_OPENAI_DEPLOYMENT_NAME=<your-real-deployment-name-e.g.-gpt-4o>
AZURE_OPENAI_API_VERSION=2024-02-01

# Optional free local LLM fallback while Azure quota is pending
LLM_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
```

---

## 🏃 Usage Commands

### 1. Fetch Jira Ticket
```bash
npm run fetch:jira              # Fetch all tickets
npm run fetch:jira SCRUM-1      # Fetch specific ticket
```

### 2. Convert Jira ADF Description to Text (Step 2)
```bash
npm run test:adf                 # Verify the converter with local sample ADF
npm run convert:adf adf.json      # Convert an ADF JSON file to Markdown/plain text
```

### 3. Generate Gherkin Scenarios via LLM #1 (Step 3)
```bash
npm run test:gherkin            # Verify prompt/output handling without calling Azure
npm run test:azure              # Verify Azure OpenAI credentials and deployment only
npm run test:ollama             # Verify local Ollama model only
npm run generate:gherkin:mock   # Generate a local mock .feature file while Azure quota is blocked
npm run generate:gherkin:ollama # Generate a real local-LLM .feature file with Ollama
npm run generate:gherkin        # Default ticket (SCRUM-1), calls Jira + Azure OpenAI
```

### 4. Generate Playwright Test Scripts via LLM #2 (Step 4)
```bash
npm run test:playwright-gen     # Run unit tests for Playwright code generator
npm run generate:playwright:mock   SCRUM-1   # Generate mock Playwright .spec.ts
npm run generate:playwright:ollama SCRUM-1   # Generate real Playwright .spec.ts with Ollama
npm run generate:playwright        SCRUM-1   # Generate Playwright .spec.ts with Azure OpenAI
```

### 5. Run Full Pipeline (Jira -> ADF text -> LLM #1 Gherkin -> LLM #2 Playwright)
```bash
npm run pipeline                # Process all project tickets
npm run pipeline SCRUM-1        # Process single ticket
npm run pipeline:mock SCRUM-1   # Process single ticket with local mock code generation
npm run pipeline:ollama SCRUM-1 # Process single ticket with local Ollama code generation
```

---

## 📁 Project Structure

- `adf-to-text.js`: Converts Jira ADF JSON nodes to readable Markdown/plain text and exposes a local CLI.
- `adf-to-text.test.js`: Local Step 2 verification script for representative Jira ADF content.
- `azure-openai-test.js`: Azure-only connectivity test for endpoint, deployment, API key, and API version.
- `ollama-test.js`: Local Ollama connectivity test for the free LLM fallback.
- `jira-fetcher.js`: Fetches Jira issues and formats ADF fields.
- `gherkin-generator.js`: LLM #1 module generating `.feature` files.
- `gherkin-generator.test.js`: Unit tests for LLM #1 Gherkin generator.
- `playwright-generator.js`: LLM #2 module generating TypeScript `.spec.ts` test scripts.
- `playwright-generator.test.js`: Unit tests for LLM #2 Playwright generator.
- `playwright.config.ts`: Configuration file for Playwright test runner with JUnit XML & JSON reporting for Xray.
- `pipeline.js`: Full orchestrator running Jira retrieval -> ADF parse -> LLM #1 Gherkin -> LLM #2 Playwright output.
- `features/`: Output directory storing generated `.feature` files.
- `tests/`: Output directory storing generated `.spec.ts` files.

