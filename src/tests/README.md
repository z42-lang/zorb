# `src/tests/` — Cross-Package Architecture & Integration Tests

- `architecture/` (`zorb.tests.architecture`): Verifies cross-layer invariants end-to-end using `zorb.testing` (`TestUiHost`, `TestServer`, `UiAssertions`), pure zero-runtime SSG (`HtmlDocument.RenderComponent`), and shared-component rendering across Web (`DOM`) and Desktop (`Graphics`).

Run via:

```sh
z42 run scripts/xtask.z42.toml -- test
```
