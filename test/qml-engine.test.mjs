// The overlay runs this same engine inside the shell's QML JavaScript
// engine (Qt 6.12), which lags Node: no object spread, no flatMap, an
// unstable Array.sort. This loads the engine in `qml6` and checks it gives
// exactly the Results Node does. Skipped where qml6 isn't installed.
//
// Qt 6.12's incremental garbage collector corrupts the heap and segfaults
// on this engine (crash in QV4::MarkStack::drain), taking the whole shell
// down. With QV4_GC_TIMELIMIT=0 it collects in one go and doesn't: that is
// how the shell should run (README, Install), and the test that must pass.
// The default collector is run too, as a todo: it reports the Qt bug
// without failing `npm test`, and passes once Qt fixes it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { answer } from "../src/engine/answer.mjs";

const QUERIES = [
  ["1 in to mm"], ["5 ft", { region: "us" }], ["5 ft", { region: "metric" }], ["1 m"],
  ["212 °F to °C"], ["Δ10 °C to °F"], ["20 °C", { region: "us" }],
  ["1 gal to qt"], ["1 gal to qt", { region: "uk" }], ["1 tbsp to tsp", { region: "metric" }],
  ["1 ton to kg", { region: "uk" }], ["16 GB to MB"], ["500 GB to GiB"], ["1 GB"],
  ["100 Mbps to MB/s"], ["30 mpg to L/100km"], ["8 L/100km"], ["4.7 kΩ to Ω"], ["2000 mAh to C"],
  ["1 nm to in", { notation: "engineering" }], ["1 m to in", { notation: "scientific" }],
  ["10 mm to in"], ["1 ly"], ["1 gal", { region: "us" }], ["1 L", { region: "uk" }],
  ["u: 1 in to mm"], ["foo: 1 in to mm"], ["1 rpm to rad/s"], ["1 hp"], ["100 kPa"],
  ["1 kg"], ["5 ft"], ["170 cm"], ["170 cm", { region: "us" }], ["5'6\" to cm"], ["5'6\""],
  ["170 cm to ft-in"], ["3/4\" to mm"], ["30' to deg"], ["5 ft 6 in to cm"],
  ["1 3/8 in to mm"], ["1-3/8 in to mm"], ["⅜ in to mm"], ["1/0 in to mm"], ["3/4 us teaspoon"],
  ["45 HRC to HB"], ["45 HRC"], ["HRC 45 to HV"], ["hardness: 100 HRB to HV"], ["450 HV"], ["10 HRC to HV"],
  ["45.5 HRC to HV", { notation: "scientific" }],
  ["70 Shore A to D"], ["70 Shore A"], ["Shore D 50 to Shore A"],
  ["2560x1440"], ["4K"], ["2560x1440 27\""], ["4K 32 in", { region: "metric" }], ["6000x4000 at 300 dpi"],
  ["8x10 in at 300 dpi"], ["10x15 cm @ 300 dpi"], ["2560x1440 at 1.25x"], ["4K at 150%"], ["res: QHD"],
];

const qml6 = spawnSync("qml6", ["--version"]).error ? null : "qml6";

test("the engine gives the same Results inside QML as in Node (QV4_GC_TIMELIMIT=0)", { skip: !qml6 && "qml6 not installed" }, () => {
  parity({ QV4_GC_TIMELIMIT: "0" });
});

test("…and with Qt's default incremental collector", {
  skip: !qml6 && "qml6 not installed",
  todo: "Qt 6.12 incremental GC bug: segfaults in QV4::MarkStack::drain",
}, () => {
  parity({});
});

function parity(gcEnv) {
  const dir = mkdtempSync(join(tmpdir(), "jigkit-qml-"));
  try {
    const engine = new URL("../src/engine/answer.mjs", import.meta.url).href;
    writeFileSync(join(dir, "run.qml"), `
import QtQuick
import QtQuick.Window
import "${engine}" as Engine
Window {
  Component.onCompleted: {
    const queries = ${JSON.stringify(QUERIES)};
    for (const [query, options] of queries) {
      try { console.log("RESULT " + JSON.stringify(Engine.answer(query, options || {}))) }
      catch (e) { console.log("RESULT " + JSON.stringify({ error: String(e) })) }
      // A collection after every Query, not only when memory runs short.
      gc()
    }
    Qt.quit()
  }
}`);
    // qml6 writes console.log to stderr, along with any load errors.
    const run = spawnSync(qml6, [join(dir, "run.qml")], {
      env: { ...process.env, ...gcEnv, QT_QPA_PLATFORM: "offscreen", QT_FORCE_STDERR_LOGGING: "1" },
      encoding: "utf8",
      timeout: 30_000,
    });
    const lines = run.stderr.split("\n").filter((line) => line.startsWith("qml: RESULT "));
    assert.equal(lines.length, QUERIES.length, `the engine didn't load in QML:\n${run.stderr}`);
    lines.forEach((line, i) => {
      const [query, options] = QUERIES[i];
      const inQml = JSON.parse(line.slice("qml: RESULT ".length));
      assert.deepEqual(inQml, JSON.parse(JSON.stringify(answer(query, options))), `"${query}" differs in QML`);
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
