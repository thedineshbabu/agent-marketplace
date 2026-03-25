import { DS } from "../theme/tokens";
import type { CategoryColor } from "../types/agent";

export const CATEGORIES = [
  "All",
  "Sales",
  "Marketing",
  "Legal",
  "Finance",
  "Dev Tools",
  "Research",
  "HR",
] as const;

export const CATEGORY_COLORS: Record<string, CategoryColor> = {
  Sales:       { bg: DS.secondaryContainer, text: DS.onSecondaryFixedVariant, dot: DS.secondary },
  Marketing:   { bg: DS.tertiaryFixed,      text: DS.onTertiaryFixed,         dot: DS.tertiaryContainer },
  Legal:       { bg: DS.errorContainer,     text: DS.onErrorContainer,         dot: DS.error },
  Finance:     { bg: DS.primaryFixed,       text: DS.onPrimaryFixed,           dot: DS.primary },
  "Dev Tools": { bg: DS.secondaryFixed,     text: DS.onSecondaryFixed,         dot: DS.onSecondaryFixedVariant },
  Research:    { bg: DS.tertiaryFixedDim,   text: DS.onTertiaryFixedVariant,   dot: DS.tertiary },
  HR:          { bg: DS.primaryFixedDim,    text: DS.onPrimaryFixed,           dot: DS.primary },
};
