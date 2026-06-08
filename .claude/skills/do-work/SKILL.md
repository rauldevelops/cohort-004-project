---
name: do-work
description: Execute a complete development workflow — plan, implement, verify, and commit. Use when the user asks to build a feature, fix a bug, or do any coding task that should follow a structured plan-implement-verify-commit cycle.
argument-hint: "Describe the work to be done"
---

# Do Work

Follow this workflow for every piece of work. Do not skip steps.

## 1. Plan

- Explore the codebase to understand relevant files, patterns, and conventions.
- Break the work into concrete, ordered tasks using TaskCreate.
- Present the plan to the user and get confirmation before proceeding.

## 2. Implement

- Work through each task, marking them in_progress and completed as you go.
- Follow existing patterns and conventions in the codebase.
- Keep changes minimal and focused — do not refactor unrelated code.

## 3. Verify

After implementation, run both checks and fix any issues before moving on:

```bash
pnpm typecheck
pnpm run test
```

- If either fails, fix the issues and re-run until both pass.
- Do not move to the commit step with failing checks.

## 4. Commit

- Stage only the files relevant to this work.
- Write a clear commit message summarizing the change.
- Follow the repository's existing commit message conventions.
