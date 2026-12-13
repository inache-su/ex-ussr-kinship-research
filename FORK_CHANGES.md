# What this fork changes

This fork, [inache-su/ex-ussr-kinship-research](https://github.com/inache-su/ex-ussr-kinship-research), follows [DenisSergeevitch/ex-ussr-kinship-research](https://github.com/DenisSergeevitch/ex-ussr-kinship-research) and merges its releases. The original skill's features remain. The list below covers only what the fork adds or changes. Release-level details are under "Unreleased" in the [changelog](references/changelog.md).

## 1. Living relatives search

The original skill does not look for living people. The fork adds step 6c: once a line is established, the agent looks for its descendants.

- Where it searches: VK, Odnoklassniki, Facebook, Telegram, Immortal Regiment pages, and open groups of villages, districts, schools and enterprises.
- The [guide](references/living-relatives-search.md) covers what the search starts from, search routes, and when a profile counts as a candidate: the surname matches plus at least one other detail. It also covers how candidates go into the registers and how to draft a first message.
- The agent drafts messages but never sends them to candidates on its own.
- Excluded: personal-data lookup ("probiv") services, data leaks, face recognition and minors. Phone numbers, addresses and workplaces stay out of the registers and reports.
- The final report gets a "Possible living relatives" section. The search runs by default; set `scope.modern_relatives_search: false` in the case intake to turn it off.

## 2. Research until you stop it

- The answer to the original question is an interim result. When a branch is exhausted, the agent moves on to earlier generations, ancestors' siblings and their descendants, spouses' lines and living relatives.
- Each target gets a budget of about 30 searches. After that the agent prepares an institutional request and moves to another branch.
- Questions for the user are collected and sent in one message instead of stopping the work each time.

## 3. Case discipline

- `research-state.md` is created with the case. It holds the current branch, the queue, what is needed from the user, blocked items, sent requests and closed branches.
- Fixed vocabularies for `result_status`, `living_status`, `claim_type`, `relationship_type` and `confidence`.
- Search log rules: one row per query in one source.
- The requester's details are asked for once. Free requests to archives can be authorized in advance with `free_institution_requests_preauthorized`.

## 4. Hypotheses

A relationship hypothesis may reach only one link beyond confirmed people. It must list competing explanations and the check that would decide between them. The final report has a separate hypotheses table.

## 5. Audit checks

`audit_evidence.py` keeps the original checks and adds these:

- values outside the fixed vocabularies;
- people born less than 100 years ago, with no death recorded, who are not marked `probably-living`;
- hypotheses more than one link away from confirmed people;
- relationships with a final status that the report does not mention;
- repeated queries, and tool names written in the search log instead of the sites searched.

## 6. New scripts

- `build_tree.py` renders the registers as an offline family atlas based on the Genes template. With `--shared` it hides the details of living people.
- `analyze_gedcom.py` finds leads in a supplied GEDCOM tree: weddings during fasts, a first child born soon after the wedding, children with the same name, patronymics that do not match the father, and clusters of deaths. It adapts checks from [genealogy-analyzer](https://github.com/tamvodopad/claude-code-skill-genealogy-analyzer) under the MIT License; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- `hash_artifact.py` can hash a whole folder and write a `SHA256SUMS` manifest.

## 7. References and sources

- Field lessons from real cases, including Yandex Archive Search and paid archive access through Gosuslugi.
- New sources: warsearch.ru, Archium (ДАХмО), СВРТ 1914, polkrf.ru, POISK.RE (marked as a mirror), and sources for Krasnodar Krai, Moscow and France.

## 8. Other changes

- The update check and the README point to this fork.
- Extra evals (`evals/living-relatives.yaml`, `evals/case-hygiene.yaml`) and tests for the new scripts and checks.

## What stays as in the original

The case intake comments, most evals, script messages and the family tree's Russian interface strings remain in Russian, as they do in the original repository.
