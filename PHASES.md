# Implementation Roadmap: Autonomous Test Coverage Expansion Agent

This document breaks down the `task.md` into actionable phases. Each phase concludes with a measurable checkpoint to ensure the system is stable before moving to the next layer of complexity.

---

## Phase 1: Foundation & CLI Scaffolding
**Goal:** Set up the project structure and a working CLI entry point.

*   [ ] **Project Init:** Initialize TypeScript project, `tsconfig.json`, and `package.json`.
*   [ ] **Directory Structure:** Create `bin/`, `core/`, `prompts/`, `utils/`, and `types/`.
*   [ ] **CLI Base:** Implement basic command-line argument parsing (e.g., using `commander` or `yargs`).
*   [ ] **Utilities:** Set up logger, file system helpers, and shell execution (`execa`) wrappers.

**🏁 Checkpoint:** Running `npx ts-node bin/cli.ts --version` returns a version number.

---

## Phase 2: Discovery & Analysis (The "Scanner")
**Goal:** Enable the agent to understand the environment it is running in.

*   [ ] **Scanner Module:** Detect if the project is JS/TS and verify Jest is installed.
*   [ ] **Coverage Analyzer:** 
    *   Trigger `jest --coverage --coverageReporters=json-summary`.
    *   Parse `coverage/coverage-summary.json`.
*   [ ] **Target Selector:** Identify files with 0% coverage or below the threshold, excluding boilerplate (index, types, configs).

**🏁 Checkpoint:** The CLI prints a list of "High Priority Targets" found in the current project.

---

## Phase 3: LLM Integration & Generation (The "Think")
**Goal:** Connect to the LLM and generate the first set of test files.

*   [ ] **LLM Client:** Set up OpenAI/Anthropic SDK integration.
*   [ ] **Prompt Engineering:** Implement the `Generation Prompt Template` in `prompts/testPrompt.ts`.
*   [ ] **Generator Module:** 
    *   Read source file content.
    *   Call LLM to generate test code.
    *   Write the `.test.ts` or `.spec.js` file to the file system.

**🏁 Checkpoint:** Running the agent in `--dry-run` mode creates a valid-looking Jest test file for a simple utility without executing it.

---

## Phase 4: Execution & Self-Healing (The "Act & Fix")
**Goal:** Run the generated tests and autonomously fix failures.

*   [ ] **Test Runner:** Execute Jest specifically for the newly generated test file.
*   [ ] **Failure Analyzer:** Capture stderr and identify the specific reason for failure.
*   [ ] **Fixer Loop:** 
    *   Implement the 3-retry logic.
    *   Pass the error + source + failed test back to the LLM with the `Fix Prompt Template`.
    *   Overwrite and re-run.

**🏁 Checkpoint:** The agent successfully generates a test, detects a failure (e.g., a missing mock), fixes it, and ends with a passing state.

---

## Phase 5: Reporting & UX Polish
**Goal:** Provide clear feedback and configuration options to the user.

*   [ ] **Reporter Module:** Calculate "Before vs. After" coverage metrics.
*   [ ] **Output Generation:** Save `report.json` and a user-friendly `report.md`.
*   [ ] **CLI Flags:** Finalize support for `--threshold`, `--max-files`, and `--verbose`.
*   [ ] **Spinner/Progress:** Add visual progress indicators (e.g., `ora`) for long-running LLM/Test tasks.

**🏁 Checkpoint:** After a run, the terminal displays a summary table: "Files Processed: X, Tests Fixed: Y, Coverage Increase: Z%".

---

## Phase 6: Hardening & Distribution
**Goal:** Ensure security, performance, and ease of installation.

*   [ ] **Guardrails:** Implement file size limits (>600 lines skip) and sensitive data masking.
*   [ ] **Error Handling:** Graceful exits if LLM API is down or project is not a Node project.
*   [ ] **Packaging:** Configure `bin` in `package.json` and test `npm link` behavior.
*   [ ] **Documentation:** Finalize `README.md` with usage examples and security notes.

**🏁 Checkpoint:** `npm install -g .` followed by `auto-test-agent` works perfectly on a separate "dummy" project repo.
