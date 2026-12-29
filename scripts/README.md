# `scripts/` — `xtask` Repository Automation CLI (z42)

Single entry point shared by local development and `.github/workflows/ci.yml` (CI → `xtask` → `z42` SDK).

## Usage

```sh
z42 run scripts/xtask.z42.toml -- audit-dag         # Manifest/DAG sync, cycle check & transitive boundary audit
z42 run scripts/xtask.z42.toml -- build             # Build all 15 workspace packages (0 errors, 0 warnings)
z42 run scripts/xtask.z42.toml -- test              # Run all 14 package tests + architecture suite + 4 examples
z42 run scripts/xtask.z42.toml -- verify-templates  # Scaffold, build, and smoke-run all 9 CLI templates
z42 run scripts/xtask.z42.toml -- ci                # Full CI gate: audit-dag -> build -> test -> verify-templates
```

Set `Z42_BIN=/path/to/z42` if `z42` is not on `PATH` (otherwise defaults to `../z42/.z42/z42` or `z42`).
