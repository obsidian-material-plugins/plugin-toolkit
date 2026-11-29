export const MATERIAL_PLUGINS_GROUP_LABEL = "Material Plugins settings";
export const MATERIAL_PLUGINS_PROPERTY_LABEL = "Material Plugins compatible setting";
export const UI_ROOT_CLASS = "material-plugins-ui-0-1-1-preview-4";

/** Decorate a renderer-owned Setting without replacing its controls or identity. */
export function enhanceSetting(setting, { context } = {}) {
  const root = setting?.settingEl;
  if (!root?.ownerDocument || !setting.descEl || !setting.controlEl) throw new TypeError("Supply an existing native Obsidian Setting.");
  const document = root.ownerDocument;
  const hadClass = root.classList.contains(UI_ROOT_CLASS);
  root.classList.add(UI_ROOT_CLASS);
  let disposed = false;
  const callbacks = new Set();
  const element = (tag, parent, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    parent.appendChild(node);
    return node;
  };
  const metadata = element("div", setting.descEl, undefined, "material-plugins-context");
  const error = element("div", setting.descEl, "", "material-plugins-error");
  error.id = `material-plugins-error-${globalThis.crypto.randomUUID()}`;
  error.setAttribute("aria-live", "polite");
  error.hidden = true;
  function setContext(value = {}) {
    if (disposed) return;
    metadata.replaceChildren();
    for (const [label, text] of [["Owner", value.owner], ["Value source", value.source], ["Watch coverage", value.watch]]) {
      if (text) element("span", metadata, `${label}: ${text}`);
    }
    if (value.provider) {
      const { maintainer, external, review } = value.provider;
      element("span", metadata, `Maintained by ${maintainer}${external ? " · External provider" : " · Material Plugins"}`);
      element("span", metadata, review?.status === "reviewed"
        ? `Compatibility reviewed: ${review.version} · ${review.date}`
        : "This version has not been reviewed for compatibility");
      if (external) element("span", metadata, "Review the repository and dependencies before installing. Compatibility review does not guarantee security.");
    }
    metadata.hidden = metadata.children.length === 0;
  }
  function describeErrors(message) {
    for (const control of setting.controlEl.querySelectorAll("input, select, textarea, button")) {
      const ids = new Set((control.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean));
      ids.delete(error.id);
      if (message) ids.add(error.id);
      if (ids.size) control.setAttribute("aria-describedby", [...ids].join(" "));
      else control.removeAttribute("aria-describedby");
    }
  }
  function setError(message = "") {
    if (disposed) return;
    error.textContent = message;
    error.hidden = !message;
    describeErrors(message);
  }
  function onDispose(callback) { if (disposed) callback(); else callbacks.add(callback); }
  function addAction({ label, run, disabled = false }) {
    if (disposed) throw new Error("This setting presentation has been disposed.");
    let pending = false;
    let blocked = disabled;
    let nativeButton;
    setting.addButton(button => {
      nativeButton = button;
      button.setButtonText(label).setDisabled(blocked);
      const listener = async () => {
        if (disposed || pending || blocked) return;
        pending = true;
        button.setDisabled(true);
        button.buttonEl.setAttribute("aria-busy", "true");
        setError();
        try { await run(); }
        catch (failure) { setError(failure instanceof Error ? failure.message : "The action could not be completed."); }
        finally {
          pending = false;
          if (!disposed) { button.setDisabled(blocked); button.buttonEl.removeAttribute("aria-busy"); }
        }
      };
      button.buttonEl.addEventListener("click", listener);
      onDispose(() => { button.buttonEl.removeEventListener("click", listener); button.buttonEl.remove(); });
    });
    return { button: nativeButton, setDisabled(value) { blocked = value; if (!disposed) nativeButton.setDisabled(pending || blocked); } };
  }
  setContext(context);
  return {
    setting, setContext, setError, addAction, onDispose,
    dispose() {
      if (disposed) return;
      disposed = true;
      describeErrors("");
      const errors = [];
      for (const callback of callbacks) { try { callback(); } catch (failure) { errors.push(failure); } }
      callbacks.clear();
      metadata.remove(); error.remove();
      if (!hadClass) root.classList.remove(UI_ROOT_CLASS);
      if (errors.length) throw new AggregateError(errors, "Setting cleanup failed.");
    }
  };
}

/** Native Setting is supplied by the consumer; this module owns no host state. */
export function createSettingsSurface(container, { Setting, title, description } = {}) {
  if (!container?.ownerDocument || typeof Setting !== "function") throw new TypeError("Supply a native container and Obsidian Setting constructor.");
  const root = container.ownerDocument.createElement("section");
  root.className = UI_ROOT_CLASS;
  container.appendChild(root);
  const callbacks = new Set();
  let disposed = false;
  const ensureActive = () => { if (disposed) throw new Error("This settings surface has been disposed."); };
  const element = (tag, text, className) => {
    const node = root.ownerDocument.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    root.appendChild(node);
  };
  if (title) element("h2", title);
  if (description) element("p", description, "material-plugins-introduction");
  function section(name, detail) {
    ensureActive(); element("h3", name);
    if (detail) element("p", detail, "material-plugins-section-description");
  }
  function row({ name, description: detail = "", context } = {}) {
    ensureActive();
    const handle = enhanceSetting(new Setting(root).setName(name).setDesc(detail), { context });
    callbacks.add(() => handle.dispose());
    return handle;
  }
  return {
    element: root, section, row,
    action({ label, run, disabled, ...options }) { const handle = row(options); handle.addAction({ label, run, disabled }); return handle; },
    onDispose(callback) { if (disposed) callback(); else callbacks.add(callback); },
    dispose() {
      if (disposed) return;
      disposed = true;
      const errors = [];
      for (const callback of callbacks) { try { callback(); } catch (failure) { errors.push(failure); } }
      callbacks.clear(); root.remove();
      if (errors.length) throw new AggregateError(errors, "Settings cleanup failed.");
    }
  };
}
