# Modus

An installable, offline scam-awareness game in Taglish. Plain HTML, CSS and JavaScript, with no dependencies.

    public/index.html       page shell
    public/app.js           game engine, saved progress, install offer
    public/content.js       stories, events, twists and quiz messages (edit this to add a modus)
    public/gabay.html       sourced guide to 14 modus
    public/app.css          styles
    public/privacy.html     privacy page
    public/sw.js            offline copy
    tools/stamp.mjs         versions the app from its contents
    tools/serve.mjs         local preview with production headers
    vercel.json             build command and security headers

Run it: `npm start`, then open http://localhost:4173

After any change, run `npm run build`. Vercel does this by itself. Players get the new version the next time they open the app.

## Scatter
`view: 'slot'` plays a fixed list of spins. Keep it scripted, finite and skippable, with the helpline shown
first. Never add random results, sound rewards or endless play: this must not become a slot game.

## Events
A story with `during: 'job'` interrupts that chat as a notification. A step can be a chat, a page
(`view: 'web'`) or a call (`view: 'call'`). Use only made-up brands and `.example` addresses, and never
add a text field: pages that look like phishing can get the whole site blocked by browsers.

## Security
- No accounts, inputs, database, analytics, cookies or API keys.
- The security policy blocks inline scripts, other sites' code and framing.
- Progress stays in the player's browser under the key `modus-v1`.

## Before a public launch
- Add a contact address to `privacy.html`.
- Have a lawyer review the twist and the RA 12010 wording.
- Add a link-preview image once the final address is known. Do not show the twist in it.
