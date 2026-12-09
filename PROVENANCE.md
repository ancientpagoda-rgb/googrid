# Provenance and scope

This repository is the runnable browser prototype for the GooGrid
reverse-engineering work.

Original code: `index.html`, `simulation.mjs`, `formats.mjs`, `render.mjs`,
`parameters.mjs`, `species-editor.mjs`, the GitHub Pages workflow, the
`.nojekyll` file, and this README were created during this project.

Recovered fixtures: `fixtures/install-localTest.dat` and
`fixtures/size8-matt-Blob.guc` were recovered from the local GooGrid analysis
workspace and are included as small browser fixtures so the hosted page can
demonstrate the parser and BMj record table without local files.

Not included: the recovered application binaries (EXE/OCX/InstallShield
payload) and the full analysis corpus remain in the local workspace. They are
not redistributed in this public repository. If you want them in a repository,
use a private repository and confirm the applicable rights and license first.

Simulation: the runtime behavior is inferred and not bit-exact. No original
binaries execute in the browser.

Visual direction: the page is styled as a Windows-style GooGrid window with a
dark living-canvas stage. The goopod logo and creature silhouette use a
transparent conversion of the recovered `payload/Other/goopod.bmp`. This is a
visual homage, not a bit-exact reconstruction.