// The Resolution Converter's data: Resolution names and what they mean.
//
// One name can mean several Resolutions ("4K" is UHD on a TV and DCI in a
// cinema), so a name may appear on several entries: the Query then shows
// every reading (ADR 0002), in this file's order.
//
// ─── How an entry is written ────────────────────────────────────────────────
//
//   label   The name shown for this reading: "UHD", "DCI".
//   names   What people type, matched ignoring case and extra spaces.
//   width, height   In pixels, landscape.
//
// The data is handed out by a function, not a module-level constant: the
// shell's Qt 6.12 JavaScript engine can free module-level objects of an
// imported module while they're in use, and segfault (README, Development).

export function resolutionNames() {
  return [
    { label: "VGA", names: ["VGA", "480p"], width: 640, height: 480 },
    { label: "SVGA", names: ["SVGA"], width: 800, height: 600 },
    { label: "XGA", names: ["XGA"], width: 1024, height: 768 },
    { label: "HD", names: ["HD", "720p", "HD ready"], width: 1280, height: 720 },
    // WXGA was used for several 16:10 and 16:9 laptop panels.
    { label: "WXGA", names: ["WXGA"], width: 1280, height: 800 },
    { label: "WXGA (1366)", names: ["WXGA"], width: 1366, height: 768 },
    { label: "SXGA", names: ["SXGA"], width: 1280, height: 1024 },
    { label: "WXGA+", names: ["WXGA+"], width: 1440, height: 900 },
    { label: "HD+", names: ["HD+"], width: 1600, height: 900 },
    { label: "UXGA", names: ["UXGA"], width: 1600, height: 1200 },
    { label: "WSXGA+", names: ["WSXGA+"], width: 1680, height: 1050 },
    { label: "FHD", names: ["FHD", "Full HD", "1080p", "1080i"], width: 1920, height: 1080 },
    { label: "WUXGA", names: ["WUXGA"], width: 1920, height: 1200 },
    { label: "DCI 2K", names: ["2K", "DCI 2K"], width: 2048, height: 1080 },
    { label: "UW-FHD", names: ["UW-FHD", "UWFHD", "ultrawide 1080p"], width: 2560, height: 1080 },
    // Monitor sellers call 2560×1440 "2K" too, though DCI 2K is 2048×1080.
    { label: "QHD", names: ["QHD", "WQHD", "1440p", "2K"], width: 2560, height: 1440 },
    { label: "WQXGA", names: ["WQXGA"], width: 2560, height: 1600 },
    { label: "QHD+", names: ["QHD+"], width: 3200, height: 1800 },
    { label: "UWQHD", names: ["UWQHD", "UW-QHD", "ultrawide 1440p"], width: 3440, height: 1440 },
    { label: "UHD", names: ["4K", "UHD", "4K UHD", "UHD 4K", "Ultra HD", "UHD-1", "2160p"], width: 3840, height: 2160 },
    { label: "DCI", names: ["4K", "DCI 4K", "4K DCI", "Cinema 4K"], width: 4096, height: 2160 },
    { label: "5K", names: ["5K"], width: 5120, height: 2880 },
    { label: "WUHD", names: ["WUHD", "5K2K"], width: 5120, height: 2160 },
    { label: "UHD", names: ["8K", "8K UHD", "UHD 8K", "UHD-2", "4320p"], width: 7680, height: 4320 },
    { label: "DCI", names: ["8K", "DCI 8K", "8K DCI"], width: 8192, height: 4320 },
  ];
}
