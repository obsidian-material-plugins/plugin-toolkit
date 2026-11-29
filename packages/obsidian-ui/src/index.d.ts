export const MATERIAL_PLUGINS_GROUP_LABEL: "Material Plugins settings";
export const MATERIAL_PLUGINS_PROPERTY_LABEL: "Material Plugins compatible setting";
export const UI_ROOT_CLASS: "material-plugins-ui-0-1-1-preview-4";

export interface NativeButton {
  buttonEl: HTMLButtonElement;
  setButtonText(value: string): this;
  setDisabled(value: boolean): this;
}
export interface NativeSetting {
  settingEl: HTMLElement;
  descEl: HTMLElement;
  controlEl: HTMLElement;
  setName(value: string): this;
  setDesc(value: string): this;
  addButton(callback: (button: NativeButton) => unknown): this;
}
export interface SettingContext {
  owner?: string;
  source?: string;
  watch?: string;
  provider?: {
    maintainer: string;
    external: boolean;
    review?: { status: "reviewed"; version: string; date: string } | { status: "unreviewed" | "unknown" };
  };
}
export interface RowOptions { name: string; description?: string; context?: SettingContext }
export interface RowHandle<S extends NativeSetting> {
  setting: S;
  setContext(context?: SettingContext): void;
  setError(message?: string): void;
  addAction(options: { label: string; run(): unknown | Promise<unknown>; disabled?: boolean }): { button: NativeButton; setDisabled(value: boolean): void };
  onDispose(callback: () => void): void;
  dispose(): void;
}
export function enhanceSetting<S extends NativeSetting>(setting: S, options?: { context?: SettingContext }): RowHandle<S>;
export interface SettingsSurface<S extends NativeSetting> {
  element: HTMLElement;
  section(name: string, description?: string): void;
  row(options: RowOptions): RowHandle<S>;
  action(options: RowOptions & { label: string; run(): unknown | Promise<unknown>; disabled?: boolean }): RowHandle<S>;
  onDispose(callback: () => void): void;
  dispose(): void;
}
export function createSettingsSurface<S extends NativeSetting>(container: HTMLElement, options: {
  Setting: new (container: HTMLElement) => S;
  title?: string;
  description?: string;
}): SettingsSurface<S>;
