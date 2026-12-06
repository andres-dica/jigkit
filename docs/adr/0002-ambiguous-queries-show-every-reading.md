# Ambiguous Queries show every reading, never a silent default

When a **Query** can mean more than one thing, Jigkit shows one labelled **Result** for each reading instead of picking one. Examples: `ton` (short, long or metric), `gal` (US or imperial), `4K` (UHD or DCI), `co` (CO or Co), `10 °C to °F` (**Temperature level** or **Temperature difference**), and `H20` (literal, or "did you mean H₂O?"). Results are ranked by the user's preferences, but nothing is hidden or auto-corrected. A silently wrong number is the worst thing an engineering tool can produce, and the ranked list makes showing every reading cheap.

## Consequences

Every Converter must be able to return several Results for one Query, each carrying a label that says which reading it is. Specific spellings (`tonne`, `usgal`, `Δ10 °C`, an explicit **Scope**) narrow the list to one reading.
