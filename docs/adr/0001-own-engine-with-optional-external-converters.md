# Our own engine, with qalc and PubChem as optional Converters

Jigkit does its conversions with its own JavaScript engine rather than wrapping `qalc` (libqalculate), even though qalc already knows thousands of units. We chose this so the plugin has no dependencies for the people who install it, so we control what each **Result** and its **Working** look like, and because building the engine is how the author learns the domain. qalc and PubChem are still available, but each one is an optional **Converter** that sits beside ours and adds its own labelled **Results**, never a replacement for the built-in engine. Both are off by default, and PubChem is the only one that uses the network.

## Considered Options

- **Wrap qalc for all unit maths**: broad coverage on day one, but every user must install it, we'd parse its text output, and Chemistry and Resolution would still be ours.
- **A setting that switches the unit maths to qalc**: rejected because you'd only see one answer. Running both side by side lets qalc act as a free cross-check, and adding a Converter never changes the others.
