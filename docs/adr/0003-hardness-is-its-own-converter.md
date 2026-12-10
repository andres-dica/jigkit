# Hardness is its own Converter, read from tables

Hardness numbers (`45 HRC`, `421 HB`, `70 Shore A`) aren't **Units**: each **Hardness scale** comes from a different tester, so no factor or offset turns one into another. The relationships are measurements, published as **Hardness tables** per material (ASTM E140, SAE J417, ISO 18265 for metals; manufacturers' charts for Shore). So hardness is a separate **Converter**, not a **Dimension** in `units.mjs`: it reads the tables, interpolating between neighbouring rows.

Following ADR 0002, every table that covers a Query gives its own **Result**, labelled with its material and source (`steel · ASTM E140`, `steel · ISO 18265`): the standards disagree by a few points, and the material matters more than the decimals. Every Result is marked approximate, and a value outside a table's range gets no Result from that table rather than an extrapolated one.

## Consequences

- New materials and standards are data: a table in `src/converters/hardness/scales.mjs`. The standards are paid, so tables are copied from public reproductions and checked by a test that every column rises with the first.
- Scales from different families (metal, Shore, Mohs) share no table, so they never convert into each other: `70 Shore A to HV` has no answer.
- Results show no more digits than the table prints (whole HV, Rockwell to 0.1), and Ctrl+Shift+Enter copies the same number: there is no more precision to give.
