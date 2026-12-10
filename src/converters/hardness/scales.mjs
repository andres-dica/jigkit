// The Hardness Converter's data: every hardness scale and every table that
// relates them.
//
// Hardness isn't a Dimension. A hardness number says how deep or wide a
// dent a given tester leaves, and each scale uses a different tester, so no
// factor turns one into another. Instead, labs tested the same samples on
// several scales and published the matching numbers as tables. Conversions
// read those tables, so they are:
//   • approximate, always, and only as good as the table;
//   • limited to the range a table covers (HRC 20–68 for steel, say);
//   • tied to a material: the same HRC gives a different HB in brass.
//
// This file is pure data, like units.mjs. Adding a table means adding an
// entry to tables(); no code changes. The data is handed out by functions,
// not module-level constants: the shell's Qt 6.12 JavaScript engine frees
// module-level objects of an imported module while they're in use, and
// segfaults (test/qml-engine.test.mjs runs the Queries there to catch it).
//
// ─── How a scale is written ─────────────────────────────────────────────────
//
//   id        Its usual symbol, used in tables' columns and shown in Results.
//   symbols   What people type. Matched ignoring case and spaces, so "HRC",
//             "hrc" and "HR C" are all Rockwell C.
//   names     Spelled-out names, matched the same way.
//   decimals  How many decimals the scale is written with (Rockwell 1,
//             Vickers 0). Converted values are rounded to it.
//
// ─── How a table is written ─────────────────────────────────────────────────
//
//   id        A unique name used inside the code.
//   material  What it was measured on, as shown in Results: "steel".
//   source    The standard it comes from, as shown in Results: "ASTM E140".
//             Tables from different sources give separate Results, even
//             for the same material (ADR 0002: show every reading).
//   columns   Scale ids, one per column.
//   rows      The numbers, in the order printed; null for a blank cell.
//             Every column must rise as the first one does (harder on one
//             scale is harder on all): test/hardness-data.test.mjs checks,
//             which catches typos in the source.
//
// When two tables share material and source (the Rockwell C and B ranges
// of E140), the first that covers a Query answers it.
//
// The standards themselves are paid. Each table says where its numbers
// were copied from; check new ones against a second source.

export function scales() {
  return [
    // Vickers first: it spans every metal, so it leads Queries without a target.
    { id: "HV", symbols: ["HV", "HV10", "HV30"], names: ["vickers"], decimals: 0 },
    // Brinell, 10 mm ball, 3000 kgf: the usual one for steel.
    { id: "HB", symbols: ["HB", "HBW", "HBS", "BHN", "HB 10/3000", "HBW 10/3000"], names: ["brinell"], decimals: 0 },
    { id: "HRC", symbols: ["HRC", "HR C"], names: ["rockwell c"], decimals: 1 },
    { id: "HRB", symbols: ["HRB", "HR B"], names: ["rockwell b"], decimals: 1 },
    { id: "HK", symbols: ["HK"], names: ["knoop"], decimals: 0 },
    { id: "HRA", symbols: ["HRA", "HR A"], names: ["rockwell a"], decimals: 1 },
    { id: "HRD", symbols: ["HRD", "HR D"], names: ["rockwell d"], decimals: 1 },
    { id: "HRE", symbols: ["HRE", "HR E"], names: ["rockwell e"], decimals: 1 },
    { id: "HRF", symbols: ["HRF", "HR F"], names: ["rockwell f"], decimals: 1 },
    { id: "HRG", symbols: ["HRG", "HR G"], names: ["rockwell g"], decimals: 1 },
    { id: "HRH", symbols: ["HRH", "HR H"], names: ["rockwell h"], decimals: 1 },
    { id: "HRK", symbols: ["HRK", "HR K"], names: ["rockwell k"], decimals: 1 },
    // Superficial Rockwell: N with a diamond, T with a 1/16" ball.
    { id: "HR15N", symbols: ["HR15N", "15N"], names: ["rockwell 15n"], decimals: 1 },
    { id: "HR30N", symbols: ["HR30N", "30N"], names: ["rockwell 30n"], decimals: 1 },
    { id: "HR45N", symbols: ["HR45N", "45N"], names: ["rockwell 45n"], decimals: 1 },
    { id: "HR15T", symbols: ["HR15T", "15T"], names: ["rockwell 15t"], decimals: 1 },
    { id: "HR30T", symbols: ["HR30T", "30T"], names: ["rockwell 30t"], decimals: 1 },
    { id: "HR45T", symbols: ["HR45T", "45T"], names: ["rockwell 45t"], decimals: 1 },
    // Brinell with a 500 kgf load, for soft steel in the Rockwell B range.
    { id: "HB500", symbols: ["HB500", "HB 10/500", "HBW 10/500"], names: ["brinell 500"], decimals: 0 },
    // Shore durometers, for rubbers and plastics: A for most, D for hard
    // ones, 00 and 0 for soft ones. Never a bare letter: "A" is the ampere.
    // Durometers read in steps of about 5, so whole degrees are plenty.
    { id: "Shore A", symbols: ["Shore A", "ShA", "Durometer A"], names: ["shore a"], decimals: 0 },
    { id: "Shore D", symbols: ["Shore D", "ShD", "Durometer D"], names: ["shore d"], decimals: 0 },
    { id: "Shore 00", symbols: ["Shore 00", "Shore OO", "Sh00", "ShOO", "Durometer 00"], names: ["shore 00"], decimals: 0 },
    { id: "Shore 0", symbols: ["Shore 0", "Shore O", "Sh0", "ShO", "Durometer 0"], names: ["shore 0"], decimals: 0 },
    // International Rubber Hardness Degrees (ISO 48), close to Shore A.
    { id: "IRHD", symbols: ["IRHD"], names: ["international rubber hardness"], decimals: 0 },
  ];
}

export function tables() {
  return [
    {
      // ASTM E140 Table 1: non-austenitic steels, Rockwell C range. SAE J417
      // publishes the same steel conversions. Copied from Mitutoyo's
      // "Hardness Conversion Chart" H-18 (2003), which states it is
      // consistent with ASTM E140 and A370, and spot-checked against E140.
      // HB is with a tungsten carbide ball, so it runs to 739 at 65 HRC.
      id: "steel-astm-c",
      material: "steel",
      source: "ASTM E140",
      columns: ["HRC", "HRA", "HRD", "HR15N", "HR30N", "HR45N", "HV", "HK", "HB"],
      rows: [
      [68, 85.6, 76.9, 93.2, 84.4, 75.4, 940, 920, null],
      [67, 85, 76.1, 92.9, 83.6, 74.2, 900, 895, null],
      [66, 84.5, 75.4, 92.5, 82.8, 73.3, 865, 870, null],
      [65, 83.9, 74.5, 92.2, 81.9, 72, 832, 846, 739],
      [64, 83.4, 73.8, 91.8, 81.1, 71, 800, 822, 722],
      [63, 82.8, 73, 91.4, 80.1, 69.9, 772, 799, 706],
      [62, 82.3, 72.2, 91.1, 79.3, 68.8, 746, 776, 688],
      [61, 81.8, 71.5, 90.7, 78.4, 67.7, 720, 754, 670],
      [60, 81.2, 70.7, 90.2, 77.5, 66.6, 697, 732, 654],
      [59, 80.7, 69.9, 89.8, 76.6, 65.5, 674, 710, 634],
      [58, 80.1, 69.2, 89.3, 75.7, 64.3, 653, 690, 615],
      [57, 79.6, 68.5, 88.9, 74.8, 63.2, 633, 670, 595],
      [56, 79, 67.7, 88.3, 73.9, 62, 613, 650, 577],
      [55, 78.5, 66.9, 87.9, 73, 60.9, 595, 630, 560],
      [54, 78, 66.1, 87.4, 72, 59.8, 577, 612, 543],
      [53, 77.4, 65.4, 86.9, 71.2, 58.6, 560, 594, 525],
      [52, 76.8, 64.6, 86.4, 70.2, 57.4, 544, 576, 512],
      [51, 76.3, 63.8, 85.9, 69.4, 56.1, 528, 558, 496],
      [50, 75.9, 63.1, 85.5, 68.5, 55, 513, 542, 481],
      [49, 75.2, 62.1, 85, 67.6, 53.8, 498, 526, 469],
      [48, 74.7, 61.4, 84.5, 66.7, 52.5, 484, 510, 455],
      [47, 74.1, 60.8, 83.9, 65.8, 51.4, 471, 495, 443],
      [46, 73.6, 60, 83.5, 64.8, 50.3, 458, 480, 432],
      [45, 73.1, 59.2, 83, 64, 49, 446, 466, 421],
      [44, 72.5, 58.5, 82.5, 63.1, 47.8, 434, 452, 409],
      [43, 72, 57.7, 82, 62.2, 46.7, 423, 438, 400],
      [42, 71.5, 56.9, 81.5, 61.3, 45.5, 412, 426, 390],
      [41, 70.9, 56.2, 80.9, 60.4, 44.3, 402, 414, 381],
      [40, 70.4, 55.4, 80.4, 59.5, 43.1, 392, 402, 371],
      [39, 69.9, 54.6, 79.9, 58.6, 41.9, 382, 391, 362],
      [38, 69.4, 53.8, 79.4, 57.7, 40.8, 372, 380, 353],
      [37, 68.9, 53.1, 78.8, 56.8, 39.6, 363, 370, 344],
      [36, 68.4, 52.3, 78.3, 55.9, 38.4, 354, 360, 336],
      [35, 67.9, 51.5, 77.7, 55, 37.2, 345, 351, 327],
      [34, 67.4, 50.8, 77.2, 54.2, 36.1, 336, 342, 319],
      [33, 66.8, 50, 76.6, 53.3, 34.9, 327, 334, 311],
      [32, 66.3, 49.2, 76.1, 52.1, 33.7, 318, 326, 301],
      [31, 65.8, 48.4, 75.6, 51.3, 32.5, 310, 318, 294],
      [30, 65.3, 47.7, 75, 50.4, 31.3, 302, 311, 286],
      [29, 64.6, 47, 74.5, 49.5, 30.1, 294, 304, 279],
      [28, 64.3, 46.1, 73.9, 48.6, 28.9, 286, 297, 271],
      [27, 63.8, 45.2, 73.3, 47.7, 27.8, 279, 290, 264],
      [26, 63.3, 44.6, 72.8, 46.8, 26.7, 272, 284, 258],
      [25, 62.8, 43.8, 72.2, 45.9, 25.5, 266, 278, 253],
      [24, 62.4, 43.1, 71.6, 45, 24.3, 260, 272, 247],
      [23, 62, 42.1, 71, 44, 23.1, 254, 266, 243],
      [22, 61.5, 41.6, 70.5, 43.2, 22, 248, 261, 237],
      [21, 61, 40.9, 69.9, 42.3, 20.7, 243, 256, 231],
      [20, 60.5, 40.1, 69.4, 41.5, 19.6, 238, 251, 226],
      ],
    },
    {
      // ASTM E140 Table 2: non-austenitic steels, Rockwell B range, from the
      // same Mitutoyo chart (H-19). Its Brinell column is the 500 kgf load.
      id: "steel-astm-b",
      material: "steel",
      source: "ASTM E140",
      columns: ["HRB", "HRF", "HRG", "HR15T", "HR30T", "HR45T", "HRE", "HRH", "HRK", "HRA", "HK", "HB500", "HV"],
      rows: [
      [100, null, 82.5, 93.1, 83.1, 72.9, null, null, null, 61.5, 251, 201, 240],
      [99, null, 81, 92.8, 82.5, 71.9, null, null, null, 60.9, 246, 195, 234],
      [98, null, 79, 92.5, 81.8, 70.9, null, null, null, 60.2, 241, 189, 228],
      [97, null, 77.5, 92.1, 81.1, 69.9, null, null, null, 59.5, 236, 184, 222],
      [96, null, 76, 91.8, 80.4, 68.9, null, null, null, 58.9, 231, 179, 216],
      [95, null, 74, 91.5, 79.8, 67.9, null, null, null, 58.3, 226, 175, 210],
      [94, null, 72.5, 91.2, 79.1, 66.9, null, null, null, 57.6, 221, 171, 205],
      [93, null, 71, 90.8, 78.4, 65.9, null, null, null, 57, 216, 167, 200],
      [92, null, 69, 90.5, 77.8, 64.8, null, null, 100, 56.4, 211, 163, 195],
      [91, null, 67.5, 90.2, 77.1, 63.8, null, null, 99.5, 55.8, 206, 160, 190],
      [90, null, 66, 89.9, 76.4, 62.8, null, null, 98.5, 55.2, 201, 157, 185],
      [89, null, 64, 89.5, 75.8, 61.8, null, null, 98, 54.6, 196, 154, 180],
      [88, null, 62.5, 89.2, 75.1, 60.8, null, null, 97, 54, 192, 151, 176],
      [87, null, 61, 88.9, 74.4, 59.8, null, null, 96.5, 53.4, 188, 148, 172],
      [86, null, 59, 88.6, 73.8, 58.8, null, null, 95.5, 52.8, 184, 145, 169],
      [85, null, 57.5, 88.2, 73.1, 57.8, null, null, 94.5, 52.3, 180, 142, 165],
      [84, null, 56, 87.9, 72.4, 56.8, null, null, 94, 51.7, 176, 140, 162],
      [83, null, 54, 87.6, 71.8, 55.8, null, null, 93, 51.1, 173, 137, 159],
      [82, null, 52.5, 87.3, 71.1, 54.8, null, null, 92, 50.6, 170, 135, 156],
      [81, null, 51, 86.9, 70.4, 53.8, null, null, 91, 50, 167, 133, 153],
      [80, null, 49, 86.6, 69.7, 52.8, null, null, 90.5, 49.5, 164, 130, 150],
      [79, null, 47.5, 86.3, 69.1, 51.8, null, null, 89.5, 48.9, 161, 128, 147],
      [78, null, 46, 86, 68.4, 50.8, null, null, 88.5, 48.4, 158, 126, 144],
      [77, null, 44, 85.6, 67.7, 49.8, null, null, 88, 47.9, 155, 124, 141],
      [76, null, 42.5, 85.3, 67.1, 48.8, null, null, 87, 47.3, 152, 122, 139],
      [75, 99.6, 41, 85, 66.4, 47.8, null, null, 86, 46.8, 150, 120, 137],
      [74, 99.1, 39, 84.7, 65.7, 46.8, null, null, 85, 46.3, 147, 118, 135],
      [73, 98.5, 37.5, 84.3, 65.1, 45.8, null, null, 84.5, 45.8, 145, 116, 132],
      [72, 98, 36, 84, 64.4, 44.8, null, null, 83.5, 45.3, 143, 114, 130],
      [71, 97.4, 34.5, 83.7, 63.7, 43.8, 100, null, 82.5, 44.8, 141, 112, 127],
      [70, 96.8, 32.5, 83.4, 63.1, 42.8, 99.5, null, 81.5, 44.3, 139, 110, 125],
      [69, 96.2, 31, 83, 62.4, 41.8, 99, null, 81, 43.8, 137, 109, 123],
      [68, 95.6, 29.5, 82.7, 61.7, 40.8, 98, null, 80, 43.3, 135, 107, 121],
      [67, 95.1, 28, 82.4, 61, 39.8, 97.5, null, 79, 42.8, 133, 106, 119],
      [66, 94.5, 26.5, 82.1, 60.4, 38.7, 97, null, 78, 42.3, 131, 104, 117],
      [65, 93.9, 25, 81.8, 59.7, 37.7, 96, null, 77.5, 41.8, 129, 102, 116],
      [64, 93.4, 23.5, 81.4, 59, 36.7, 95.5, null, 76.5, 41.4, 127, 101, 114],
      [63, 92.8, 22, 81.1, 58.4, 35.7, 95, null, 75.5, 40.9, 125, 99, 112],
      [62, 92.2, 20.5, 80.8, 57.7, 34.7, 94.5, null, 74.5, 40.4, 124, 98, 110],
      [61, 91.7, 19, 80.5, 57, 33.7, 93.5, null, 74, 40, 122, 96, 108],
      [60, 91.1, 17.5, 80.1, 56.4, 32.7, 93, null, 73, 39.5, 120, 95, 107],
      [59, 90.5, 16, 79.8, 55.7, 31.7, 92.5, null, 72, 39, 118, 94, 106],
      [58, 90, 14.5, 79.5, 55, 30.7, 92, null, 71, 38.6, 117, 92, 104],
      [57, 89.4, 13, 79.2, 54.4, 29.7, 91, null, 70.5, 38.1, 115, 91, 103],
      [56, 88.8, 11.5, 78.8, 53.7, 28.7, 90.5, null, 69.5, 37.7, 114, 90, 101],
      [55, 88.2, 10, 78.5, 53, 27.7, 90, null, 68.5, 37.2, 112, 89, 100],
      [54, 87.7, 8.5, 78.2, 52.4, 26.7, 89.5, null, 68, 36.8, 111, 87, null],
      [53, 87.1, 7, 77.9, 51.7, 25.7, 89, null, 67, 36.3, 110, 86, null],
      [52, 86.5, 5.5, 77.5, 51, 24.7, 88, null, 66, 35.9, 109, 85, null],
      [51, 86, 4, 77.2, 50.3, 23.7, 87.5, null, 65, 35.5, 108, 84, null],
      [50, 85.4, 2.5, 76.9, 49.7, 22.7, 87, null, 64.5, 35, 107, 83, null],
      [49, 84.8, null, 76.6, 49, 21.7, 86.5, null, 63.5, 34.6, 106, 82, null],
      [48, 84.3, null, 76.2, 48.3, 20.7, 85.5, null, 62.5, 34.1, 105, 81, null],
      [47, 83.7, null, 75.9, 47.7, 19.7, 85, null, 61.5, 33.7, 104, 80, null],
      [46, 83.1, null, 75.6, 47, 18.7, 84.5, null, 61, 33.3, 103, 80, null],
      [45, 82.6, null, 75.3, 46.3, 17.7, 84, null, 60, 32.9, 102, 79, null],
      [44, 82, null, 74.9, 45.7, 16.7, 83.5, null, 59, 32.4, 101, 78, null],
      [43, 81.4, null, 74.6, 45, 15.7, 82.5, null, 58, 32, 100, 77, null],
      [42, 80.8, null, 74.3, 44.3, 14.7, 82, null, 57.5, 31.6, 99, 76, null],
      [41, 80.3, null, 74, 43.7, 13.6, 81.5, null, 56.5, 31.2, 98, 75, null],
      [40, 79.7, null, 73.6, 43, 12.6, 81, null, 55.5, 30.7, 97, 75, null],
      [39, 79.1, null, 73.3, 42.3, 11.6, 80, null, 54.5, 30.3, 96, 74, null],
      [38, 78.6, null, 73, 41.6, 10.6, 79.5, null, 54, 29.9, 95, 73, null],
      [37, 78, null, 72.7, 41, 9.6, 79, null, 53, 29.5, 94, 72, null],
      [36, 77.4, null, 72.3, 40.3, 8.6, 78.5, 100, 52, 29.1, 93, 72, null],
      [35, 76.9, null, 72, 39.6, 7.6, 78, 99.5, 51.5, 28.7, 92, 71, null],
      [34, 76.3, null, 71.7, 39, 6.6, 77, 99, 50.5, 28.2, 91, 70, null],
      [33, 75.7, null, 71.4, 38.3, 5.6, 76.5, 98.8, 49.5, 27.8, 90, 69, null],
      [32, 75.2, null, 71, 37.6, 4.6, 76, 98.5, 48.5, 27.4, 89, 69, null],
      [31, 74.6, null, 70.7, 37, 3.6, 75.5, 98, 48, 27, 88, 68, null],
      [30, 74, null, 70.4, 36.3, 2.6, 75, 97.8, 47, 26.6, 87, 67, null],
      [29, 73.5, null, 70, 35.6, 1, 74, 97.5, 46, 26, 87, 66, null],
      [28, 73, null, 69.3, 34.5, null, 73.5, 97, 45, 25.5, 86, 66, null],
      [27, 72.5, null, 69, 33, null, 73, 96.5, 44.5, 25, 85, 65, null],
      [26, 71, null, 68.8, 32.5, null, 72.5, 96.3, 43.5, 24.5, 84, 65, null],
      [25, 71, null, 68.8, 32.5, null, 72, 96, 42.5, 24.3, 83, 64, null],
      [24, 70.5, null, 68.5, 32, null, 71, 95.5, 41.5, 24, 82, 64, null],
      [23, 70, null, 68, 31, null, 70.5, 95.3, 41, 23.5, 82, 63, null],
      [22, 69.5, null, 67.8, 30.5, null, 70, 95, 40, 23, 81, 62, null],
      [21, 69, null, 67.5, 29.5, null, 69.5, 94.5, 39, 22.5, 81, 62, null],
      [20, 68.5, null, 67.3, 29, null, 68.5, 94.3, 38, 22, 80, 61, null],
      [19, 68, null, 67, 28.5, null, 68, 94, 37.5, 21.5, 79, 61, null],
      [18, 67, null, 66.5, 27.5, null, 67.5, 93.5, 36.5, 21.3, 78, 60, null],
      [17, 66.5, null, 66.3, 27, null, 67, 93, 35.5, 21, 78, 60, null],
      [16, 66, null, 66, 26, null, 66.5, 92.8, 35, 20.5, 77, 59, null],
      [15, 65.5, null, 65.5, 25.5, null, 65.5, 92.5, 34, 20, 76, 59, null],
      [14, 65, null, 65.3, 25, null, 65, 92, 33, null, 75, 59, null],
      [13, 64.5, null, 65, 24, null, 64.5, 91.8, 32, null, 75, 58, null],
      [12, 64, null, 64.5, 23.5, null, 64, 91.5, 31.5, null, 74, 58, null],
      [11, 63.5, null, 64.3, 23, null, 63.5, 91, 30.5, null, 73, 57, null],
      [10, 63, null, 64, 22, null, 62.5, 90.5, 29.5, null, 72, 57, null],
      [9, 62, null, 63.8, 21.5, null, 62, 90.3, 29, null, 71, 57, null],
      [8, 61.5, null, 63.5, 20.5, null, 61.5, 90, 28, null, 71, 56, null],
      [7, 61, null, 63, 20, null, 61, 89.5, 27, null, 70, 56, null],
      [6, 60.5, null, 62.8, 19.5, null, 60.5, 89.3, 26, null, 69, 55, null],
      [5, 60, null, 62.5, 18.5, null, 60, 89, 25.5, null, 69, 55, null],
      [4, 59.5, null, 62, 18, null, 59, 88.5, 24.5, null, 69, 55, null],
      [3, 59, null, 61.8, 17, null, 58.5, 88, 23.5, null, 68, 54, null],
      [2, 58, null, 61.5, 16.5, null, 58, 87.8, 23, null, 68, 54, null],
      // The chart prints HK 63 here, between 68 and 67: a typo, blanked.
      [1, 57.5, null, 61, 16, null, 57.5, 87.5, 22, null, null, 54, null],
      [0, 57, null, 60.5, 15, null, 57, 87, 21, null, 67, 53, null],
      ],
    },
    {
      // ISO 18265 Table A.1: unalloyed and low-alloy steels and cast steel.
      // Copied from W&S Stahl's "Härtevergleichstabelle" (which cites DIN EN
      // ISO 18265:2014, Table A.1). HB is with a steel ball up to 450, a
      // carbide ball above. The HRB and HRF numbers ISO prints in brackets
      // (outside those scales' defined range, used in practice) are kept.
      id: "steel-iso",
      material: "steel",
      source: "ISO 18265",
      columns: ["HV", "HB", "HRB", "HRF", "HRC", "HRA", "HRD", "HR15N", "HR30N", "HR45N"],
      rows: [
      [80, 76, null, null, null, null, null, null, null, null],
      [85, 80.7, 41, null, null, null, null, null, null, null],
      [90, 85.5, 48, 82.6, null, null, null, null, null, null],
      [95, 90.2, 52, null, null, null, null, null, null, null],
      [100, 95, 56.2, 87, null, null, null, null, null, null],
      [105, 99.8, null, null, null, null, null, null, null, null],
      [110, 105, 62.3, 90.5, null, null, null, null, null, null],
      [115, 109, null, null, null, null, null, null, null, null],
      [120, 114, 66.7, 93.6, null, null, null, null, null, null],
      [125, 119, null, null, null, null, null, null, null, null],
      [130, 124, 71.2, 96.4, null, null, null, null, null, null],
      [135, 128, null, null, null, null, null, null, null, null],
      [140, 133, 75, 99, null, null, null, null, null, null],
      [145, 138, null, null, null, null, null, null, null, null],
      [150, 143, 78.7, 101.4, null, null, null, null, null, null],
      [155, 147, 81.7, null, null, null, null, null, null, null],
      [160, 152, null, 103.6, null, null, null, null, null, null],
      [165, 156, 85, null, null, null, null, null, null, null],
      [170, 162, null, 105.5, null, null, null, null, null, null],
      [175, 166, null, null, null, null, null, null, null, null],
      [180, 171, 87.1, 107.2, null, null, null, null, null, null],
      [185, 176, null, null, null, null, null, null, null, null],
      [190, 181, 89.5, 108.7, null, null, null, null, null, null],
      [195, 185, null, null, null, null, null, null, null, null],
      [200, 190, 91.5, 110.1, null, null, null, null, null, null],
      [205, 195, 92.5, 111.3, null, null, null, null, null, null],
      [210, 199, 93.5, null, null, null, null, null, null, null],
      [215, 204, 94, 112.4, null, null, null, null, null, null],
      [220, 209, 95, null, null, null, null, null, null, null],
      [225, 214, 96, null, null, null, null, null, null, null],
      [230, 219, 96.7, 113.4, null, null, 40.3, 69.8, 41.7, 19.9],
      [235, 223, null, null, null, null, 41.1, 70.1, 42.5, 21.1],
      [240, 228, 98.1, 114.3, 20.3, 60.7, 41.7, 70.6, 43.4, 22.2],
      [245, 233, null, null, 21.3, 61.2, null, null, null, null],
      [250, 238, 99.5, 115.1, 22.2, 61.6, null, null, null, null],
      [255, 242, null, null, 23.1, 62, 42.2, 71.1, 44.2, 23.2],
      [260, 247, null, null, 24, 62.4, 43.1, 71.6, 45, 24.3],
      [265, 252, 101, null, 24.8, 62.7, 43.7, 72.1, 45.7, 25.2],
      [270, 257, null, null, 25.6, 63.1, 44.3, 72.6, 46.4, 26.2],
      [275, 261, 102, null, 26.4, 63.5, 44.9, 73, 47.2, 27.1],
      [280, 266, null, null, 27.1, 63.8, 45.3, 73.4, 47.8, 27.9],
      [285, 271, 104, null, 27.8, 64.2, 46, 73.8, 48.4, 28.7],
      [290, 276, null, null, 28.5, 64.5, 46.5, 74.2, 49, 29.5],
      [295, 280, 105, null, 29.2, 64.8, 47.1, 74.6, 49.7, 30.4],
      [300, 285, null, null, 29.8, 65.2, 47.5, 74.9, 50.2, 31.1],
      [310, 295, null, null, 31, 65.8, 48.4, 75.6, 51.3, 32.5],
      [320, 304, null, null, 32.2, 66.4, 49.4, 76.2, 52.3, 33.9],
      [330, 314, null, null, 33.3, 67, 50.2, 76.8, 53.6, 35.2],
      [340, 323, null, null, 34.4, 67.6, 51.1, 77.4, 54.4, 36.5],
      [350, 333, null, null, 35.5, 68.1, 51.9, 78, 55.4, 37.8],
      [360, 342, null, null, 36.6, 68.7, 52.8, 78.6, 56.4, 39.1],
      [370, 352, null, null, 37.7, 69.2, 53.6, 79.2, 57.4, 40.4],
      [380, 361, null, null, 38.8, 69.8, 54.4, 79.8, 58.4, 41.7],
      [390, 371, null, null, 39.8, 70.3, 55.3, 80.3, 59.3, 42.9],
      [400, 380, null, null, 40.8, 70.8, 56, 80.8, 60.2, 44.1],
      [410, 390, null, null, 41.8, 71.4, 56.8, 81.4, 61.1, 45.3],
      [420, 399, null, null, 42.7, 71.8, 57.5, 81.8, 61.9, 46.4],
      [430, 409, null, null, 43.6, 72.3, 58.2, 82.3, 62.7, 47.4],
      [440, 418, null, null, 44.5, 72.8, 58.8, 82.8, 63.5, 48.4],
      [450, 428, null, null, 45.3, 73.3, 59.4, 83.2, 64.3, 49.4],
      [460, 437, null, null, 46.1, 73.6, 60.1, 83.6, 64.9, 50.4],
      [470, 447, null, null, 46.9, 74.1, 60.7, 83.9, 65.7, 51.3],
      [480, 456, null, null, 47.7, 74.5, 61.3, 84.3, 66.4, 52.2],
      [490, 466, null, null, 48.4, 74.9, 61.6, 84.7, 67.1, 53.1],
      [500, 475, null, null, 49.1, 75.3, 62.2, 85, 67.7, 53.9],
      [510, 485, null, null, 49.8, 75.7, 62.9, 85.4, 68.3, 54.7],
      [520, 494, null, null, 50.5, 76.1, 63.5, 85.7, 69, 55.6],
      [530, 504, null, null, 51.1, 76.4, 63.9, 86, 69.5, 56.2],
      [540, 513, null, null, 51.7, 76.7, 64.4, 86.3, 70, 57],
      [550, 523, null, null, 52.3, 77, 64.8, 86.6, 70.5, 57.8],
      // The copy prints HRD 64.4 here, between 64.8 and 65.8: a typo, blanked.
      [560, 532, null, null, 53, 77.4, null, 86.9, 71.2, 58.6],
      [570, 542, null, null, 53.6, 77.8, 65.8, 87.2, 71.7, 59.3],
      [580, 551, null, null, 54.1, 78, 66.2, 87.5, 72.1, 59.9],
      // The copy prints HR30N 73.7 here, between 72.1 and 73.2: a typo, blanked.
      [590, 561, null, null, 54.7, 78.4, 66.7, 87.8, null, 60.5],
      [600, 570, null, null, 55.2, 78.6, 67, 88, 73.2, 61.2],
      [610, 580, null, null, 55.7, 78.9, 67.5, 88.2, 73.7, 61.7],
      [620, 589, null, null, 56.3, 79.2, 67.9, 88.5, 74.2, 62.4],
      [630, 599, null, null, 56.8, 79.5, 68.3, 88.8, 74.6, 63],
      [640, 608, null, null, 57.3, 79.8, 68.7, 89, 75.1, 63.5],
      [650, 618, null, null, 57.8, 80, 69, 89.2, 75.5, 64.1],
      [660, null, null, null, 58.3, 80.3, 69.4, 89.5, 75.9, 64.7],
      [670, null, null, null, 58.8, 80.6, 69.8, 89.7, 76.4, 65.3],
      [680, null, null, null, 59.2, 80.8, 70.1, 89.8, 76.8, 65.7],
      [690, null, null, null, 59.7, 81.1, 70.5, 90.1, 77.2, 66.2],
      [700, null, null, null, 60.1, 81.3, 70.8, 90.3, 77.6, 66.7],
      // The copy prints HRC 61.5 here: 1.4 up from 700 HV, then 0.3 to 740 HV.
      // Likely a typo for 61.0; blanked rather than guessed.
      [720, null, null, null, null, 81.8, 71.5, 90.7, 78.4, 67.7],
      [740, null, null, null, 61.8, 82.2, 72.1, 91, 79.1, 68.6],
      [760, null, null, null, 62.5, 82.6, 72.6, 91.2, 79.7, 69.4],
      [780, null, null, null, 63.3, 83, 73.3, 91.5, 80.4, 70.2],
      [800, null, null, null, 64, 83.4, 73.8, 91.8, 81.1, 71],
      [820, null, null, null, 64.7, 83.8, 74.3, 92.1, 81.7, 71.8],
      [840, null, null, null, 65.3, 84.1, 74.8, 92.3, 82.2, 72.2],
      [860, null, null, null, 65.9, 84.4, 75.3, 92.5, 82.7, 73.1],
      [880, null, null, null, 66.4, 84.7, 75.7, 92.7, 83.1, 73.6],
      [900, null, null, null, 67, 85, 76.1, 92.9, 83.6, 74.2],
      [920, null, null, null, 67.5, 85.3, 76.5, 93, 84, 74.8],
      // The copy prints HRD 75.9 here, below 76.5 at 920 HV: a typo, blanked.
      [940, null, null, null, 68, 85.6, null, 93.2, 84.4, 75.4],
      ],
    },
    {
      // Walker Rubber's comparison of Shore 00, 0, A and D, and of Shore A
      // and IRHD (walker-rubber.co.uk, "Measuring rubber hardness"),
      // joined on Shore A. No standard relates the Shore scales: MatWeb
      // calls the correlation weak, and other charts differ (Teknor Apex
      // puts 95 A at 50 D, here 46 D).
      id: "rubber-walker",
      material: "rubber",
      source: "Walker Rubber",
      columns: ["Shore A", "Shore 00", "Shore 0", "Shore D", "IRHD"],
      rows: [
        [100, null, null, 58, 100],
        [95, null, null, 46, 95],
        [90, null, null, 39, 90],
        [85, null, null, 33, 85],
        [80, 98, 84, 29, 80],
        [75, 97, 79, 25, 74],
        [70, 95, 75, 22, 68],
        [65, 94, 72, 19, 64],
        [60, 93, 69, 16, 62],
        [55, 91, 65, 14, 54],
        [50, 90, 61, 12, 49],
        [45, 88, 57, 10, 44],
        [40, 86, 53, 8, 39],
        [35, 83, 48, 7, 35],
        [30, 80, 42, 6, 28],
        [25, 76, 35, null, null],
        [20, 70, 28, null, null],
        [15, 63, 21, null, null],
        [10, 55, 14, null, null],
        [5, 45, 8, null, null],
      ],
    },
  ];
}
