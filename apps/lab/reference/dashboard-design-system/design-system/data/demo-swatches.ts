/**
 * @file Demo colour data for the design-system showcase: values that must stay real HEX
 * @description ColorField only accepts `#rrggbb` (native colour input + hex text box), and the
 * generated sample photos are SVG data URIs that cannot read CSS variables. Colours that only
 * style the page use `var(--token)` instead and never live here. Exempt from the HEX lint rule.
 *
 */

/** ColorField presets for the brand-colour demos; `key` selects the translated label. */
export const BRAND_PRESETS = [
  { value: "#22c55e", key: "dashboardGreen" },
  { value: "#0ea5e9", key: "blue" },
  { value: "#8b5cf6", key: "purple" },
  { value: "#f59e0b", key: "amber" },
  { value: "#ef4444", key: "red" },
  { value: "#0f766e", key: "emerald" },
] as const;

/** Starting value of the brand-colour fields (the first preset). */
export const DEFAULT_BRAND_COLOR: string = BRAND_PRESETS[0].value;

/** Gradient stops `[from, to]` baked into the generated sample property photos. */
export const DEMO_PHOTO_GRADIENTS = {
  facade: ["#0f766e", "#22c55e"],
  lounge: ["#0ea5e9", "#6366f1"],
  kitchen: ["#f59e0b", "#ef4444"],
  pool: ["#8b5cf6", "#ec4899"],
} as const;
