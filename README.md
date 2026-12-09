GooGrid browser prototype
=========================

Live: https://ancientpagoda-rgb.github.io/googrid/
Source: https://github.com/ancientpagoda-rgb/googrid

Run
---

From this directory:

  python3 -m http.server 8000 --bind 127.0.0.1

Then open http://127.0.0.1:8000/ in a browser. The page uses ES modules, so it
must be served over HTTP rather than opened as a file.

Hosting on GitHub Pages
-----------------------

The site is static and uses only relative paths, so it works from a project
Pages subpath (for example https://<user>.github.io/<repo>/). The included
`.github/workflows/deploy.yml` deploys this directory as the Pages artifact.
Enable Pages with Settings > Pages > Source: GitHub Actions, or use the
"Deploy from a branch" option with this directory as the root. There is no
build step and no local server required. The bundled `.dat` and `.guc`
fixtures load through `fetch('./fixtures/...')` and work on GitHub Pages.

What it does
------------

- Load the bundled sample size8 .guc with "Load sample .guc"; it fills the
  BMj table without needing a local file.
- Inspect recovered .dat and .guc records: action/resource names, spans, and
  metadata prefixes. Loading a size8 .guc adds a BMj record table with each
  record's offset, span, post-header payload, and 16-byte metadata prefix.
- Run an inferred deterministic simulation in a large living view: procedural
  gooey worm/blob/fly/ellipse/Goopod critters with highlights, shadows, and
  pulsing food seeds; feeding, reproduction, pause, speed, and reset controls.
  The canvas is 960x540 and scales to the stage. Food regrowth is optional and
  capped by the "Max food" value; it is a browser convenience, not confirmed
  original behavior. The default world runs four species: the recovered
  GlowWorm plus three clearly labeled browser-demo species (Blobfish, Moth,
  and Goopod; the Goopod echoes the recovered goopod icon).
- Watch a population-over-time chart for the selected world's per-species
  counts; pausing freezes the recorded history.
- Edit a species' name, size class, life points, and speed, then apply it to
  the next simulation. Add critters with the species selector, which is populated
  from the world's species list.
- Add a custom species to the running world with its own name, shape, color,
  life points, speed, eat radius, and capacity. It appears in the species
  selector, population chart, and saved worlds.
- Load the recovered GlowWorm metadata with "Load recovered GlowWorm .dat";
  the page fetches the bundled fixture, inflates its zlib payload, and fills the
  species editor from the recovered fields.
- Export species JSON and save/load worlds in localStorage. Export/import
  world JSON files as well, including runtime-added species and food caps.

Look and feel
-------------

The page is styled as a Windows-style GooGrid window: a blue title bar with a
goopod logo, a menu bar, a dark living-canvas stage, a status bar, and a gray
control rail. The stage shows a LIVE indicator, a status pill, a per-species
legend, and the simulation controls; the inspector (.dat/.guc records, record
preview, and population chart) is collapsed by default and opens from the
Inspector menu button. Focus hides the rail for a fuller stage; Full screen
uses the browser fullscreen API. This is a visual homage built from recovered
assets and the original Windows-era feel, not a bit-exact reconstruction.

Analysis notes
--------------

Static notes from the recovery work are included under `docs/`: the parse
path, evidence log, .dat and .guc inventories, compatibility run, and the
reimplementation plan. The full binary payload is intentionally not included
in this public Pages repository.

Provenance and limits
---------------------

The species metadata (name, author, description, size class, numeric candidates)
comes from the recovered install-localTest.dat/install-GooZoo.dat payloads.
Those two containers decompress to the same 9,812-byte GlowWorm payload, so
they are duplicate packages rather than two species. The browser inflater
tolerates trailing bytes after the zlib stream, which the recovered .dat
containers contain. The Demo Blobfish, Demo Moth, and Goopod entries exist only
to exercise multi-species behavior in the browser; they are not recovered
species. The Goopod logo and creature silhouette are inspired by the recovered
`payload/Other/goopod.bmp`; the transparent PNG is included in `assets/`.
Parsing .dat/.guc records is structural; the .guc bitmap payload has not been decoded
yet, so critters are drawn procedurally from their names/size classes.

Feeding, reproduction, carrying capacity, and all runtime behavior are inferred
for the browser prototype, not confirmed against the original binaries. The
only controlled compatibility checks performed were OCX registration and
Editor launch/login behavior under Wine (see COMPAT_RUN.md). The Editor is
login-gated behind a GooGrid server on TCP port 4009, so no format round-trip
was captured from it.

Tests
-----

The full Node suite lives in the analysis workspace (`tests/`) alongside the
recovered payload files. The hosted Pages site contains the runtime files and
fixtures only, so it has no build or test step. From the analysis workspace:

  node --test tests/

The suite (25 tests) covers the .dat parser, .guc chunk inventory, deterministic ticks,
feeding/reproduction, disabled behavior, multi-species speed/eating/reproduction,
food regrowth caps, JSON round-trips, Goopod shape mapping, and renderer calls.