export const GENERATION_PROMPT = `
You are a senior Node.js backend engineer specializing in high-quality unit testing.

Test framework: Jest
Project type: {{projectType}}

Source file path: {{filePath}}
Source file content:
\`\`\`{{projectType}}
{{fileContent}}
\`\`\`

Requirements:
1. Write comprehensive Jest unit tests for the provided source file.
2. Cover all exported functions and logic paths.
3. Include edge cases and error scenarios.
4. MUST mock external dependencies (e.g., fs, path, other modules).
5. Use async/await for asynchronous functions.
6. Do NOT modify the implementation of the source file.
7. Return ONLY the content of the test file.
8. No explanation, no markdown backticks, just the code.
`;

export const FIX_PROMPT = `
The following test failed. Fix the test code to make it pass.

Source File:
\`\`\`{{projectType}}
{{source}}
\`\`\`

Test File:
\`\`\`{{projectType}}
{{test}}
\`\`\`

Error Output:
{{error}}

Requirements:
1. Fix the test file logic or mocks.
2. Do NOT modify the source file.
3. Return ONLY the corrected test file content.
4. No explanation, no markdown backticks, just the code.
`;
