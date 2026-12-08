# `.lens` Language Specification — Core Profile (v1.0-draft)

> **Status**: Draft v1.0 · **License**: [CC BY 4.0](../LICENSE-SPEC)
> **中文版**: [SPEC.zh-CN.md](./SPEC.zh-CN.md) · **Formal Grammar**: [`grammar/lens.ebnf`](../grammar/lens.ebnf)

---

## 1. Scope & Design Philosophy

The **`.lens`** language is a plain-text declarative domain-specific language for **sequential optical systems**.

Core principles:

1. **Text is the single source of truth**: Every optical design state is fully represented by UTF-8 `.lens` text. Derived states (ray-trace models, evaluated solves, plots) are never written back into source text.
2. **One statement per line**: Each non-empty, non-comment line is one self-contained statement, enabling clean Git diffs and minimal single-token edits.
3. **Standard sequential optical conventions**:
   - Surface indices run from `OBJ` (`0`) through `IMA` (`N - 1`).
   - `glass=` specifies the medium **following** a surface.
   - `T=` is the axial thickness from the current surface vertex to the next surface vertex.
   - Aspheric polynomial terms are named by radial power (`a2` = $r^2$, `a4` = $r^4$, …).
   - Default internal units: length `mm`, wavelength `µm`, angle `deg`, spatial frequency `/mm`, temperature `°C`, pressure `atm`, mass `g`.
4. **Declarative and safe**: `.lens` contains no arbitrary executable scripts. Expressions in `let`, `op EXPR`, and `spec custom` are pure mathematical expressions evaluated under a deterministic whitelist and resource limits.
5. **Never throw on syntax errors**: Compliant parsers recover per line and emit structured diagnostics `(severity, code, message, span, hint)`.

---

## 2. Lexical & Line-Statement Structure

All statements (except `let`, see §2.4) follow a uniform line-statement model:

```text
head  positional_arg...  key=value...   # comment
```

### 2.1 Encoding, Lines & Comments

- Files MUST be UTF-8 encoded (with or without LF/CRLF).
- `#` begins a line comment extending to end-of-line, **except**:
  - Inside double-quoted strings `"..."`.
  - Inside a bare word immediately followed by a digit (e.g., `from=LENS#3`), which is treated as part of the word.
- Commas `,` act purely as separators between items, equivalent to whitespace.

### 2.2 Value Kinds

| Kind | Examples | Rules |
| :--- | :--- | :--- |
| **Number (`Num`)** | `3.2`, `-1e-5`, `inf`, `550nm`, `0.55*`, `±0.02mm`, `+-0.05`, `1%` | Optional `±` or `+-` prefix, signed float or `inf`/`infinity`, optional physical unit suffix, optional `*` primary marker. |
| **Word (`Word`)** | `N-BK7`, `SCHOTT:F2`, `d*`, `R1` | Bare tokens; may contain `- . : / + @` and trailing `*`. |
| **String (`Str`)** | `"Cooke Triplet"`, `"glass.agf"` | Double-quoted; `\"` and `\\` backslash escapes. |
| **Call (`Call`)** | `solve(marginal_height, 0)`, `pickup(1, scale=-1)` | Bare word **immediately** followed by `(` with no whitespace. Accepts positional and `key=value` arguments. |
| **Tuple (`Tup`)** | `(0, 14)`, `(1, 2, 3)` | `(` preceded by whitespace or separator; positional values only (`key=value` inside tuples is invalid). |
| **Range (`Range`)** | `1..6`, `R1..R6`, `-20C..60C` | Two atoms joined by `..` with no surrounding whitespace. |
| **Comparison (`Op`)** | `<=`, `>=`, `<`, `>`, `==` | Used for bounds in `op` and `spec`. |
| **Keyword Arg (`KwArg`)** | `R=22.01`, `glass=SCHOTT:N-SK16` | `identifier=value`; keys are case-insensitive. |

### 2.3 Physical Units

Values carrying explicit units are normalized to canonical internal units:

| Dimension | Canonical | Accepted Suffixes |
| :--- | :--- | :--- |
| Length | `mm` | `mm`, `um`, `µm`, `nm`, `cm`, `m`, `in` |
| Angle | `deg` | `deg`, `rad`, `arcmin`, `arcsec`, `mrad`, `urad`, `µrad` |
| Wavelength | `um` | `um`, `µm`, `nm` |
| Percentage | `%` | `%` |
| Mass | `g` | `g`, `kg`, `mg` |
| Spatial Frequency | `/mm` | `/mm`, `lp/mm`, `cyc/mm`, `c/mm`, `/um` |
| Temperature | `C` | `C`, `degC` |
| Pressure | `atm` | `atm`, `kPa`, `Pa` |

> Dimensional constraints in `spec` MUST carry explicit units (e.g., `spec efl target=50mm`, `spec spot_rms max=15um`).

### 2.4 `let` Expression Statements

A `let` line has the form:

```lens
let <name> = <expression>
```

Everything after `=` (up to an unquoted `#` comment) is parsed by the expression grammar: MATLAB-style arithmetic (`+ - * / ^`), vectors and ranges (`0:0.25:1`), element-wise operations, reductions (`max`, `min`, `mean`, `rms`, `sum`, `abs`, `sqrt`, trig/log functions), parameter references (`R3`, `T6`, `field@2`), table lookups (`interp`, `column`, `cell`, `nrows`), and operand calls (`RSCE(ring=3, Hy=h)`).

---

## 3. Core Profile Statements (27 Statements)

Statement heads are case-insensitive.

### 3.1 System Setup

| Statement | Aliases | Syntax & Meaning |
| :--- | :--- | :--- |
| `title` | `system` | `title "<name>"` — Lens title. |
| `units` | — | `units mm` — Lens length unit (`mm`). |
| `aperture` | — | `aperture <EPD\|FNO\|NA> <value> [telecentric]` or `aperture float` — Entrance pupil / system aperture definition. |
| `field` | — | `field <angle\|object_height\|paraxial_image_height\|real_image_height> <y \| (x, y)>... [w=...] [vdx= vdy= vcx= vcy=] [norm=radial\|rect]` — Field points and vignetting factors. |
| `wave` | — | `wave <λ \| spectral_line>[*]... [w=...]` — Wavelengths in `µm` (or explicit units like `550nm`) or Fraunhofer line names (`i h g F' F e d D C' C r s t`). Suffix `*` marks the primary wavelength. |
| `catalogs` | — | `catalogs <VENDOR>...` — Glass catalog search order. Default: `SCHOTT, OHARA, CDGM, HOYA, HIKARI, SUMITA`. |
| `agf` | — | `agf "<path>"` — Load an external Zemax-format `.agf` glass catalog file or directory. |
| `ray_aim` | — | `ray_aim <off\|real\|robust\|real_stop>` — Ray aiming mode. |
| `semi_margin` | — | `semi_margin [<pct>%] [<length>]` — Automatic semi-diameter margin (percentage and/or fixed offset). |
| `apodization` | — | `apodization <uniform \| gaussian <G> \| cosine_cubed>` — Pupil apodization profile. |
| `afocal` | — | `afocal image [unit=<urad\|mrad\|rad\|arcsec\|arcmin\|deg>]` — Afocal image-space evaluation mode. |
| `environment` | `env` | `environment [temp=<lo>C..<hi>C] [ref=<t>C] [housing=<material>] [pres=<p>]` — Operating thermal/pressure environment. |
| `sensor` | — | `sensor pixel=<size> res=<W>x<H> [from=<source>]` — Image sensor geometry for Nyquist frequency and image-height derivation. |
| `focus` | — | `focus <dist1>, <dist2>, ... [mode=whole]` — Single-configuration multi-distance focusing states. |
| `param` | — | `param <name> = <value>` — Named numeric or glass parameter reusable across `surf` and expressions. |

### 3.2 Surfaces (`surf`)

```lens
surf <OBJ | index | STO | IMA> [stop] [type=<kind>] [R=<val> | C=<val>] [T=<val>] [glass=<spec>] [k=<val>] [a4=<val> ...] [semi=<val>] [aperture=<spec>] [coat=<spec>] [comment="..."]
```

- Surface numbers are sequential integers starting at `0` (`OBJ`) through `N - 1` (`IMA`).
- Exactly one surface may carry the `stop` flag (or use `STO`).
- **Glass resolution**: Exact match on `(catalog, name)`. Use `CATALOG:NAME` (e.g., `SCHOTT:N-BK7`) to disambiguate; `MIRROR` denotes a reflective surface; model glasses use `model(nd, vd[, dPgF])`; GRIN media use `grin(...)`.

#### Core Surface Types (`type=`)

| `type=` | Summary |
| :--- | :--- |
| `standard` | Sphere / conic (`R`, `k`) — default when `type=` is omitted |
| `evenasph` | Even asphere: conic + $\sum a_{2n} r^{2n}$ (`a2`, `a4`, `a6`, …) |
| `oddasph` | Odd asphere: conic + $\sum a_n r^n$ (`a1`, `a2`, `a3`, …) |
| `toroidal` | Toroidal / cylindrical surface (`R`, `k`, `rx`, `a2`, `a4`, …) |
| `biconic` | Independent X/Y radii and conics (`R`, `k`, `rx`, `kx`) |
| `tilted` | Tilted plane (`tanx`, `tany`) without changing subsequent coordinates |
| `paraxial` | Ideal thin lens (`f=`) |
| `grating` | Diffraction grating (`lines=`, `m=`) |
| `binary2` | Binary 2 diffractive phase surface (`m=`, `norm=`, `p2`, `p4`, …) |
| `zernike` | Zernike Standard (Noll) sag surface (`norm=`, `z1` … `z231`) |
| `zernike_fringe` | Zernike Fringe sag surface (`norm=`, `z1` … `z37`) |
| `zernike_phase` | Zernike Standard (Noll) phase surface (`m=`, `norm=`, `z1` … `z231`) |
| `zernike_fringe_phase` | Zernike Fringe phase surface (`m=`, `norm=`, `z1` … `z37`) |
| `qbfs` | Forbes Q-bfs asphere (`norm=`, `q0` … `q99`) |
| `qcon` | Forbes Q-con asphere (`norm=`, `q0` … `q99`) |
| `xypoly` | Extended XY polynomial freeform (`norm=`, `xy1` … `xy230`) |
| `gridsag` | Regular grid sag surface (`grid="..."`, `interp=bicubic\|linear`) |
| `cheby` | Chebyshev polynomial freeform (`normx=`, `normy=`, `ch1` … `ch224`) |
| `metalens` | Analytic or lookup-table metasurface phase profile |
| `coordbreak` | Coordinate break (`dx`, `dy`, `tx`, `ty`, `tz`, `order=0\|1`) |

#### Solves & Pickups

- **Solves** (`solve(kind, args...)`):
  - On `T=`: `marginal_height`, `chief_height`, `focus`, `edge_thickness`, `position`.
  - On `R=`: `marginal_angle`, `chief_angle`, `fnum`, `aplanatic`, `concentric_surface`, `concentric_radius`.
- **Pickups** (`pickup(surf[, scale=s][, offset=o])`): Couples `R`, `T`, `k`, `glass`, or parameters to another surface (and in `mc`, `pickup(ref[, config=k][, scale=s][, offset=o])` across configurations).
- **Surface Apertures** (`aperture=`): `circular(...)`, `obscuration(...)`, `rectangular(...)`, `float`, `spider(...)`.

### 3.3 Variables, Merit Function & Tables

| Statement | Syntax & Meaning |
| :--- | :--- |
| `var` | `var <ref> [in <lo>..<hi>] [...]` — Optimization variables. References use canonical parameter names (`R1..R6`, `T6`, `k2`, `a4@5`, `aperture`, `field@2`). |
| `default` | `default <spot\|wave\|angular> [centroid\|chief] [rings=3] [arms=6] [glass_min=...] [air_min=...]` — Default merit function generator. |
| `op` | `op <OPERAND> [surf\|range] [key=val ...] [target=v \| <= v \| >= v] [weight=w] [config=k] [name=...]` — Explicit merit function operand row (115 Core operands; see [`schemas/core-vocabulary.json`](../schemas/core-vocabulary.json)). |
| `let` | `let <name> = <expr>` — Named intermediate mathematical expression usable in `op EXPR` and `spec custom`. |
| `table` | `table <name> "<relative.csv>" [extrap=error\|clamp\|linear]` — External CSV data table for 1D interpolation inside expressions. |

### 3.4 Multi-Configuration (Zoom / Thermal / Multi-Mode)

| Statement | Syntax & Meaning |
| :--- | :--- |
| `config` | `config <N> [monitor=k \| monitor=(k1, k2, ...)]` — Declares `N` configurations (1-indexed). |
| `mc` | `mc <param_ref> <v1>, <v2>, ...` — Configuration values for surface parameters (`T3`, `R5`, `glass@2`), system settings (`aperture`, `field@2`, `wave@1`), or environment (`temp`, `pres`). Supports `pickup(...)`. |

### 3.5 Tolerancing & Ghost Paths

| Statement | Syntax & Meaning |
| :--- | :--- |
| `tol` | `tol <kind> <surf\|a..b> <±val \| lo..hi> [basis=standard\|fringe]` — Optical/mechanical tolerance row (`radius`, `thick`, `sdecenter`, `stilt`, `decenter`, `tilt`, `index`, `abbe`, `conic`, `aN`, `irregularity`, `zernike`, `ripple`, etc.), or `tol criterion <rms_spot\|rms_wave\|mtf ...>`. |
| `comp` | `comp <ref> [...]` — Tolerance compensators (same reference syntax as `var`). |
| `ghost` | `ghost <name> [path <s1r s2r ...> ...] [rays=N] [detector=IMA\|<surf>]` — Named multi-reflection ghost ray path specification. |

### 3.6 Acceptance Specifications (`spec`)

```lens
spec <kind> [qualifiers...] [target= | min= | max= | tol=] [config=k|all] [use=spec|mf|both|record] [status=confirmed|pending|inferred] [from=<source>]
```

- `spec` is strictly separated from `op`: `op` drives optimization, whereas `spec` defines engineering acceptance criteria.
- **Progressive intent**:
  - Omitting `status=` implies `status=confirmed` (enters hard pass/fail verification gates).
  - `status=inferred` or `status=pending` marks provisional or AI-inferred requirements that do **not** act as hard gates until explicitly confirmed by a human.
  - `from=` records provenance (e.g., `from=LENS#3`, `from="datasheet"`).

---

## 4. Spectral Lines

Standard Fraunhofer spectral lines accepted directly in `wave`:

| Name | Wavelength (µm) | Name | Wavelength (µm) |
| :--- | :--- | :--- | :--- |
| `i` | `0.365015` | `D` | `0.5892938` |
| `h` | `0.404656` | `C'` | `0.643847` |
| `g` | `0.435835` | `C` | `0.6562725` |
| `F'` | `0.479991` | `r` | `0.706519` |
| `F` | `0.4861327` | `s` | `0.85211` |
| `e` | `0.546074` | `t` | `1.01398` |
| `d` | `0.5875618` | | |

---

## 5. Vendor Extensions & Forward Compatibility

1. **Extension Preservation**: Statements whose head keyword is not in the 27 Core statements (e.g., application-specific statements for mechanical housings, 2D drawings, report packs, or custom workflow automation) are **Vendor Extensions**.
   - Core parsers MUST NOT crash on unknown statement heads.
   - Core formatters and editors SHOULD preserve unknown extension lines verbatim (including comments and relative ordering).
2. **Namespace Recommendation**: Third-party tools introducing new extension statements should prefix them (e.g., `x_acme_...`) to avoid collisions with future Core versions.
3. **Backward Compatibility**: Existing Core syntax and defaults will not silently change meaning in future `1.x` revisions. New semantics are introduced only through new keywords or explicit parameters.
