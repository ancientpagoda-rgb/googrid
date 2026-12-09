GooGrid parser and COM call-site map
====================================

Status: first pass of the plan's immediate next task (string tables, COM/ActiveX
interfaces, parser call sites, and the structures behind .dat/.guc).

Method: static analysis plus a controlled Wine compatibility run
(COMPAT_RUN.md). The OCX and Editor were launched/registered under Wine
11.23 in a disposable prefix; no original binary was used to parse a file
format. Sources are the Ghidra 12.2 decompiled reports, objdump PE metadata,
and the recovered fixtures under payload/. Where a value is inferred rather
than observed, it is marked as such.

------------------------------------------------------------------
1. COM/ActiveX entry points (GooWatcher.ocx)
------------------------------------------------------------------

Exports (ordinal base 1, image base 0x10000000):

  ordinal 1  DllCanUnloadNow      RVA 0x1010ada3
  ordinal 2  DllGetClassObject    RVA 0x1010ad8f
  ordinal 3  DllRegisterServer    RVA 0x10066440
  ordinal 4  DllUnregisterServer  RVA 0x10066580

DllGetClassObject calls FUN_10111efc, which walks a class-factory list. Each
entry carries a 16-byte CLSID at +0x24, a 16-byte IID at +0x28/+0x2c/+0x30,
and a flag at +0x42. FUN_1011016e creates the object and returns the requested
interface. DllRegisterServer calls FUN_10001900/FUN_100019c0 to register the
class/interface with the shell and categories; DllUnregisterServer reverses it.

GUIDs found in the registration data:

  0x10122ed8  57d6b3d2-9d5f-4a19-9f15-9df7b964c624
  0x10122ef0  7dd95802-9882-11cf-9fa9-00aa006c42c4
  0x10122f00  73fde880-98ff-4ca6-8850-b1b029d33624
  0x10122f10  73fde880-98ff-4ca6-8850-b1b029d33624 (repeat)

The last one matches the CLSID embedded in payload/Html/LivingWallpaper.htm
(73FDE880-98FF-4CA6-8850-B1B029D33624). A controlled Wine registration run
confirmed the mapping: 73FDE880 is the control CLSID, D2B3D657 is the
type-library GUID, 57D6B3D2 is the same TypeLib GUID in little-endian
storage, and 7DD95801/7DD95802 are implemented categories. See
COMPAT_RUN.md.

The implementation is MFC/ATL (CInnerUnknown, COle internals, VS2003/2010
runtime labels). The OCX has 7,983 functions in the decompiled report; the
editor has 5,659. QueryInterface sites reference several IIDs (DAT_10128e08,
DAT_10128df8, DAT_10128db8, DAT_10128ce8), but the exact interface table the
control exposes (IUnknown/IDispatch/IOleObject/IPersistStream/etc.) has not
been fully mapped yet.

------------------------------------------------------------------
2. File and format strings, and the functions that reference them
------------------------------------------------------------------

GooWatcher.ocx references (from string scans and xrefs in the decompiled report):

  simSpecies.dat       FUN_1002c700 (control init) -> FUN_100bc760
  Banned.dat           FUN_1002c700 -> FUN_100d4dc0
  GooZoo.dat           FUN_1002c700 -> FUN_100bc760
  install-GooZoo.dat   FUN_1002c700 -> FUN_100bc760
  params.dat           GetPrivateProfileStringA call site (line 155365)
  GooSpeciesEditor.exe  integration/path string (OCX references the editor)

Other filenames visible in the OCX string table but not yet tied to call sites:
drag.dat, simstate.dat, validTestIds.dat, plus the species/editor UI text.

GooSpeciesEditor.exe references .guc custom-critter data and species editing
flow. Its loader FUN_00413239 is the main .guc entry point; FUN_0041833c is
the BMP/DIB expansion routine; FUN_00417971 allocates the DIB section object.

FUN_100bc760 reads a file into memory and parses records, then creates species
objects with FUN_100b6ef0. FUN_100b6ef0 is a large species-object constructor
(roughly 0x335 bytes) that initializes many string fields, collections, and
per-species state. That is the strongest current evidence for the .dat species
model, but the field offsets used by FUN_100bc760 have not been correlated with
the .dat bytes yet.

FUN_1002c700 is the control constructor/initialization path: it sets up
collections, loads GooZoo.dat/install-GooZoo.dat, then simSpecies.dat and
Banned.dat. The order and arguments are visible in the report around lines
39380-39515.

------------------------------------------------------------------
3. .dat container and recovered payload
------------------------------------------------------------------

Both payload/Species_Files/*.dat are zlib containers with a 30-byte legacy
header: "1.6.0\0" + "TestCritter_345\0" + 8 bytes, then a 78 da zlib stream at
offset 30. The containers differ only in header padding; both decompress to the
same 9,812-byte payload (SHA-256 identical per tools/googrid_formats.py).

Decompressed layout (first 0xc0 bytes):

  0x000  "TestCritter_345\0"          (16 bytes)
  0x010  "GlowWorm\0\0"               (9 bytes; empty third field)
  0x019  "Nobody\0"                   (7 bytes)
  0x020  description string, NUL at 0x099
  0x09a  4-byte float 5.0 (0x00004080)
  0x09e  u32 2
  0x0a2  u32 0x012bff98
  0x0a6  u32 1
  0x0b2  u32 13
  0x0ba  u32 1
  0x0be  u32 3
  0x0c2  u32 2
  0x0c6  u32 5

The five strings are the only confirmed text metadata. The values after 0x9a
are candidates only: they may be a packed struct, variable-length fields, or
part of an embedded animation blob. The binary region also contains 0x01-prefixed
strings and BM labels (e.g. Bite1, BM>), the same encoding family as .guc, so
the .dat likely embeds per-species animation/resource data as well as scalar
parameters. The exact relationship is not yet resolved.

Chunk discovery: scanning the payload for the .guc header pattern
01 <size_class> 03 00 yields 27 contiguous chunks. Each chunk has a resource
label at a fixed offset (BM> or BMB) and, in most cases, an action name near
the end. The resource metadata prefixes match the .guc comparison exactly
(BM>: 06000136030001280300010d0300010d; BMB:
0600013a030001280300010d0300010d). The chunks map to the species actions:

  off      len  sc  resource  action
  0x00ee   28   2   -         ack1 (x2G header chunk)
  0x010a  328   2   BM>       ack2
  0x0252  348   1   BM>       ack3
  0x03ae  352   1   BM>       BeingMurdered1
  0x050e  366   1   BM>       Bite1
  0x067c  328   1   BM>       Bite2
  0x07c4  336   1   BM>       Bite3
  0x0914  348   1   BM>       Bite4
  0x0a70  376   1   BM>       Default
  0x0be8  330   1   BMB       Move1
  0x0d32  330   1   BMB       Move2
  0x0e7c  322   2   BMB       Move3
  0x0fbe  348   1   BMB       MoveRandomQuirk1
  0x111a  388   1   BM>       MoveRandomQuirk2
  0x129e  386   1   BM>       MoveRandomQuirk3
  0x1420  386   1   BM>       MoveRandomQuirk4
  0x15a2  372   1   BM>       Pregnant1
  0x1716  370   1   BM>       Pregnant2
  0x1888  382   1   BM>       Pregnant3
  0x1a06  408   1   BM>       - (resource-only chunk)
  0x1b9e  374   4   BM>       Starving1
  0x1d14  334   1   BM>       Starving2
  0x1e62  326   4   BM>       Starving3
  0x1fa8  320   4   BM>       Starving4
  0x20e8  318   1   BM>       Wait1
  0x2226  326   3   BMB       Wait2
  0x236c  744   4   BMB       - (resource-only chunk)

The 20 BM> and 6 BMB occurrences match the metadata comparison counts. Chunk 0
is a small x2G/ack1 header chunk; chunks 19 and 26 carry a resource but no
action name (possibly shared or extra frames). The remaining work is the chunk
payload encoding, not the chunk inventory.

Each chunk is best read as two records: a resource record and an action record.
The resource record starts at the BM>/BMB string and ends where the action
string begins; the action record is the tail. For Bite1 the resource record is
342 bytes and the action record 14 bytes; ack2 is 306/12, Default 348/18, and
Pregnant3 350/22. The two resource-only chunks are 398 and 734 bytes. The action
record starts with a tagged name (sometimes preceded by a control prefix) and
ends in a small tail such as `04 ff`. These spans are measured from the detected
tagged-string anchors, so they are structural boundaries rather than proven
length fields.

FUN_100bc760 is called for simSpecies.dat, but whether it interprets the
decompressed blob as fixed-offset structs or as a delimited record stream is
not yet established. Its use of a file reader plus a token/record splitter
suggests a delimited format; the presence of binary blobs suggests the parser
may dispatch per record rather than treating the whole file as text. The 27
chunks show it likely dispatches per action/resource chunk.

------------------------------------------------------------------
4. .guc container and the BMP expansion path
------------------------------------------------------------------

Header: 01 <size_class> 03 00. All tested fixtures share this pattern, with
size_class matching the filename (1, 2, 3, 5, 8, 9).

Strings are encoded as a leading 0x01 before each character, with a 01 00
terminator; control bytes (for example 01 a9) appear between the first string
and the next named record and are not yet decoded. Observed names include
Default, Move1-5, Bite1-5, Pregnant, Wait1-6, ack1-3, pRandomQuirk1-4,
MoveToA, and resource labels BM6, BM>, BMB, BMj.

FUN_00413239 (Editor loader) iterates a serialized collection:
  - read a record name;
  - read a length/offset-like u32 and advance by the payload size;
  - if the u32 is -1, read an extended u32, subtract 0x1000 when it is above
    0xfff, and record a flag;
  - materialize each record into an object and pass it to routines that set
    the name and resource/frame data.
This is a structural model, not a complete semantic parser.

FUN_0041833c is the image decoder:
  - requires at least 0xe bytes and a first u32 of 0x4d42 ("BM");
  - copies the 14-byte BMP file header and the DIB header;
  - requires biBitCount == 24;
  - reads width/height, computes a 4-byte-aligned row stride, creates a DIB
    section with CreateDIBSection, and copies the pixel buffer.
FUN_00417971 allocates the image object/DIB section; FUN_00417a54 copies
serialized width, height, bitmap bytes, and metadata into it. The compact
0x01-tagged .guc payload is therefore an archive encoding of a BMP/DIB stream;
the remaining unknown is the archive framing around each BMP, not the BMP
expansion itself.

The metadata comparison shows repeated BM labels share one stable 16-byte
prefix (e.g. BM6: 0600013a030001280300010903000109) while the following frame
payload length varies. That separates resource metadata from frame data, but
it does not yet identify the archive tags or the action-record semantics.

------------------------------------------------------------------
5. Open questions and next experiments
------------------------------------------------------------------

1. .dat framing: determine what FUN_100bc760 splits on and how it maps the
   0x9a float and candidate u32s onto FUN_100b6ef0 fields. A useful static
   step is to list every write to the species object fields that the loader
   touches, then match those offsets to the .dat byte offsets.
2. .guc framing: build a minimal fixture that isolates one action record and
   one BM resource record, and test the -1/0x1000 extended-length path. The
   control bytes between strings (01 a9 etc.) need a dedicated decode.
3. Remaining call sites: map drag.dat, simstate.dat, validTestIds.dat,
   params.dat, and the Editor's save/load paths so the format inventory is
   complete.
4. COM: finish the interface table (which IIDs the control exposes and whether
   the OCX or Editor owns the .guc parser at runtime).

------------------------------------------------------------------
6. Artifacts
------------------------------------------------------------------

- Ghidra decompiled reports: /home/jpm/ghidra_reports/payload/
- PE metadata: GooWatcher.imports.txt, GooSpeciesEditor.imports.txt
- Fixtures: payload/Species_Files/*.dat, payload/Example_Files/CustomCritterDrawings/*.guc
- Tools: tools/googrid_formats.py, tools/guc_bmp_probe.py
- Prior notes: EVIDENCE.md, GUC_MAPPING_NOTES.md, GUC_INVENTORY.md,
  GUC_METADATA_COMPARISON.md, GUC_BMP_PROBE.md