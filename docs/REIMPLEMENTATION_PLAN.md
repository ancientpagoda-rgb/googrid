GooGrid cross-platform browser reimplementation
===============================================

Status: Milestone 1 complete — payload extraction, static analysis, and architecture mapping. M3–M6 are implemented in the browser prototype with an inferred deterministic simulation; M7's registration/launch compatibility check is complete. M4 now includes multi-species worlds and M5 renders each critter with its own species.

Goal
----
Recreate GooGrid as a browser-based application without executing the original Windows binaries in the development environment.

Recovered components
--------------------
- GooWatcherWindow.exe: desktop/window integration wrapper; 1,277 exported decompiled functions.
- GooSpeciesEditor.exe: species and critter editor; 5,315 exported decompiled functions.
- GooWatcher.ocx: core ActiveX/animation/simulation control; 7,557 exported decompiled functions.
- EnableLivingWallpaper.exe: legacy wallpaper integration; 1,401 exported decompiled functions.

Evidence directories
--------------------
- Extracted payload: /home/jpm/reverse_engineering/googrid/payload
- Ghidra project: /home/jpm/ghidra_projects/googrid_payload
- Decompiled reports: /home/jpm/ghidra_reports/payload

Proposed browser architecture
-----------------------------
1. Core simulation engine
   TypeScript module with deterministic state updates, seeded randomness, species rules,
   critter movement, collisions, feeding, reproduction, death, and migration.

2. Data model and file adapters
   Parse legacy .dat species files and .guc custom-critter files into documented JSON.
   Keep import/export adapters separate from the simulation model.

3. Rendering layer
   Canvas 2D first. Use sprite/bitmap assets where available and procedural fallback
   rendering for undocumented assets. Keep rendering independent from simulation state.

4. Editor UI
   Browser replacement for GooSpeciesEditor: species metadata, size class, life points,
   movement/behavior parameters, bitmap/custom drawing import, validation, preview,
   and JSON/.guc export.

5. Watcher/runtime UI
   Browser replacement for GooWatcherWindow: play/pause, speed, viewport, species list,
   statistics, ban/allow controls, and save/load state.

6. Compatibility boundary
   Treat the recovered Windows OCX as reference evidence only. Do not depend on ActiveX,
   VBScript, Windows Registry, or legacy wallpaper integration.

Milestones
----------
M1. Extract and inventory payload; create Ghidra projects and decompiler reports. DONE.
M2. Identify file formats and public behavior from the OCX/editor reports; write golden fixtures. IN PROGRESS — .dat and .guc structural inventories and loader evidence documented; COM export/registration entry points and main parser call sites mapped in PARSE_PATH.md; semantic binary field mapping remains. A controlled Wine run confirmed the OCX CLSID/ProgID/TypeLib and the Editor's port-4009 login gate (COMPAT_RUN.md).
M3. Implement a parser for .dat and .guc; round-trip recovered sample files. STARTED — web-prototype/formats.mjs parses .dat headers, inflates the payload, and extracts 27 .guc-style chunks with resource/action names and metadata prefixes; tests assert the 20 BM>/6 BMB split, the Bite1 prefix, and Bite1 resource/action spans of 342/14.
M4. Implement deterministic simulation core with tests against inferred invariants. STARTED — web-prototype/simulation.mjs supports multiple species through speciesList, per-critter species references, per-species speed/eat radius/life points/capacity/reproduction, seeded movement, bounds, life decay, removal, feeding, reproduction, and optional food regrowth with a cap; tests/simulation.test.mjs and tests/watcher.test.mjs cover determinism, lifecycle, eating, reproduction, disabled behavior, multi-species speed/eating/reproduction, food caps, and JSON round-trips.
M5. Build canvas renderer and basic editor. STARTED — web-prototype/index.html includes a species editor and an inferred watcher with a procedural gooey renderer (worm/blob/fly/ellipse/Goopod) with highlights/shadows, pause, speed, food/critter controls, reset, a population-over-time chart, and a Windows-style living window with a collapsible inspector, focus mode, and fullscreen. The default world runs the recovered GlowWorm plus browser-demo Blobfish, Moth, and Goopod species; each critter is drawn with its own species color/shape. A headless browser check confirmed ticks, rendering, pause, the species selector, add-critter, save/load, food-cap toggling, chart history, record inspection, focus mode, and the 960x540 canvas.
M6. Add import/export, save/load, stats, and browser persistence. STARTED — species JSON export and localStorage world save/load are wired into the browser explorer, plus world JSON file export/import; world JSON includes speciesList (including runtime-added custom species), food, foodCap, feeding/reproduction flags, and per-critter species objects, and the round-trip is tested.
M7. Compare behavior against static evidence and, only with explicit authorization,
    perform controlled compatibility checks on a disposable Windows environment.
    PARTIAL — OCX registration and Editor launch/login gate confirmed under Wine
    (COMPAT_RUN.md); format round-trip still requires a GooGrid account/server on
    port 4009.

Important limitations
---------------------
- The original source, names, comments, and project files are not present.
- Decompiled C is reconstructed pseudocode and requires manual interpretation.
- The .dat and .guc formats are partly binary and must be inferred from parser code and fixtures.
- The original ActiveX control exposes behavior that cannot be run directly in modern browsers.

Immediate next task
-------------------
Document the .guc bitmap payload's unresolved encoding in GUC_INVENTORY.md
(action/resource spans, the 50-byte BMj header, and the unconfirmed 48x40
RGB565 hypothesis). The browser now renders a BMj record table and the Node
suite covers the 14 size8-matt-Blob records. Confirmed and recorded:
install-GooZoo.dat is a duplicate of install-localTest.dat (same 9,812-byte
payload, same GlowWorm metadata and 27 chunks; different compressed hashes),
and DAT_INVENTORY lists all 32 numeric candidates as unmapped, including a
possible sizeClass 2 at offset 158 and the 9146 .guc size at offset 234.
Next: continue .guc bitmap header decoding using the BMj table and the
editor/OCX reports, or extend the species editor to the demo species.
Multi-species simulation, per-critter rendering, and multi-species save/load
are in place and tested.
