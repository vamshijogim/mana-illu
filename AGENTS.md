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
- Deals links: `tools/check_links.py` opens every link in the same job and writes `links.json` (dead, ended, unsure, and the rating, hours and daily price of each returns shop). `addons/deals-links.js` hides what is dead or ended.
- Sharing: nothing sent to family may carry our github.io address, because it shows the account name. Send files (the week is a PDF made on the device, every dish a link) or plain YouTube links. Only exception: the device approval reply for the kids' apps.
- Food and Poker pages: run `python tools/stamp.py` before publishing. Without it an open tab keeps the old page (this happened on 2026-12-23).
- Poker lessons: `poker/school.js` (scenes, questions, quick games, word list). After changing a spoken line, save `PokerCoach.guide.lines(PokerCoach.PK)` as lines.json and run `tools/poker_voice.py`; only new lines are recorded.
- Food list: `vamfit/.github/workflows/food.yml`. Study Notes: `learn-hub/.github/workflows/` (needs the repository secret GEMINI_API_KEY).
- Clock times on GitHub are often late or skipped, so deals, food, lessons and fliers each have several. `tools/done_today.py` (deals) and `vamfit/docs/ran.txt` (food) stop the second run of a day.
- Lessons: `learn-hub/tools/autolessons.mjs` writes missing class lessons (`lessons-src/todo.json`) and SAP lessons (`lessons-src/sap.json`) with three free models in turn. `lessons-src/status.json` says how many were really made and what each model answered. SAP lessons have their own list, `concepts/sap.json`, so the kids' apps never show them.
- Fliers: `learn-hub/tools/fliers.py` reads grocery fliers twice with the free Google AI and writes `learn-hub/fliers.json`; `tools/merge_fliers.py` puts them into `deals.json` after `check_deals.py` agrees.
- Exercise and dinner videos: `vamfit/pick_videos.py` writes `vamfit/docs/videos.js` (all apps read it). `python3 pick_videos.py list` shows every choice, `SAY` in the file gives a clearer search name, `--test` checks the rules.
- Work mentor: text in `learn-hub/tools/lead_lessons.py`, page `learn-hub/lead.js`. After a change run lead_lessons.py, cx_voice.py, lead_audio.py in that order.
- Self-check: `.github/workflows/selfcheck.yml` runs `tools/daily_check.mjs` daily (all apps, live pages, age of every list) and writes `health.json`. A fault counts when it comes twice. The run ends red on a fault. New automatic list: add it to `FEEDS` there.
- Videos: put a public YouTube link in `learn-hub/videos/links.txt` and push; Google's Gemini watches it and writes `learn-hub/videos/<id>.json`. Never scrape YouTube pages.
- AI radar: `learn-hub/tools/ai_radar.py`, see RULES.md point 18.
- Plan and decide: `learn-hub/life.js` (Mana Illu through `addons/life.js`, both kids' apps, Gunateja's app, Study Notes). Kept in `S.edits.life`; merge with `LIFE.merge`, never overwrite. Big screen and Hide amounts are in `addons/life.js` too.
- Answers to selected ideas: `addons/ideas-now.js` first, then the MANA MADE draft. An idea answered in either place is done.
- Audit: `tools/audit.mjs`, part of the daily self-check. `docs/gym.js` in vamfit holds Check my form and Cardio ride.
- Labs and games: `learn-hub/labs.js` (Study Notes and both kids' apps). Spoken lines are recorded by `cx_voice.py`.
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

## Tools that a person must refresh now and then (nothing breaks if they do not)
- Health check "What should I do?": edit `vamfit/build_help.py` (problems, sources, prices, doctors), run it, publish `docs/help.json`. Every tip needs a source or the label "Common sense". Read ratings, insurance listings and prices again about every 3 months; a price older than 45 days hides itself.
- Cooking playlists: `vamfit/read_lists.py` (runs by itself weekly). The breakfast and lunch menu takes its dishes from `MINE` in `vamfit/food_library.py` (first in line), with each dish's shopping items in `BUY`. After a change there, put the same data in `vamfit/docs/index.html` (`"food":{`) and `food/index.html` (`const VF=`): both pages must show the same dish.
- Sharing: anything sent to the family goes as a PDF with links (`sheet()` in `food/index.html`: day, week, shopping). Fix all send buttons together, never only one.
- Immigration page: `addons/immig.js` (page), `addons/immig-data.js` (general steps, questions, lawyers and prices; raise `checked` after a hand check), `tools/immig_news.py` writes `immig.json` in the morning job, `tools/immig_voice.py` records changed lines. Never write family facts in these files.
- Item prices for the Deals search: `tools/item_deals.py`, word list `Q`. Costco gas: `tools/costco_gas.py`. Both run in the morning job on GitHub.
- Lessons with moving pictures: `learn-hub/concepts.js` and `tools/`; a nightly job on GitHub makes new ones and the kids' news (needs GEMINI_API_KEY). `tools/cx_voice.py` records the voice.
- Exercises: no drawn figures (removed 2026-12-23, not realistic enough). A move's name opens YouTube; `vamfit/docs/moves.js` holds the short tips and the recorded voice. The kids' workouts (`vibha/feel.js`, copied to Jeevika by `vibha/tools/make_jeevika_copy.py`) show a countdown ring and a YouTube link for each move; `learn-hub/nolinks.js` lets only workout and cooking videos open.
- Feel good page of the kids' apps: change `vibha/feel.js`, record with `vibha/tools/feel_voice.py`, then run `vibha/tools/make_jeevika_copy.py`.
- The kids' apps show a way back to the hub only when they were opened from the hub in the same tab (`#hub`).

## Before you publish
Work to a finish line, not to a feeling. For every change write down first: the task in one line, what must not change, and the proof that will show it is done. Then:
1. Run `NODE_PATH=$(npm root -g) node tools/check_all.js` (all apps, both sizes). "FAIL" means do not publish. "part" means some buttons were not reached: run that app alone with `SECS=300`.
2. Try the new thing the way the family uses it (tap, copy, paste, open the file), then look at the pictures of both sizes.
3. After publishing, open the live page again, also with an old stored copy.
4. Say what was checked and what could not be checked. A fault the owner had to point out becomes a new line in `check_all.js`, so it cannot come back unseen.

Also, by hand:
Click every button and play every animation at 390 px and 1440 px, light and dark, and look at the pictures. No sideways scroll, no error in the console, no dead button, no study topic that sends a kid to an outside site.

## Device approval (kids' apps)
- Code: `learn-hub/gate.js` (lock page and sealing), `addons/approve.js` (Tools, Approve a device). No server, no AI.
- A child's device makes a key pair the browser will not export. "Ask Dad" sends the public half. The hub seals the app key to that device. The reply opens that device only.
- `approve.enc.json` holds both app keys, encrypted with the hub's own key, so a parent's devices need no approval. If the hub key ever changes, make this file again.
- Family devices (12/26): `addons/devices.js` (Tools, first card) lists devices, makes one-time links, renames, removes. Device side: `learn-hub/devices.js`, `gate.js`. Server: dev* functions in the family script (keeps fingerprints only). A removed device locks when it is next online. A parent's own devices are not listed.
- Gunateja's app: `learn-hub/gunateja/`, a home screen with sub apps (Speak, Food, Bookkeeping, Notes, Calendar). Bookkeeping: `learn-hub/books/` (lessons and words `lines.json`, player `books.js`, voices recorded by the same speak.yml job). Speak part: `learn-hub/speak/` (sentences `lines.json`, voices by `.github/workflows/speak.yml`, shared part `speak.js`, also used by Study Notes tab Speak well and the girls' Study room). Its menu is `mana-illu/food/?view=1`, read only; choices arrive by the `menu` call for approved devices.
- To cut off a lost device: make new app keys (new `vibha/key.enc.json`, `pub.json`, `status.enc.json`, `approve.enc.json`, and the `check` value in the app's GATE.init), then approve the remaining devices again. Never keep the plain keys in a file.
- `vibha/pub.json` is what the daily status update encrypts with; nothing to change in that job.
- Items inside each store sale and what is in each local sale: `tools/details.py` writes `detail.json` in the morning job (also `.github/workflows/details.yml` when that file changes). Deals rows must be single items; whole-store sales go last.
- Menu dishes: `vamfit/food_library.py` plus the long list in `vamfit/more_dishes.py`. After any change run `python3 tools/put_food.py` in vamfit: it writes the same data into VamFit and into `food/index.html` here. A dish returns only after the others had a turn. Extra foods picked under What should I do? come from `vamfit/docs/help.js` and are kept in `vfHelp`.
- New playlist dishes: `vamfit/new_dishes.py` runs each morning in `food.yml` after `read_lists.py`, sorts new videos by title and writes `vamfit/docs/added.json`; both apps read it. Check the sorting with `python3 new_dishes.py --test`. To add a whole new playlist, put its id in `LISTS` in `read_lists.py`.

## Following the person, and lasting 25 years
- Owner: `addons/me.js` (About me now) saves `mana.me.v1` and `edits.me`: job, next job, visa stage, food days, words never to show, first Horoscope topic. Readers: `learn-hub/role.js` (career plan with no AI), `addons/immig.js` top block, `vamfit/docs/pref.js` (Food and VamFit dinners), `addons/horo.js`.
- Notes and reminders: `learn-hub/notes.js` (box, sorting, dates, joining two devices) used by `addons/notes.js` on Home (`mana.notes.v1` and `edits.notes`) and by both girls' apps (`nt.v1.<app>`, device only, no microphone). New words for a group: one line in `FOOD` or `group()`.
- Students: `learn-hub/path.js`. Typed goal, year of study that moves on every August, topics, steps, projects, questions, news group. Add a field as one line in `F`; test with a few typed goals and the years up to 2056. An unknown goal gets the general template with its own name.
- `tools/check_future.js` opens every app in later years. `tools/daily_check.mjs` runs it every day for 25 years ahead.
- Down or gone: `learn-hub/keep-sw.js` keeps each app's public files on the device. `index.html` keeps the last private page and data, locked with the device's key. `tools/make_offline.py` makes one file that opens the hub and Horoscope with no site at all (private, OneDrive only).
- To move to another host: copy the five app folders side by side to any web host that serves plain files, then replace the old address in the files (`grep -rl vamshijogim.github.io`). The family server is one Google Apps Script; its code is in the backup.

## Before you start (every Claude)
Read RULES.md, then the Gmail draft WORK REGISTER, then `git log -15` here. If it exists, improve it; do not rebuild it. Claim, work, close.
- Brands: `addons/brands.js` is the one list for Food, VamFit's shopping table and Deals > Food. Add a brand or a Bobby pick only when a source page names it, with the date seen. The daily price job adds `Brand: X` to a sale row when the store ad starts with a known brand.
- Gunateja's app may change dishes: `GMENU` in `learn-hub/gunateja/`, server calls `pick` and `devPicks` (Devices.gs), joined in `addons/food.js`; the newest choice wins.
- Desi Mandi's flier: `learn-hub/tools/fliers.py` reads the store's own public list (desimate.app) every morning, no AI; when that list is over, the pictures of desimandi.flyerify.com are read twice like the other fliers. Prices show only between its two dates; a finished flier is not shown. Patel Brothers and India Bazaar have no readable current list, so they are links.
- Casino games (tab in Poker Coach): `poker/tables.js` is blackjack, video poker, craps, baccarat (right moves are calculated); `poker/bets.js` is Which bet, and when; `poker/slots.js` is the pages. Since 12/31 there are no copies of slot machines: the page `real` links to the maker's own free app, and old addresses (`play-zeus` and so on) end there. `poker/reel.js` and `spins.js` stay as the computer model behind the bet page, `poker/reelview.js` draws the small pictures. After any change run `node tools/check_slots.js phone logic` and the other parts. New spoken lines: `tools/poker_voice.py`.
- Approved ideas: the hub's saved entries hold only approvals without an answer. When a batch is answered, add its ids to `addons/ideas-old.js` (id, title, app, day) and the answers to `addons/ideas-now.js`. The draft MANA BUILD QUEUE then holds only what is open.
