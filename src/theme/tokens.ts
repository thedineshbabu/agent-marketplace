export const DS = {
  primary: "#003331",
  primaryContainer: "#004b49",
  primaryFixed: "#b1eeea",
  primaryFixedDim: "#95d1ce",
  onPrimary: "#ffffff",
  onPrimaryFixed: "#00201f",
  onPrimaryFixedVariant: "#084f4d",
  onPrimaryContainer: "#7ebab7",

  secondary: "#4a635f",
  secondaryContainer: "#cae5e0",
  secondaryFixed: "#cde8e3",
  secondaryFixedDim: "#b1ccc7",
  onSecondary: "#ffffff",
  onSecondaryFixed: "#061f1d",
  onSecondaryFixedVariant: "#334b48",
  onSecondaryContainer: "#4e6763",

  tertiary: "#49220a",
  tertiaryContainer: "#64371e",
  tertiaryFixed: "#ffdbcb",
  tertiaryFixedDim: "#fab896",
  onTertiary: "#ffffff",
  onTertiaryFixed: "#341100",
  onTertiaryFixedVariant: "#693b22",
  onTertiaryContainer: "#e1a181",

  error: "#ba1a1a",
  errorContainer: "#ffdad6",
  onError: "#ffffff",
  onErrorContainer: "#93000a",

  surface: "#f8faf9",
  surfaceContainerLowest: "#ffffff",
  surfaceContainerLow: "#f2f4f3",
  surfaceContainer: "#eceeed",
  surfaceContainerHigh: "#e7e8e7",
  surfaceContainerHighest: "#e1e3e2",
  surfaceVariant: "#e1e3e2",

  onSurface: "#191c1c",
  onSurfaceVariant: "#3f4948",
  onBackground: "#191c1c",
  outline: "#707978",
  outlineVariant: "#bfc8c7",
} as const;

export type DesignTokens = typeof DS;
