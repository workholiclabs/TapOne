export const colors = {
  primary: "#7C3AED",
  primaryLight: "#A78BFA",
  primaryDark: "#6D28D9",
  primaryBg: "#F5F3FF",

  background: "#F9FAFB",
  surface: "#FFFFFF",

  lavender: "#F3F0FF",
  lavenderDark: "#E9E5F5",

  border: "#E5E7EB",
  borderLight: "#F3F4F6",

  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  textInverse: "#FFFFFF",

  success: "#10B981",
  successLight: "#D1FAE5",
  warning: "#F59E0B",
  warningLight: "#FEF3C7",
  error: "#EF4444",
  errorLight: "#FEE2E2",

  shadow: "rgba(0,0,0,0.08)",
  shadowDark: "rgba(0,0,0,0.15)",

  overlay: "rgba(0,0,0,0.5)",

  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
} as const;

export type ColorKey = keyof typeof colors;
