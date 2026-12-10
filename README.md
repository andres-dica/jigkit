# Jigkit

A keyboard-first converter for the [Omarchy](https://omarchy.org/) shell, for makers, engineers and scientists. Press **Super+Ctrl+U**, type a Query, copy the answer.

```
1 3/8 in to mm        34.925 mm            1 3/8 in × 25.4 mm/in = 34.925 mm
5'6" to cm            167.64 cm
170 cm to ft-in       ≈ 5' 6 59/64"        then 5.57743 ft, 66.9291 in
212 °F to °C          100 °C (level)       (212 °F − 32) × 5/9 = 100 °C
1 gal to L            3.785411784 L        us gallon, then imperial gallon
500 GB to GiB         ≈ 465.661 GiB        decimal GB first, then binary
30 mpg to L/100km     ≈ 7.84049 L/100km    235.215… ÷ 30 mpg
5 ft                  the everyday conversions of 5 ft
45 HRC to HB          ≈ 421 HB             steel · ASTM E140, then ISO 18265
2560x1440 27"         ≈ 108.786 ppi        then pixel pitch and screen size
2560x1440 at 1.25x    2048 × 1152          the Logical resolution
```

A Chemistry Converter is planned.

## What it does

- **Units**: length, mass, temperature, area, volume, cooking, time, speed, acceleration, force, pressure, energy, power, torque, density, angle, frequency, data size and rate, fuel economy, and electrical units, with SI prefixes.
- **Every reading, never a silent guess.** `ton`, `gal`, `cup`, `mpg`, `GB`, `hp` and `10 °C to °F` mean more than one thing, so Jigkit shows each reading, labelled ([ADR 0002](docs/adr/0002-ambiguous-queries-show-every-reading.md)). Your Region (US, UK or metric) decides which comes first.
- **Exact stays exact.** Up to 10 significant figures is shown in full (`453.59237 g`); longer results are rounded to 6 and marked `≈`.
- **Working** under every Result: the one-line calculation, with the factor written exactly where possible.
- **Fractions and feet-inches** in and out: `3/8`, `1 3/8`, `1-3/8`, `⅜`, `5'6"`, `5 ft 6 in`, `to ft-in`, and fraction brackets for inch answers (`between 25/64" and 13/32"`). Inches typed alone show the other form first: `3/8"` → `0.375 in`, `0.375 in` → `= 3/8"`.
- **Hardness**: `45 HRC to HB`, `HRC 45`, `450 HV`, `70 Shore A to D`. Vickers, Brinell, Knoop, Rockwell (A–K, superficial N and T) for steel, from ASTM E140 and ISO 18265; Shore 00, 0, A, D and IRHD for rubber. Hardness converts through measured tables, so every Result is approximate (`≈`), holds only inside its table's range, and is labelled with the table that gave it ([ADR 0003](docs/adr/0003-hardness-is-its-own-converter.md)).
- **Resolution**: `2560x1440` or `4K` gives the name, aspect ratio and megapixels (`4K` shows UHD and DCI); add a diagonal (`27"`, `68.6 cm`) for Pixel density, pixel pitch and screen size; `at 300 dpi` for the print size, or `8x10 in at 300 dpi` for the pixels a print needs; `at 1.25x` or `at 125%` for the Logical resolution under a Scale factor. `4K` alone is also 4 kelvin, which comes first.
- **No target needed:** `5 ft` gives every readable conversion, `45 HRC` every other hardness scale.
- **Scopes:** `u: …` restricts a Query to the Units Converter, `hardness: …` (or `hard: …`) to the Hardness Converter, `res: …` (or `resolution: …`) to the Resolution Converter.

## Keys

| Key | Does |
|---|---|
| `↑` `↓` | Choose a Result |
| `Enter` | Copy the number, as shown, and close |
| `Shift+Enter` | Copy the number with its unit |
| `Ctrl+Shift+Enter` | Copy the full-precision number |
| `Tab` | Cycle Notation: auto, decimal, scientific, engineering |
| `Ctrl+R` | Cycle Region: US, UK, metric (remembered) |
| `Esc` | Clear the Query, then close |

Copies use `e` for exponents (`3.93701e-8`), so they paste into spreadsheets, Python and CAD fields. The first Region comes from your locale (`LC_MEASUREMENT`, else `LANG`).

## Install

Jigkit is an Omarchy shell plugin: the repository itself is the plugin folder.

```bash
git clone https://github.com/andres-dica/jigkit.git ~/Projects/jigkit
ln -s ~/Projects/jigkit ~/.config/omarchy/plugins/io.github.andres-dica.jigkit
omarchy-shell shell rescanPlugins
omarchy plugin enable io.github.andres-dica.jigkit
```

Add the hotkey to `~/.config/hypr/bindings.lua`:

```lua
o.bind("SUPER + CTRL + U", "Jigkit converter", { panel = "io.github.andres-dica.jigkit" })
hl.layer_rule({ match = { namespace = "^jigkit$" }, no_anim = true, animation = "none" })
```

Optionally, put the launcher icon on the bar:

```bash
omarchy bar put io.github.andres-dica.jigkit --section right
```

`omarchy-shell shell toggle io.github.andres-dica.jigkit` opens it from a terminal.

### Work around a Qt 6.12 crash

Qt 6.12's incremental garbage collector can corrupt its heap while running Jigkit's engine and segfault, which takes the whole Omarchy shell down (the crash is in `QV4::MarkStack::drain`). Collecting in one go avoids it. Set that for the desktop session, then log out and back in:

```bash
cat > ~/.config/uwsm/env.d/60-jigkit-qt-gc <<'END'
# Jigkit: avoid Qt 6.12's incremental GC crash. Remove this file to undo.
export QV4_GC_TIMELIMIT=0
END
```

Every Qt app in the session collects in one go then; the pauses are too short to notice.

### Removing it

```bash
omarchy plugin disable io.github.andres-dica.jigkit
rm ~/.config/omarchy/plugins/io.github.andres-dica.jigkit
rm -r ~/.local/state/jigkit                         # the remembered Region
rm ~/.config/uwsm/env.d/60-jigkit-qt-gc             # the Qt workaround, at next login
```

Then delete the two lines from `bindings.lua`, and, if you put the icon on the bar, its `io.github.andres-dica.jigkit` entry from the `bar` layout in `~/.config/omarchy/shell.json`.

## Development

```bash
npm test
```

Tests use Node's built-in runner; there are no dependencies. `test/qml-engine.test.mjs` also runs the engine inside `qml6` (from `qt6-declarative`) and checks it gives exactly the Results Node does; it is skipped where `qml6` isn't installed.

**After changing anything under `src/`, run `omarchy restart shell`.** The shell keeps imported JavaScript modules for the life of its process: saving a QML file reloads the plugin, and so does `omarchy-shell shell reloadPlugins`, but neither picks up engine changes. The overlay will quietly run the old engine until the shell restarts.

### The engine runs in two JavaScript engines

The same `.mjs` files run in Node (tests) and in the shell's Qt 6.12 JavaScript engine (the overlay), which lags behind Node:

- no object spread (`{ ...a }`): build objects up, or use `Object.assign`
- no `Array.prototype.flatMap` or `flat`: use `[].concat(...lists)`
- `Array.prototype.sort` isn't stable: use `stableSort` in `src/converters/units/index.mjs`
- its incremental garbage collector segfaults on this engine (see Install); the parity test runs with `QV4_GC_TIMELIMIT=0`, and once more with the default collector as a `todo` that reports the Qt bug without failing `npm test`. Data files hand out their data from functions, which made the crash rarer before its cause was found; keep doing it

The QML parity test catches the first three, and shows whether the Qt bug is still there: it collects garbage after every Query.

### Layout

```
manifest.json                 the plugin manifest
shell/Overlay.qml             the overlay: draws Results, maps keys
shell/BarWidget.qml           the bar launcher
shell/i18n/en.json            the overlay's strings
src/engine/answer.mjs         entry point: answer(query, options), Scopes
src/engine/format.mjs         Notation, exactness, fraction brackets, feet-inches
src/engine/amount.mjs         amounts: decimals and fractions
src/engine/region.mjs         the starting Region from the locale
src/converters/units/         the Units Converter
  units.mjs                   every Dimension and Unit: pure data
  index.mjs                   reading Queries, ranking, converting
  working.mjs                 the one-line Working
src/converters/hardness/      the Hardness Converter
  scales.mjs                  every hardness scale and table: pure data
  index.mjs                   reading Queries, reading tables between rows
src/converters/resolution/    the Resolution Converter
  names.mjs                   Resolution names: pure data
  index.mjs                   names, Pixel density, Print density, Scale factor
src/overlay/view.mjs          the overlay's logic, testable in Node
GLOSSARY.md                   the project's terms (Query, Result, Region…)
docs/adr/                     decisions and why
```

### Adding a Unit

Units are data. Add an entry to `src/converters/units/units.mjs`; the comment at the top of that file explains each field. Run `npm test`: `test/units-data.test.mjs` checks every entry's shape and catches clashing symbols, including ones made with SI prefixes. Add a conversion test beside the others in `test/`.

### Adding a hardness table

Tables are data too: add one to `tables()` in `src/converters/hardness/scales.mjs`, with its material, its source standard, and a comment saying where the numbers were copied from. `test/hardness-data.test.mjs` checks that every column rises with the first, which catches typos in published copies; blank a cell that fails (`null`) with a note rather than guessing it.

## License

MIT
