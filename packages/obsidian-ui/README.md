# Material Plugins native Obsidian UI

Unreleased 0.1.1-preview.4 foundation. Bundle this package into an Obsidian plugin and
include `styles.css` in that plugin's generated stylesheet. Obsidian's native
`Setting` constructor is supplied by the consumer; no extra runtime plugin,
coordinator or Quartz dependency supplies the UI.

```ts
import { Setting } from "obsidian";
import { createSettingsSurface } from "@obsidian-material-plugins/obsidian-ui";

const surface = createSettingsSurface(containerEl, {
  Setting, title: "Article navigation",
  description: "Configure navigation for this plugin."
});
surface.section("Display");
const row = surface.row({
  name: "Show navigation",
  context: { owner: "Article navigation", source: "Global settings", watch: "Not configured" }
});
row.setting.addToggle(toggle => toggle.setValue(currentValue).onChange(saveValue));
// Register surface.dispose() with the page/dialog's actual close lifecycle.
```

Names such as `currentValue` and `saveValue` come from your controller. The UI
does not calculate inheritance or authorize writes. Use native Setting methods
for typed controls. `row.setContext()` refreshes metadata without replacing
inputs; `row.setError()` provides accessible inline feedback.

For a declarative `SettingDefinitionRender`, use `enhanceSetting(setting)` on
the native row supplied by Obsidian. Return `() => row.dispose()` from `render`
and also dispose remaining handles on plugin unload. The adapter keeps the
original row, description, controls and search identity. Update metadata with
`setContext()` rather than calling the tab's `update()` on status polling.
`row.addAction({ label, run, disabled })` returns a handle whose `setDisabled()`
keeps ownership changes separate from pending work. Native controllers still
authorize every write. Cleanup removes only adapter-owned nodes/listeners and
error references, preserving native help IDs and caller-owned draft controls.

`surface.action({ name, label, run })` serializes repeated clicks while the
callback is pending, reports errors inline and removes listeners on disposal.
The controller must independently revalidate before writing. Register additional
cleanup with `onDispose()`. All text uses text nodes, not HTML injection.

Provider context distinguishes maintainer/ownership from compatibility review.
Supply exact reviewed version/date, or unreviewed/unknown. Both organization
and external providers need review. Association wording is exported separately
as `MATERIAL_PLUGINS_GROUP_LABEL` and `MATERIAL_PLUGINS_PROPERTY_LABEL`.

Styles use the `.material-plugins-ui-0-1-1-preview-4` root and native theme variables. A future
incompatible style implementation needs a new root. No global theme overrides.
Package checks are not proof of native host accessibility, two-version visual
coexistence or the four-plugin migration; those checks remain integration work.


Native narrow settings retain the host’s stacked row layout. Labels keep their
intrinsic block size, so the horizontal wrapping basis cannot reserve blank
vertical space. This follows the row’s actual orientation without duplicating
a host-version-specific responsive breakpoint.
