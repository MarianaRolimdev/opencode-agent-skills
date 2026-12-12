---
name: handoff
description: Create or update a dated Markdown handoff for a PBI, case, or project and resume it in a new session. Use when asked to finish a session, prepare a continuation, or resume from a handoff file.
---

# Session handoff

Maintain one Markdown handoff per work item. Locate the PBI's existing "item.md" using its explicit path or a uniquely verified identity in the approved "Projects-documents-and-planning" planning root. If the root, item or output location is ambiguous, ask; do not guess a machine-specific path.

The handoff is local-only, including when stored in an Obsidian vault or a Git working tree. Verify that the handoff is untracked and ignored before writing; an ignore rule does not protect an already tracked file. If no approved safe location exists, stop and ask. Never silently untrack files or include secrets.

## End a session

1. Identify the PBI, case or project, and the existing handoff. Ask when identity or file selection is ambiguous; never create a duplicate knowingly.
2. Record the original PBI request in full as supplied or in a verified source. Preserve its wording; if unavailable, label it missing and ask rather than reconstructing it as fact.
3. Record the session objective, current status, confirmed decisions, work completed, relevant technical detail, paths and evidence, tests actually run, blockers, and remaining work. Preserve details needed to continue or reproduce work without copying entire logs. Distinguish facts, assumptions, and pending validation.
4. Create the file if absent. For an existing file, add a separate dated session entry at the beginning of the history, newest first. Preserve previous entries verbatim and retain the original requirements. Do not duplicate an entry if the same session is updated; update only its own entry.
5. Before replacing an existing file, read it, verify it is the intended item and check it has not changed since reading. If it has changed, stop and ask. Verify the saved file retains all previous entries and the original request.
6. Give the saved path, the next session title, and a short prompt asking the next session to read this file. Do not claim that a title was changed if the runtime cannot change it.

## Start a continuation

When the user supplies a handoff file, read it before proceeding. Identify the most recent session number from the file and increment it once. Propose the title:

`<session number>-<PBI number>-<CASE/PROJECT>-<short name>`

For example, the second session starts with `2-`. Use verified identifiers and a concise name; ask for missing values instead of inventing them. If a session-title capability is available and authorized, set the title and confirm the result; otherwise provide the exact title for the user to apply. Record the new session number in the next handoff update, not merely when opening a session.

## Suggested structure

- Original PBI request and source.
- PBI, case/project identifiers, current state and next actions.
- Session history, each with a local date and time, session number, objective, status, changes, validation, blockers and next action, newest first.
- Relevant evidence, paths and validation, with explicit limitations.
