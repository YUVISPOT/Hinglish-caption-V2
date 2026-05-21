import React from "react";
import { Sparkles, Palette, Type as FontIcon, AlignCenter, RotateCcw } from "lucide-react";
import { CaptionStyle } from "../types";

interface CaptionStylePanelProps {
  captionStyle: CaptionStyle;
  setCaptionStyle: React.Dispatch<React.SetStateAction<CaptionStyle>>;
}

const THEME_PRESETS = [
  {
    id: "gold-spark",
    name: "Gold Spark ✨",
    config: {
      fontFamily: "grotesk",
      textColor: "#FFFFFF",
      highlightColor: "#FBBF24", // amber-400
      fontSize: 26,
      backgroundStyle: "outline",
      backgroundColor: "#000000",
      uppercase: true,
      layoutType: "single-word",
      selectedTheme: "gold-spark",
      textEffect: "bounce",
    },
  },
  {
    id: "tiktok-neon",
    name: "TikTok Neon 🟢",
    config: {
      fontFamily: "heavy",
      textColor: "#FFFFFF",
      highlightColor: "#22C55E", // green-500
      fontSize: 28,
      backgroundStyle: "neon",
      backgroundColor: "#000000",
      uppercase: true,
      layoutType: "single-word",
      selectedTheme: "tiktok-neon",
      textEffect: "glow",
    },
  },
  {
    id: "slate-minimal",
    name: "Slate Box ◼️",
    config: {
      fontFamily: "sans",
      textColor: "#F3F4F6",
      highlightColor: "#60A5FA", // blue-400
      fontSize: 24,
      backgroundStyle: "box",
      backgroundColor: "rgba(15, 23, 42, 0.85)", // slate-900 / 85
      uppercase: false,
      layoutType: "full-segment",
      selectedTheme: "slate-minimal",
      textEffect: "none",
    },
  },
  {
    id: "y2k-retro",
    name: "Y2K Retro 🛸",
    config: {
      fontFamily: "retro",
      textColor: "#FF007F", // bright pink
      highlightColor: "#00F5FF", // neon cyan
      fontSize: 26,
      backgroundStyle: "shadow",
      backgroundColor: "#000000",
      uppercase: false,
      layoutType: "full-segment",
      selectedTheme: "y2k-retro",
      textEffect: "scale-up",
    },
  },
];

export default function CaptionStylePanel({
  captionStyle,
  setCaptionStyle,
}: CaptionStylePanelProps) {
  const applyPreset = (presetConfig: any) => {
    setCaptionStyle((prev) => ({
      ...presetConfig,
      autoEmoji: prev.autoEmoji ?? false,
    }));
  };

  const handleStyleChange = (key: keyof CaptionStyle, value: any) => {
    setCaptionStyle((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetAllStyles = () => {
    setCaptionStyle({
      fontFamily: "grotesk",
      textColor: "#FFFFFF",
      highlightColor: "#FBBF24",
      fontSize: 26,
      backgroundStyle: "outline",
      backgroundColor: "#000000",
      uppercase: true,
      layoutType: "single-word",
      selectedTheme: "gold-spark",
      textEffect: "bounce",
      autoEmoji: false,
    });
  };

  return (
    <div className="bg-[#0F0F0F] rounded-2xl border border-white/10 p-5 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <h3 className="font-sans font-bold text-zinc-100 flex items-center gap-2">
          <Palette className="w-4 h-4 text-amber-500" />
          Style & Branding
        </h3>
        <button
          onClick={resetAllStyles}
          className="text-[11px] font-mono text-zinc-500 hover:text-amber-500 flex items-center gap-1 transition cursor-pointer"
          title="Reset Style"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Preset Customizer */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
          Instant Reel Presets
        </span>
        <div className="grid grid-cols-2 gap-2">
          {THEME_PRESETS.map((p) => {
            const isSelected = captionStyle.selectedTheme === p.id;
            return (
              <button
                key={p.id}
                onClick={() => applyPreset(p.config)}
                className={`py-2 px-3 text-xs font-semibold rounded-xl text-left border transition duration-200 cursor-pointer ${
                  isSelected
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-sm"
                    : "bg-[#1A1A1A] text-zinc-350 border-white/10 hover:bg-[#252525] hover:border-white/15"
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Layout Customizer */}
      <div className="flex flex-col gap-4 pt-2 border-t border-white/10">
        
        {/* Layout Mode (Word-by-word vs Phrase) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <AlignCenter className="w-3 h-3" />
            Segment Format
          </label>
          <div className="grid grid-cols-2 gap-1 bg-[#0A0A0A] p-1 rounded-xl border border-white/10">
            <button
               id="btn-style-single"
              onClick={() => handleStyleChange("layoutType", "single-word")}
              className={`py-1.5 text-xs font-semibold rounded-lg transition duration-200 cursor-pointer ${
                captionStyle.layoutType === "single-word"
                  ? "bg-[#1A1A1A] text-amber-505 font-bold border border-white/5 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Single-Word Pop
            </button>
            <button
               id="btn-style-full"
              onClick={() => handleStyleChange("layoutType", "full-segment")}
              className={`py-1.5 text-xs font-semibold rounded-lg transition duration-200 cursor-pointer ${
                captionStyle.layoutType === "full-segment"
                  ? "bg-[#1A1A1A] text-amber-505 font-bold border border-white/5 shadow"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Full Subtitles
            </button>
          </div>
        </div>

        {/* Dynamic Text Effects */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Dynamic Text Effect
          </label>
          <select
            id="select-text-effect"
            value={captionStyle.textEffect || "bounce"}
            onChange={(e) => handleStyleChange("textEffect", e.target.value)}
            className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-100 focus:outline-none focus:border-amber-500/60 cursor-pointer"
          >
            <option value="bounce">Bounce & Pop 🚀 (Alex Hormozi Bounce Style)</option>
            <option value="scale-up">Energetic Scale-Up 📈 (Active Word Grabs Spotlight)</option>
            <option value="karaoke">Karaoke Dimmer 🎤 (Dim Non-Active Words dynamically)</option>
            <option value="glow">Neon Glow Aura 🔮 (Luminescent active overlay)</option>
            <option value="zoom-in-fade">Zoom-In Fade 🎬 (Entering kinetic scaling)</option>
            <option value="none">Classic Static ⚖️ (Standard Word Highlighting)</option>
          </select>
        </div>

        {/* Font Selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <FontIcon className="w-3 h-3" />
            Font Family
          </label>
          <select
            value={captionStyle.fontFamily}
            onChange={(e) => handleStyleChange("fontFamily", e.target.value)}
            className="w-full bg-[#0A0A0A] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-100 focus:outline-none focus:border-amber-500/60 cursor-pointer"
          >
            <option value="sans">Inter (Modern Clean)</option>
            <option value="grotesk">Space Grotesk (Tech Medium)</option>
            <option value="mono">JetBrains Mono (Geeky Code)</option>
            <option value="retro">Playfair Elegant (Cursive/Retro)</option>
            <option value="heavy">Impact Bold (Reel Heavy)</option>
          </select>
        </div>

        {/* Font Size Slider */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
              Font Size
            </label>
            <span className="font-mono text-xs text-amber-500 font-semibold">
              {captionStyle.fontSize}px
            </span>
          </div>
          <input
            type="range"
            min={16}
            max={40}
            value={captionStyle.fontSize}
            onChange={(e) => handleStyleChange("fontSize", parseInt(e.target.value))}
            className="w-full accent-amber-500 h-1 bg-[#0A0A0A] rounded-lg cursor-pointer"
          />
        </div>

        {/* Colors Setup */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
              Text Color
            </label>
            <div className="flex items-center gap-2 bg-[#0A0A0A] p-2 border border-white/10 rounded-xl">
              <input
                type="color"
                value={captionStyle.textColor}
                onChange={(e) => handleStyleChange("textColor", e.target.value)}
                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
              />
              <span className="font-mono text-xs uppercase text-zinc-300">
                {captionStyle.textColor}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
              Highlight Color
            </label>
            <div className="flex items-center gap-2 bg-[#0A0A0A] p-2 border border-white/10 rounded-xl">
              <input
                type="color"
                value={captionStyle.highlightColor}
                onChange={(e) => handleStyleChange("highlightColor", e.target.value)}
                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
              />
              <span className="font-mono text-xs uppercase text-zinc-300">
                {captionStyle.highlightColor}
              </span>
            </div>
          </div>
        </div>

        {/* Backing Style Selection */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
            Backing Effect
          </label>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            {["none", "box", "outline", "shadow", "neon"].map((bs) => {
              const isSelected = captionStyle.backgroundStyle === bs;
              return (
                <button
                  key={bs}
                  onClick={() => handleStyleChange("backgroundStyle", bs)}
                  className={`py-1.5 text-[10px] font-bold font-mono rounded-lg border uppercase tracking-wider cursor-pointer ${
                    isSelected
                      ? "bg-amber-500/10 border-amber-500/30 text-amber-400 font-semibold"
                      : "bg-[#0A0A0A] border-white/10 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  {bs}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dark Box Backing Color (Conditionally Shown) */}
        {captionStyle.backgroundStyle === "box" && (
          <div className="flex flex-col gap-1.5 animate-fadeIn">
            <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
              Box Backdrop Color
            </label>
            <div className="flex items-center gap-2 bg-[#0A0A0A] p-2 border border-white/10 rounded-xl">
              <input
                type="color"
                value={
                  captionStyle.backgroundColor.startsWith("rgba")
                    ? "#0e172a" // Default color representing Slate-900 if rgba
                    : captionStyle.backgroundColor
                }
                onChange={(e) => handleStyleChange("backgroundColor", e.target.value)}
                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
              />
              <span className="font-mono text-xs uppercase text-zinc-300">
                {captionStyle.backgroundColor.startsWith("rgba") ? "Semi-Slate" : captionStyle.backgroundColor}
              </span>
            </div>
          </div>
        )}

        {/* Word Case Text Modifier */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
          <label className="font-sans font-semibold text-zinc-300">
            Render UPPERCASE Text
          </label>
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={captionStyle.uppercase}
              onChange={(e) => handleStyleChange("uppercase", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-[#1A1A1A] border border-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-[#0A0A0A] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-305 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500 peer-checked:after:bg-black peer-checked:after:border-black"></div>
          </label>
        </div>

        {/* AI Auto-Emotion Emojis Toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
          <div className="flex flex-col">
            <span className="font-sans font-semibold text-zinc-200 flex items-center gap-1.5">
              <span>Auto-Detect AI Emojis</span>
              <span className="text-[10px] bg-amber-500/15 text-amber-400 font-mono px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">Smart AI</span>
            </span>
            <p className="text-[10px] text-zinc-500 mt-0.5">Auto-inject expressive emojis matching speech tone</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={!!captionStyle.autoEmoji}
              onChange={(e) => handleStyleChange("autoEmoji", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-[#1A1A1A] border border-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-[#0A0A0A] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-305 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500 peer-checked:after:bg-black peer-checked:after:border-black"></div>
          </label>
        </div>
      </div>
    </div>
  );
}
