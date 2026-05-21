import React, { useState } from "react";
import { Plus, Trash2, Clock, Check, RefreshCw, Languages, Sparkles } from "lucide-react";
import { CaptionSegment } from "../types";

interface SubtitleListProps {
  segments: CaptionSegment[];
  setSegments: React.Dispatch<React.SetStateAction<CaptionSegment[]>>;
  currentTime: number;
  onJumpToTime: (time: number) => void;
  isLoading: boolean;
  onBulkTranslate: (style: "urban" | "tapori" | "sanskari") => void;
}

export default function SubtitleList({
  segments,
  setSegments,
  currentTime,
  onJumpToTime,
  isLoading,
  onBulkTranslate,
}: SubtitleListProps) {
  const [selectedStyle, setSelectedStyle] = useState<"urban" | "tapori" | "sanskari">("urban");

  const updateSegmentField = (id: string, field: "text" | "start" | "end", value: any) => {
    setSegments((prev) =>
      prev.map((seg) => {
        if (seg.id !== id) return seg;
        
        let processedValue = value;
        if (field === "start" || field === "end") {
          processedValue = Math.max(0, parseFloat(value) || 0);
        }
        
        return {
          ...seg,
          [field]: processedValue,
        };
      })
    );
  };

  const adjustTime = (id: string, field: "start" | "end", amount: number) => {
    setSegments((prev) =>
      prev.map((seg) => {
        if (seg.id !== id) return seg;
        const currentVal = seg[field];
        const updatedVal = Math.max(0, parseFloat((currentVal + amount).toFixed(1)));
        return {
          ...seg,
          [field]: updatedVal,
        };
      })
    );
  };

  const grabCurrentTime = (id: string, field: "start" | "end") => {
    setSegments((prev) =>
      prev.map((seg) => {
        if (seg.id !== id) return seg;
        return {
          ...seg,
          [field]: parseFloat(currentTime.toFixed(1)),
        };
      })
    );
  };

  const addSegment = () => {
    setSegments((prev) => {
      // Find the last segment's end time to start our new segment nicely
      const lastSeg = prev[prev.length - 1];
      const nextStart = lastSeg ? parseFloat((lastSeg.end + 0.2).toFixed(1)) : 0;
      const nextEnd = nextStart + 2.5;
      
      const newSeg: CaptionSegment = {
        id: (prev.length > 0 ? Math.max(...prev.map(s => parseInt(s.id) || 0)) + 1 : 1).toString(),
        start: nextStart,
        end: nextEnd,
        text: "New subtitle segment text...",
      };
      return [...prev, newSeg];
    });
  };

  const deleteSegment = (id: string) => {
    setSegments((prev) => prev.filter((seg) => seg.id !== id));
  };

  const sortSegments = () => {
    setSegments((prev) => [...prev].sort((a, b) => a.start - b.start));
  };

  return (
    <div className="bg-[#0F0F0F] rounded-2xl border border-white/10 p-5 flex flex-col gap-4">
      {/* Table Header Controls */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between border-b border-white/10 pb-3">
        <div>
          <h3 className="font-sans font-bold text-zinc-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            Caption Timeline Editor
          </h3>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider mt-0.5">
            Sync, refine, and tweak Hinglish segments
          </p>
        </div>

        {/* Sync / Sort action tools */}
        <div className="flex items-center gap-2">
          <button
            onClick={sortSegments}
            className="text-xs hover:text-white text-zinc-350 py-1.5 px-2.5 rounded-lg bg-[#1A1A1A] border border-white/10 hover:bg-[#252525] transition cursor-pointer"
            title="Sort captions by sequence"
          >
            Sort Sequence
          </button>
          <button
            onClick={addSegment}
            className="text-xs font-semibold bg-amber-500 text-black py-1.5 px-3 rounded-lg flex items-center gap-1.5 shadow-sm hover:bg-amber-400 transition cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Add Block
          </button>
        </div>
      </div>

      {/* Bulk Translators tools */}
      <div className="bg-[#0A0A0A]/60 p-3 rounded-xl border border-white/15 flex flex-col md:flex-row gap-3 justify-between items-center text-xs">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-emerald-400" />
          <span className="font-sans text-zinc-300">
            Convert existing captions into <strong>Hinglish AI Flavor</strong>:
          </span>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedStyle}
            onChange={(e) => setSelectedStyle(e.target.value as any)}
            className="bg-[#1A1A1A] border border-white/10 rounded-lg px-2.5 py-1 text-xs font-semibold text-zinc-100 focus:outline-none focus:border-amber-500/40 cursor-pointer"
          >
            <option value="urban">Creator Mixed (Urban)</option>
            <option value="tapori">Casual Slang (Tapori)</option>
            <option value="sanskari">Polite Pure (Sanskari)</option>
          </select>
          <button
            onClick={() => onBulkTranslate(selectedStyle)}
            disabled={isLoading || segments.length === 0}
            className="bg-emerald-600 text-black px-3 py-1 rounded-lg text-xs font-bold hover:bg-emerald-500 hover:shadow-md active:scale-95 transition disabled:opacity-50 disabled:pointer-events-none flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
            AI Convert
          </button>
        </div>
      </div>

      {/* Scrollable Subtitles Table List */}
      <div className="flex flex-col gap-2 overflow-y-auto max-h-[380px] pr-1.5 scrollbar-thin scrollbar-thumb-zinc-800">
        {segments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl bg-[#0A0A0A]/20 border border-white/10 border-dashed">
            <Clock className="w-8 h-8 text-zinc-600 mb-2 animate-pulse" />
            <span className="text-zinc-500 text-xs font-sans">No captions generated or active yet.</span>
            <span className="text-zinc-600 text-[10px] uppercase font-mono mt-1">Record audio or load a sample above to start</span>
          </div>
        ) : (
          segments.map((seg, index) => {
            const isWordActive = currentTime >= seg.start && currentTime <= seg.end;
            return (
              <div
                key={seg.id}
                className={`p-3 rounded-xl border flex flex-col gap-2.5 transition duration-200 ${
                  isWordActive
                    ? "bg-amber-500/5 border-amber-500/30"
                    : "bg-[#0A0A0A] border-white/10 hover:bg-[#151515] hover:border-white/15"
                }`}
              >
                {/* Row Header Indicator & Timing Actions */}
                <div className="flex flex-wrap items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#1A1A1A] text-zinc-300 font-mono px-2 py-0.5 rounded text-[11px] font-bold border border-white/5">
                      #{index + 1}
                    </span>
                    <button
                      onClick={() => onJumpToTime(seg.start)}
                      className="text-[11px] font-mono text-gray-400 hover:text-amber-505 flex items-center gap-1 transition cursor-pointer"
                      title="Jump player timeline to this caption block"
                    >
                      Jump to start
                    </button>
                  </div>

                  {/* Delete Block */}
                  <button
                    onClick={() => deleteSegment(seg.id)}
                    className="text-zinc-600 hover:text-red-400 p-1 rounded-md hover:bg-neutral-800 transition active:scale-95 cursor-pointer"
                    title="Remove subtitle segment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtitle Input Text Area */}
                <input
                  type="text"
                  value={seg.text}
                  onChange={(e) => updateSegmentField(seg.id, "text", e.target.value)}
                  placeholder="Enter Hinglish captions..."
                  className="w-full bg-[#1A1A1A] border border-white/10 text-zinc-100 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500/40"
                />

                {/* Granular Timers Grid */}
                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#1F1F1F]">
                  {/* Start time tool */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Start Time</span>
                    <div className="flex items-center bg-[#1D1D1D] border border-white/5 rounded-lg p-1 gap-1">
                      <button
                        onClick={() => adjustTime(seg.id, "start", -0.1)}
                        className="text-[11px] font-bold text-zinc-300 hover:bg-white/5 px-1 rounded transition select-none"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        step="0.1"
                        value={seg.start}
                        onChange={(e) => updateSegmentField(seg.id, "start", e.target.value)}
                        className="w-full text-center font-mono text-xs text-zinc-200 bg-transparent border-0 focus:outline-none"
                      />
                      <button
                        onClick={() => adjustTime(seg.id, "start", 0.1)}
                        className="text-[11px] font-bold text-zinc-300 hover:bg-white/5 px-1 rounded transition select-none"
                      >
                        +
                      </button>
                      <button
                        onClick={() => grabCurrentTime(seg.id, "start")}
                        className="p-1 text-zinc-400 hover:text-amber-500 hover:bg-white/5 rounded transition cursor-pointer"
                        title="Lock start to player time"
                      >
                        <Clock className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* End time tool */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">End Time</span>
                    <div className="flex items-center bg-[#1D1D1D] border border-white/5 rounded-lg p-1 gap-1">
                      <button
                        onClick={() => adjustTime(seg.id, "end", -0.1)}
                        className="text-[11px] font-bold text-zinc-300 hover:bg-white/5 px-1 rounded transition select-none"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        step="0.1"
                        value={seg.end}
                        onChange={(e) => updateSegmentField(seg.id, "end", e.target.value)}
                        className="w-full text-center font-mono text-xs text-zinc-200 bg-transparent border-0 focus:outline-none"
                      />
                      <button
                        onClick={() => adjustTime(seg.id, "end", 0.1)}
                        className="text-[11px] font-bold text-zinc-300 hover:bg-white/5 px-1 rounded transition select-none"
                      >
                        +
                      </button>
                      <button
                        onClick={() => grabCurrentTime(seg.id, "end")}
                        className="p-1 text-zinc-400 hover:text-amber-500 hover:bg-white/5 rounded transition cursor-pointer"
                        title="Lock end to player time"
                      >
                        <Clock className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
