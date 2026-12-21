---
name: grid-deprecation-report
description: Prepare an English consulting report in chat about deprecated model-driven app grid controls using read-only findings.
---

# Grid deprecation consulting report

Use this skill to assess or report on deprecated Editable Grid and Power Apps Read-Only Grid controls in a customer's model-driven apps.

## Template and delivery

- Ask the user for their consulting report template if it has not been supplied. Use it as a structure and style reference, not as evidence of client findings.
- Follow the template's sections and the user's requested changes. Typically include Context, Known issues and limitations, Consulting Report outcome, and individual affected items.
- Write the complete report in English in the chat. Do not generate or alter an output document unless the user subsequently requests it. Keep discussion concise and in the user's preferred language.
- Use plain text for ready-to-copy client content, without Markdown emphasis. Write numbered item titles in normal title case.

## Read-only evidence collection

1. Establish the correct client and environments actually reviewed. Do not assume a working directory or example document identifies the client.
2. Do not change environments. For direct live reads, follow the applicable approved access workflow and confirm the target environment; never request credentials or tokens.
3. If the user runs queries, provide only one read-only SQL 4 CDS query at a time. Explain its purpose plainly and wait for the result before giving another. Do not request evidence already supplied.
4. Review the relevant forms, dashboards, views and other grid configuration locations. Check selected controls and device form factors, not just string matches. Avoid double-counting records found by multiple searches.
5. Distinguish confirmed deprecated selections, XML references, unselected entries, candidates and actual business use. A reference to "Microsoft.PowerApps.PowerAppsOneGrid" is not automatically deprecated. Do not equate "MscrmControls.Grid.ReadOnlyGrid" with the deprecated Power Apps Read-Only Grid without corroborating evidence.
6. Describe dependencies and events based on evidence, including whether events are active. Do not invent grid locations, device selections, dependencies, business use or ownership. Mark unknown item fields "To be verified". Confirm usage and supportability before recommending changes to managed service components.
7. Check current official Microsoft documentation for deprecation status, replacement and relevant limitations. Distinguish observed client issues from things to test.

## Report rules

- State which environments were actually reviewed without describing differences in the report. Discuss differences only in chat if asked. Never claim environments coincide or that a configuration was verified in both unless the evidence supports it.
- Include the preliminary replacement estimate in Context, without detailing what was checked in each environment.
- Do not add statements that the inventory is incomplete. Do not conceal uncertainty about individual findings, the scope of the estimate or managed-component supportability.
- Follow the template's structure for known issues and limitations but use only customer-relevant findings and validation points. Do not copy examples as though they were customer facts.
- List every identified item in the agreed scope. Label unresolved read-only references separately; do not describe them as confirmed deprecated controls.
- Give each in-scope item a numbered title and separate lines for form, tab, section, grid, control marker, client validation and estimated replacement time. Add table and device details where useful.
- Use 1.5 hours per distinct form as the preliminary estimate. Count each form once, show the calculation and total, and explain that scope, supportability, dependencies and testing can change the estimate. Assess dashboards separately unless the user agrees on a basis for estimating them.
- Do not present an unconfirmed replacement as confirmed. A clearly labelled conditional estimate is acceptable. Do not recommend retaining a deprecated control indefinitely; assess alternatives against Microsoft's current guidance.
