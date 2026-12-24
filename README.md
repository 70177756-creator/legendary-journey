# Muhammad Saim’s engineering portfolio

The portfolio uses semantic HTML, local Inter fonts, CSS, and browser modules. A small Node build renders the three HTML pages and bundles Three.js separately. Only the files under public/ are served as static files. The two existing API routes remain available.

## Local preview

Use Node 22 and Chrome. From the repository root in PowerShell run

```powershell
npm.cmd ci
$env:PORT = '4173'
npm.cmd start
```

Open http://127.0.0.1:4173/. Stop the foreground server with Ctrl+C. If the port is already in use by the preview, use that running server or choose another port. To rebuild while the preview is running, use `npm.cmd run build` in another terminal and refresh. After building, the alternative `python local_preview.py` server can also serve the static files.

## Editing

- Edit facts and projects in `src/projects.mjs`. The semester, repository links, tools, descriptions and grading steps live there.
- `src/home.mjs`, `src/studies.mjs`, `src/document.mjs` and `src/layout.mjs` render the homepage, résumé, academic CV, shared navigation and metadata. The supplied grading SVG is inlined from `src/examvision-review.svg`.
- `public/app.js` handles navigation, motion preferences and local examples. The booking timer, teacher review and rover simulation make no requests to project services.
- `src/arm.js` drives the supplied GLB. `src/inspection.js` handles drag, tap, keyboard inspection and temporary offsets of the four named assemblies. Open Inspect and use the arrow keys to rotate, J01 through J03 to select a joint, Reset to return or Escape to exit. A WebP copy of the supplied PNG reduces the initial transfer. The PNG remains the fallback. Touch devices fetch the renderer on interaction. Reduced motion, data saving and manual motion off keep the poster.
- `public/styles.css` contains shared and homepage styles. Document and A4 print rules are in `public/document.css`.
- `npm.cmd run build` generates the HTML, sitemap, robots file, local font and Three.js bundle. Keep the generated HTML in sync with its sources. No private kit files are required for a fresh build.
- Public routes include /, /#work, /#examvision, /#paddlecourt, /#rover, /#about, /#education, /#documents, /#contact, /resume and /cv. The .html document paths also work. Both PDFs use their original public filenames.

## Verification

Run `npm.cmd test` for the production build, temporary loopback server, Chrome browser suite, accessibility checks, downloads, print and screenshots. The default test port is 4187. Use the TEST_PORT environment variable to change it. To include live HTTP checks of public project and profile links, set `$env:CHECK_EXTERNAL = '1'` before testing. Test captures are written under the ignored verification/ directory.

Install optional browser engines with `node node_modules/playwright-core/cli.js install firefox webkit`. The same test command exercises both engines when installed. Chrome is required for the main suite.

## Visual sources

The ExamVision screenshot uses the public [ReviewQueueView component](https://github.com/70177756-creator/examvision-ai/blob/9368811ee7932af04a0b3a2814892bddf43224a9/src/components/ReviewQueueView.tsx), rendered locally with the fictional rover question and synthetic criteria. The quadruped rendering comes from the prototype?s SolidWorks-derived URDF and individual STL links. The published site contains only the resulting images. The arm study is a separate concept illustration.

## Previous version

The previous site is recoverable from commit `3f103f439633b3da7d36b380d5b27d8c9fc8acb8`. To inspect it without changing this checkout, run `git worktree add --detach ../Resume-before-option-d 3f103f439633b3da7d36b380d5b27d8c9fc8acb8` from the project root. Keep the old version local because its profile and CV include personal contact details.
