# Finding living relatives on social networks and the open web

Read this file in step 6c. The goal is to find people who continue the researched family lines. Such relatives may hold documents, photographs, letters and family stories that archives do not have.

## 1. When to search

- During the main pass, without a separate question to the user, as soon as a line that may have living descendants is found: children, grandchildren and great-grandchildren of ancestors, descendants of their siblings, and branches that left through migration, evacuation or deportation. Do not wait for the historical part to finish; add new lines as they are found.
- At the user's direct request: find the descendants of a particular ancestor or a relative with whom contact was lost.
- Start with living lines the user named and with profile and channel links the user sent.
- Skip only if the user turned the step off (`scope.modern_relatives_search: false` or a refusal in chat). After a focused question, such as reading one record, start once it is answered.
- Continue until the user stops the research or another condition from SKILL.md, Autonomous research, point 6 applies: each relative found and each new branch yields new queries.

## 2. Query data

Take from the case registers:

- the line's surnames, including women's maiden names and all married surnames; a rare surname gives fewer namesakes;
- ancestors' full names: descendants publish them in 9 May posts, on Immortal Regiment pages and in family albums;
- the home village, district and places of resettlement, evacuation or exile;
- names of known relatives and approximate birth years of later generations.

## 3. Signing in to social networks

If people search or a profile opens only after sign-in, open the platform's sign-in page in the in-app browser and ask the user once to sign in (`browser-and-captcha.md` §5a); until then mark the route `blocked`. After sign-in, search in that session. Never enter passwords, create accounts or extract cookies and tokens for use outside the browser. Until the user signs in, continue web searches across sites and checks of descendants' pages.

## 4. Routes

Start with sources where the link to the ancestor is already visible, then move on to name searches:

1. **Ancestors' pages kept by descendants.** Immortal Regiment («Бессмертный полк»: the "Soldier's family" section and the page author), «Дорога памяти», «Бессмертный барак», Geni, MyHeritage and FamilySearch trees (the tree author or profile manager), VGD forum threads with relative-search notices, and obituaries in the local press. If a page author states their relationship to the ancestor, check that author first.
2. **Web search restricted to social-network sites.** For VK and OK try Yandex; for Facebook and Instagram, Google and Bing. According to press reports, VKontakte completed its move to the `vk.ru` domain in summer 2026; `vk.com` links remain in search indexes, so query both. Write `site:` and OR operators in the syntax of the specific search engine. The examples are for Google; Yandex uses `|` for "or".
   - `site:vk.ru OR site:vk.com "<ancestor's surname, given name and patronymic>"`
   - `site:ok.ru "<surname>" "<village or district>"`
   - `site:facebook.com "<surname>" "<maiden name>"`
   - `"<ancestor's full name>" прадед OR дедушка OR "бессмертный полк"`
3. **Search inside social networks** in the user's session: people on VKontakte (`https://vk.ru/search/people?q=<Surname Given-name>`), on Odnoklassniki (`https://ok.ru/search?st.query=<Surname Given-name>`), on Facebook (`https://www.facebook.com/search/people/?q=<Surname Given-name>`). These link formats were not verified. Use search filters where available (city, age and so on) to narrow results. According to a press report, VK's «Найди меня» ("Find me") service searches VKontakte and Odnoklassniki at once by given name, surname and approximate age; access to it was not verified.
4. **Place communities.** Open groups of villages, districts, schools and enterprises, groups of people from the same area and of former classmates, and regional genealogy groups. In posts for memorial dates and in comments, descendants and old residents publish photos of ancestors, lists and recollections.
5. **Emigration.** For branches that left for Israel, Germany, the USA, the Baltic states and other countries, use Facebook, Instagram and community sites; write given names and surnames as they are written in the country of residence (`ex-ussr-locale-guide.md`).
6. **Telegram.** A public channel can be read without sign-in at `https://t.me/s/<channel>`, and searched at `https://t.me/s/<channel>?q=<query>`. One session in a channel makes one log row with all keywords in `query`.
7. **Company registers.** Articles of association and register extracts (for example Pappers and INPI in France) sometimes give a relative's maiden name or full name. Take only linking facts from them: given name, surname and birth year. Mention a company only if it proves the relationship itself (a family firm), without living people's positions.

## 5. Boundaries

- Search by the case's lines and details. Do not browse every namesake in turn or run bots and scrapers: the platform may block the user's account for it.
- Do not get around a private profile: no third-party "viewers", archives of private pages or fake accounts. A friend request or a follow is already contact (§7).
- Never use «пробив» (personal-data lookup) services, data leaks or personal-data aggregators (`privacy-and-safety.md` §7).
- Keep phones, addresses, personal email, workplaces, movements, daily routines and financial information out of registers, notes and reports. Record a living person's full birth date only if it is needed to find a birth record (for example, of the user's father); it stays out of the sharing copy. Record a city from a profile if it helps tell candidates apart.
- Do not save or register as a source an export from a lookup service, a leak or an aggregator that the user brought; explain why once. A fact the user knows personally is recorded as their testimony.
- Do not create a `person_id` for strangers from comments and friend lists until they become candidates under §6.
- Never search for minors. Skip a profile that looks like a child's or a school pupil's and do not record it.
- Never use facial recognition or reverse image search on photos of living people. A reverse search on an old photo of a deceased ancestor sends a family photo to a third-party service, so it needs the user's explicit permission (`privacy-and-safety.md` §4).

## 6. Candidate and evidence

Register profiles and posts as artifacts and assess them under `evidence-protocol.md`:

- profile: `source_type=social-profile`, `originality=derivative`, `directness=lead-only`;
- post about an ancestor: the story is family testimony with the post author as informant; a document scan in the post is `image-of-original` with provenance "family archive, published on <network>". Reposts, copies of the post and the same author's Immortal Regiment page share one `independence_group`.

Add a person to `person-register.csv` if at least one case-related detail matches besides the surname:

- they publish the full name, photo or story of an ancestor from the case;
- the profile or posts name known relatives;
- the maiden name in the profile matches the line;
- the home place or place of resettlement matches the case.

Count an age that fits the generation and the current city only together with one of these details. A post for an anniversary or birthday gives the event date as an indirect claim citing the post; the post may have appeared a day earlier or later, and the claim says so. For a living person record the full date only under the condition in §5 and keep it out of the sharing copy.

If there are few details, show the user the candidate's profile or photo for identification and record the answer as their testimony (`source_type=user-statement`) with the same `independence_group` as their other messages.

Record profiles where only age or city matched besides the surname in `search-log.csv` as a count, without names or links.

For a candidate record the name as in the profile, links to the profile and to posts with matches, the access date, the matching details, the presumed place in the tree and `living_status=probably-living`. Enter the link in `relationship-register.csv` as one `relative-of` hypothesis with the nearest person whose family link is confirmed; describe the presumed place in the tree in `rationale`. Raise the status under SKILL.md steps 7–9: the profile stays a lead, a relative's story stays family testimony, and documents from their archive are assessed as documents. Save the post about the ancestor or the matching profile line; a snapshot of the whole page, feed or friend list is not needed.

## 7. Contact

- Without the user's direct instruction, do not message candidates, send friend requests, comment or post announcements (`privacy-and-safety.md` §9). Show the user the candidates with their matching details and prepare a draft first message.
- In the draft: who is writing, which ancestor and why a link is presumed, what is asked for (a story, photos, documents), and that the recipient is free not to reply. Do not present the presumed relationship as fact. Mention repression, adoption, a possible paternity discrepancy or criminal convictions only on the user's decision. Do not attach the user's documents or other relatives' data.
- If the link rests on DNA, adoption or a possible paternity discrepancy, do not propose contact automatically (`privacy-and-safety.md` §5): show the user the candidates and the risks, and prepare a draft if the user decides to make contact.
- Do not pass messages through intermediaries (newsrooms, employers, organizations) until the candidate meets the §6 threshold and the user has instructed that specific contact.
- When instructed, send each recipient one message; if there is no reply, do not repeat it without a new decision by the user. Register a reply as an artifact and analyze materials received under step 3.

## 8. Report

Show candidates in section 12 of `final-report.template.md`. In the sharing copy replace them with `P-....` or initials and remove profile links (`privacy-and-safety.md` §8). In the coverage list the platforms and queries checked. "Not found" means only that the profile did not turn up in the sources checked: it may have been made private, deleted or hidden from search.
