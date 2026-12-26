/* Answers to the 137 ideas Vamshi selected on 12/25 and 12/26. ideas.js reads this list first; the older answers stay in the MANA MADE draft.
   One row: ids, status (built, tip, needs, cant), what and where in plain words, where the button goes (a page of this app as view:name, or a link). Nothing personal in this file. */
(function () {
  'use strict';
  var G = 'https://vamshijogim.github.io/', V = G + 'vamfit/', S = G + 'learn-hub/', KID = G + 'vibha/', N = {}, A = [
    // built on 12/26
    ['nRXHWckVxoM-0 nRXHWckVxoM-2 79WJ0YNDY6E-2', 'built', 'Home, tile Plan and decide, Help me decide. Six advisors answer, argue and vote, and you get one verdict. Every decision stays in a list with a day to look back.', 'view:life'],
    ['-D5ljr4Icl8-1 -D5ljr4Icl8-2 bUphzpMFaQQ-0 KIZbmH_1LY8-1 KIZbmH_1LY8-2', 'built', 'Home, tile Plan and decide, Projects. Steps with days and cost; tap To do, Doing, Done. When a step is late, all dates after it move, and the total is always right.', 'view:life'],
    ['KIZbmH_1LY8-5 omihvjf0A2k-3', 'built', 'Both girls\u2019 apps: Study room, Plan and decide, Projects. It has ready steps for a college application and a science project, and shows how much is done.', KID],
    ['_YRSEH3D9aw-3', 'built', 'Home, tile Plan and decide, What I improved. Write a small fix and its result; one tap copies the report. Also in Study Notes, Program Manager. The girls have My wins.', 'view:life'],
    ['_YRSEH3D9aw-2', 'built', 'Both girls\u2019 apps: Study room, Plan and decide, Skills check. Seven skills from 1 to 5, then one step and a short lesson for the weakest two. You have it too, in Plan and decide.', KID],
    ['-tu8LOhwJQI-0 tQfzIHSw2ds-3 KIZbmH_1LY8-0', 'built', 'Home, tile Big screen: a large clock, what is next, today\u2019s food and reminders. Open this page in the TV\u2019s browser or on a tablet. It cannot replace the TV maker\u2019s own menu.', 'view:board'],
    ['QQBEzI00z1U-2', 'built', 'The eye button at the top of every page. It covers money and health numbers on that device until you tap it again.', 'view:money'],
    ['lEAE91WsXZg-1 w62xslOGQbI-0 omihvjf0A2k-1 dU1yOt4IZC4-4 pIcPXWvUY9s-1 oz2CwrPV2Rg-1', 'built', 'Study Notes, Mentor: How long (short, normal, deep) and My rules for the mentor. Every lesson, answer and episode follows them.', S + '#new-mentor'],
    ['lEAE91WsXZg-5', 'built', 'Study Notes, Mentor: Copy a note to continue later. It copies your goal, last lessons and weak points, and saves them in My Notes.', S + '#new-mentor'],
    ['Uq4JaW1KeEE-2', 'built', 'VamFit, Gym tools, Check my form. Film one set, watch it slowly, answer four questions. Next time it shows what to fix. The video never leaves the phone.', V],
    ['FYKWd9dY79Y-0', 'built', 'VamFit, Gym tools, Cardio ride. A road that moves faster when it is time to push, with a beep at every change.', V],
    ['FYKWd9dY79Y-2 -tu8LOhwJQI-3', 'built', 'Both girls\u2019 apps: Study room, Labs and games, Surf the answer. They can draw their own rider. It plays with math, words and science.', KID],
    ['FYKWd9dY79Y-3', 'built', 'Both girls\u2019 apps: Study room, Labs and games, Mouse and cheese. Ten levels about slope.', KID],
    ['-tu8LOhwJQI-5', 'built', 'Both girls\u2019 apps: Study room, Labs and games, State race. Real 2020 Census people and land; the computer plays against them.', KID],
    ['GTbE7UcBZ18-6', 'built', 'The new games have number goals: 9 of 10 in Surf the answer, 10 levels in Mouse and cheese, 12 turns in State race.', KID],
    ['Uq4JaW1KeEE-3 GTbE7UcBZ18-2', 'built', 'Quiz answers are checked on the device, at once. A program also tests the games before every change: thousands of questions, and every level solved.', KID],
    ['mQZB0l-rhxE-0 mQZB0l-rhxE-1 mQZB0l-rhxE-2 oz2CwrPV2Rg-0 oz2CwrPV2Rg-3 wQ9X4uJJRYk-0 wQ9X4uJJRYk-1 hLC44wYPa7g-0 K7mQDBvy7xg-1 Uq4JaW1KeEE-1 8Pg6G5h05hk-3', 'built', 'The daily self-check opens every app on phone and laptop size. New: it also looks for unused code, worn AI words, buttons without a name, pale text and slow or jumping pages.', 'view:auto'],
    // was there already
    ['tQfzIHSw2ds-0 tQfzIHSw2ds-2 w_tgf08Ci8o-2 _YRSEH3D9aw-1', 'built', 'Already in Study Notes: episodes with two voices, Drive mode that asks and listens, and Panel Session, a spoken mock interview with a score.', S],
    ['tQfzIHSw2ds-1 -D5ljr4Icl8-4 GTbE7UcBZ18-7 w_tgf08Ci8o-1', 'built', 'Already in Study Notes: lessons with moving pictures that follow the voice, and process maps you can tap.', S],
    ['Uq4JaW1KeEE-0 vmIRKqOxa2w-0 vmIRKqOxa2w-4', 'built', 'Already in Study Notes, More, Certification: practice questions with reasons and a timed mock. An answer counts once.', S],
    ['hclMTAG-PMw-1 KIZbmH_1LY8-3 bUphzpMFaQQ-1 GTbE7UcBZ18-0 omihvjf0A2k-4', 'built', 'Already in Study Notes: Library, Knowledge base and My Notes keep your lessons, scripts and maps, sorted by topic.', S],
    ['7xobCdCPdlU-2 bUphzpMFaQQ-2 wbmEp6IsIe4-2 0bl_cwNGVmM-2', 'built', 'Already in Study Notes: your progress on top, a memory of your background and weak points, and the next step.', S],
    ['GTbE7UcBZ18-3', 'built', 'Already runs: jobs on GitHub make new lessons, episodes and the weekly mentor plan. You see them under What runs by itself.', 'view:auto'],
    ['vtI-k9Zt_LI-3 hLC44wYPa7g-1 79WJ0YNDY6E-1', 'built', 'Already in Study Notes: Check facts under an answer looks for sources again. New lessons pass a program check before they are published.', S],
    ['FYKWd9dY79Y-1 QQBEzI00z1U-0 vtI-k9Zt_LI-2', 'built', 'Already on Home, in Notes and reminders: Say it. Speak, and it becomes a note with day and time. In other boxes use the microphone on the keyboard.', 'view:home'],
    ['w_tgf08Ci8o-4', 'built', 'Already on Home, in Notes: Add to Google Calendar. A calendar reminder shows on your watch too. A real watch app is not possible from a web page.', 'view:home'],
    ['hclMTAG-PMw-0 0bl_cwNGVmM-0 jpGzpCcCKhw-0 _YRSEH3D9aw-0 omihvjf0A2k-0', 'built', 'Already on Home: today\u2019s plan, Needs you now and Reminders, refreshed by the morning run.', 'view:home'],
    ['tQfzIHSw2ds-4', 'built', 'Already on Home: the row of app tiles.', 'view:home'],
    ['QQBEzI00z1U-1', 'built', 'Android and Chrome: hold the Mana Illu icon for Food, Deals, Save a link and Tools. An iPhone does not allow it for web apps.', 'view:home'],
    ['7xobCdCPdlU-0', 'built', 'Already in Discover: the AI news refreshes by a GitHub job.', 'view:ideas'],
    ['7xobCdCPdlU-1 GTbE7UcBZ18-1 wbmEp6IsIe4-0', 'built', 'Already works: food, gym, notes and your profile are the same on phone and laptop, and the daily jobs run without your computer.', 'view:auto'],
    ['jpGzpCcCKhw-1', 'built', 'Already in Money: Subscriptions and renewals, with price rises and trial ends. You add each one once.', 'view:money'],
    ['jpGzpCcCKhw-4', 'built', 'Already runs: the daily job sorts new mail into your Gmail labels.', 'view:auto'],
    ['hclMTAG-PMw-2 KIZbmH_1LY8-4 wbmEp6IsIe4-3 79WJ0YNDY6E-0', 'built', 'Already in VamFit: workout, yoga and meals for each day, from your own video lists and your goals.', V],
    ['vmIRKqOxa2w-3', 'built', 'Already built: each person has a separate app, and Family devices shows and removes phones and laptops. It starts fully after you paste the devices script.', 'view:devices'],
    ['6I2CJ1GBeLg-0 6I2CJ1GBeLg-1 6I2CJ1GBeLg-2 6I2CJ1GBeLg-6 8Pg6G5h05hk-0 zEVZoLW2Uc8-0 zEVZoLW2Uc8-1 vtI-k9Zt_LI-0 lEAE91WsXZg-4 GTbE7UcBZ18-5 wQ9X4uJJRYk-2 6I2CJ1GBeLg-5', 'built', 'Already in the code: one guide (AGENTS.md) and one rule book (RULES.md) that any person or AI can follow, with lessons learned and shared style files.', 'view:auto'],
    ['vmIRKqOxa2w-1 8Pg6G5h05hk-2 vmIRKqOxa2w-2', 'built', 'Already a rule: no app can move money or file taxes, mail and files are never deleted without you, and keys are never shown.', 'view:auto'],
    // habits, or something Claude does
    ['nRXHWckVxoM-1', 'tip', 'Study Notes already answers from your lessons and from sources. For one expert, type the name in Mentor: Explain pricing the way that person would.'],
    ['oz2CwrPV2Rg-2 GTbE7UcBZ18-4', 'tip', 'Start with the goal: I need this so that\u2026 The Mentor and the Ask Claude buttons already repeat your goal first.'],
    ['QQBEzI00z1U-3 omihvjf0A2k-2', 'tip', 'Open Study Notes in two browser windows on the laptop, one for the audio and one for the map. On the phone, the audio keeps playing while you read.'],
    ['w62xslOGQbI-1 w62xslOGQbI-2 wbmEp6IsIe4-1', 'tip', 'You already change these yourself: the daily times on Home, the mentor\u2019s rules in Study Notes, and your profile in About me. No AI changes your day without you.'],
    ['pIcPXWvUY9s-0 jpGzpCcCKhw-2', 'tip', 'Ask Claude in chat: Draft a reply in my style. Claude can read your sent mail there. The app does not send mail text to an outside AI.'],
    ['0bl_cwNGVmM-1 0bl_cwNGVmM-4 8Pg6G5h05hk-1 8Pg6G5h05hk-4', 'tip', 'This is a Claude setting, not part of the app. Your rules are saved in Claude and Claude Duet, and long work runs in a cloud chat.'],
    ['lEAE91WsXZg-3 lEAE91WsXZg-6', 'tip', 'Only Claude can do this. In a chat, tap + and then Connectors to switch one off. After a long break, start a new chat and paste the note from Study Notes.'],
    ['6I2CJ1GBeLg-3 6I2CJ1GBeLg-4 hLC44wYPa7g-2', 'tip', 'For the AI that builds the apps, not for you. The rule book already covers it, so more folders would only repeat it.'],
    // needs something first
    ['-D5ljr4Icl8-0 -D5ljr4Icl8-3', 'needs', 'Useful only with your own yard. Say Build the yard planner when you want it.'],
    ['0bl_cwNGVmM-3', 'needs', 'Your other Gmail accounts can be joined in Claude, Settings, Connectors. Only you can sign in.'],
    ['K7mQDBvy7xg-2', 'needs', 'Mail and files are read only by the daily Claude job. A direct link from the apps would send private mail outside, so I left it out unless you decide otherwise.'],
    ['hclMTAG-PMw-3', 'needs', 'Study room has the steps for an application, and the mentor can ask questions about an essay. A checker for a full draft would send personal stories to an outside AI, so it needs your yes.'],
    // not possible or not wise
    ['-tu8LOhwJQI-2', 'cant', 'Listening to a live call means recording the other person and sending the voice outside. Use Speak well before the call: type the problem and practise the words.'],
    ['-tu8LOhwJQI-1', 'cant', 'A web page cannot read the motion sensors in AirPods.'],
    ['-tu8LOhwJQI-4 -tu8LOhwJQI-6 -tu8LOhwJQI-7', 'cant', 'Needs a machine you do not have: a robot arm, a device to take apart, or a 1994 Jeep.'],
    ['w_tgf08Ci8o-0', 'cant', 'The sound maker costs money, and background sounds make a lesson harder to hear.'],
    ['w_tgf08Ci8o-3', 'cant', 'You asked for no moving figures. Real YouTube videos stay on every exercise.'],
    ['lEAE91WsXZg-2', 'cant', 'The free AI has a daily limit, so Study Notes already picks a free model by itself. A choice would only use it up faster.'],
    ['vtI-k9Zt_LI-1', 'cant', 'The apps have no pull requests to review. Every change is tested by programs that press the buttons, and again every day.']
  ];
  A.forEach(function (r) { r[0].split(' ').forEach(function (id) { N[id] = { s: r[1], note: r[2], url: r[3] || '' }; }); });
  window.MANA_NOW = N; if (typeof module !== 'undefined') module.exports = N;
})();
