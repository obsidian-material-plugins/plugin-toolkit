import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs/promises";
import { createSettingsSurface, enhanceSetting, UI_ROOT_CLASS, MATERIAL_PLUGINS_PROPERTY_LABEL } from "../packages/obsidian-ui/src/index.mjs";

// Boundary doubles exercise callback/lifecycle behaviour; native verification is separate.
class Node {
  constructor(document, tag) { this.ownerDocument = document; this.tag = tag; this.children = []; this.attributes = new Map(); this.listeners = new Map(); }
  get classList() { const node = this; return { contains: value => (node.className ?? "").split(" ").includes(value), add(value) { node.className = [...new Set([...(node.className ?? "").split(" ").filter(Boolean), value])].join(" "); }, remove(value) { node.className = (node.className ?? "").split(" ").filter(x => x !== value).join(" "); } }; }
  appendChild(child) { this.children.push(child); child.parent = this; return child; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this); }
  replaceChildren() { this.children = []; }
  setAttribute(key, value) { this.attributes.set(key, value); }
  getAttribute(key) { return this.attributes.get(key) ?? null; }
  removeAttribute(key) { this.attributes.delete(key); }
  addEventListener(key, fn) { this.listeners.set(key, fn); }
  removeEventListener(key, fn) { if (this.listeners.get(key) === fn) this.listeners.delete(key); }
  querySelectorAll() { return this.children.flatMap(n => [...(["input", "select", "textarea", "button"].includes(n.tag) ? [n] : []), ...n.querySelectorAll()]); }
}
const document = { createElement: tag => new Node(document, tag) };
class Setting {
  constructor(root) { this.settingEl = root.appendChild(document.createElement("div")); this.descEl = this.settingEl.appendChild(document.createElement("div")); this.controlEl = this.settingEl.appendChild(document.createElement("div")); }
  setName(value) { this.name = value; return this; }
  setDesc(value) { this.descEl.textContent = value; return this; }
  addButton(callback) {
    const buttonEl = this.controlEl.appendChild(document.createElement("button"));
    callback({ buttonEl, setButtonText(value) { buttonEl.textContent = value; return this; }, setDisabled(value) { buttonEl.disabled = value; return this; } });
    return this;
  }
}
test("pending actions serialize clicks, errors remain inline and disposal removes callbacks", async () => {
  const host = document.createElement("div");
  const surface = createSettingsSurface(host, { Setting });
  let reject, calls = 0;
  const handle = surface.action({ name: "Apply", label: "Apply", run: () => { calls++; return new Promise((_, fail) => { reject = fail; }); } });
  const button = handle.setting.controlEl.children[0];
  const listener = button.listeners.get("click");
  const pending = listener();
  await listener();
  assert.equal(calls, 1);
  assert.equal(button.disabled, true);
  reject(new Error("Source changed; review again."));
  await pending;
  assert.equal(button.disabled, false);
  assert.ok(handle.setting.descEl.children.some(n => n.textContent === "Source changed; review again."));
  assert.ok(button.getAttribute("aria-describedby"));
  surface.dispose(); surface.dispose();
  assert.equal(button.listeners.size, 0);
  assert.equal(host.children.length, 0);
  await listener();
  assert.equal(calls, 1);
});
test("metadata refresh preserves controls, distinguishes review status and escapes text", () => {
  const surface = createSettingsSurface(document.createElement("div"), { Setting });
  const row = surface.row({ name: "Appearance" });
  const input = row.setting.controlEl.appendChild(document.createElement("input"));
  row.setContext({ owner: "<script>owner</script>", source: "Local", watch: "Not configured", provider: { maintainer: "outside", external: true, review: { status: "unreviewed" } } });
  assert.equal(row.setting.controlEl.children[0], input);
  const texts = row.setting.descEl.children[0].children.map(n => n.textContent).join(" ");
  assert.match(texts, /Owner: <script>owner<\/script>/);
  assert.match(texts, /not been reviewed/);
  assert.match(texts, /External provider/);
  assert.equal(MATERIAL_PLUGINS_PROPERTY_LABEL, "Material Plugins compatible setting");
  surface.dispose();
});
test("pending completion after disposal cannot re-enable removed controls", async () => {
  const surface = createSettingsSurface(document.createElement("div"), { Setting });
  let finish;
  const row = surface.action({ name: "Save", label: "Save", run: () => new Promise(resolve => { finish = resolve; }) });
  const button = row.setting.controlEl.children[0];
  const task = button.listeners.get("click")();
  surface.dispose(); finish(); await task;
  assert.equal(button.disabled, true);
});
test("stylesheet selectors are scoped to the implementation root", async () => {
  const css = await fs.readFile(new URL("../packages/obsidian-ui/styles.css", import.meta.url), "utf8");
  const selectors = css.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+(?=\{)/g).filter(s => !s.trim().startsWith("@"));
  for (const group of selectors) for (const selector of group.split(",")) assert.ok(selector.trim().startsWith(`.${UI_ROOT_CLASS}`), selector);
});

test("existing rows retain native identity, draft controls and descriptions through refresh and cleanup", () => {
  const host = document.createElement("div");
  const setting = new Setting(host).setName("Filename").setDesc("Native description");
  const input = setting.controlEl.appendChild(document.createElement("input"));
  input.value = "unsaved";
  input.setAttribute("aria-describedby", "native-help");
  const row = enhanceSetting(setting);
  row.setError("Collision");
  assert.match(input.getAttribute("aria-describedby"), /^native-help material-plugins-error-/);
  row.setContext({ owner: "Paused", source: "index.md" });
  assert.equal(setting.controlEl.children[0], input);
  assert.equal(input.value, "unsaved");
  let cleanups = 0;
  row.onDispose(() => cleanups++);
  row.dispose(); row.dispose();
  assert.equal(cleanups, 1);
  assert.equal(host.children[0], setting.settingEl);
  assert.equal(setting.descEl.textContent, "Native description");
  assert.equal(setting.descEl.children.length, 0);
  assert.equal(input.getAttribute("aria-describedby"), "native-help");
  assert.equal(setting.settingEl.classList.contains(UI_ROOT_CLASS), false);
  const replacement = enhanceSetting(setting);
  assert.equal(setting.descEl.children.length, 2);
  replacement.dispose();
});

test("ownership refresh cannot enable a pending or blocked action and stale callbacks cannot submit", async () => {
  const setting = new Setting(document.createElement("div"));
  const row = enhanceSetting(setting);
  let finish, calls = 0;
  const action = row.addAction({ label: "Save", run() { calls++; return new Promise(resolve => { finish = resolve; }); } });
  const listener = action.button.buttonEl.listeners.get("click");
  const pending = listener();
  action.setDisabled(true);
  finish(); await pending;
  assert.equal(action.button.buttonEl.disabled, true);
  await listener(); assert.equal(calls, 1);
  action.setDisabled(false);
  row.dispose();
  await listener(); assert.equal(calls, 1);
  assert.equal(setting.controlEl.children.length, 0);
});
