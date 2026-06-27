import type { MoodId } from "./mood";

export interface ThemePalette {
  background: string;
  foreground: string;
  accent: string;
  muted: string;
  border: string;
}

export interface Theme {
  id: string;
  name: string;
  moodId: MoodId;
  palette: ThemePalette;
  isDefault?: boolean;
}
