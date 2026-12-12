---
name: my-github-prs
description: List or check the user's own GitHub pull requests for a selected organisation or project, reporting observed status and coverage. Use when the user asks about their PRs.
---

# My GitHub pull requests

Use the available GitHub connection or GitHub CLI in read-only mode. Confirm the authenticated account and resolve the intended organisation, project or repositories from the user's request and verified project context. Never switch accounts or assume a personal account has company access. If account, scope or access is ambiguous, ask; do not search unrelated organisations.

List the user's PRs within the agreed scope and time range, including open, merged and closed PRs when requested. A request for all PRs requires appropriate pagination; state any search, pagination, access or API limits and never claim complete coverage without evidence. If access fails or returns no results, report that plainly.

For each PR show the title, link, repository, observed state, relevant task or PBI only when confirmed, and the date and time checked. GitHub is authoritative; distinguish merged from closed without merge. Do not invent associations or require every PR to have a PBI.

If the user asks to record a confirmed association, update the selected local PBI summary only after checking its identity, current contents, write permissions and applicable privacy policy. Record the URL, title, observed state and check time, and the related task if known. This is a dated observation, not an automatically refreshed status. Do not create or alter PRs, reviews, comments, remote work items or repository settings without separate authorisation.
