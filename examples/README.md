# `.lens` Reference Examples (Core v1.0)

All prescriptions in this directory are classic textbook or minimal reference optical designs using only the **Core Profile** statements defined in [`spec/SPEC.md`](../spec/SPEC.md).

| File | Highlights |
| :--- | :--- |
| [`01_singlet.lens`](./01_singlet.lens) | N-BK7 singlet with paraxial `solve(marginal_height, 0)`, variables, and default merit function |
| [`02_cooke_triplet.lens`](./02_cooke_triplet.lens) | Classic F/5 Cooke Triplet with range variables (`R1..R6`) and acceptance `spec` |
| [`03_double_gauss.lens`](./03_double_gauss.lens) | Classic 6-element Double Gauss F/5 lens |
| [`04_wide_angle.lens`](./04_wide_angle.lens) | 100° wide-angle F/4 lens using real ray aiming (`ray_aim real`) |
| [`05_fold_mirror.lens`](./05_fold_mirror.lens) | Singlet with 45° fold mirror (`type=coordbreak`, `glass=MIRROR`, negative post-reflection thickness) |
| [`06_aspheric_expr.lens`](./06_aspheric_expr.lens) | Even asphere (`type=evenasph`), `pickup`, and MATLAB-style `let` / `op EXPR` expressions |
| [`07_zoom_multiconfig_specs.lens`](./07_zoom_multiconfig_specs.lens) | 3-group 18–60 mm zoom lens (`config`, `mc`, bounded `var`, confirmed & inferred `spec` rows) |
| [`08_tolerancing.lens`](./08_tolerancing.lens) | Optical tolerancing (`tol` with fringes/lengths/index/decenter, `tol criterion`, and `comp`) |
| [`09_ghost_paths.lens`](./09_ghost_paths.lens) | Named double-reflection ghost paths (`ghost`) coupled to the `GHST` merit operand |
