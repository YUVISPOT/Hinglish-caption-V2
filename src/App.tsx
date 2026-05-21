import React, { useState, useEffect } from "react";
import { Sparkles, Languages, Cpu, Download, Copy, Check, FileCode, Play, Volume2, HelpCircle, HardDriveDownload, Video, Loader2 } from "lucide-react";
import VideoPlayerPreview from "./components/VideoPlayerPreview";
import CaptionStylePanel from "./components/CaptionStylePanel";
import SubtitleList from "./components/SubtitleList";
import AudioRecorder from "./components/AudioRecorder";
import SocialGenerator from "./components/SocialGenerator";
import VideoExporterModal from "./components/VideoExporterModal";
import { CaptionSegment, CaptionStyle, SocialPost } from "./types";

const PRESET_SAMPLES = [
  {
    id: "travel",
    name: "Travel Vlog Sample 🚗",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-car-driving-on-a-bridge-at-night-42171-large.mp4",
    segments: [
      { id: "1", start: 0.0, end: 2.8, text: "Arrey bawa! Finally hum log nikal chuke hain road trip par!" },
      { id: "2", start: 3.0, end: 6.2, text: "Ye haseen shaam, smooth highway aur doston ka sath... kya combination hai!" },
      { id: "3", start: 6.4, end: 9.5, text: "Raste ka khaana bhi ekdum kadak tha, dil khush ho gaya sach mein." },
      { id: "4", start: 9.7, end: 12.5, text: "Agle stop par mast reels banayenge, tab tak stay tuned!" }
    ],
    social: {
      hooks: ["Mumbai to Pune Road Trip Scene! 🌉", "Best highway dhaba spot revealed?"],
      summary: "An enthusiastic road trip vlog segment sharing highway scenes, local food highlights, and travel anticipation with friends.",
      description: "Arrey bawa! Road trip vibes are officially ON! 🚗✨ High speed, amazing tracks, and doston ka sath makes this evening absolutely epic.\n\nRoad trip scenes are incomplete without kadak highway food, and our dinner spot did not disappoint. 🍛🔥\n\nDrop your favorite road trip destinations in the comments! 👇",
      hashtags: ["#roadtrip", "#taporivibes", "#vloglife", "#exploreindia", "#highwaydhaba"]
    }
  },
  {
    id: "motivation",
    name: "Daily Motivation 🏞️",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4",
    segments: [
      { id: "1", start: 0.0, end: 3.2, text: "Namaste priya mitra. Swabhiman aur dhridhta hi safalta ke mukhya sutra hain." },
      { id: "2", start: 3.5, end: 6.8, text: "Yadi aap swayam par vishwas rakhte hain, to koi bhi shikhar asambhav nahi." },
      { id: "3", start: 7.1, end: 10.5, text: "Pratidin thode lagatar prayas hi aapko aapke lakshya ke sameep late hain." },
      { id: "4", start: 10.7, end: 13.5, text: "Aasha karta hoon aapka aaj ka din mangalmay aur urjawan ho." }
    ],
    social: {
      hooks: ["Dhridhta aur Swabhiman ki shakti! 🙏", "The true path of peaceful discipline."],
      summary: "A soothing, motivational segment reflecting on self-belief, daily consistent effort, success formulas, and wishing well to the viewer.",
      description: "Namaste priya mitra! 🌸 Reflecting today on the core values that shape our journey: self-belief, persistence, and continuous focus.\n\nSmall daily choices compound into massive landmarks. No peak is too high if you walk with dedication. 🏔️✨\n\nWishing you a joyful, productive, and energizing day ahead! 🙏",
      hashtags: ["#prerna", "#motivationdaily", "#positivevibes", "#disciplined", "#mindsets"]
    }
  }
];

export default function App() {
  const [videoUrl, setVideoUrl] = useState<string>(PRESET_SAMPLES[0].videoUrl);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [segments, setSegments] = useState<CaptionSegment[]>(PRESET_SAMPLES[0].segments);
  const [socialPost, setSocialPost] = useState<SocialPost | null>(PRESET_SAMPLES[0].social);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [isSocialLoading, setIsSocialLoading] = useState<boolean>(false);
  const [isExportModelOpen, setIsExportModelOpen] = useState<boolean>(false);
  const [originalSegments, setOriginalSegments] = useState<CaptionSegment[] | null>(null);
  const [isEmojiLoading, setIsEmojiLoading] = useState<boolean>(false);

  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>({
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

  // Local Storage syncing of custom caption segments
  useEffect(() => {
    const cached = localStorage.getItem("hinglish_segments");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSegments(parsed);
        }
      } catch (err) {
        console.error("Local storage parsing failed", err);
      }
    }
  }, []);

  useEffect(() => {
    if (segments.length > 0) {
      localStorage.setItem("hinglish_segments", JSON.stringify(segments));
    }
  }, [segments]);

  // Handle AI Auto-Emotion Emojis Toggle
  useEffect(() => {
    let active = true;

    const handleEmojiToggle = async () => {
      if (captionStyle.autoEmoji) {
        if (segments.length === 0) return;
        
        // Prevent infinite loop if emojis are already added
        if (originalSegments) return;

        // Cache the original clean text segments
        setOriginalSegments(segments);
        setIsEmojiLoading(true);

        try {
          const response = await fetch("/api/add-emojis", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ segments }),
          });
          if (response.ok && active) {
            const data = await response.json();
            if (data.segments && Array.isArray(data.segments)) {
              setSegments(data.segments);
            }
          }
        } catch (err) {
          console.error("Failed to fetch AI emotion emojis:", err);
        } finally {
          if (active) {
            setIsEmojiLoading(false);
          }
        }
      } else {
        // If toggling OFF, restore standard captions
        if (originalSegments) {
          setSegments(originalSegments);
          setOriginalSegments(null);
        }
      }
    };

    handleEmojiToggle();

    return () => {
      active = false;
    };
  }, [captionStyle.autoEmoji]);

  // Load a Preconfigured Preset Scenario
  const handleLoadSample = (sample: typeof PRESET_SAMPLES[0]) => {
    setOriginalSegments(null);
    setCaptionStyle(prev => ({ ...prev, autoEmoji: false }));
    setVideoUrl(sample.videoUrl);
    setSegments(sample.segments);
    setSocialPost(sample.social);
    setCurrentTime(0);
  };

  // Set precise jump timestamp for player
  const handleJumpToTime = (time: number) => {
    const video = document.getElementById("preview-video-element") as HTMLVideoElement;
    if (video) {
      video.currentTime = time;
      setCurrentTime(time);
    }
  };

  // Convert English segments array to Hinglish equivalents in block
  const handleBulkTranslate = async (style: "urban" | "tapori" | "sanskari") => {
    if (segments.length === 0) return;
    setIsTranslating(true);
    try {
      const response = await fetch("/api/translate-subtitle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segments,
          style,
        }),
      });

      if (!response.ok) {
        throw new Error("Translation failed on backend");
      }

      const data = await response.json();
      if (data.segments && data.segments.length > 0) {
        setSegments(data.segments);
        // Clear old copywriting as translations changed
        setSocialPost(null);
      }
    } catch (err: any) {
      alert(err.message || "Failed to make subtitle translations.");
    } finally {
      setIsTranslating(false);
    }
  };

  // Trigger Gemini AI social post copies composer
  const handleGenerateSocialPost = async () => {
    if (segments.length === 0) return;
    setIsSocialLoading(true);
    try {
      const response = await fetch("/api/generate-social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segments,
        }),
      });

      if (!response.ok) {
        throw new Error("Social generation failed");
      }

      const parsed = await response.json();
      setSocialPost(parsed);
    } catch (err: any) {
      alert(err.message || "Could not generate social copy");
    } finally {
      setIsSocialLoading(false);
    }
  };

  // Receive newly transcribed content from file / mic uploads
  const handleTranscribeComplete = (newSegments: CaptionSegment[], mediaBlobUrl?: string) => {
    setOriginalSegments(null);
    setCaptionStyle(prev => ({ ...prev, autoEmoji: false }));
    setSegments(newSegments);
    setSocialPost(null); // Reset social copies for new content
    if (mediaBlobUrl) {
      setVideoUrl(mediaBlobUrl);
    }
    setCurrentTime(0);
  };

  // Download standard subtitle SRT file helper
  const handleDownloadSRT = () => {
    const formatTime = (secs: number) => {
      const pad = (num: number, size: number) => ('000' + num).slice(-size);
      const hours = Math.floor(secs / 3600);
      const minutes = Math.floor((secs % 3600) / 60);
      const seconds = Math.floor(secs % 60);
      const milliseconds = Math.round((secs - Math.floor(secs)) * 1000);
      return `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(seconds, 2)},${pad(milliseconds, 3)}`;
    };

    let srtText = "";
    segments.forEach((seg, i) => {
      srtText += `${i + 1}\n`;
      srtText += `${formatTime(seg.start)} --> ${formatTime(seg.end)}\n`;
      srtText += `${seg.text}\n\n`;
    });

    const blob = new Blob([srtText], { type: "text/srt" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hinglish_captions.srt";
    link.click();
    URL.revokeObjectURL(url);
    triggerCopiedToast("SRT File Downloaded");
  };

  // Download standard subtitle VTT file helper
  const handleDownloadVTT = () => {
    const formatTime = (secs: number) => {
      const pad = (num: number, size: number) => ('000' + num).slice(-size);
      const hours = Math.floor(secs / 3600);
      const minutes = Math.floor((secs % 3600) / 60);
      const seconds = Math.floor(secs % 60);
      const milliseconds = Math.round((secs - Math.floor(secs)) * 1000);
      return `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(seconds, 2)}.${pad(milliseconds, 3)}`;
    };

    let vttText = "WEBVTT\n\n";
    segments.forEach((seg, i) => {
      vttText += `${i + 1}\n`;
      vttText += `${formatTime(seg.start)} --> ${formatTime(seg.end)}\n`;
      vttText += `${seg.text}\n\n`;
    });

    const blob = new Blob([vttText], { type: "text/vtt" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hinglish_captions.vtt";
    link.click();
    URL.revokeObjectURL(url);
    triggerCopiedToast("VTT File Downloaded");
  };

  const copyPlainScript = () => {
    const text = segments.map((s) => s.text).join(" ");
    navigator.clipboard.writeText(text);
    triggerCopiedToast("Script copied to clipboard!");
  };

  const triggerCopiedToast = (msg: string) => {
    setCopiedNotification(msg);
    setTimeout(() => setCopiedNotification(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-200 font-sans flex flex-col justify-between selection:bg-amber-500 selection:text-black">
      
      {/* Upper Navigation Header bar */}
      <nav id="navbar-main" className="h-16 border-b border-white/10 flex items-center justify-between px-4 sm:px-6 bg-[#0F0F0F] sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-bold text-black font-sans">H</div>
            <span className="text-lg font-medium tracking-tight font-serif italic text-white flex items-baseline gap-2">
              HinglishCaptions Pro
              <span className="bg-amber-500/10 text-amber-500 font-mono text-[9px] px-1.5 py-0.5 rounded border border-amber-500/20 uppercase font-semibold not-italic">
                v3.5 Flash
              </span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-[11px] text-gray-400 font-semibold tracking-wider uppercase font-mono">
            <span className="text-white border-b-2 border-amber-500 py-4 cursor-pointer">Editor</span>
            <span className="hover:text-amber-500 transition-colors cursor-pointer">Presets</span>
            <span className="hover:text-amber-500 transition-colors cursor-pointer">Dictionary</span>
            <span className="hover:text-amber-500 transition-colors cursor-pointer">Batch Process</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsExportModelOpen(true)}
              disabled={segments.length === 0}
              className="bg-white text-black px-4 py-1.5 rounded-full text-xs font-semibold hover:bg-amber-500 hover:text-black transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5"
            >
              <Video className="w-3.5 h-3.5" />
              Export Video
            </button>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span className="text-[10px] font-mono text-zinc-400 hidden sm:inline">Engine Active</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Portrait Reel player & Style presets controls placed Side-by-Side (lg:span-8) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Side-by-Side Visual Studio Panel */}
          <div className="bg-[#0F0F0F] rounded-3xl border border-white/10 p-5 flex flex-col md:flex-row gap-6 items-center md:items-start justify-center">
            
            {/* Video Player on the Left */}
            <div className="w-full sm:w-[340px] shrink-0 flex flex-col items-center">
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-widest block mb-2.5 font-bold self-start pl-1 flex items-center gap-1.5">
                <Play className="w-3 h-3 text-amber-500 fill-current" />
                Vocal Playback Monitor
              </span>
              <VideoPlayerPreview
                videoUrl={videoUrl}
                currentTime={currentTime}
                setCurrentTime={setCurrentTime}
                segments={segments}
                captionStyle={captionStyle}
              />
            </div>

            {/* Typography & Text Effects Panel on the Right */}
            <div className="flex-1 w-full min-w-[280px]">
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-widest block mb-2.5 font-bold pl-1 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-500 fill-current" />
                Text Effects & Styles Settings
              </span>
              <CaptionStylePanel
                captionStyle={captionStyle}
                setCaptionStyle={setCaptionStyle}
              />
            </div>
          </div>

          {/* Audio recorder mic & drag-and-drop suit */}
          <AudioRecorder
            onTranscribeComplete={handleTranscribeComplete}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />

          {/* Social media copywriting and description text builder */}
          <SocialGenerator
            socialPost={socialPost}
            onGenerateSocialPost={handleGenerateSocialPost}
            isLoading={isSocialLoading}
            hasSegments={segments.length > 0}
          />
        </div>

        {/* RIGHT COLUMN: Demo clips & Scrollable subtitle list sequence editor (lg:span-4) */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
          
          {/* Scenario quick loader */}
          <div className="bg-[#0F0F0F] rounded-2xl border border-white/10 p-4">
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block mb-2.5">
              🚀 Try Instant Demos (With Stocks vertical loops)
            </span>
            <div className="flex flex-col gap-2">
              {PRESET_SAMPLES.map((sample) => {
                const isActive = videoUrl === sample.videoUrl;
                return (
                  <button
                    key={sample.id}
                    onClick={() => handleLoadSample(sample)}
                    className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold text-left transition ${
                      isActive
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        : "bg-[#1A1A1A] text-zinc-400 border-white/10 hover:bg-[#252525] hover:text-zinc-200"
                    } cursor-pointer`}
                  >
                    {sample.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subtitle timeline segment list manager */}
          {isEmojiLoading && (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold animate-pulse mb-0.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
              <span>AI is analyzing speech sentiment & attaching matching emojis...</span>
            </div>
          )}
          <SubtitleList
            segments={segments}
            setSegments={setSegments}
            currentTime={currentTime}
            onJumpToTime={handleJumpToTime}
            isLoading={isTranslating}
            onBulkTranslate={handleBulkTranslate}
          />

          {/* Export suite panel */}
          {segments.length > 0 && (
            <div className="bg-[#0F0F0F] rounded-2xl border border-white/10 p-5 flex flex-col gap-4">
              <div className="border-b border-white/10 pb-2.5">
                <h4 className="font-sans font-bold text-zinc-100">Export & Download Subtitles</h4>
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mt-0.5">
                  Save localized subtitle tracks for Adobe Premiere, CapCut, or YouTube uploads
                </p>
              </div>

              {/* Primary Video Export Accent Button */}
              <button
                onClick={() => setIsExportModelOpen(true)}
                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition active:scale-[0.98] shadow-md cursor-pointer"
              >
                <Video className="w-4 h-4 fill-current text-black" />
                Compile & Export Styled Video (Burn Subtitles)
              </button>

              <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-white/5">
                <button
                  onClick={handleDownloadSRT}
                  className="py-2 px-1 bg-[#111111] border border-white/10 hover:border-amber-500/30 hover:bg-neutral-900 text-zinc-300 text-[10px] sm:text-xs font-semibold rounded-xl flex flex-col items-center justify-center gap-1 transition cursor-pointer"
                  title="Downloader SRT"
                >
                  <Download className="w-3.5 h-3.5 text-amber-500" />
                  SRT Sub
                </button>
                <button
                  onClick={handleDownloadVTT}
                  className="py-2 px-1 bg-[#111111] border border-white/10 hover:border-amber-500/30 hover:bg-neutral-900 text-zinc-300 text-[10px] sm:text-xs font-semibold rounded-xl flex flex-col items-center justify-center gap-1 transition cursor-pointer"
                  title="Downloader VTT"
                >
                  <FileCode className="w-3.5 h-3.5 text-amber-500" />
                  VTT Track
                </button>
                <button
                  onClick={copyPlainScript}
                  className="py-2 px-1 bg-[#111111] border border-white/10 hover:border-amber-500/30 hover:bg-neutral-900 text-zinc-300 text-[10px] sm:text-xs font-semibold rounded-xl flex flex-col items-center justify-center gap-1 transition cursor-pointer"
                  title="Copy Text Scripts"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-500" />
                  Plain Script
                </button>
              </div>
            </div>
          )}
        </div>

      </main>

      {/* Exporter modal overlay */}
      <VideoExporterModal
        isOpen={isExportModelOpen}
        onClose={() => setIsExportModelOpen(false)}
        videoUrl={videoUrl}
        segments={segments}
        captionStyle={captionStyle}
      />

      {/* Floating Action Notifications */}
      {copiedNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-black font-bold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs border border-amber-300 animate-slideUp">
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{copiedNotification}</span>
        </div>
      )}

      {/* Minimal Footer bar */}
      <footer className="border-t border-white/10 py-5 bg-[#0F0F0F] text-center text-[11px] font-mono text-zinc-600 uppercase tracking-widest mt-12">
        <span>© 2026 Hinglish Captions Suite • Supported in sandboxed containers</span>
      </footer>
    </div>
  );
}
