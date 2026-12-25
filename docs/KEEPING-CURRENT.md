# Keeping the guide current

**Coverage (December 25, 2026):** 12 files in `pathways/` cover all 13 provinces and territories (one regulator serves both the Northwest Territories and Nunavut). `programs/programs.json` holds funding, support, licensing changes and immigration news. No pathway has been reviewed by a nurse yet.

## Every month
1. `node monitor/check.js` reads every official page and lists new lines, moved pages and pages it could not read.
2. For each changed page, read the page and draft the edit. Quote the sentence that supports it.
3. Search the official sites for new programs, closed programs and immigration news.
4. `node --test engine/*.test.js`
5. `node monitor/check.js --save` stores new fingerprints. It re-dates only the entries whose pages were all unchanged. Set `lastChecked` by hand on an entry only after reading its pages.
6. A person approves the changes before they go live. Only a nurse reviewer fills in `reviewedBy`.

An entry not checked for 35 days shows a warning on the page.

## Rules for every entry
- Official government or regulator pages only. No news sites, agencies, blogs or influencers.
- If we saw only a search summary, use `"read": "search"` and the status `Confirm first`.
- `Open now` needs an official page that says it is open.
- Describe the program. Never tell a nurse that they qualify, and never give personal immigration advice.

## Check by hand
These pages refuse or drop automated reading, so a person must open them: the canada.ca immigration pages and the PEI bursary page. Yukon’s government site (yukon.ca) also refuses.
