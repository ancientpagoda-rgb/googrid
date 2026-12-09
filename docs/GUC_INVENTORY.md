GooGrid .guc structural inventory
===============================

This is a structural inventory, not a semantic parser. String spans are candidate record boundaries.

size1-ray-Antoid.guc: size_class=1, bytes=1122, actions=5, resources=6
  actions: Default, Move1, Move2, Move3, Pregnant
  first spans: x2G@4+8, Default@12+22, BM6@34+202, Move1@236+18, BM6@254+202, Move2@456+18
size1-ray-Moth.guc: size_class=1, bytes=886, actions=3, resources=4
  actions: Default, Move1, Move2
  first spans: x2G@4+8, Default@12+28, BM6@40+188, Move1@228+24, BM6@252+188, Move2@440+24
size2-ray-Bee.guc: size_class=2, bytes=9408, actions=28, resources=29
  actions: ack1, ackRandomQuirk1, ackRandomQuirk2, Bite1, Bite2, Bite3, Default, Move1, Move2, Pregnant1, pRandomQuirk1, pRandomQuirk2, pRandomQuirk3, pRandomQuirk4, pRandomQuirk5, WaitRandomQuirk1, WaitRandomQuirk10, WaitRandomQuirk, WaitRandomQuirk12, WaitRandomQuirk13, WaitRandomQuirk2, WaitRandomQuirk3, WaitRandomQuirk4, WaitRandomQuirk5, WaitRandomQuirk6, WaitRandomQuirk7, WaitRandomQuirk8, WaitRandomQuirk9
  first spans: x2G@4+12, ack1@16+22, BM>@38+264, ackRandomQuirk1@302+44, BM>@346+268, ackRandomQuirk2@614+44
size2-ray-GlowWorm.guc: size_class=2, bytes=9146, actions=25, resources=26
  actions: ack1, ack2, ack3, BeingMurdered1, Bite1, Bite2, Bite3, Bite4, Default, Move1, Move2, Move3, MoveRandomQuirk1, MoveRandomQuirk2, MoveRandomQuirk3, MoveRandomQuirk4, Pregnant1, Pregnant2, Pregnant3, Starving1, Starving2, Starving3, Starving4, Wait1, Wait2
  first spans: x2G@4+12, ack1@16+22, BM>@38+306, ack2@344+22, BM>@366+326, ack3@692+22
size2-ray-Lizard.guc: size_class=2, bytes=2476, actions=9, resources=10
  actions: Bite1, Bite2, Bite3, Default, Move1, Move2, Pregnant1, Wait1, Wait2
  first spans: x2G@4+8, Bite1@12+24, BM>@36+248, Bite2@284+24, BM>@308+228, Bite3@536+24
size3-ray-Beetle.guc: size_class=3, bytes=3420, actions=7, resources=1
  actions: Bite1, Bite2, Default, Move1, Move2, Move3, Pregnant1
  first spans: x2G@4+8, Bite1@12+420, Bite2@432+416, Default@848+424, Move1@1272+420, Move2@1692+424
size3-ray-Piglet.guc: size_class=3, bytes=6534, actions=16, resources=1
  actions: ack1, Bite1, Bite2, Default, Move1, Move2, Move3, MoveToA, ack1, MoveToA, ack2, MoveToA, ack3, MoveToA, ack4, Pregnant
  first spans: x2G@4+12, ack1@16+584, Bite1@600+502, Bite2@1102+482, Default@1584+486, Move1@2070+488
size3-ray-Toad.guc: size_class=3, bytes=6972, actions=6, resources=1
  actions: Bite1, Bite2, Bite3, Default, Move1, Move2
  first spans: x2G@4+8, Bite1@12+808, Bite2@820+768, Bite3@1588+792, Default@2380+812, Move1@3192+808
size5-ray-SpazzBall.guc: size_class=5, bytes=19000, actions=20, resources=1
  actions: Bite1, Bite2, Bite3, Bite4, Bite5, Default, Move1, Move2, Pregnant1, pRandomQuirk1, pRandomQuirk2, pRandomQuirk3, pRandomQuirk4, Wait1, WaitRandomQuirk1, WaitRandomQuirk2, WaitRandomQuirk3, WaitRandomQuirk4, WaitRandomQuirk5, WaitRandomQuirk6
  first spans: x2G@4+8, Bite1@12+868, Bite2@880+964, Bite3@1844+804, Bite4@2648+916, Bite5@3564+916
size8-matt-Blob.guc: size_class=8, bytes=55800, actions=14, resources=14
  actions: Bite1, Bite2, Bite3, Bite4, Default, Move1, Move2, Move3, Move4, Move5, Pregnant, Wait1, Wait2, Wait3
  first spans: Bite1@12+18, BMj@30+3880, Bite2@3910+18, BMj@3928+3868, Bite3@7796+18, BMj@7814+3812
size8-matt-Crud.guc: size_class=8, bytes=33866, actions=14, resources=14
  actions: Bite1, Bite2, Bite3, Bite4, Default, Move1, Move2, Move3, Move4, Move5, Move6, Pregnant, Wait1, Wait2
  first spans: Bite1@12+18, BMj@30+2172, Bite2@2202+18, BMj@2220+2128, Bite3@4348+18, BMj@4366+2226
size9-matt-Monster.guc: size_class=9, bytes=7454, actions=5, resources=0
  actions: Bite1, Bite2, Bite3, Bite4, Default
  first spans: Bite1@12+1350, Bite2@1362+1382, Bite3@2744+1430, Bite4@4174+1950, Default@6124+1330
size9-matt-Whale.guc: size_class=9, bytes=30308, actions=9, resources=0
  actions: Bite1, Bite2, Bite3, Default, Move1, Move2, Move3, Wait1, Wait2
  first spans: Bite1@12+3452, Bite2@3464+3396, Bite3@6860+3644, Default@10504+3396, Move1@13900+3392, Move2@17292+3188

Observed record pattern:
- file header: [1, size_class, 3, 0]
- strings are encoded as 0x01-prefixed ASCII characters terminated by 0x00
- action names are followed by bitmap/resource labels such as BM6, BM>, BMB, or BMj
- each action/resource span has variable length; frame and coordinate semantics remain unresolved

Size8 BMj deep dive
-------------------
size8-matt-Blob.guc contains 14 BMj records. Each starts with the tagged string
01 42 01 4d 01 6a 01 10 ("BMj"), followed by a 50-byte header and a payload.
The constant 16-byte metadata prefix is
0600013a030001280300012503000125 (58, 40, 37, 37 as little-endian uint16
values). The 26-byte extra block and 8-byte trailing block are not decoded.

BMj offset / record span / post-header payload:
0x1e / 3880 / 3822
0xf58 / 3868 / 3810
0x1e86 / 3812 / 3754
0x2d7c / 3772 / 3714
0x3c4e / 3920 / 3862
0x4bb0 / 4148 / 4090
0x5bf6 / 4388 / 4330
0x6d2c / 3644 / 3586
0x7b7a / 4108 / 4050
0x8b98 / 4420 / 4362
0x9cf4 / 3836 / 3778
0xac02 / 3912 / 3854
0xbb5c / 3926 / 3868
0xcac4 / 3892 / 3834

The next tagged string is the following action (Bite2, Bite3, ..., Wait3), so
the spans are structural boundaries between tagged strings, not proven length
fields. The payload range is 3,586–4,362 bytes.

Bitmap hypotheses remain unconfirmed. 58x40 16-bit RGB565 is a plausible
reading of the 58/40 prefix values (4,640 raw bytes), which would imply
compression or run-length encoding. A 48x40 16-bit frame is 3,840 bytes and
several payloads are close, but the post-header payload is often 18+ bytes
short, and 24x20 downscales of size8-matt-Blob/Crud were noisy rather than
clearly recognizable. The 37/37 values and the 26/8-byte header blocks are not
decoded; they may carry dimensions, palette, compression flags, animation
metadata, or frame counts.

No .guc bitmap decoder is implemented in the browser prototype; critters remain
procedural until the header fields and pixel encoding are mapped across more
samples and the editor/OCX decompiled reports.
