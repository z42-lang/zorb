# zorb

A **full-stack application framework** for [z42](https://github.com/z42-lang/z42) — build **Web**, **Desktop**, **Mobile**, and **Server** applications from a single codebase.

- **z** — native to the z42 language and toolchain
- **orb** — one unified sphere covering client and server across every platform

> 🚧 **zorb is in early design and scaffolding.** APIs, runtime adapters, and tooling are under active development.

---

## Why zorb?

zorb brings z42's platform-independent `.zpkg` model to full-stack application development: write shared domain models, reactive UI, and typed server endpoints in one language, and deploy to Web, Desktop, Mobile, and Server targets.

| Area | What zorb offers |
|---|---|
| **Unified full-stack model** | Share data models, validation, and typed RPC contracts between client apps and server endpoints without codegen glue or language switching. |
| **Cross-platform UI** | Build declarative, reactive interfaces once in `zorb.ui` and render them through target adapters for Web, Desktop, and Mobile. |
| **Built-in server runtime** | Author HTTP/WebSocket APIs, middleware, and server-side rendering in `zorb.server` alongside your client code. |
| **One CLI & workspace** | Scaffold, run, hot-reload, test, and package multi-target applications with `zorb.cli` on top of the z42 SDK (`z42` / `z42b` / `z42c`). |

---

## Quick Start

Install the [z42 SDK](https://github.com/z42-lang/z42#quick-start), then build the workspace:

```sh
z42 build --workspace
```

Run the starter examples or scaffold a new app from the built-in .NET-style templates:

```sh
z42 run examples/hello-zorb
z42 run examples/z42-site
z42 run src/cli/zorb.cli/zorb.cli.z42.toml -- new list
z42 run src/cli/zorb.cli/zorb.cli.z42.toml -- new site -n my-site
```

---

## Documentation

| What you want to do | Where to start |
|---|---|
| Get started building your first full-stack app | [Learn](docs/learn/src/README.md) |
| Look up framework packages, CLI commands, and config | [Reference](docs/reference/src/README.md) |
| Understand the architecture, renderer, RPC, and platform bridges | [Internals](docs/internals/src/README.md) |
| Follow the repository's contribution and AI collaboration workflow | [Contributor & Agent Guide](docs/agent/README.md) |

---

## Repository Structure

```text
zorb/
├── z42.workspace.toml         # Root z42 workspace manifest & 12-package explicit DAG
├── src/
│   ├── core/                  # Shared primitives & RPC contracts (zorb.core, zorb.rpc)
│   ├── app/                   # UI-free cross-platform app kernel, config, DI & router (zorb.app)
│   ├── ui/                    # Pure declarative UI & vector data models (zorb.ui)
│   ├── render/                # Pluggable rendering runtime (zorb.render) & HTML medium/SSG (zorb.html)
│   ├── platforms/             # Per-target implementations & native interop bindings:
│   │                          #   web/{zorb.web,native}         — DOM, Canvas2D & WASM/JS bridge
│   │                          #   desktop/{zorb.desktop,native} — Desktop window & Skia/WGPU bridge
│   │                          #   mobile/{zorb.mobile,native}   — Mobile lifecycle & surface bridge
│   │                          #   server/{zorb.server,native}   — UI-free Server IApp & HTTP bridge
│   ├── cli/                   # Developer CLI & .NET-style template engine (zorb.cli, zorb.templates)
│   ├── tests/                 # End-to-end & cross-platform integration tests
│   └── benches/               # UI, RPC, and server performance benchmarks
├── examples/                  # Companion starter (hello-zorb) & official homepage (z42-site)
├── scripts/                   # Repo automation CLI (xtask, written in z42)
├── docs/                      # learn/ + reference/ + internals/ books & agent/ rules
├── .github/                   # CI workflows (delegating to xtask)
└── AGENTS.md                  # AI collaboration entry → docs/agent/
```

---

## License

zorb is released under the [MIT License](LICENSE).
