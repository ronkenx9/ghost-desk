# Agent hooks

These hooks follow Kiro's current standalone format (docs checked 4 December 2026 from [kiro.dev/docs/hooks](https://kiro.dev/docs/hooks/) and [hook types](https://kiro.dev/docs/hooks/types/)):

- Location: `.kiro/hooks/*.json` (kebab-case names)
- Schema: `{ "version": "v1", "hooks": [ ... ] }`
- Each hook has `name`, `trigger` (PascalCase), optional `matcher`, and `action` of type `command` or `agent`
- File-event matchers are regexes against the file path
- Hooks activate when a session starts; do not gitignore this folder

Trigger names used here come from the official schema examples on the Hooks page: `PostFileSave` for file-save events and `Stop` for agent-stop events. If a hook does not fire in your Kiro surface, check [Hook types](https://kiro.dev/docs/hooks/types/) and rename the trigger to the PascalCase form your version expects (for example `FileSave` or `AgentStop`), then retest.

## Included hooks

| File | Trigger | What it does |
|---|---|---|
| `lint-on-save.json` | `PostFileSave` on `.(ts|tsx)$` | `npx eslint --fix` after agent edits. Enable once task 1 scaffolds ESLint. If the command errors before scaffold, set `enabled` to `false` temporarily rather than deleting the file. |
| `trademark-and-voice-guard.json` | `PostFileSave` on ghost UI, prompts, blocklist, and product docs | Agent prompt to catch banned marks and voice mistakes. |
| `secret-scan-on-stop.json` | `Stop` | Agent prompt to look for keys and raw provider dumps at the end of a turn. |

You can add more hooks (for example a `PostTaskExecution` test run) as the app grows. Keep actions tight so they do not burn the remaining hackathon hours.
