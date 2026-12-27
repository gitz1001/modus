# Modus

An installable, offline scam-awareness game in Taglish. The player's screen becomes a student's phone for
three days. Plain HTML, CSS and JavaScript, with no dependencies.

    public/index.html       page shell and link preview
    public/game.js          the phone: people and messages, apps, days, ending, saving
    public/game.css         styles for the game
    public/alerts.json      real modus news shown in Tambay, newest first
    public/img/             original renders made for this game
    public/gabay.html       sourced guide to 14 modus
    public/app.css          styles for the guide and privacy pages
    public/privacy.html     privacy page
    public/sw.js            offline copy
    tools/stamp.mjs         versions the app from its contents
    tools/serve.mjs         local preview with production headers
    vercel.json             build command and security headers

The earlier chat-and-quiz version is on the branch `chat-version`.

Run it: `npm start`, then open http://localhost:4173

After any change, run `npm run build`. Vercel does this by itself. An open app switches to the new version at
a quiet moment (opening screen, lock screen or in the background) and keeps the player's progress.

## Changing the story
`talk` in `game.js` holds every conversation, `plan` says what arrives each day, and `story()` writes the ending.
Nothing in the week may label a message as a scam. Use only made-up brands and numbers, and never add a text
field: pages that look like phishing can get the whole site blocked by browsers.

## Publishing a new modus alert
Add an entry at the top of `new` in `public/alerts.json` (date, title, text, do, source, url) and commit to `main`.
Phones show it the next time they open the page with signal, even without an app update. Every entry needs a news or
government source, and `url` must start with https. Move entries to the guide and `old` once they are no longer new.
There is no public posting on purpose: it would need accounts, moderation and a plan for false accusations.

## Tambay
`POSTS` in `game.js` holds the made-up feed. Honest and scam posts look the same. Keep both, or players just refuse everything.

## Parolan
Results come from the fixed list `SCRIPT`, and `CAP` ends each day after a set number of plays. Keep it scripted,
finite and skippable, with the helpline in the ending. Never add random results, real stakes or endless play.

The opening looks like an earning ad on purpose. Keep the line saying it is a game with play money.

## Security
- No accounts, inputs, database, analytics, cookies or API keys.
- The security policy blocks inline scripts, other sites' code and framing.
- Progress stays in the player's browser under the key `modus-v2`.

## Before a public launch
- Add a contact address to `privacy.html`.
- Have a lawyer review the twist and the RA 12010 wording.
- If the address changes, update the `og:` links in `index.html`.
- Call the helpline number to confirm it.
