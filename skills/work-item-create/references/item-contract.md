# Local item contract

## Finding items

An explicit item path takes precedence. Otherwise resolve a short request such as
"User Story 27" from the current implementation project and a configured planning
root. Consult applicable project instructions first, then the local knowledge sources
reference appended to the deployed entrypoint, with source name `Work-item planning`.
That content root is the parent of the project planning folders. If no locator is
available, ask for the root once; do not assume this workstation's directory layout.

Use an explicit project-to-planning-folder mapping when present; that directory
defines the search boundary even outside the default planning root. Otherwise obtain
the current repository root with `git rev-parse --show-toplevel`. Check for a linked
worktree by comparing `git rev-parse --absolute-git-dir` with
`git rev-parse --path-format=absolute --git-common-dir`. If different, identify the
main working tree through `git worktree list --porcelain` and use its folder name
for project identity, retaining the current worktree as the implementation location.
Do not assume the common Git directory's parent is the main tree: Git directories
can be stored separately. If the reported main path equals the common Git directory,
treat the main tree as unidentified. If main and current names match different planning projects,
or no main non-bare tree can be identified, ask unless an explicit mapping resolves it.
Match the resulting project name to one immediate child of the planning root,
case-insensitively. In a monorepo or multi-project workspace, use project instructions
or workspace evidence to resolve the project; if no unique match exists, ask.
Outside Git, use an unambiguous current project folder or ask. Do not infer the
implementation repository in reverse from a planning folder's name.

Within that project's planning folder, list folder names first. Look for Stories
among immediate children unless project instructions define feature containers.
The `PBIs/` or `Tasks/` container establishes its direct children's type even when
their names contain only a numeric ID and title. Match the requested
type and complete numeric ID, ignoring leading zeros and case: `User Story 27`,
`US27`, `US 027` and `US0027 - Title` refer to the same Story; 27 must not match 127
or 270. Recognize PBI and Task prefixes similarly. Match an explicit title exactly
after normalizing whitespace/case; partial titles only identify candidates.
Search nested PBIs/Tasks as needed, scoped to the matched project and parent when
supplied. Child IDs can repeat under different parents: ask on multiple matches.
Distinguish local IDs from recorded Azure DevOps IDs. For an unqualified PBI number,
check both folder/local IDs and the `Azure DevOps ID:` fields in candidate item records
within the selected project/parent, even when a folder number matches. If the two
namespaces identify different items, ask which was intended. Explicit "local ID" or
"Azure DevOps ID" restricts lookup to that namespace. Never require folder renaming
to find a recorded tracker ID. Apply the same distinction to other mapped item types.
For Stories, also check the separate `Story number:` field. An unqualified Story
number must be checked against all three namespaces: folder/local ID, confirmed
Story number and Azure DevOps ID, even when one already matches. If they identify
different records, ask which was intended. Explicit "Story number" restricts lookup
to that field, just as explicit local or Azure DevOps ID restricts its namespace.
Pending/unknown values are not identifiers. Apply these rules to creation duplicate
checks as well as lookup; preserve local IDs and folder names.
Read candidate `item.md` metadata when filenames and containers do not establish
type, ID or the requested full title; folder titles may be shortened. For title-only
requests, candidate metadata may be searched within the selected project/parent.
Do not scan other projects or source-document contents just to locate a named item.

Report the resolved project and item path, then continue without reconfirmation
only for a unique type+ID or exact-title match consistent with every supplied identifier
and title. Partial-title matches require confirmation even when only one candidate
exists; conflicting IDs/titles also require clarification. If missing or ambiguous,
show relevant candidates and
ask for the missing distinction; never choose the first result or create a duplicate.
Only create a new item when requested. During automatic discovery, resolve actual
paths within the selected search boundary; do not follow links outside it. An explicit
item path can be outside that boundary and still takes precedence; Git safeguards apply.

## Item structure and status

Each item has a folder containing `item.md` and exactly one empty status marker:
`STATUS.todo`, `STATUS.in-progress`, `STATUS.blocked`, or `STATUS.done`.
Discover status by listing filenames; read item documents only for selected work.
No marker means unmanaged/unknown, not done. Multiple markers mean inconsistent
state: inspect evidence and resolve before proceeding. Preserve unrelated files.
Create a new marker before removing the previous owned marker; an interrupted
transition can leave two markers and must be reconciled, never guessed.

Use `PBIs/<local-id> - <title>/` beneath a Story when PBIs are useful.
Every PBI must contain at least one Task under `Tasks/<local-id> - <title>/`,
even for simple, direct work; a PBI cannot be planned as self-contained. When omitting
the PBI level, Tasks go directly beneath the Story's `Tasks/` directory.
An existing supplied folder may itself represent a Story, PBI or Task.
Use short filesystem-safe titles; preserve the full title in the item document.
Keep the stable local ID separate from any user-supplied Azure DevOps ID and title;
record confirmed mappings without renumbering existing folders or breaking links.

`item.md` records: local ID/type/title, parent and source paths, implementation
repository, scope and exclusions, acceptance criteria, dependencies, estimate
and basis/confidence, available budget/deadline, child links or self-contained
rationale. Include progress evidence, checks and blockers as work proceeds.
Keep paths explicitly rooted or relative to this document. Do not duplicate
entire source documents.

### Readable item layout

For new records, lead with a heading containing the local ID and full title, then
one compact summary line showing status, estimated effort and actual effort.
Group supporting fields into small two-column Markdown tables under Planning and
References. Put estimate basis/confidence and dated estimate history in readable
prose; keep long explanations and paths out of the summary. Use descriptive links
for parents, children and source documents, and code formatting for repository paths.
Keep scope, acceptance criteria, dependencies and progress evidence in their own
sections after the summary. Escape table delimiters in values when necessary.

For example (replace placeholders from evidence):

```markdown
# <local ID> · <full title>

**Status:** <status> · **Estimated effort:** <range and unit> · **Actual effort:** <hours or Not recorded>

## Planning

| Field | Value |
| --- | --- |
| Type | <User Story, PBI or Task> |
| Parent | <descriptive relative link, or None> |
| Story number | <confirmed number, pending or n/a> |
| Available budget | <item budget or explicitly shared parent budget> |
| Deadline | <date and timezone, or Not supplied> |

**Estimate confidence:** <confidence and basis, including comparable sample count when used>

## Estimate history

<dated original estimate and revisions, with reasons; distinguish reallocation from added scope>

## References

| Field | Value |
| --- | --- |
| Source | <descriptive link, or Not supplied> |
| Implementation repository | <explicit path in code formatting, or unresolved> |
| Azure DevOps ID | <confirmed ID or pending> |
| Azure DevOps name | <confirmed name or pending> |
```

Retain explicit searchable identity labels: Local ID (the heading establishes this
for new records), Type, Story number, Azure DevOps ID and Azure DevOps name.
Lookup must understand both existing `Field: value` records and Markdown table
rows/summary labels; do not depend on a colon after a table field name. Read the
selected record to resolve identity rather than trusting a text-search miss.
Never treat pending/unknown as an ID. Keep tracker ID and name separate.

Estimated effort is `Estimate effort` in older records; actual effort is
`Actual effort hours`. Preserve numeric hours when known; display unknown actuals
as Not recorded, never zero or an inferred duration. For Stories/PBIs, include
Estimate points in Planning, plus Actual includes children (yes/no/unknown) and
Parent overhead hours (number/unknown) when applicable. Record whether parent
actual effort includes children. Aggregate leaf actuals plus separately recorded
parent overhead; do not count inclusive parent totals twice.

Omit Task-only clutter: Estimate points: n/a, Actual includes children: n/a and
zero/inapplicable parent overhead. Preserve meaningful nonzero overhead and any
unresolved accounting issue. State the fixed eight-hour working day once in shared
planning conventions when available; it need not be repeated in every item. Unknown
budgets, deadlines, estimates and actuals remain explicit. Shared parent budget is
not the Task's individual allocation. Finishing work does not establish actual hours.

Read existing flat records without requiring migration. On ordinary updates,
preserve their layout and all meaningful values; reformat existing records only
when requested. A format change never authorizes changes to IDs, status markers,
estimates, actuals, history, requirements or scope. Explain records using the same
compact presentation when useful, without rewriting files in the explain workflow.

## Evidence-first clarification

Use explicit requirements in the selected TXT/Markdown/Word source. For behavior
not specified there, inspect relevant PBIs/Stories, maintained documentation, tests
and existing handling of the same entities/processes in the project's code and items,
plus supported project-scoped
Hermes lessons. Read only sources relevant to the concrete gap; do not search unrelated
clients or inspect live business records without authorized access.

When those sources establish a consistent applicable rule, apply it automatically
and record the evidence and inference briefly. Similar features are evidence, not
authority to override explicit requirements. Do not preserve an existing bug merely
because it is repeated. For contradictory source statements, look for an explicit
exception, scope distinction or superseding revision before asking. If a material
contradiction remains, show the conflicting passages and ask one concrete question;
do not silently choose one from historical practice. Ask only about gaps that affect
scope, acceptance or implementation after this research; continue independent work.

## Git safeguards

Before creating or updating planning documents, markers or scratch files, determine
whether the destination is inside any Git working tree, including a separate planning
repository. There, use a dedicated directory excluded through that repository's
`git rev-parse --git-path info/exclude`, preserving existing rules. Verify the intended
paths with `git check-ignore` and `git ls-files` before writing. Ignore rules do not
protect tracked files: choose an external or untracked ignored destination if needed.
Do not silently untrack files or alter shared ignore policy. If the supplied location
cannot satisfy this, clarify the destination before writing. Generated local artifacts
must remain uncommitted in planning repositories too. Required product documentation,
maintained scripts and tests are deliverables, not scratch artifacts.

## Estimates

Use this user-supplied default scale for Stories and PBIs unless applicable project
instructions define another scale:

| Points | Person-days |
| --- | --- |
| 1 | 0–0.5 |
| 2 | >0.5–1 |
| 3 | >1–1.5 |
| 5 | >1.5–2.5 |
| 8 | >2.5–4 |
| 13 | >4–6.5 |
| 21 | >6.5–10.5 |
| 100 | Unbounded / needs clarification or splitting |

Lower bounds are exclusive and upper bounds inclusive, with zero included in bucket 1.
When effort is a range, map its upper bound to points and retain the full range
and confidence; an explicitly supplied points estimate takes precedence.
Above 10.5 days use 100 as an unresolved size flag, never
as a finite duration. Express Story/PBI effort estimates in person-days and Task
estimates in hours, including summaries and child tables. Convert supplied hourly
Story/PBI effort to person-days while preserving the original input as its basis.
One person-day is always 8 working hours;
use that fixed conversion without asking the user. Estimates are human working effort,
not agent runtime or calendar elapsed time. Do not sum Fibonacci points: aggregate
non-overlapping child effort, include integration/verification, then map to a bucket.

Each Task must have one concrete objective and verifiable completion criteria.
If its estimate, or the upper bound of its range, exceeds 8 hours, review its scope
for independently deliverable outcomes. Split multiple objectives into separately
estimated Tasks. If it remains one cohesive objective, retain the honest estimate
and record why splitting would not be useful; 8 hours is a review threshold, not
a cap. Do not lower estimates or split into arbitrary time slices to meet it.
Available time is a constraint, not evidence of required effort.

If no estimate is supplied, inspect comparable completed local project items and
available project-scoped Hermes evidence. Cite comparables, actual effort, sample
count, relevant differences and uncertainty. Average comparable actual working
effort only; timestamps, commit counts and previous estimates do not establish
actual effort. Without evidence, provide a provisional reasoned range and low
confidence; never fabricate historical averages. Ask for actual hours on completion
when unknown, and retain unknown values explicitly for future calibration.

## Completion

Mark in progress when implementation begins; blocked when a concrete dependency
prevents progress. Mark done only with acceptance evidence and required checks.
As the first child starts, mark its selected-scope ancestors in progress. If implementation
is locally verified but required runtime/tenant acceptance cannot run, use `STATUS.blocked`
and a `Pending verification:` list of unverified criteria, needed access/authorization
and existing code/commit evidence. Resume verification rather than reimplementing.
An ancestor remains in progress while independent required work can advance; use
blocked when its remaining progress is prevented. Neither state implies done.
A parent is done only when its own criteria and all required children are complete.
Reopening a child requires reconciling ancestor status. Record actual effort
separately from original estimates; preserve estimate history.
