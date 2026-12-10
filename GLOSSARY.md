# Jigkit

A keyboard-first converter for makers, engineers and scientists: type a **Query**, get answers from whichever **Converter** understands it.

## Language

### Querying

**Query**:
The text the user types into the single input box.
_Avoid_: Input, search, expression, command

**Converter**:
One self-contained area of calculation that can answer some **Queries**, such as Units, Chemistry or Resolution.
_Avoid_: Tool, mode, module, plugin, tab, domain

**Scope**:
A name typed at the start of a **Query** (e.g. `chem:`) that restricts it to one **Converter**.
_Avoid_: Prefix (reserved for **SI prefix**), keyword, bang, filter

**History**:
The locally stored list of the user's past **Queries**, offered when the input box is empty.
_Avoid_: Recents, log (reserved for the chemistry miss log), favorites

**Result**:
One answer to a **Query** from one **Converter**; a **Query** can produce many **Results**, shown as a ranked list.
_Avoid_: Answer, match, hit, output

**Region**:
The user's way of measuring (US, UK or metric), switchable in the overlay and starting from the system locale; it decides which reading of an ambiguous **Query** ranks first, never which readings are shown.
_Avoid_: Locale (that's only where the Region starts), unit system, preference

**Notation**:
The way a **Result**'s number is written (decimal, scientific or engineering), independent of its value and **Unit**.
_Avoid_: Format, style, display mode

**Working**:
The step-by-step calculation behind a **Result**, as in "show your working".
_Avoid_: Formula (reserved for chemistry), equation, steps, derivation

### Units

**Dimension**:
The physical kind of a quantity, such as length, pressure or energy; only **Units** of the same **Dimension** convert into each other.
_Avoid_: Category, quantity type, measure (and never for screen width × height: that is a **Resolution**)

**Unit**:
A named, fixed amount of one **Dimension** (foot, pascal, kelvin) that a number is measured in.
_Avoid_: Measure, scale

**Temperature level**:
A point on a temperature scale ("it is 10 °C"); converting it includes the scale's offset.
_Avoid_: Absolute temperature (means kelvin to physicists), reading

**Temperature difference**:
A change between two temperatures ("heated by 10 °C", written Δ); converting it ignores offsets.
_Avoid_: Delta on its own, interval, relative temperature

**Fraction bracket**:
The closest lower and closest higher fractional-inch values around a measurement that doesn't land on an exact fraction.
_Avoid_: Rounding, nearest size

**SI prefix**:
A power-of-ten multiplier attached to a **Unit** (µ, m, k, M, G).
_Avoid_: Prefix on its own, multiplier, scale

### Hardness

**Hardness scale**:
One way of testing how hard a material is (Rockwell C, Vickers, Brinell, Shore A, Mohs), named by the tester's indenter and load; scales relate only through **Hardness tables**, never by a factor.
_Avoid_: Unit (hardness is not a **Dimension**), hardness unit, grade

**Hardness table**:
Published, measured values that match several **Hardness scales** for one material, from one source (ASTM E140, ISO 18265); conversions read between its rows and hold only inside its range.
_Avoid_: Conversion factor, formula, chart (except when naming a manufacturer's chart as a source)

### Chemistry

**Formula**:
A chemical formula written with element symbols and counts, such as `H2SO4`.
_Avoid_: Equation, compound (a **Formula** names a compound but isn't one), molecule

**Compound name**:
The common name for a **Formula** when one is known, such as "sulfuric acid".
_Avoid_: Label, title

**Molar mass**:
The mass of one mole of a **Formula**, summed from its elements' atomic masses, in g/mol.
_Avoid_: Molecular weight, formula weight

### Resolution

**Resolution**:
The pixel width × height of a display or image, such as 2560×1440.
_Avoid_: Dimensions (reserved for **Dimension**), size, mode

**Resolution name**:
A marketing or standards name for a **Resolution**, such as QHD or 4K; one name can mean several **Resolutions**.
_Avoid_: Format, standard, alias

**Pixel density**:
Pixels per inch of a physical display, derived from its **Resolution** and diagonal.
_Avoid_: DPI (reserved for print), sharpness

**Print density**:
Dots per inch used to turn a **Resolution** into a physical print size, or back.
_Avoid_: PPI (reserved for **Pixel density**), quality

**Scale factor**:
The multiplier the desktop applies to a display, such as 1.5×.
_Avoid_: Zoom, DPI scaling

**Logical resolution**:
The **Resolution** apps effectively see after the **Scale factor** is applied.
_Avoid_: Effective resolution, scaled resolution, virtual resolution
