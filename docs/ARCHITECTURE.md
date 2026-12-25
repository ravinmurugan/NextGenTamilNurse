# Architecture: a licensing guide for internationally educated nurses

Status: proposal, December 25, 2026. Rules quoted here were read on that date and have not been reviewed by a regulator or lawyer.

## 1. What we are building

One place where a nurse educated anywhere can:

1. enter their education, licences, experience and goals once
2. compare provinces and states, and see which routes look open to them
3. follow a personal checklist with official links, dates and documents
4. prepare for the NCLEX, in English, with optional help in their own language
5. get ready for work in the new country

**Language rule: English is always shown.** It is the language of the exam, the paperwork and the job. Tamil is optional help beside it, never a replacement. Malayalam, Telugu and Kannada can follow when a nurse who speaks the language can review the wording.

**Community:** Tamil nurses first, then the rest of South India. The core guide stays free.

**Start with one group: Tamil-speaking nurses educated in India who want an RN licence in Nova Scotia or Ontario.** The design covers every country, but each new province or state is a promise to keep its rules correct. Two done well are more useful than 60 that go out of date.

## 2. What the current rules taught us

| What the regulators say | What the design must do |
|---|---|
| **Nova Scotia** changed its rules on December 1, 2026 and changes them again on May 4, 2027. Most applicants without a job offer cannot apply until then. [1] | Store rules with dates. Show what applies today and what changes next. |
| Nurses licensed and recently practising in India can apply directly to Nova Scotia with a job offer there. That ends May 4, 2027. [2] | The route depends on country, job offer and date, not only on the province. |
| Nova Scotia requires work authorization **before** applying. [1] Ontario accepts proof **any time** during the application. [3] | Each place needs its own step order, not one shared checklist. |
| Ontario starts with an education credential assessment. [3] BC starts with Inspire Global Assessments. [4] Nova Scotia is moving to NNAS. [1] | Never assume one credential service. A wrong guess costs a nurse money. |
| Ontario looks at practice in the last 3 years. [5] Nova Scotia accepts several options, including 320 hours in 5 years. [6] | Collect dates and hours, not just "years of experience". |
| Ontario and BC say applicants must submit their own applications. Ontario also says never to share login details. [3][4] | We guide. We never apply for anyone or ask for a regulator password. |

Several guides and blogs we found contradicted these pages or were out of date. **Only regulator and government pages count as sources.**

## 3. The main idea: rules are data, not text

```
Regulator page -> change alert -> person reviews -> dated pathway file
                                                          |
Nurse's profile ----------------------------------> rules engine -> personal plan
                                                          |
                                             translation and plain-language help
```

- **Pathway file:** one per province or state. It holds routes, steps, dates, a source for each rule, the date last checked and the reviewer.
- **Rules engine:** compares the profile with the file. It returns *open*, *closed until a date*, or *need more information*. It never guesses.
- **Wording:** the guide says "Applications open" and "You marked this done", or "Matches what you told us" when a step comes from an answer. It never says "you qualify" or "looks met". Only the regulator decides.
- **AI:** it can translate, explain, and draft rule updates for review. It must not decide eligibility or publish a rule.

A small working version is in this repo: `pathways/ca-ns.json`, `pathways/ca-on.json`, `engine/evaluate.js` and its tests. Both files are drafts (`reviewedBy` is empty) and must not be shown to nurses as guidance yet.

## 4. What we ask the nurse

Ask only when an answer changes the plan, and say why each question is asked.

| Stage | Information |
|---|---|
| **First visit, no account** | Country of nursing education, qualification, where licensed, whether practising now, target places |
| **To build the plan** | Graduation date, last practice date, hours in the last 5 years, English or French proof and date, NCLEX result, job offer |
| **To track progress, with an account** | Current job title, employer type, unit or specialty, years of experience, work authorization (yes/no), steps done, document expiry dates |
| **Do not collect** | Passport or SIN/SSN numbers, regulator passwords, health information, criminal history, document uploads in version 1 |

The current employer's name is optional. Employer type and specialty are usually enough, and some nurses may not want their employer to know they are leaving.

## 5. System

| Part | Choice | Why |
|---|---|---|
| Web app | Next.js, installable on phones | One codebase, works on low-cost phones, pages can be found in search |
| Database and login | Supabase, Canadian region | Each nurse can read only their own rows |
| Hosting | Vercel | Simple to run and to preview changes |
| Rules and questions | Files in this repo | Every change has a date, an author and a review |
| Page monitoring | Monthly check of every official page (`monitor/check.js`) | Drafts changes for a person to approve. Never publishes a rule by itself |
| Reminders | Email | Expiring tests, reopening dates, rule changes |

**Main tables:** `profiles`, `education`, `licences`, `employment`, `language_tests`, `goals`, `plan_steps`, `consents`, `question_attempts`.

**When a rule changes:** a reviewer approves the new file, the engine re-runs saved plans, and affected nurses are told what changed. A rule not checked for 35 days shows a warning.

## 6. Legal and safety limits

1. **Immigration.** In Canada, only authorized people such as lawyers and licensed consultants may give immigration advice for payment. [7] IRCC's examples of advice include telling someone which immigration option to pursue. [8] So we explain what a regulator needs, link to official pages, and refer personal questions to an authorized professional. **Get legal advice before charging for any personal plan, and before launching in the US.**
2. **Privacy.** Consent in plain language, download and delete buttons, no selling data, and no sharing with recruiters unless the nurse chooses it each time. Users will live under several countries' privacy laws, so get a privacy review before collecting accounts.
3. **Independence.** If recruiters or course sellers ever pay us, say so clearly, and never let payment change a route's order.
4. **No promises.** We are not a regulator, and we do not guarantee a licence, visa or job.
5. **Exam content.** Original questions only, each reviewed by a nurse.

## 7. Build order

| Phase | Contents | Move on when |
|---|---|---|
| **0. Prove it** | Nova Scotia and Ontario route checker, no accounts, 5 demo questions | A second nurse has reviewed both files, and 10 nurses have tried it |
| **1. Canada core** | Accounts, saved plan, reminders, 50 questions. Add BC and Alberta | People return to update their plan |
| **2. All of Canada** | Remaining provinces and territories. Quebec needs its own French-language work | Every file is checked on time for 3 months |
| **3. USA start** | Texas, New York, California, Florida, plus the Nurse Licensure Compact | US legal review done |
| **4. USA and transition** | More states, workplace readiness, mentors, more languages | Reviewers exist for each region |

The US is a separate stage, not a copy of Canada: each state board sets its own rules, and immigration screening is a separate process from the licence.

## 8. Biggest risks

| Risk | Answer |
|---|---|
| Wrong or old rule harms someone's plan | Source and date on every step, two-person review, stale warning |
| Too many places, too few reviewers | Add a place only when someone is named to maintain it |
| Building before there is an audience | Phase 0 has no accounts. The social posts lead to it |
| The name limits a global product | Keep NextGen Tamil Nurse as the first community. Choose a neutral name before Phase 1 |

## 9. Decisions needed

1. Start with India-educated nurses, Nova Scotia and Ontario? *Recommended: yes.*
2. Who is the second nurse reviewer? *Needed before anyone uses the checker.*
3. Free during Phase 0? *Recommended: yes. It keeps testing simple.*
4. One name or two? *Recommended: a neutral product name, with NextGen Tamil Nurse as its Tamil community.*

## Sources

1. [NSNMR: changes effective December 2026](https://www.nsnmr.ca/explore-nsnmr/news-and-media/news/2026/new-registration-and-licensing-changes-effective-december-2026)
2. [NSNMR: questions and answers on the changes](https://www.nsnmr.ca/sites/default/files/documents/Registration/QA-IENLicensurePathwayDec.1.pdf)
3. [CNO: guide for applicants outside Canada](https://www.cno.org/become-a-nurse/registration-guides/outside-canada)
4. [BCCNM: internationally educated nurses](https://www.bccnm.ca/RN/applications_registration/how_to_apply/InternationalEN/Pages/Default.aspx)
5. [CNO: evidence of practice](https://www.cno.org/become-a-nurse/registration-requirements/evidence-of-practice)
6. [NSNMR: currency of practice](https://www.nsnmr.ca/registration-licensing/licensure-requirements-nurses/currency-practice)
7. [Immigration and Refugee Protection Act, section 91](https://laws-lois.justice.gc.ca/eng/acts/i-2.5/section-91.html) (read through search excerpts)
8. [IRCC questions and answers on section 91, May 2025](https://ccrweb.ca/sites/ccrweb.ca/files/2025-05/Section_91_IRPA_IRCC_Questions_and_Answers_May2025.pdf) (read through search excerpts)
