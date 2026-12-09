.dat species file inventory
===========================

Scope
-----
Structural inventory of the recovered Species_Files containers. The decompressed
payloads are the important part; the compressed bytes are an implementation
detail.

install-GooZoo.dat vs install-localTest.dat
------------------------------------------
Both files decompress to the same 9,812-byte payload:

  install-GooZoo.dat       payload sha256 6edb6389b9f47ee9df77769bfbc10e25cb044b0b5420e7beff1d43723ee0c32b
  install-localTest.dat    payload sha256 6edb6389b9f47ee9df77769bfbc10e25cb044b0b5420e7beff1d43723ee0c32b

Their compressed payloads differ (sha256 eab1fda0... vs 109ec7a3...), so these
are two compressed packages of the same species data, not two species. There is
no second recovered species metadata in either file.

Metadata
--------
  id: TestCritter_345
  name: GlowWorm
  author: Nobody
  description: GlowWorms are eco-friendly green seed eaters.  They avoid
    overbreeding by sleeping when their population is sufficient.
  binaryOffset: 154
  numericCandidates: 32 little-endian uint32/i32/f32 views from offset 154
    (154, 158, ..., 278, step 4). Candidate values include 2, 13, 1, 3, 2, 5,
    1, 9146 (the .guc size for GlowWorm), and several large bit-pattern values
    that are not interpreted.

Chunk inventory
---------------
The payload contains 27 tagged-string chunks. The first is a small x2G/ack1
header; the last is a resource-only BMB chunk with no following action.

  offset  length  sizeClass  resource  action                 resourceLength/actionLength
  238     28      2         —          ack1                   —/12
  266     328     2         BM>        ack2                   306/12
  594     348     1         BM>        ack3                   326/12
  942     352     1         BM>        BeingMurdered1         310/32
  1294    366     1         BM>        Bite1                  342/14
  1660    328     1         BM>        Bite2                  304/14
  1988    336     1         BM>        Bite3                  312/14
  2324    348     1         BM>        Bite4                  324/14
  2672    376     1         BM>        Default                348/18
  3048    330     1         BMB        Move1                  306/14
  3378    330     1         BMB        Move2                  306/14
  3708    322     2         BMB        Move3                  298/14
  4030    348     1         BMB        MoveRandomQuirk1       302/36
  4378    388     1         BM>        MoveRandomQuirk2       342/36
  4766    386     1         BM>        MoveRandomQuirk3       340/36
  5152    386     1         BM>        MoveRandomQuirk4       340/36
  5538    372     1         BM>        Pregnant1               340/22
  5910    370     1         BM>        Pregnant2               338/22
  6280    382     1         BM>        Pregnant3               350/22
  6662    408     1         BM>        —                      398/—
  7070    374     4         BM>        Starving1               342/22
  7444    334     1         BM>        Starving2               302/22
  7778    326     4         BM>        Starving3               294/22
  8104    320     4         BM>        Starving4               288/22
  8424    318     1         BM>        Wait1                   294/14
  8742    326     3         BMB        Wait2                   302/14
  9068    744     4         BMB        —                      734/—

The BM> metadata prefix is
06000136030001280300010d0300010d (54, 40, 13, 13); the BMB prefix is
0600013a030001280300010d0300010d (58, 40, 13, 13). These match the .guc
metadata prefixes exactly.

Numeric candidate values (all unmapped)
---------------------------------------
idx offset      u32        i32          f32                     note
0   154         16512      16512        2.313824024293138e-41   bit pattern/unknown
1   158         2          2            2.802596928649634e-45   possible sizeClass 2
2   162         19660696   19660696     3.1591119208268397e-38  bit pattern/unknown
3   166         1          1            1.401298464324817e-45   flag/unknown
4   170         0          0            0                       zero
5   174         0          0            0                       zero
6   178         13         13           1.8216880036222622e-44  unknown
7   182         0          0            0                       zero
8   186         1          1            1.401298464324817e-45   flag/unknown
9   190         3          3            4.203895392974451e-45   unknown
10  194         2          2            2.802596928649634e-45   unknown
11  198         5          5            7.006492321624085e-45   unknown
12  202         0          0            0                       zero
13  206         0          0            0                       zero
14  210         0          0            0                       zero
15  214         0          0            0                       zero
16  218         0          0            0                       zero
17  222         0          0            0                       zero
18  226         0          0            0                       zero
19  230         1          1            1.401298464324817e-45   flag/unknown
20  234         9146       9146         1.2816275754714777e-41  GlowWorm .guc file size
21  238         197121     197121       2.7622535458617227e-40  bit pattern/unknown
22  242         838957057  838957057    7.536073987068903e-9    float/unknown
23  246         2835433217 -1459534079  -2.8705340106858004e-14 float/unknown
24  250         1946304769 1946304769   4.127911544567428e+31   float/unknown
25  254         1661034753 1661034753   2.386619853605188e+21   float/unknown
26  258         822176513  822176513    1.8832795323220353e-9   float/unknown
27  262         4278452225 -16515071    -1.754581157260185e+38  float/unknown
28  266         197121     197121       2.7622535458617227e-40  bit pattern/unknown
29  270         33635841   33635841     9.495217451924075e-38   bit pattern/unknown
30  274         1107361794 1107361794   32.25000762939453       float/unknown
31  278         1040272641 1040272641   0.12627030909061432     float/unknown

Interpretation limits
---------------------
The numeric candidates are raw offsets, not mapped parameters. The chunk spans
are structural boundaries between tagged strings. No semantic field mapping or
round-trip through the original editor/OCX has been captured.