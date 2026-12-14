# Systemcore Migration Guide

Open `dist/index.html` in a browser. The walkthrough and API/error lookup work offline from that directory. Source citations link to the original repositories and WPILib references.

Edit the Markdown under `content/` and run `node build.mjs` from this project directory to regenerate the site. Use Node.js 22 or later. There are no package dependencies. The lookup data in `content/lookup.txt` is grouped by headings. Each row contains a stable anchor, a label, search aliases, the replacement or diagnostic, and a link to its evidence or a walkthrough section. The build checks local links and anchors.

The presentation follows the companion Commands v3 Field Guide. To host it on a static host such as GitHub Pages, publish the contents of `dist/`. All internal links are relative.
