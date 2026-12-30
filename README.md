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
| **Data & rendering separation** | Author pure declarative UI once in `zorb.ui`; pick between two orthogonal engines — `zorb.render.html` (HTML SSR/SSG + live DOM) and `zorb.render.graphics` (unified GPU/2D pipeline across Canvas2D, WebGPU, Skia, WGPU, Metal, Vulkan) — dynamically at runtime. |
| **Strict app-type assembly** | Assemble every application type on the same UI-free `zorb.app` kernel: `zorb.app.server` (zero UI/Render), `zorb.app.web` (Web & SSG), and `zorb.app.client` (Desktop & Mobile, zero HTML). |
| **One CLI & .NET-style templates** | Scaffold, build, and test `site`, `web`, `webapi`, `worker`, `desktop`, `mobile`, `app`, `fullstack`, and `uilib` projects via `zorb.cli`. |

---

## Quick Start

Install the [z42 SDK](https://github.com/z42-lang/z42#quick-start), then build the workspace:

```sh
z42 build --workspace
```

Run the starter examples or scaffold a new app from the built-in templates:

```sh
z42 run scripts/xtask.z42.toml -- ci          # audit-dag -> build -> test -> verify-templates
z42 run src/cli/zorb.cli/zorb.cli.z42.toml -- doctor
z42 run src/cli/zorb.cli/zorb.cli.z42.toml -- new list
z42 run src/cli/zorb.cli/zorb.cli.z42.toml -- new fullstack -n my-app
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
├── z42.workspace.toml         # Root z42 workspace manifest & 15-package explicit DAG
├── src/
│   ├── core/                  # Pure language-level primitives (zorb.core)
│   ├── rpc/                   # Independent full-stack RPC subsystem (zorb.rpc: contracts/codec/client/server)
│   ├── ui/                    # Pure declarative UI, diff, theme & validation models (zorb.ui)
│   ├── window/                # Cross-platform windowing, messages & event loop (zorb.window)
│   ├── render/                # Rendering contracts (zorb.render) & 2 zero-runtime engines:
│   │                          #   zorb.render.html     — Unified HTML SSR/SSG + live DOM backend
│   │                          #   zorb.render.graphics — Unified GPU/2D graphics engine (Canvas2D/WebGPU/Skia/WGPU/Metal/Vulkan)
│   ├── runtime/               # Reactive UI runtime (zorb.runtime: UiHost, BatchScheduler, Reconciler, EventDispatcher, FocusManager)
│   ├── app/                   # App kernel & per-type application assembly:
│   │                          #   zorb.app        — UI-free kernel (IApp state machine, Config, DI, Router, Middleware, Storage, WorkerHost)
│   │                          #   zorb.app.server — ServerApp, EndpointRouter (RouteGroup/:param), Middleware, RpcEndpoint & HealthEndpoint (zero UI/HTML)
│   │                          #   zorb.app.web    — WebApp & SiteApp (Window + Runtime + HTML/DOM + Graphics)
│   │                          #   zorb.app.client — ClientApp, DesktopApp & MobileApp (Window + Runtime + Graphics, zero HTML)
│   ├── testing/               # Optional deterministic testing kit (zorb.testing: TestUiHost, TestServer, UiAssertions)
│   ├── platforms/             # Platform host bridges (isolated from managed DAG):
│   │                          #   web/     — Real BrowserDomBridge, BrowserGraphicsContext(Canvas2D), RAF, Window, History & zorb-web-host.mjs
│   │                          #   desktop/ / mobile/ / server/ — Native host placeholders
│   ├── cli/                   # Developer CLI (`new`, `dev`, `doctor`) & .NET-style template engine (zorb.cli, zorb.templates)
│   ├── tests/                 # Cross-package architecture & integration tests (src/tests/architecture/)
│   └── benches/               # UI, RPC, and server performance benchmarks
├── examples/                  # hello-zorb, z42-site (homepage), fullstack-todo (RPC E2E), playground (DOM <-> Canvas2D)
├── scripts/                   # Repo automation CLI (xtask: build / test / audit-dag / verify-templates / ci)
├── docs/                      # learn/ + reference/ + internals/ books & agent/ rules
├── .github/workflows/ci.yml   # GitHub Actions CI delegating strictly to xtask
└── AGENTS.md                  # AI collaboration entry → docs/agent/
```

---

## License

zorb is released under the [MIT License](LICENSE).
