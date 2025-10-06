// src/themes.ts
export interface Theme {
  name: string;
  primary: string;
  background: string;
  text: string;
}

export const themes: Record<string, Theme> = {
  light: {
    name: "Light",
    primary: "#3b82f6", // blue-500
    background: "#ffffff",
    text: "#111827",
  },
  dark: {
    name: "Dark",
    primary: "#6366f1", // indigo-500
    background: "#111827",
    text: "#f9fafb",
  },
  dim: {
    name: "Dim",
    primary: "#f59e0b", // amber-500
    background: "#1f2937",
    text: "#e5e7eb",
  },
  forest: {
    name: "Forest",
    primary: "#16a34a", // green-600
    background: "#052e16",
    text: "#dcfce7",
  },
  ocean: {
    name: "Ocean",
    primary: "#0ea5e9", // sky-500
    background: "#082f49",
    text: "#e0f2fe",
  },
};
