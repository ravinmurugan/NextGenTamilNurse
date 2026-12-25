# NextGen Tamil Nurse

NCLEX practice and a licensing guide for Tamil and South Indian nurses. English first, with Tamil help. Everything here is a draft until a nurse reviews it.

- `app/` the guide: routes for every Canadian province and territory, plus programs and news
- `pathways/` licensing rules, one file per regulator, each with official sources
- `programs/` funding, support, licensing changes and immigration news
- `engine/` works out a nurse's route. Test: `node --test engine/*.test.js`
- `monitor/` checks the official pages for changes. Run: `node monitor/check.js`
- `questions/` [question format](docs/QUESTION-FORMAT.md), builder and checks. The questions themselves stay out of this public repository
- `review/` page where nurses check each draft question
- `.claude/agents/clinical-reviewer.md` AI second check for high-risk questions. It never counts as a nurse
- `demo/` NCLEX quiz demo
- `social/` post images. Build: `node social/build.js`
- `docs/` [plan](docs/ARCHITECTURE.md), [monthly check](docs/KEEPING-CURRENT.md), [weekly prompt for Muse](docs/MUSE-WEEKLY.md)
