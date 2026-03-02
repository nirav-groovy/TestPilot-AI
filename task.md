# Autonomous Test Coverage Expansion Agent

## Vision

Build a CLI-based autonomous SDK that:

* Scans a Node.js project
* Detects low or zero coverage files
* Generates high-quality unit tests
* Runs tests
* Fixes failures iteratively
* Improves coverage autonomously
* Outputs measurable coverage delta
* Optionally creates PR

This is a THINK → DECIDE → ACT loop system.

---

# 1. Project Scope (MVP Definition)

## In Scope (Must Have)

* Node.js projects (JS + TS)
* Jest support (primary framework)
* Coverage detection
* Identify uncovered files
* LLM-based test generation
* Auto test execution
* Failure analysis loop (max 3 retries)
* Coverage delta report
* CLI interface
* Installable via npm

## Out of Scope (Cut These)

* UI dashboard
* Multi-framework support (Vitest/Mocha)
* E2E tests
* Browser automation
* Large file intelligent chunking
* Code refactoring of source
* AI rewriting production code

---

# 2. Final Deliverable

CLI Tool:

```bash
npx auto-test-agent
```

Installable:

```bash
npm install -D auto-test-agent
```

Optional flags:

```bash
npx auto-test-agent --threshold=50 --max-files=10 --dry-run
```

---

# 3. Architecture Overview

```
User Project
   ↓
Scanner
   ↓
Coverage Analyzer
   ↓
Target Selector
   ↓
LLM Test Generator
   ↓
Test Runner
   ↓
Failure Analyzer
   ↓
Self-Healing Loop
   ↓
Reporter
```

---

# 4. Project Structure

```
auto-test-agent/
│
├── bin/
│   └── cli.ts
│
├── core/
│   ├── scanner.ts
│   ├── coverage.ts
│   ├── selector.ts
│   ├── generator.ts
│   ├── runner.ts
│   ├── fixer.ts
│   └── reporter.ts
│
├── prompts/
│   └── testPrompt.ts
│
├── utils/
│   ├── fs.ts
│   ├── logger.ts
│   └── exec.ts
│
├── types/
│   └── index.ts
│
├── package.json
├── tsconfig.json
└── README.md
```

---

# 5. Core Functional Modules

---

## 5.1 Scanner Module

### Responsibilities

* Detect project root
* Detect:

  * TypeScript or JavaScript
  * Jest presence
* Ignore:

  * node_modules
  * dist
  * build
  * coverage

### Output

```ts
{
  projectType: "ts" | "js",
  hasJest: boolean,
  sourceFiles: string[]
}
```

---

## 5.2 Coverage Analyzer

### Responsibilities

* Run:

  ```
  npx jest --coverage --coverageReporters=json-summary
  ```
* Parse:

  ```
  coverage/coverage-summary.json
  ```

### Extract

* Global coverage %
* Per-file coverage %
* Files with:

  * 0% coverage
  * Coverage < threshold

### Output

```ts
{
  globalCoverage: number,
  uncoveredFiles: string[],
  lowCoverageFiles: string[]
}
```

---

## 5.3 Target Selector

### Strategy

Prioritize:

1. Files with 0% coverage
2. Service layer files
3. Utility modules
4. Exclude:

   * index.ts
   * types.ts
   * config files

### Configurable Limits

* Max files to process
* Max file size (e.g., 600 lines)

---

## 5.4 LLM Test Generator

### Responsibilities

* Read file content
* Extract exported functions
* Build structured prompt
* Generate Jest test file

### Strict Rules

* DO NOT modify source file
* MUST mock external dependencies
* MUST handle async functions
* MUST include error scenarios

---

## 5.5 Test Runner

Use `execa` to run:

```bash
npx jest
```

Capture:

* stdout
* stderr
* exit code

Return:

```ts
{
  success: boolean,
  errors: string
}
```

---

## 5.6 Failure Fixer Loop

### Logic

```
attempts = 0
while (testFails && attempts < 3):
   send error + source + test to LLM
   regenerate corrected test
   rerun tests
   attempts++
```

### Guardrails

* Max 3 attempts per file
* If still failing → mark as skipped

---

## 5.7 Reporter

Generate:

```
Before Coverage: 34%
After Coverage: 61%
Files Processed: 8
Tests Generated: 27
Failures Fixed: 5
Skipped: 2
```

Save:

* report.json
* report.md

---

# 6. CLI Specification

### Basic Usage

```
auto-test-agent
```

### Options

| Flag        | Description                    |
| ----------- | ------------------------------ |
| --threshold | Minimum coverage %             |
| --max-files | Limit file processing          |
| --dry-run   | Generate tests without running |
| --verbose   | Detailed logs                  |

---

# 7. LLM Prompt Strategy

## Generation Prompt Template

```
You are a senior Node.js backend engineer.

Test framework: Jest
Project type: {{ts/js}}

Source file:
{{fileContent}}

Requirements:
1. Write comprehensive Jest unit tests.
2. Cover all exported functions.
3. Include edge cases.
4. Include error cases.
5. Mock external dependencies.
6. Do NOT modify implementation.
7. Return ONLY test file content.
```

---

## Fix Prompt Template

```
The following test failed.

Source:
{{source}}

Test:
{{test}}

Error:
{{error}}

Fix the test file only.
Return corrected test file.
Do NOT modify source.
```

---

# 8. Required Environment

Minimum Requirements:

* Node.js 18+
* npm
* Git
* LLM API key
* Jest installed OR auto-install if missing

Optional:

* Docker (for isolation)

---

# 9. Installation Strategy

In package.json:

```json
"bin": {
  "auto-test-agent": "./dist/bin/cli.js"
}
```

Build:

```
tsc
```

Publish:

```
npm publish
```

---

# 10. Security Precautions

* Never send:

  * .env contents
  * Secrets
  * Private keys
* Ignore config files
* Mask tokens from prompts
* Limit file size sent to LLM
* Redact known sensitive patterns

---

# 11. Risk Areas

| Risk                           | Mitigation                 |
| ------------------------------ | -------------------------- |
| LLM hallucinated imports       | Validate imports exist     |
| Async test failures            | Always wrap in async/await |
| External API calls             | Force mocking              |
| Large files exceed token limit | Skip > 600 lines           |
| Complex circular dependencies  | Skip                       |

---

# 12. Performance Constraints

* Max 10 files per run (MVP)
* Max 3 retries per file
* Timeout per test run (30s)
* Avoid parallel LLM calls initially

---

# 13. Demo Strategy

Before demo:

1. Clone sample repo with 20–40% coverage
2. Show baseline coverage
3. Run:

   ```
   npx auto-test-agent
   ```
4. Show:

   * Tests generated
   * Coverage jump
   * Failure auto-fix
   * Final report

Highlight:

“Coverage increased autonomously without human intervention.”

---

# 14. 10-Hour Execution Plan

## Hour 1–2

Project setup + CLI + scanner

## Hour 3–4

Coverage analyzer + selector

## Hour 5–6

LLM integration + test generator

## Hour 7

Test runner + fix loop

## Hour 8

Reporter + logging

## Hour 9

Edge case handling + guardrails

## Hour 10

Demo prep + documentation

---

# 15. Success Criteria

* CLI runs successfully
* Generates at least 5 working test files
* Coverage increases by minimum 20%
* At least one failed test auto-fixed
* Clean final report output

---

# 16. Strategic Positioning for Hackathon

Pitch as:

> "An autonomous engineering agent that increases test coverage without human intervention, reducing technical debt and accelerating development velocity."

Focus on:

* Measurable improvement
* Autonomous decision loop
* Practical real-world utility
* Installable SDK model
