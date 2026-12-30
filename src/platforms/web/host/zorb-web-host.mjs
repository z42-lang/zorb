// zorb-web-host.mjs — Zero-dependency browser runtime for Zorb.Platform.Web.
// Executes @@ZORB:{...} JSON frames onto a live DOM container and HTML5 <canvas> 2D surface,
// and optionally mounts a compiled @z42/wasm Z42VM module directly via stdoutHandler.

export const ZORB_FRAME_PREFIX = "@@ZORB:";

export class ZorbWebHost {
  constructor({ domRoot, canvas, onEvent, onHistory, onInterop } = {}) {
    this.domRoot = domRoot ?? null;
    this.canvas = canvas ?? null;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.onEvent = onEvent ?? (() => {});
    this.onHistory = onHistory ?? (() => {});
    this.onInterop = onInterop ?? (() => {});
    this.nodes = new Map();
    this.rafHandles = new Map();
    this.stdoutBuffer = "";
    this._bindCanvasClick();
  }

  _bindCanvasClick() {
    if (!this.canvas) return;
    this.canvas.addEventListener("click", (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      this.onEvent({ type: "pointer-click", x: ev.clientX - rect.left, y: ev.clientY - rect.top });
    });
  }

  /** Feed raw UTF-8 stdout bytes from @z42/wasm Z42VM({ stdoutHandler }). */
  feedStdoutBytes(bytes) {
    const text = new TextDecoder().decode(bytes);
    this.stdoutBuffer += text;
    let nl;
    while ((nl = this.stdoutBuffer.indexOf("\n")) >= 0) {
      const line = this.stdoutBuffer.slice(0, nl).replace(/\r$/, "");
      this.stdoutBuffer = this.stdoutBuffer.slice(nl + 1);
      if (line.startsWith(ZORB_FRAME_PREFIX)) {
        try {
          this.applyCommand(JSON.parse(line.slice(ZORB_FRAME_PREFIX.length)));
        } catch (err) {
          console.error("[zorb-web-host] malformed frame:", line, err);
        }
      }
    }
  }

  applyCommands(commands) {
    for (const cmd of commands) {
      this.applyCommand(typeof cmd === "string" ? JSON.parse(cmd) : cmd);
    }
  }

  applyCommand(cmd) {
    if (!cmd || !cmd.op) return;
    switch (cmd.op) {
      case "dom.clearRoot":
        this.nodes.clear();
        if (this.domRoot) this.domRoot.innerHTML = "";
        break;
      case "dom.mount":
        this._domMount(cmd);
        break;
      case "dom.text": {
        const el = this.nodes.get(cmd.path);
        if (el) el.textContent = cmd.text ?? "";
        break;
      }
      case "dom.style": {
        const el = this.nodes.get(cmd.path);
        if (el) this._applyStyle(el, cmd);
        break;
      }
      case "dom.setAttr": {
        const el = this.nodes.get(cmd.path);
        if (el) el.setAttribute(cmd.name, cmd.value ?? "");
        break;
      }
      case "dom.removeAttr": {
        const el = this.nodes.get(cmd.path);
        if (el) el.removeAttribute(cmd.name);
        break;
      }
      case "dom.move":
        this._domMove(cmd);
        break;
      case "dom.remove": {
        const el = this.nodes.get(cmd.path);
        if (el && el.parentNode) el.parentNode.removeChild(el);
        this.nodes.delete(cmd.path);
        break;
      }
      case "gfx.begin":
        this._gfxBegin(cmd);
        break;
      case "gfx.clear":
        if (this.ctx && this.canvas) {
          this.ctx.fillStyle = cmd.color || "#0f172a";
          this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        break;
      case "gfx.fillRect":
        if (this.ctx) {
          this.ctx.fillStyle = cmd.color || "#1e293b";
          this._roundRect(cmd.x, cmd.y, cmd.w, cmd.h, cmd.r || 0);
          this.ctx.fill();
        }
        break;
      case "gfx.strokeRect":
        if (this.ctx) {
          this.ctx.strokeStyle = cmd.color || "#475569";
          this.ctx.lineWidth = cmd.sw || 1;
          this._roundRect(cmd.x, cmd.y, cmd.w, cmd.h, cmd.r || 0);
          this.ctx.stroke();
        }
        break;
      case "gfx.drawText":
        if (this.ctx) {
          this.ctx.fillStyle = cmd.color || "#f8fafc";
          this.ctx.font = `${cmd.size || 14}px system-ui, -apple-system, sans-serif`;
          this.ctx.textBaseline = "top";
          this.ctx.fillText(cmd.text ?? "", cmd.x, cmd.y);
        }
        break;
      case "gfx.pushClip":
        if (this.ctx) {
          this.ctx.save();
          this.ctx.beginPath();
          this.ctx.rect(cmd.x, cmd.y, cmd.w, cmd.h);
          this.ctx.clip();
        }
        break;
      case "gfx.popClip":
        if (this.ctx) this.ctx.restore();
        break;
      case "window.title":
        if (typeof document !== "undefined") document.title = cmd.title ?? "";
        break;
      case "history.push":
        if (typeof window !== "undefined" && window.history?.pushState) {
          window.history.pushState({}, "", cmd.path);
        }
        this.onHistory("push", cmd.path);
        break;
      case "history.replace":
        if (typeof window !== "undefined" && window.history?.replaceState) {
          window.history.replaceState({}, "", cmd.path);
        }
        this.onHistory("replace", cmd.path);
        break;
      case "interop.post":
        this.onInterop(cmd.channel, cmd.payload);
        break;
      case "raf.request":
        if (typeof requestAnimationFrame !== "undefined") {
          const browserId = requestAnimationFrame((ts) => {
            this.rafHandles.delete(cmd.handle);
            this.onEvent({ type: "raf", handle: cmd.handle, timestampMs: ts });
          });
          this.rafHandles.set(cmd.handle, browserId);
        }
        break;
      case "raf.cancel": {
        const id = this.rafHandles.get(cmd.handle);
        if (id != null && typeof cancelAnimationFrame !== "undefined") {
          cancelAnimationFrame(id);
          this.rafHandles.delete(cmd.handle);
        }
        break;
      }
    }
  }

  _domMount(cmd) {
    if (!this.domRoot || typeof document === "undefined") return;
    const el = document.createElement(cmd.tag || "div");
    el.dataset.zorbPath = cmd.path;
    if (cmd.text) el.textContent = cmd.text;
    this._applyStyle(el, cmd);
    if (cmd.tag === "button") {
      el.addEventListener("click", () => this.onEvent({ type: "click", path: cmd.path }));
    } else if (cmd.tag === "input" || cmd.tag === "textarea") {
      el.addEventListener("input", (e) => this.onEvent({ type: "input", path: cmd.path, value: e.target.value }));
    }
    const dot = cmd.path.lastIndexOf(".");
    const parent = dot >= 0 ? this.nodes.get(cmd.path.slice(0, dot)) : this.domRoot;
    (parent || this.domRoot).appendChild(el);
    this.nodes.set(cmd.path, el);
  }

  _domMove(cmd) {
    const parent = cmd.parentPath ? this.nodes.get(cmd.parentPath) : this.domRoot;
    if (!parent || !parent.children) return;
    const child = parent.children[cmd.from];
    const ref = parent.children[cmd.to] ?? null;
    if (child) parent.insertBefore(child, ref);
  }

  _applyStyle(el, cmd) {
    el.style.display = "flex";
    el.style.flexDirection = cmd.dir === "row" ? "row" : "column";
    if (cmd.pad) el.style.padding = `${cmd.pad}px`;
    if (cmd.gap) el.style.gap = `${cmd.gap}px`;
    if (cmd.fontSize) el.style.fontSize = `${cmd.fontSize}px`;
    if (cmd.radius) el.style.borderRadius = `${cmd.radius}px`;
    if (cmd.bg) el.style.background = cmd.bg;
    if (cmd.fg) el.style.color = cmd.fg;
  }

  _gfxBegin(cmd) {
    if (!this.canvas || !this.ctx) return;
    const dpr = cmd.dpr || 1;
    const w = Math.max(1, Math.round(cmd.w || 800));
    const h = Math.max(1, Math.round(cmd.h || 600));
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _roundRect(x, y, w, h, r) {
    this.ctx.beginPath();
    if (r > 0 && typeof this.ctx.roundRect === "function") {
      this.ctx.roundRect(x, y, w, h, r);
    } else {
      this.ctx.rect(x, y, w, h);
    }
  }
}

/** Convenience helper wiring @z42/wasm Z42VM directly to a ZorbWebHost instance. */
export async function mountZ42WasmApp({ initWasm, Z42VM, zpkgBytes, fileResolver, domRoot, canvas }) {
  await initWasm();
  const host = new ZorbWebHost({ domRoot, canvas });
  const vm = new Z42VM({
    fileResolver,
    stdoutHandler: (bytes) => host.feedStdoutBytes(bytes),
    stderrHandler: (bytes) => console.error(new TextDecoder().decode(bytes)),
  });
  const mod = vm.loadBytes(zpkgBytes, "app.zpkg");
  return { host, vm, mod };
}
