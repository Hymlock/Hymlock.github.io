# hymlock.github.io

The Hymlock Groves website, served by GitHub Pages. Plain files, no build step.

The pages under `ai-bus/docs` are made from the documentation of the Portable-AI-Bus repository. After a new release, run `npm install --no-save marked@18` and `node tools/build-bus-docs.mjs <copy of that repository>`, and update the version in `ai-bus/index.html`.

Addresses that must not move, because the Haley app and other services use them exactly:

- `/haley/client.json`
- `/haley/return` (the file `haley/return.html`)
- `/.well-known/assetlinks.json` (needs `.nojekyll`)
- `/google236b8dcf90ec691b.html`
- `/haley/`, `/haley/privacy/`, `/haley/terms/`
