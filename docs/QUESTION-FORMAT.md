# Question format

One record per question. The question bank itself is **not** in this repository while the repository is public: it lives in `bank/`, which git ignores, and on the private review page.

| Field | What it holds |
|---|---|
| `id`, `version` | Fixed id, and a version that goes up with every change |
| `status` | `draft`, `clinical`, `language`, `approved` or `retired` |
| `type`, `scoring` | `single` (all or nothing) or `sata` (select all, +1 for each right choice and -1 for each wrong one, never below 0) |
| `category`, `step` | NCLEX-RN client needs category and clinical judgment step |
| `difficulty`, `highRisk`, `country` | 1 to 3, whether it needs two clinical reviewers, and `both`, `ca` or `us` |
| `misconception` | The wrong idea the question is built to find |
| `stem`, `options` | English only. Every option has its own reason, right or wrong |
| `words` | Hard non-clinical words with a plain meaning. They must not give away the answer |
| `rationale` | Key cue, rule, what would change the answer, memory line, Tanglish help, Canada and US note |
| `sources` | Title, publisher, link, date checked and how it was checked |
| `toConfirm` | A point the source check did not settle. It blocks approval |
| `author`, `originality`, `reviews`, `history` | Who wrote it, the originality statement, reviews by version, and changes |

## Rules

1. English is always complete on its own. Tanglish is extra help underneath.
2. A question can be approved only when, **for its current version**: a nurse has passed the clinical content (two different nurses if `highRisk`), nobody has an open change request, a Tamil speaker has passed the Tanglish, a reviewer does not recognise it from any question bank or exam, and `toConfirm` is empty.
3. High risk means insulin, anticoagulants, opioids, potassium, magnesium, lithium, transfusion, isolation and emergency priority.
4. Changing a question raises its version, so earlier reviews no longer count.
5. Never copy or rebuild questions from a question bank or a real exam.
6. Values are shown in both units where Canada and the USA differ.
7. The writer never approves their own question.

`how: "search-summary"` means the source was found and its key point read in a search summary, not on the page itself. The clinical reviewer opens the link before passing the question.

## Commands

- `node questions/build.js 2026-12-25` builds `bank/questions.json` from the author files. The date is the day the sources were checked.
- `node --test questions/*.test.js engine/*.test.js` runs the tests.
- `review/index.html` is the review page. Publish it with `bank/questions.json` beside it as `questions.json`, and keep it private.
