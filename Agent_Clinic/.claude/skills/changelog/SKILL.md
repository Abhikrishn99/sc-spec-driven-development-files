---
name: changelog
description: Maintains CHANGELOG.md in the AgentClinic project root from git commit history scoped to the Agent_Clinic/ subtree. Use when the user invokes /changelog, asks to "update the changelog", or wants to record what changed before merging a branch. Creates the file from scratch if it doesn't exist (all commits grouped by date, newest first); otherwise adds commits whose (date, subject) pair is not already recorded, preserving any manual edits to existing bullets.
---

# Changelog Skill

Keeps `CHANGELOG.md` in sync with the git history of the `Agent_Clinic/` subtree. Invoked **manually before merging** — this is how we record what a branch did in human language, so the merge commit is not the only story.

## Workflow

Run the generator from the `Agent_Clinic/` directory:

```
node .claude/skills/changelog/scripts/changelog.mjs
```

### What it does

- **No `CHANGELOG.md`** — reads the full git history that touched `Agent_Clinic/`, groups commits by their commit-date in UTC, writes the file with the newest date first.
- **`CHANGELOG.md` present** — walks each commit from the git history and adds any whose `(date, subject)` pair is not already in the file. Entirely new dates get a new `## YYYY-MM-DD` section in the correct (sorted) position; dates already present get the new bullets prepended to their section (newest first). Existing bullets are **never touched** — manual edits survive.
- **Nothing new** — prints `already up to date` and exits 0 without modifying the file.

### After running

Skim the diff, rewrite any bullet whose commit subject reads as internal jargon (bulletpoint wording is user-facing in the CHANGELOG), stage `CHANGELOG.md`, commit, then merge.

## Format

```markdown
# Changelog

## 2026-12-20

- Responsive design across specs and the home page
- Vitest as the validation framework; new data-layer suite
- Mark Phase 0 complete on the roadmap
- Phase 0 — walking skeleton
```

- One `# Changelog` title at the top of the file.
- Date headings as `## YYYY-MM-DD`, newest first.
- One bullet per commit — the commit subject as-is, uncut. Merge commits are included; their `Merge ...` subject tells the story of the branch landing.

## Notes

- Scoped to the `Agent_Clinic/` subtree, so unrelated sibling-lesson commits in the surrounding repo do not pollute the log.
- Scope is `Agent_Clinic/`, which is always the project root; run the script from there.
- Re-running when nothing is new is a no-op — the script exits 0 without writing.
- Requires Node.js (already a project dependency); no extra install.
