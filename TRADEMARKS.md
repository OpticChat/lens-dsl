# Trademarks & Compatibility Policy

The `.lens` optical design language specification, grammars, schemas, editor
plugins, and example prescriptions in this repository are open and freely
usable under [LICENSE](./LICENSE) (Apache-2.0) and [LICENSE-SPEC](./LICENSE-SPEC)
(CC BY 4.0).

## Trademarks

**optic.chat**, **OpticChat**, and **LensBench** are trademarks and product names
of optic.chat. Nothing in this repository grants permission to use these marks
in a way that suggests official endorsement, affiliation, or certification of
third-party software, engines, or services.

You **may**:
- State truthfully that your tool reads, writes, validates, or highlights
  "`.lens` DSL (Core v1.0)".
- Link to this specification and reference LensBench as the reference
  implementation of the `.lens` format.

You **may not**:
- Name a third-party product, ray tracer, or cloud service "LensBench" or
  "Official LensBench Compatible" without written permission.
- Claim numerical equivalence to LensBench's ray-tracing or tolerancing engine
  solely by parsing `.lens` syntax.

## Core Profile vs. Vendor Extensions

The `.lens` specification defines:

1. **Core Profile**: The open, vendor-neutral sequential optical design
   statements documented in `spec/SPEC.md`. Any compliant parser or optical
   tool is encouraged to implement the Core Profile.
2. **Vendor Extensions**: Application-specific statements outside the Core
   Profile (such as workflow orchestration, CAD/housing rules, 2D manufacturing
   drawing layout, or product-specific report packs). Compliant Core tools
   should preserve unknown extension lines verbatim when formatting or editing
   files, while remaining free to ignore their semantics.

Third-party tools may introduce their own extension statements; to avoid
collisions with future Core keywords, vendor-prefixed keywords (e.g.,
`x_<vendor>_*`) are recommended.
