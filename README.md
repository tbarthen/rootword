# Rootword

An original word game, installable as a PWA. Tap any letters you can see to spell a word; used letters vanish, and a worm wriggles down the tunnel you dig, to the treasure, before the early bird catches up. 1,000 levels through twelve places (gardens, fossils, reefs, shipwrecks, ocean trenches, the moon), a daily dig, an endless dig, a bonus word in every level and a garden of 200 flowers. The bird can be switched off. No accounts, ads, tracking or purchases.

## Run it locally
`npm start`, then open http://localhost:8080 (Node 18+, nothing to install).

## Put it online
It is a folder of static files with no build step. Upload the folder to any HTTPS static host (GitHub Pages, Netlify, Cloudflare Pages). It works from a subfolder too. Installing and offline play need HTTPS.

## Install
- **Windows, Mac, Android (Chrome or Edge):** the install button on the home screen, or the browser's own install option.
- **iPad, iPhone:** Safari, Share, Add to Home Screen. **Mac Safari:** File, Add to Dock.

## Changing it
After any edit run `node tools/build-sw.mjs`, or installed copies keep the old version. Players then get the update by themselves the next time they open the game online. `npm run levels` regenerates the campaign. Tests: `npm test`; with Playwright installed and the server running, `node tests/e2e.mjs` and `node tests/pwa.mjs`; `xvfb-run node tests/webkit.mjs` for WebKitGTK.

Word list: SCOWL (data/WORDLIST-LICENSE.txt). Fonts: SIL Open Font License (fonts/).
