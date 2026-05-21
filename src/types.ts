export interface CaptionSegment {
  id: string;
  start: number; // in seconds
  end: number;   // in seconds
  text: string;  // caption text
}

export interface CaptionStyle {
  fontFamily: "sans" | "grotesk" | "mono" | "retro" | "heavy";
  textColor: string;       // e.g., "#ffffff"
  highlightColor: string;  // e.g., "#fbbf24" (amber-400)
  fontSize: number;        // e.g., 28
  backgroundStyle: "none" | "box" | "shadow" | "outline" | "neon";
  backgroundColor: string; // e.g., "#000000"
  uppercase: boolean;
  layoutType: "single-word" | "full-segment";
  selectedTheme: "gold-spark" | "tiktok-neon" | "slate-minimal" | "y2k-retro";
  textEffect: "bounce" | "karaoke" | "scale-up" | "glow" | "zoom-in-fade" | "none";
  autoEmoji: boolean;
}

export interface SocialPost {
  hooks: string[];
  summary: string;
  description: string;
  hashtags: string[];
}
