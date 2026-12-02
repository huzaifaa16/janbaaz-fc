export type CardTemplate = "result" | "scorers" | "spotlight";
export type CardFormat = "portrait" | "story" | "landscape";
export type CardTheme = "obsidian" | "floodlights" | "neon" | "champions";

export interface CardConfig {
  template: CardTemplate;
  format: CardFormat;
  theme: CardTheme;
  showScorers: boolean;
  showDate: boolean;
  showVenue: boolean;
  showBranding: boolean;
  showTitle: boolean;
  spotlightPlayerId?: string;
  spotlightTitle?: string;
}

export interface FormatDimensions {
  width: number;
  height: number;
  aspectRatio: string;
  label: string;
  subtitle: string;
}

export const FORMAT_DIMENSIONS: Record<CardFormat, FormatDimensions> = {
  portrait: {
    width: 1080,
    height: 1350,
    aspectRatio: "4 / 5",
    label: "Instagram Portrait",
    subtitle: "1080 × 1350 • 4:5 Feed",
  },
  story: {
    width: 1080,
    height: 1920,
    aspectRatio: "9 / 16",
    label: "Instagram Story",
    subtitle: "1080 × 1920 • 9:16 Story",
  },
  landscape: {
    width: 1200,
    height: 675,
    aspectRatio: "16 / 9",
    label: "Landscape",
    subtitle: "1200 × 675 • 16:9 Banner",
  },
};
