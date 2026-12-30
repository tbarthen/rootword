# Rootword

An original word game, installable as a PWA. Tap any letters you can see to spell a word; used letters vanish, the bricks above drop to fill the gap, and a worm sinks lower with every brick you clear under it, to the treasure, before the raven catches up. 1,000 levels through twelve storybook places (a secret garden, fossil hills, coral, shipwrecks, catacombs, a fire mountain, the far moon), a daily dig, twelve treasure quests, a bonus word in every level and a garden of 200 flowers. The raven can be switched off. No accounts, ads, tracking or purchases.

## Run it locally
`npm start`, then open http://localhost:8080 (Node 18+, nothing to install).

## Put it online
It is a folder of static files with no build step. Upload the folder to any HTTPS static host (GitHub Pages, Netlify, Cloudflare Pages). It works from a subfolder too. Installing and offline play need HTTPS.

## Install
- **Windows, Mac, Android (Chrome or Edge):** the install button on the home screen, or the browser's own install option.
- **iPad, iPhone:** Safari, Share, Add to Home Screen. **Mac Safari:** File, Add to Dock.

## Changing it
After any edit run `node tools/build-sw.mjs`, or installed copies keep the old version. Players then get the update by themselves the next time they open the game online. `npm run levels` regenerates the campaign. Tests: `npm test`; with Playwright installed and the server running, `node tests/e2e.mjs` and `node tests/pwa.mjs`; `xvfb-run node tests/webkit.mjs` for WebKitGTK.

The pictures in `art/` are rendered with Blender. `tools/art` has the scripts and how to run them.

Pictures: CC0 sources, listed in art/CREDITS.md. Word list: SCOWL (data/WORDLIST-LICENSE.txt). Fonts: SIL Open Font License (fonts/).
