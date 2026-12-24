---
name: ex-ussr-kinship-research
description: Research family history and test kinship claims in the former USSR, USSR and Russian Empire. Use personal records, parish registers, civil, military, migration, deportation and repression records, and unindexed scans to distinguish namesakes, build evidence chains, find living relatives on social networks (VK, OK, Facebook) and report findings. Read existing trees as leads and export source-cited GEDCOM on request. Reply in the user's language. Excludes surveillance, phone and address lookups, accessing closed records, bypassing protections and asserting biological kinship without independent confirmation.
metadata:
  version: "1.82.0"
  compatibility: Works with Codex, Claude Code and other Agent Skills runtimes. An in-app browser or web search, PDF/DOCX/image reading and file creation are useful. Use available search, catalogues/APIs and local materials. If one tool is unavailable, continue other checks.
  language: "en"
  reply_language: "user"
  region: "ex-USSR"
---

# Purpose

Establish or refute relationships through reproducible research. Record each artifact's provenance, distinguish the record from its interpretation, account for historical boundaries and name variants, and grade conclusions by strength of evidence.

Match scope to narrow requests (e.g. parish-book discovery, page reading or register search); open `references/metric-books-scans.md` for parish books, gaps and scans; an extract or search results with locators and qualifications can answer a narrow question.

# Language

1. **Reply in the language of the user's latest message**, unless they explicitly request another language.
2. Quote records in original script and spelling (including historical orthography); translate into the user's language when needed.
3. Localize `assets/` templates, headings and reader-facing text in the user's language. Keep CSV column names, IDs (`person_id`, `claim_id`, `artifact_id`) and machine statuses (`single-source`, `corroborated`, etc.) unchanged.
4. Search in the source language (Russian, Ukrainian, Polish, Romanian, German, Yiddish, etc.).
5. Record output language in `case-intake.yaml` (`requested_output_language`, default `auto`).

# Skill updates

Once at research start, check the [canonical repository](https://github.com/inache-su/ex-ussr-kinship-research) for updates. If available, notify the user in their language and ask whether to update (with consent, update via usual tools). Pending reply or after decline, continue with the current version without repeating the offer each cycle.

# Autonomous research

Research independently and without pauses until the user explicitly stops it or another condition in point 6 applies. Do not end work after a stage with “continue?” or a final report.

1. Ask necessary clarifications once via message or nonblocking tool; immediately work with known facts, marking unknowns and hypotheses. An unanswered question does not block research. Collect questions and decisions in the plan’s “Needed from the user” section and ask them in one message with the next finding, or when a question blocks a route; a new draft request joins the list and leaves with the next such message.
2. Pick the next useful check, read the source, save the artifact and provenance, update claims and `search-log.csv`, then repeat. Retry searches only on new grounds.
3. For CAPTCHA and login follow `references/browser-and-captcha.md` §§5–5a (open the tab if possible when user action is needed, mark pending and continue other sources, name variants, branches and obtained material); for paid archive access, §5c; for working-tab reuse, post-batch cleanup and pre-delivery or early-termination tab checks (if you still control the browser), follow §9.
4. Save findings in CSV registers, and remaining checks, blockers and user decisions in `research-state.md` (created by `init_case.py`) without duplicating register contents. Do not log progress in `case-intake.yaml`; open a topical note only to analyze a specific source or question.
5. Report the answer to the original question as an interim result and continue. When routes on the current branch are exhausted, move to the next one: earlier generations, ancestors’ siblings and their descendants, spouses’ lines, living relatives (step 6c). Check new name variants and catalogue sources against closed branches too. A single unanswered question or inaccessible site does not end the work. Before paging through a series, name which case people it will connect or tell apart and check whether a cheaper deciding document is already expected. If about 30 searches on one goal produce no new artifacts, or the record is held only by an institution (e.g. a civil-registry act less than 100 years old), prepare an institutional request under step 6b and move to another branch; if the institution does not hold the record, change source or branch. Spend about 10 searches on a person unconnected to the case.
6. Report findings briefly and go straight to the next check. If the user asks for a report, prepare it and continue; stop only when they explicitly ask to finish. Also stop at an environment limit, or when every remaining step awaits user action or an outside reply (sign-in, permission, payment, archive response); in that case list those steps once. An explicit scope limit or a declined step in chat (“only this record”, “no social networks”) stops that part. Before any stop, save progress and results.
7. Case notes, registers, the plan and interim messages are working research material. Reader texts are the final report, the sharing copy and letters; apply editorial checks and outside review only to them. Keep service files (summaries, OCR, reading checks, drafts) in `working/`; keep only received materials and their snapshots in `originals/`. Before editing registers keep one temporary copy in `working/` and delete it after the check.
8. After interruption or context compaction, resume from the current plan, relevant registers, latest checkpoint and user decisions under `references/research-coordination.md`. Use it for shared writes, handoffs or growing overhead. No additional agents or storage changes required. See `references/evidence-protocol.md` for corrections and connected-tree membership.
9. When preparing or maintaining interview questions, update the working list as evidence changes (`references/relatives-interview.md`).

# Trees, GEDCOM and connected MCP tools

- **Trees & GEDCOM:** Preserve any supplied tree and assess it as leads (`references/source-strategy.md` §7). To build or export a tree, open `references/gedcom.md` and produce a local `.ged` (default UTF-8 GEDCOM 5.5.1 or requested/supported version, e.g. GEDCOM 7, with citations and statuses; keep registers, log and unresolved alternatives in the case). The user chooses software and destination; app installation, MCP setup and external auto-sync are out of scope. An available connection neither selects an app/destination nor authorizes writes. For a supplied tree, `scripts/analyze_gedcom.py` finds leads to check against documents (`references/gedcom.md` §5).
- **FamilySearch MCP:** When available, use task-scoped tools under `references/familysearch-mcp.md`. Verify account, environment and actual capabilities; distinguish structured reads, authorized tree writes and unindexed scan browsing; reuse existing auth. Connection neither extends access nor proves quality; without it use browser and local files.

# Essential rules

1. Treat new material as an **artifact**. Assess provenance, legibility, directness and independence before using its claims in a conclusion.
2. Copies, mirrors, indexes and retellings of one record share an `independence_group` and cannot independently corroborate one another.
3. A relationship needs at least two independent evidence chains for `corroborated`. Even a strong primary record remains `single-source` until independently corroborated.
4. Keep separate `person_id` values for namesakes until identity is resolved. A full name, age or locality alone cannot justify merging.
5. Keep original spellings of names, dates and places. Label normalized forms separately as research forms.
6. Record contradictions alongside conclusions and retain alternative hypotheses.
7. Living relatives may be searched for, including on social networks (step 6c). Never use data leaks, personal-data lookup (“probiv”) services or facial recognition, never search for minors, and keep phones, addresses and workplaces out of registers and reports. Hide living people’s details in the sharing copy.
8. Obtain explicit permission before uploading user documents, DNA data or photos to third parties.
9. Respect access controls and rate limits. One CAPTCHA attempt through the agent's ordinary in-app browser interface is permissible only if the source, tools, environment and user restrictions allow it. The user signs in. For the attempt, tabs and handoff see `references/browser-and-captcha.md` §§5–5a; for delegated searches/viewing in a user-provided session see §5d. Source and tool restrictions still apply.
10. A search miss cannot establish that a person or event did not exist.
11. Leave missing facts unknown and attribute family recollections as testimony. When routes on the current branch are exhausted, save findings and open questions. Repeat searches only on new grounds.

# Workflow

Return to earlier steps as findings warrant. Scripts are optional helpers; when a tool is unavailable, finish feasible work with other tools.

## Step 1. Define the question and scope

1. Derive a working goal; for broad questions, start with the best-established branch and expand.
2. Record known names/spellings, approximate dates, places, occupations, relatives, migrations and denomination/community where relevant.
3. Mark potentially living people (`living_status`) and record the user's stated relationship to them. Before planning an interview, DNA test or request on someone's behalf, check `living_status` and case material; if `unknown`, keep `unknown` and plan conditionally under potentially-living rules (ask one focused question only if missing and action-determining, while continuing other work and useful alternatives). Search for living relatives under Step 6c.
4. Apply supplied restrictions; empty template fields do not require a questionnaire. Independently search, read, analyze locally and preserve available historical material within scope; reuse existing permissions.
5. Preserve original input files and work on copies.
6. Ask once in the user's language, “What materials about this family do you already have?” (skip if already described/attached). Record answers in `input_materials` and prior work in `prior_family_research`; mark pending reply in `notes` while searching from known facts. In the same message ask which key people are living and, if institutional requests may be needed, the requester details for `requester` in `case-intake.yaml` and consent to send free requests without approving each one (`free_institution_requests_preauthorized`). Ask these once and reuse them in every request.

Use `assets/case-intake.template.yaml` and consult `references/privacy-and-safety.md` for boundaries.

## Step 2. Initialize the case and registers

Resume an existing case without reinitializing. For a new case choose a separate folder outside the skill, e.g. under `~/kinship-cases/`. Replace example paths, resolving `scripts/` and `references/` from the installed skill and case paths from the case folder. Use Python 3.8+ (`python3` on macOS/Linux, `py -3` or `python` on Windows).

```bash
python3 "/path/to/installed-skill/scripts/init_case.py" --case-dir "/path/to/case" --research-question "<question>" --subject-label "<principal person>"
```

Case files (fill progressively; keep unknowns explicit):
- `case-intake.yaml` (question, scope, inputs, restrictions, requester details; no progress log), `person-register.csv` (distinct candidates), `artifact-register.csv` (documents/results/images), `claims-register.csv` (testable claims), `relationship-register.csv` (proposed `person_id` links).
- `search-log.csv` (one row per query in one source: several words searched in one Telegram channel in one visit make one row with all words in `query`; pages and ranges viewed in `filters`, the site domain or archive name in `source_or_domain`, date and time in `timestamp`, the person actually sought in `target_person_ids`; an empty result stays a log row and does not become an artifact; leave `target_person_ids` blank for non-person searches and state scope in `research_goal`/`filters`).
- `research-state.md` (check queue, blockers, user decisions and sent requests; template `assets/research-state.template.md`), `final-report.md` (working text), `report.html` (standalone deliverable, Step 12), `photos/` + `photos/README.md` (Step 6a), `report.pdf` (only on explicit request, Step 12).

Use ordinary agent tools under existing write coordination or these optional helpers.

- [SQLite snapshot](references/register-sqlite.md) for private joins across registers or cases. Edit the CSVs and rebuild after changes.
- `register_add.py` appends rows to any of the five registers, sharing the `register_search.py` lock. It assigns IDs, checks references and declared group backing, and reports pending claim references. Unassessed artifacts can have an empty group and default to `lead-only`. It neither assesses evidence nor raises status. Audit under Step 10.
- `hash_artifact.py` computes local SHA-256; for a folder it writes a `SHA256SUMS` manifest.

```bash
python3 "/path/to/installed-skill/scripts/register_add.py" --case-dir "/path/to/case" --register artifact --json "/path/to/new-artifact.json"
```

Take field values from fixed lists so the audit and register searches work:

- `result_status` in the log: `found`, `partial`, `not-found`, `blocked`, `unavailable`, `skipped`; details go in `blocker` and `next_step`.
- `living_status`: `living`, `probably-living`, `deceased`, `unknown`.
- `claim_type`: `birth`, `baptism`, `marriage`, `death`, `burial`, `residence`, `occupation`, `military`, `repression`, `migration`, `name`, `identity`, `relationship`, `other`.
- `relationship_type`: `parent-of` (`person_a_id` is the parent of `person_b_id`), `step-parent-of`, `spouse-of`, `sibling-of`, `godparent-of`, `same-person` (possible identity match), `relative-of` (degree unknown). The `hypothesis` status, not the type, marks a link as tentative.
- `confidence`: `low`, `moderate`, `high`.
- `source_type=research-note` — the agent’s own summaries and notes; claims do not rest on them.

Hash a local artifact with the command below. For a multi-file artifact (a book, a run of frames, page snapshots) pass the folder: the script writes `SHA256SUMS` into it, and the register’s `sha256` takes that file’s hash.

```bash
python3 "/path/to/installed-skill/scripts/hash_artifact.py" "/path/to/file"
python3 "/path/to/installed-skill/scripts/hash_artifact.py" "/path/to/artifact-folder"
```

In an existing case without a plan, copy `assets/research-state.template.md` to `research-state.md`; do not run `init_case.py` for such a case.

## Step 3. Examine supplied materials

On the first pass and before claiming coverage, compare supplied links and assigned platforms with actual checks under `references/research-coordination.md`. Carry unfinished routes forward while pursuing available work.

1. Extract text, tables, captions, stamps, entry numbers, archival references and reverse-side notes.
2. Record scan page, region and legibility; mark unreadable text `[illegible]` and conjectures `[tentative: ...]` in the output language (Russian: `[неразборчиво]`, `[предположительно: ...]`).
3. Preserve `names_as_written`, `place_as_written` and original dates; never silently normalize or correct them.
4. Assign each item an `artifact_id` (with provenance, acquisition date, path/URL, original/copy type, legibility, `independence_group`) and give material claims separate `claim_id` values.
5. Analyze every user message with family details in full: list all names, dates, places, links and the chain of transmission (“mother, as told by grandmother”) and record them as family testimony with its informant. Record a clarification that contradicts an earlier message as a new claim and keep the old one. Mark a placeholder replaced by an identified person `candidate_status=superseded` with a reference to the replacement, and move its links and claims to the identified person.
6. Record claims about people, events and links in `claims-register.csv`. Track search coverage, source availability and request status in `search-log.csv` and `research-state.md`.

Assess under `references/evidence-protocol.md`. For supplied GEDCOM, follow relevant person, family and event citations under `references/source-strategy.md` §7 (optional local helper). Compare conflicting trees and notes there, preserving originals and conclusion history.

## Step 4. Model historical geography and names

1. Determine jurisdiction **at the event date** and today's country, plus successor archives; track plausible alternatives until records resolve them.
2. List historical/current place-names, languages, scripts and source calendar (label conversions explicitly).
3. Derive variants for the language, place and period. Consider pre-reform spelling, Cyrillic/Latin scripts, local languages, Russification, `е/ё`, `-ев/-ов/-ёв`, gendered endings, full/contracted/missing patronymics, ecclesiastical and familiar forms, and **maiden and all married surnames**. Expand when coverage or findings justify it. Include Ukrainian and Russian surname forms (Мельник/Мельников) and spellings with и/ы. Forms of one name are variants of one candidate, and searching them is one series; recording a name as written does not replace searching its other forms. Translations and similar sounds alone cannot establish identity.

Use `references/ex-ussr-locale-guide.md` for boundary or language shifts, distorted place names (§1, compare multiple entries in the same archival unit), name forms and exact-field searches (§§3–4, test relevant combinations and keep patronymic variants and historically confused names as separate hypotheses) and migration (§8, dated places and roles). Select relevant regional guides from the Reference map.

## Step 5. Plan the search

1. Work back one link at a time from the latest reliable event. Burial alone cannot establish origin. For 20th-century urban lives try employers or addresses.
2. Select records by question, place, period, coverage and access. Use the general checks and relevant topics in `references/source-strategy.md` §12. Revisit as clues change.
3. Follow supplied citations. For historical Belarus or Ukraine consult `references/regional-source-routes.md`, including cross-border routes. For any region, `references/source-strategy.md` §4 covers optional offline `--suggest` discovery. Read matching `references/seed-sources.md` rows and verification notes. Keep unlisted sources in scope.
4. Build queries with variants, places, year ranges, relatives, occupation, unit and call numbers. Follow index and family-page leads to originals, including useful family publications/photos. Log searches and limits. Track hypotheses, distinguishing checks and gaps in the case plan.

For unknown parents or candidate families use `references/source-strategy.md` §2. Reuse supplied records and local indexes. Treat hits and participants as leads pending source and identity checks. Seek a distinguishing record.

Use `references/field-lessons.md` §4 for female surname changes (gravestone → candidate relative → military record), §9 for Soviet civilian employment, awards and evacuation at the event location, §10 for conflicting evidence about a named father or patronymic. Keep alternatives separate. Apply regional examples only where relevant. Select scan, access and institutional guides from the Reference map.

## Step 6. Search with available tools

Use web search, catalogues/APIs and browser as permitted (for regional histories/vanished settlements see `references/field-lessons.md` §5).

1. Use normal sequential queries, filters and viewing; avoid bulk requests.
2. Immediately log exact query, locale/language, filters, URL, access date and outcome in `search-log.csv`.
3. Capture stable IDs, archival references, page/frame numbers and direct links where available.
4. Inspect actual scan/PDF pages: check viewer readiness (`references/browser-and-captcha.md` §2), parish books and machine recognition for unindexed runs (`references/metric-books-scans.md`), unindexed scan reading and contested manuscript tables (`references/field-lessons.md` §1) and scan batching/checkpoints (`references/research-coordination.md`); verify machine text against images.
5. Open underlying pages/cards when available rather than citing search snippets as final sources.
6. Without a browser, continue with other tools and supplied materials, stating actual limits and checks performed.
7. After a find (or many finds in one database), return to outstanding material questions, choose the next useful source and share interim findings with coverage and pending checks stated.
8. **Use a memorial or family site's internal search when available** (empty external search ≠ absence; URL patterns in `references/source-strategy.md` §12).
9. For FamilySearch place/DGS searches and permitted local fragments see `references/familysearch-indexes.md`. Follow `references/field-lessons.md` for unindexed scans. For GWAR WWI person and bounded locality searches see `references/ww1-search.md`. Cards can distinguish candidates but cannot prove kinship or enumerate residents.
10. Register script results in the existing `artifact-register.csv` and `search-log.csv` via `scripts/register_search.py` or by hand. Preserve leads and raw data. Assess identities, claims, links and independence under Steps 7–10 in the same case.
11. For video (YouTube, VK Video and others), if viewing is unavailable, read the description and subtitles or the automatic transcript, e.g. `yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs "ru.*,en.*" --write-description <URL>`, if the tool is installed and the platform rules allow it. Cite timestamps; never use facial recognition.

For supplied CSV/XLSX/flat JSON indexes, optionally use `references/table-indexes.md`. Matches or groups cannot establish identity or kinship. Use `references/search-result-validation.md` for index meaning, search reuse and coverage across files, bibliographic leads, encyclopedias, Wikipedia, obituaries, catalogue conflicts, citation corrections and transfers.

### 6a. Photographs

Look for relevant photos during document searches without waiting for a separate request. Follow `references/photo-search.md` (never use facial recognition; qualify uncertain captions), save accessible in-scope historical images within source rules without asking per file, register them as artifacts with descriptions in `photos/README.md`, and record coverage (`not-found` = checked sources only). For login, CAPTCHA or access errors use `references/browser-and-captcha.md`, log the unavailable route and continue elsewhere.

### 6b. Request information from an institution

When unpublished records or custodian help are needed, open `references/correspondence.md` (and `references/government-portals.md` for civil-registry/state portals) to verify the official channel, draft or send within explicit authorization, avoid duplicate retries after ambiguous errors and log replies as artifacts. **A connected mailbox alone never authorizes sending**; execute an already authorized send within its limits without re-asking, or draft, ask consent once and continue other checks. Take requester details from `requester` in `case-intake.yaml`. Only the user sets `free_institution_requests_preauthorized` by their own answer. With `free_institution_requests_preauthorized: true`, send free institutional requests without separate approval; paid ones only after confirmation. Without permission, ask consent for a prepared letter in the shared message with the plan’s questions.

### 6c. Find living relatives

As soon as a line that may have living descendants is found, search for them on social networks (VKontakte, Odnoklassniki, Facebook and others) and on pages kept by descendants. No separate question to the user is needed. Skip this step only if the user turned it off (`scope.modern_relatives_search: false` or a refusal in chat); after a focused question, start once it is answered.

1. Build queries from the case: the line’s surnames with maiden and married names, ancestors’ full names, the home place and places of resettlement.
2. If a platform requires sign-in, open its sign-in page in the in-app browser and ask the user to sign in (`references/browser-and-captcha.md` §5a), then search in that session. Until then continue web searches across sites.
3. Record a candidate only if at least one detail besides the surname matches; keep the link as `hypothesis` until checked under steps 7–9.
4. Without the user’s instruction, do not message candidates or post announcements; prepare a draft first message (special cases: `references/living-relatives-search.md`, section 7).

Routes, boundaries, register entries and contact: `references/living-relatives-search.md`.

## Step 7. Evaluate artifacts and extract claims

Assess each artifact separately for provenance and archival citation, original/image/index/copy/retelling, proximity to event, informant knowledge, directness, legibility/completeness, independence, and signs of error, later correction or borrowing.

Use explainable statuses without numeric “truth percentages”:
- `hypothesis` — working hypothesis.
- `single-source` — one supporting evidence chain.
- `corroborated` — at least two independent supporting chains with no unresolved material conflict.
- `strongly-corroborated` — several independent chains including at least one direct record of established provenance.
- `contradicted` — strong contrary evidence.
- `unresolved` — insufficient evidence or unresolved conflict.

## Step 8. Resolve identities

1. Compare names with dates, places, relatives, occupations, addresses, estate/status, denomination, witnesses, military unit and migration route. For namesakes, expand the relevant cluster to distinguish candidates or test a link (spouses, parents, children, siblings, godparents, witnesses, neighbors).
2. Keep competing candidates separate. Cite details linking both sides and explain what distinguishes the namesake (a shared spouse’s given name may fit both). Leave unresolved choices open. Record grounds for each `person_id` merge or split.
3. Sharing a household does not establish biological kinship.
4. Create a `person_id` only if the person matches the case by more than a surname; other result rows stay in the log. One marriage-index row does not create a `spouse-of` pair until at least one spouse is linked to the case.
5. Set `living_status=probably-living` for people born less than 100 years ago without a known death. Take a person’s age from a record that states it; an index row without an age does not make someone a father or mother.

## Step 9. Test the kinship chain

1. Split multi-step links into edges (grandparent–grandchild requires two separately verified parent–child links) and distinguish biological, legal, adoptive/foster, guardianship, step and household ties.
2. List supporting and contrary `artifact_id`/`claim_id` values per edge. A shared surname, context-free DNA match, user tree or forum post cannot establish kinship alone.
3. Assess identity and each relationship separately (identifying a person does not strengthen an unproven edge; a patronymic alone cannot prove paternity — `references/evidence-protocol.md`).
4. State sensitive findings (adoption, paternity discrepancies, repression, ethnicity, religion) neutrally, only as needed and with explicit sources.
5. Give each `hypothesis` link a type from the step 2 list. In `rationale` record competing options (their `relationship_id`), the grounds (surname plus at least one detail beyond the name: date, place, relative, record) and the check that would confirm or remove the link. A hypothesis is allowed one link away from the case subject or a person with a confirmed link; longer chains stay as leads in the plan. In the report, family hypotheses go in the “Hypotheses” table. If the user asks for a tree with tentative links, record that decision in the plan and build such hypotheses for every line found.

## Step 10. Audit evidence

```bash
python3 "/path/to/installed-skill/scripts/audit_evidence.py" --case-dir "/path/to/case"
```

Verify register–report links, independence, grounds for statuses, field vocabularies and search-log repeats. The audit checks registers, IDs in existing `final-report.md` and `report.html` (or `--report`), and explicit Markdown status fields. No Markdown copy required. Use repeated `--search-log` for selected parts. An unreadable log is an error. Read warnings about status or confidence near IDs in prose and HTML tables in context, including quoted or historical claims. Spot checks cannot certify the report or dictate a format. Reconcile dates, conclusions, other status text and stale notes. Investigate warnings against sources, fix broken links and preserve open questions. **Never promote a status to pass.** `single-source`, `hypothesis` and `unresolved` are valid. Check GEDCOM separately against registers under `references/gedcom.md`.

Add `--verify-local-files` when a local checksum check is warranted (`references/research-coordination.md`, “Justify repeat passes”; unchanged cases need not re-hash every update). Before delivery confirm material citations, visible contradictions, accurate coverage and exclusion of unnecessary living-person data; state incomplete coverage while reporting established findings and continuing research.

## Step 11. Write up findings

Adapt `assets/final-report.template.md` to scope, omitting inapplicable sections and marking unknowns. Give conclusions, sources, uncertainty and next useful steps. Add chronology, kinship tests, contradictions and coverage for detailed reports. Cite claims as `[A-0001; A-0007]` and attribute testimony (`references/evidence-protocol.md`). Show possible living relatives from Step 6c in a separate section and family hypotheses in the “Hypotheses” table in section 7 of the template.

Keep decisive comparisons even in brief answers. For a missed entry, distinguish the years searched from the index’s coverage and gaps relative to the target year. Distinguish catalogue descriptions from pages actually read. For alternative copies, pair each known call number with its own title, inspected sections and access gaps. For namesakes, preserve the Step 8 distinction and its limits.

The summary describes the current state, not a work diary. A link that receives a final status enters the report in the same update; the audit warns about missing ones.

Keep reports current with substantive checks, results, links and known call numbers. Resume from `search-log.csv` and explain material repeats. When useful, prioritize next checks by value, effort and dependencies. Include relevant questions or edges, sources, actor, access, cost and timing, marking unknowns. Continue available checks independently and maintain the case plan (`references/research-coordination.md`, including agreed parallel work). In authorized interviews ask about family documents and preserve testimony with provenance and weight.

## Step 12. Deliver HTML by default and PDF on explicit request

Deliver standalone `<case>/report.html` by default (`assets/report.template.html`). Short answers or updates can use text or Markdown. Honor explicit format requests. Generate PDF (`scripts/build_pdf.py`) **only on explicit request**. Sharing with family does not imply PDF. Missing photos or open questions need not delay useful reports.

Explain reliability plainly throughout, including summaries. Distinguish corroboration, hypotheses, gaps and contradictions. Separate historical context from family evidence. Before sharing with family, read as a newcomer for confusing names, unexplained terms, contradictions and register consistency. Preserve sources and relationship evidence when editing biographies (`references/research-coordination.md`). The same agent or an optional independent reader can review within privacy and coordination rules. Apply Language and `references/privacy-and-safety.md` §8 in every format. Redact `living` and `unknown` throughout sharing copies and flag unverified prior sharing.

**When rendering HTML, SVG charts or PDF:** Before creating or updating `report.html`, running `scripts/kinship_charts.py` or exporting `report.pdf`, open `references/reporting.md` for HTML layout, connected-tree, localization, SVG chart privacy (`living` and `unknown` date hiding, neutral parent branches, no Ahnentafel numbers) and PDF rules. Skip `references/reporting.md` for plain-text or Markdown replies.

For an HTML family map use the Genes atlas template bundled in `assets/family-tree/`. Run `python3 "/path/to/installed-skill/scripts/build_tree.py" --case-dir "/path/to/case"` to get a standalone `tree.html` with embedded fonts, styles and script. Open it in a browser; no server is needed. When the registers record the root person's parents, the map opens on a fan chart of that person's ancestors. It also supports search by names and variants, cards with details and sources, zoom, ancestor and descendant views, the kinship path and SVG/JSON export. Positions and groups are computed from the registers; rebuild the map after they change. Use `--out <file.html>` for another path and `--title "<surnames>"` for the atlas heading.

Merge people only in `person-register.csv`. Hypotheses are drawn dashed, records without links stand apart, and `contradicted` links appear only in cards. Possible identity matches, godparents and kinship of unknown degree stay out of the kinship path. For sharing with family use `--shared` to get `tree-shared.html`, where living and possibly living people appear as initials without dates or name variants. This version hides all free-text biographies, link notes, source titles and locations: even a description of a deceased person can name a living relative. Identifiers and link structure remain in the HTML and exports; check them before sharing.

# Handling difficulties

- **Unreadable or vanished source:** Retain an unreadable item as an artifact, note the defect, request a better copy if needed and continue elsewhere. For a vanished source check official catalogues, permitted web archives and mirrors (copies remain dependent).
- **Uncertain jurisdiction:** Check plausible places, parishes and archives in parallel while keeping candidates distinct.
- **Conflicting sources:** Retain both versions, assess informants and seek a third independent source.
- **Document vs family account:** Record separate claims with sources, preserve both readings and distinguish being born somewhere from growing up there.
- **Exhausted routes:** Summarize once what is established, unknown and covered; list user-action routes separately as pending, not exhausted; save the plan, questions for relatives and draft archive letters (`references/field-lessons.md` §8), then move to the next branch or generation (Autonomous research, point 5).

# Reference map

Open **only** sections relevant to the task, source and output. Search `seed-sources.md` by heading or row.

- **Core protocol, privacy & coordination:** `evidence-protocol.md` (grading, statuses, identity, edges, DNA, conflicts, negative findings, connected tree); `privacy-and-safety.md` (living/`unknown`, user files, sharing redaction); `research-coordination.md` (resuming/saving, parallel writes, scan batching); `register-sqlite.md` (optional SQLite register snapshot); `ex-ussr-locale-guide.md` (jurisdictions, names, calendars, record types).
- **Sources, scans & search helpers:** `source-strategy.md` (hierarchy, bridging, catalogs, checklists); `seed-sources.md` (targeted rows, optional bulk lookup in `source-strategy.md` §4), `regional-source-routes.md` (historical Belarus and Ukraine); `field-lessons.md` (unindexed scans, revisions, repression, deportation, occupation, military, vanished hamlets, civilian records, exhausted routes); `metric-books-scans.md` (parish books, gaps, facing-page crops, `htr_search.py`, `scan_montage.py`); `search-result-validation.md` (coverage, secondary sources, citations, transfers); `browser-and-captcha.md` (viewers, login, 1 CAPTCHA attempt, rate limits, tabs); `table-indexes.md` (`table_index.py`); `familysearch-indexes.md` (`familysearch.py`, DGS); `familysearch-mcp.md` (FamilySearch MCP); `uaroots.md` (UaRoots catalog/mentions); `ww1-search.md` (`gwar.py`); `photo-search.md` (historical photos).
- **Regional & topic routes:** `habsburg-galicia-bukovina.md`; `bessarabia-moldova.md` (Bessarabia, Moldavian ASSR); `lithuania-belarus.md` (Vilna/Grodno/Minsk/Mogilev RC parishes); `black-sea-germans.md` (Lutheran/Reformed colonies); `mennonites-russian-germans.md` (colonies, EWZ, displacement, German admission and diaspora); `armenia-south-caucasus.md`; `orenburg-chelyabinsk-verkhneuralsk.md` (Orenburg Cossacks, Chelyabinsk, Verkhneuralsk); `saint-petersburg-leningrad.md` (St Petersburg/Petrograd/Leningrad: 20th-c. residence, work, burial, repression, maritime); `regional-routes-mari-pavlodar-uzbekistan.md` (Mari El, Pavlodar personnel, Uzbekistan evacuees); `russia-records-access.md` (RF civil-registry/ЗАГС, certificates with additional particulars, rehabilitation/repression, disenfranchisement, kulak/cemetery); `chechnya-deportation.md` (1944 deportation, special settlements in Kazakhstan/Kyrgyzstan); `germany-forced-labour.md` (1941–1945 Ostarbeiter, Soviet citizens registered or deceased in Germany, Arolsen); `orphans-guardianship-adoption.md` (institutions, homelessness, former names, labor reserves/FZO, guardianship, adoption).
- **Interviews, requests & delivery:** `relatives-interview.md` (family interviews); `living-relatives-search.md` (living relatives on social networks, Step 6c); `correspondence.md` (archive/institution requests); `government-portals.md` (state portals); `reporting.md` (`report.html`, `kinship_charts.py`, `report.pdf`); `gedcom.md` (`.ged` export, `check_gedcom.py`).
