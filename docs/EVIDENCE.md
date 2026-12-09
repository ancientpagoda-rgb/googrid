GooGrid recovered behavior evidence
===================================

Static evidence plus a controlled Wine compatibility run; no file format was
parsed or written by the original binaries. See COMPAT_RUN.md.

Core ActiveX component: GooWatcher.ocx
---------------------------------------
Ghidra report: /home/jpm/ghidra_reports/payload/GooWatcher_ocx_decompiled.c

Observed strings and call sites indicate:
- COM/ActiveX entry points: DllRegisterServer, DllUnregisterServer, DllGetClassObject.
- A simulation/data layer using species files and names such as simSpecies.dat and TestCritter.
- Simulation constants/parameters including LIFE_POINTS_PER_SIZE_CLASS, GOO_SEED_RANGE,
  and GOO_SEED_WEIGHT_FACTOR.
- Critter migration and peer/location concepts: handleIncomingCritterFromPeer,
  CRITTER_MIGRATING_ONTO_SCREEN, and getSocketToLocation.
- Timer-driven statistics and deletion paths, including Gridman/Ontimer_stats and
  ontimer_deletevals.
- Sound playback through PlaySoundA.
- Wallpaper-related settings and strings.
- File and INI access through CreateFileA and GetPrivateProfileStringA.
- A reference to GooSpeciesEditor.exe, suggesting editor/runtime integration.

Species editor: GooSpeciesEditor.exe
------------------------------------
Ghidra report: /home/jpm/ghidra_reports/payload/GooSpeciesEditor_decompiled.c

Observed evidence indicates:
- Species creation/editing and validation, including species-name-required,
  species-name-in-use, and critter viability messages.
- Custom critter drawing workflow and bitmap validation/editor integration.
- .guc custom-critter file references.
- GOO_SEED_RANGE, GOO_SEED_WEIGHT_FACTOR, and LIFE_POINTS_PER_SIZE_CLASS
  parameters are serialized or edited here as well.
- A watcher-related integration path and socket/location terminology.
- INI access for Test species hash.

Watcher window: GooWatcherWindow.exe
------------------------------------
Ghidra report: /home/jpm/ghidra_reports/payload/GooWatcherWindow_decompiled.c

Observed evidence indicates:
- A desktop window mode called GooGrid Window Mode.
- Window positioning, visibility, bitmap/resource loading, and native Windows UI.
- It is likely a host/container for the ActiveX simulation rather than the complete
  simulation engine.

Wallpaper helper: EnableLivingWallpaper.exe
-------------------------------------------
Ghidra report: /home/jpm/ghidra_reports/payload/EnableLivingWallpaper_decompiled.c

Observed evidence indicates:
- It locates the Windows shell/taskbar window.
- It has Show/Hide Living Wallpaper UI strings.
- It uses a one-second timer.
- It references C:\\Program Files\\GooGrid and Windows window-management APIs.

Recovered content files
-----------------------
- Html/LivingWallpaper.htm embeds ActiveX CLSID 73FDE880-98FF-4CA6-8850-B1B029D33624.
- The HTML requires Internet Explorer 4+ and uses VBScript/JavaScript.
- Species files: Species_Files/install-GooZoo.dat and install-localTest.dat.
- Custom drawings: Example_Files/CustomCritterDrawings/*.guc.
- Assets: Other/wallpaper.jpg and Other/goopod.bmp.
- install-googrid.ini contains Test species hash=1598103377.

Compatibility run
-----------------
- GooWatcher.ocx registers under Wine 11.23: CLSID 73FDE880-98FF-4CA6-8850-
  B1B029D33624, ProgID GOOWATCHER.GooWatcherCtrl.1, TypeLib
  D2B3D657-9D5F-4A19-9F15-9DF7B964C624, version 1.0, Apartment threading.
- GooSpeciesEditor v2.0.31 launches and loads a local test species, but
  requires login/network access to TCP port 4009 for open/export/leave; the
  login dialog asks for username and password.
- No payload files were modified and no credentials were entered. Details in
  COMPAT_RUN.md.

Format probe findings
---------------------
- Both recovered .dat files have version 1.6.0 and contain the same 9,812-byte
  decompressed payload; their compressed containers differ only in the legacy header padding.
- The .dat payload begins with NUL-separated text fields: TestCritter_345, GlowWorm,
  Nobody, and the description "GlowWorms are eco-friendly green seed eaters...".
- The `.dat` text metadata ends at offset 154 in the recovered 9,812-byte payload.
  The browser parser now preserves candidate little-endian u32/i32/f32 values from the
  following binary region, but does not label them as simulation parameters until they
  are correlated with Ghidra field accesses.
- .guc files are compact binary custom-drawing data. All fixtures share a header pattern:
  format version 1, size class matching the filename, and schema marker 3.
- The .guc stream contains 0x01-prefixed strings such as Default, Move1, Move2,
  Bite1, and BeingMurdered1, indicating named animation/action records.
- Action/resource spans show recurring bitmap labels such as BM6, BM>, BMB, and BMj.
  The current structural inventory is in GUC_INVENTORY.md; it intentionally does not
  assign frame, coordinate, or color semantics yet.
- Repeated resource labels have stable raw metadata prefixes across files: BM6,
  BM>, BMB, and BMj each retain one consistent prefix while their following payload
  lengths vary by frame. This strongly separates resource metadata from frame payload;
  the comparison is recorded in GUC_METADATA_COMPARISON.md.
- Ghidra recovered image routines show that the editor ultimately creates 24-bit,
  4-byte-aligned DIB sections and renders them with BitBlt/SetPixel. The compact
  resource payload therefore needs to expand into raster image data, but its exact
  encoding is not yet identified.

Reimplementation implications
-----------------------------
1. The browser version should make GooWatcher.ocx the primary behavioral reference.
2. GooSpeciesEditor is the primary reference for the editable species model and file formats.
3. GooWatcherWindow and EnableLivingWallpaper are compatibility/UI wrappers, not browser
   architecture requirements.
4. Browser networking should replace peer/socket concepts with optional WebSocket/WebRTC
   synchronization, but the first version should be single-player/local-only.
5. The first parser target should be .dat, then .guc, with binary fixtures preserved unchanged.
6. The first functional slice should load a species fixture, render a critter, advance a
   deterministic simulation tick, and export the state as JSON.
