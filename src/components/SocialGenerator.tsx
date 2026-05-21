import React, { useState } from "react";
import { Sparkles, Copy, Check, Megaphone, Hash, Bookmark, Share2 } from "lucide-react";
import { SocialPost } from "../types";

interface SocialGeneratorProps {
  socialPost: SocialPost | null;
  onGenerateSocialPost: () => void;
  isLoading: boolean;
  hasSegments: boolean;
}

export default function SocialGenerator({
  socialPost,
  onGenerateSocialPost,
  isLoading,
  hasSegments,
}: SocialGeneratorProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const triggerCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="bg-[#0F0F0F] rounded-2xl border border-white/10 p-5 flex flex-col gap-4">
      {/* Header section */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <h3 className="font-sans font-bold text-zinc-100 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-amber-500" />
            AI Social Copywriter
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider mt-0.5">
            Boost engagement with high-converting Hinglish copywriting
          </p>
        </div>

        <button
          onClick={onGenerateSocialPost}
          disabled={isLoading || !hasSegments}
          className="text-xs font-semibold bg-amber-500 text-black py-1.5 px-3 rounded-lg flex items-center gap-1.5 shadow-sm hover:bg-amber-400 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 fill-current" />
          {socialPost ? "Regenerate Copy" : "Generate Copy"}
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin"></div>
          <span className="text-zinc-450 text-xs font-medium">Analyzing captions and writing Hinglish hook copies...</span>
          <span className="text-zinc-650 text-[10px] font-mono uppercase tracking-widest animate-pulse">Running Gemini 3.5 Flash</span>
        </div>
      ) : !socialPost ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl bg-[#0A0A0A]/20 border border-white/10 border-dashed">
          <Share2 className="w-8 h-8 text-zinc-600 mb-2" />
          <span className="text-zinc-400 text-xs font-sans">No social copy generated yet.</span>
          <p className="text-zinc-550 text-[11px] max-w-sm mt-1">
            Click <strong>Generate Copy</strong> to automatically generate trendy Hinglish Hooks, video summaries, and engaging description text for your socials.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 animate-fadeIn">
          
          {/* Hinglish Hooks / Reels Titles */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1">
              <Bookmark className="w-3.5 h-3.5 text-amber-500" />
              Catchy Hinglish Reel Hooks (Click to copy)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {socialPost.hooks.map((h, i) => (
                <div
                  key={i}
                  onClick={() => triggerCopy(h, `hook-${i}`)}
                  className="bg-[#0A0A0A] p-3 rounded-xl border border-white/10 hover:border-amber-500/30 transition cursor-pointer flex justify-between items-start group gap-2"
                >
                  <p className="text-xs font-bold font-sans text-zinc-200">
                    "{h}"
                  </p>
                  <button className="text-zinc-500 group-hover:text-amber-500 transition ml-2 shrink-0">
                    {copiedKey === `hook-${i}` ? (
                      <Check className="w-3.5 h-3.5 text-green-400 stroke-[3]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Context Summary */}
          <div className="flex flex-col gap-1 bg-[#0A0A0A]/60 border border-white/10 p-3.5 rounded-xl text-neutral-300">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Video Context (AI Summary)</span>
            <p className="text-[11px] leading-relaxed italic">{socialPost.summary}</p>
          </div>

          {/* Full Post Copywriter Output */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                Full Post Description (Markdown Copy with emoji)
              </span>
              <button
                onClick={() => triggerCopy(socialPost.description + "\n\n" + socialPost.hashtags.join(" "), "full-desc")}
                className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiedKey === "full-desc" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-400 stroke-[3]" />
                    Copied Description!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Entire Post
                  </>
                )}
              </button>
            </div>
            <div className="bg-[#0A0A0A] rounded-xl border border-white/10 p-4 font-sans text-xs text-zinc-350 whitespace-pre-wrap leading-relaxed max-h-[180px] overflow-y-auto">
              {socialPost.description}
            </div>
          </div>

          {/* Curated Indian Hashtags */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-amber-500" />
              Hinglish Creator Hashtags (Click chip to copy)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {socialPost.hashtags.map((tag, i) => (
                <span
                  key={i}
                  onClick={() => triggerCopy(tag, `tag-${i}`)}
                  className="bg-[#1A1A1A] border border-white/10 text-[11px] text-amber-400 hover:border-amber-505/40 hover:bg-[#252525] px-2.5 py-1 rounded-full cursor-pointer transition flex items-center gap-1 font-mono font-medium"
                >
                  {tag}
                  {copiedKey === `tag-${i}` ? (
                    <Check className="w-2.5 h-2.5 text-green-400 stroke-[3]" />
                  ) : null}
                </span>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
