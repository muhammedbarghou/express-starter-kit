# A better-looking `create` command: Design

Date: 2026-12-13
Status: approved by Muhammed

## Intent

A beginner's first minute with the kit should feel polished. `create` gets a framed welcome, one accent color and live progress, in the spirit of Claude Code, instead of bare questions followed by raw npm output. Ships as 2.1.0.

## What the user sees

```
╭──────────────────────────────────────────╮
│ ✻ express-beginner-starter  v2.1.0       │
│   Let's create your Express project.     │
╰──────────────────────────────────────────╯

❯ Project name  my-api
❯ Database      PostgreSQL
❯ JWT auth      Yes
❯ Tests         Yes
❯ Git           Yes
❯ Install       Yes

● Created 24 files
● Installed dependencies (12s)
✻ Creating the first commit…

╭─ Next steps ─────────────────────────────╮
│ cd my-api                                │
│ npm run dev                              │
│                                          │
│ Start PostgreSQL first: see README.md    │
╰──────────────────────────────────────────╯
```

- Accent: green. Secondary text: gray. Not Claude's orange, so the kit has its own identity.
- A step shows an animated `✻` while it runs, then a `●`: green for done, yellow for a warning, red for a failure.
- npm's output is hidden while it runs and printed in full if the install fails.
- No animation when the output is not a terminal. `NO_COLOR` is respected.

## Constraints

- No new dependencies: Inquirer themes for the prompts, `styleText` for colors.
- Flags, defaults, exit codes, the fixed error messages and the generated projects don't change.

## Approaches

1. **Theme the current prompts and add a small spinner and box (chosen).** No new dependency, and full control of the look.
2. **Clack.** A nice look built in, but it replaces the prompt library and looks like Clack.
3. **Ink.** Closest to Claude Code, but React is a lot of weight for six questions and slows down `npx`.

## Left to the builder

Spinner frames and speed, box width, and the exact wording of the steps.
