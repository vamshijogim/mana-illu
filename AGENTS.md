# Guide for whoever maintains these apps

Written so a person or any AI coding tool can take over. Nothing here depends on one AI vendor.

## The apps (plain HTML and JavaScript, no build step, GitHub Pages from `main`)
| Repo | App |
|---|---|
| mana-illu | Family hub. The private page comes from a Google Apps Script web app; `index.html` loads it and `addons/*.js` extend it |
| vamfit | Fitness. Edit `docs/index.html` and `gym_card_template.html` together; raise the cache name in `docs/sw.js` and `build_site.py` |
| learn-hub | Study Notes, plus files shared with the kids' apps (`kidkit.js`, `kidstudy.js`, `kkplus.js`, `lesson.js`) |
| vibha, jeevika | The two kids' apps. Each stands alone |

## What runs by itself
`runs.json` is the list and `auto.json` holds the last deals run; the app shows both under "What runs by itself". Keep `runs.json` true when a job changes.
- Deals: `.github/workflows/deals.yml` runs `tools/auto_deals.sh` every morning. No AI, no keys. To run it now: Actions, Daily deals refresh, Run workflow.
- Food list: `vamfit/.github/workflows/food.yml`. Study Notes: `learn-hub/.github/workflows/` (needs the repository secret GEMINI_API_KEY).
- GitHub switches scheduled jobs off after 60 days without repository activity. The daily commits count as activity.

## How to make a change
1. Pull the newest version. Change a copy, test it on a phone-size (390 px) and a laptop-size (1440 px) window, then push to `main`.
2. Mana Illu: change files in `addons/`, then raise the `?v=` of that file in `index.html`. Do not edit the private page here.
3. Add one entry to `whatsnew.json`. The kids' apps show no "new" sign; list their changes in this repo's `whatsnew.json` instead.
4. Any study feature gets a version in both kids' apps at the same time.

## Rules
- These repos are public: never put names with private facts, money, health, immigration details, keys or private links in them.
- Free services only. Send no personal data to outside companies.
- The kids' apps never link to the family hub.
- Show nothing instead of guessing: a price or date that could not be read is hidden, never estimated.
