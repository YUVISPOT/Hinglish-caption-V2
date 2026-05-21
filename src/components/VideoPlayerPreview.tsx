import React, { useRef, useEffect, useState } from "react";
import { Play, Pause, Volume2, VolumeX, RotateCcw, Upload, FileVideo } from "lucide-react";
import { CaptionSegment, CaptionStyle } from "../types";

interface VideoPlayerPreviewProps {
  videoUrl: string;
  currentTime: number;
  setCurrentTime: (time: number) => void;
  segments: CaptionSegment[];
  captionStyle: CaptionStyle;
}

export default function VideoPlayerPreview({
  videoUrl,
  currentTime,
  setCurrentTime,
  segments,
  captionStyle,
}: VideoPlayerPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<number>(9 / 16);

  // Sync internal video element playing state with component state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  }, [isPlaying]);

  // Handle source URL change
  useEffect(() => {
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
    setAspectRatio(9 / 16); // reset default format
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, [videoUrl]);

  // Read video dimensions to compute actual aspect ratio
  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const target = e.currentTarget;
    if (target.videoWidth && target.videoHeight) {
      setAspectRatio(target.videoWidth / target.videoHeight);
    }
  };

  // Monitor video progress & time updates
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    setProgress((video.currentTime / (video.duration || 1)) * 100);
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
  };

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const restartVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      setCurrentTime(0);
      setProgress(0);
      if (!isPlaying) {
        setIsPlaying(true);
      }
    }
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const targetTime = percentage * video.duration;

    video.currentTime = targetTime;
    setCurrentTime(targetTime);
    setProgress(percentage * 100);
  };

  // Extract the active caption segment for the current time
  const activeSegment = segments.find(
    (s) => currentTime >= s.start && currentTime <= s.end
  );

  // Compute Word-level timestamps for bouncing dynamic text
  const renderInteractiveCaption = () => {
    if (!activeSegment) return null;

    const words = activeSegment.text.split(" ");
    if (words.length === 0) return null;

    // Single-word layout highlights the word spoken matching current progress
    if (captionStyle.layoutType === "single-word") {
      const segmentDuration = activeSegment.end - activeSegment.start;
      const wordDuration = Math.max(0.1, segmentDuration / words.length);
      const elapsed = currentTime - activeSegment.start;
      const activeWordIndex = Math.floor(elapsed / wordDuration);

      return (
        <div className="flex flex-wrap justify-center items-center gap-x-2 gap-y-1 px-4 leading-normal text-center">
          {words.map((word, idx) => {
            const isActive = idx === Math.min(activeWordIndex, words.length - 1);
            
            // Resolve effect style parameters
            const wordStyle = (() => {
              const baseColor = isActive ? captionStyle.highlightColor : captionStyle.textColor;
              const effect = captionStyle.textEffect || "bounce";
              
              let color = baseColor;
              let transform = "scale(1)";
              let opacity = 1;
              let textShadow = undefined;
              let transition = "all 0.12s cubic-bezier(0.175, 0.885, 0.32, 1.25)";
              
              if (effect === "bounce") {
                if (isActive) {
                  transform = "scale(1.2) rotate(-1.5deg)";
                }
              } else if (effect === "scale-up") {
                if (isActive) {
                  transform = "scale(1.35)";
                  transition = "all 0.08s ease-out";
                }
              } else if (effect === "karaoke") {
                color = isActive ? captionStyle.highlightColor : captionStyle.textColor;
                opacity = isActive ? 1 : 0.35;
                transition = "opacity 0.1s ease, color 0.15s ease";
              } else if (effect === "glow") {
                if (isActive) {
                  transform = "scale(1.12)";
                  textShadow = `0 0 10px ${captionStyle.highlightColor}, 0 0 18px ${captionStyle.highlightColor}`;
                }
              } else if (effect === "zoom-in-fade") {
                if (isActive) {
                  transform = "scale(1.18) translateY(-2px)";
                  opacity = 1;
                } else {
                  transform = "scale(0.95)";
                  opacity = 0.75;
                }
                transition = "all 0.15s ease-out";
              }
              
              return {
                color,
                fontSize: isActive
                  ? `${captionStyle.fontSize + 4}px`
                  : `${captionStyle.fontSize}px`,
                transform,
                opacity,
                textShadow,
                textTransform: captionStyle.uppercase ? "uppercase" as const : "none" as const,
                transition,
              };
            })();

            return (
              <span
                key={idx}
                style={wordStyle}
                className={`font-semibold inline-block select-none ${
                  isActive && captionStyle.textEffect === "bounce" ? "animate-bounce" : ""
                } ${getStyleClass()}`}
              >
                {word}
              </span>
            );
          })}
        </div>
      );
    }

    // Full subtitle phrase layout with precise active-word highlight
    const segmentDuration = activeSegment.end - activeSegment.start;
    const wordDuration = Math.max(0.1, segmentDuration / words.length);
    const elapsed = currentTime - activeSegment.start;
    const activeWordIndex = Math.max(0, Math.min(Math.floor(elapsed / wordDuration), words.length - 1));

    return (
      <div className="flex flex-wrap justify-center items-center gap-x-1.5 gap-y-1 px-4 text-center leading-normal">
        {words.map((word, idx) => {
          const isActive = idx === activeWordIndex;
          
          // Resolve effect style parameters
          const wordStyle = (() => {
            const baseColor = isActive ? captionStyle.highlightColor : captionStyle.textColor;
            const effect = captionStyle.textEffect || "bounce";
            
            let color = baseColor;
            let transform = "scale(1)";
            let opacity = 1;
            let textShadow = undefined;
            let transition = "all 0.12s cubic-bezier(0.175, 0.885, 0.32, 1.25)";
            
            if (effect === "bounce") {
              if (isActive) {
                transform = "scale(1.18) rotate(-1deg)";
              }
            } else if (effect === "scale-up") {
              if (isActive) {
                transform = "scale(1.32)";
                transition = "all 0.08s ease-out";
              }
            } else if (effect === "karaoke") {
              color = isActive ? captionStyle.highlightColor : captionStyle.textColor;
              opacity = isActive ? 1 : 0.35;
              transition = "opacity 0.12s ease, color 0.12s ease";
            } else if (effect === "glow") {
              if (isActive) {
                transform = "scale(1.1)";
                textShadow = `0 0 10px ${captionStyle.highlightColor}, 0 0 18px ${captionStyle.highlightColor}`;
              }
            } else if (effect === "zoom-in-fade") {
              if (isActive) {
                transform = "scale(1.12) translateY(-2px)";
                opacity = 1;
              } else {
                transform = "scale(0.95)";
                opacity = 0.75;
              }
              transition = "all 0.15s ease-out";
            }
            
            return {
              color,
              transform,
              opacity,
              textShadow,
              textTransform: captionStyle.uppercase ? "uppercase" as const : "none" as const,
              fontWeight: isActive ? "800" : "600",
              transition,
            };
          })();

          return (
            <span
              key={idx}
              style={wordStyle}
              className={`inline-block select-none ${getStyleClass()}`}
            >
              {word}
            </span>
          );
        })}
      </div>
    );
  };

  // Build Tailwind style modifiers based on background styling configs
  const getStyleClass = () => {
    switch (captionStyle.backgroundStyle) {
      case "outline":
        return "[text-shadow:-2px_-2px_0_#000,2px_-2px_0_#000,-2px_2px_0_#000,2px_2px_0_#000,0px_2px_4px_rgba(0,0,0,0.8)]";
      case "shadow":
        return "[text-shadow:3px_3px_5px_rgba(0,0,0,0.9)]";
      case "neon":
        return "drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]";
      default:
        return "";
    }
  };

  // Map font enums to real CSS classes
  const getFontClass = () => {
    switch (captionStyle.fontFamily) {
      case "grotesk":
        return "font-sans tracking-tight";
      case "mono":
        return "font-mono";
      case "retro":
        return "font-serif tracking-normal leading-relaxed italic";
      case "heavy":
        return "font-black tracking-tighter uppercase";
      default:
        return "font-sans font-medium";
    }
  };

  return (
    <div className="flex flex-col items-center w-full animate-fadeIn">
      {/* Short Form Responsive SmartFrame */}
      <div
        id="phone-frame"
        ref={containerRef}
        style={{ aspectRatio: aspectRatio }}
        className="relative flex flex-col justify-between overflow-hidden bg-zinc-950 rounded-3xl border border-zinc-800 shadow-2xl w-full max-w-[340px] md:max-w-[420px]"
      >
        {/* Notch / Speaker Bar */}
        <div className="absolute top-2 left-1/2 z-30 w-32 h-5 rounded-full bg-black -translate-x-1/2 flex items-center justify-center">
          <div className="w-10 h-1 rounded-full bg-zinc-800"></div>
        </div>

        {/* The HTML5 Video Element */}
        <video
          id="preview-video-element"
          ref={videoRef}
          src={videoUrl}
          loop={false}
          className="absolute inset-0 w-full h-full object-contain bg-zinc-950 z-0"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
          onClick={togglePlay}
          playsInline
        />

        {/* Video Mask Overlay when Not Playing */}
        {!isPlaying && (
          <div className="absolute inset-0 bg-neutral-900/30 backdrop-blur-[1px] flex items-center justify-center z-10 transition-all pointer-events-none">
            <div className="w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 flex items-center justify-center shadow-lg transform transition active:scale-95 pointer-events-auto cursor-pointer" onClick={togglePlay}>
              <Play className="w-8 h-8 text-white fill-white translate-x-0.5" />
            </div>
          </div>
        )}

        {/* Dynamic Captions Kinetic Center */}
        <div
          id="kinetic-caption-overlay"
          className="absolute inset-x-2 bottom-20 z-20 pointer-events-none flex items-center justify-center select-none"
        >
          {activeSegment ? (
            <div
              className={`px-4 py-2.5 rounded-lg text-center transition-all duration-150 ${getFontClass()}`}
              style={{
                fontSize: `${captionStyle.fontSize}px`,
                backgroundColor:
                  captionStyle.backgroundStyle === "box"
                    ? captionStyle.backgroundColor
                    : "transparent",
              }}
            >
              {renderInteractiveCaption()}
            </div>
          ) : (
            <div className="text-zinc-500 text-xs italic font-mono uppercase tracking-widest bg-black/80 px-3 py-1 rounded backdrop-blur-sm border border-white/10">
              No Subtitle
            </div>
          )}
        </div>

        {/* Side Actions (Like, Comment, Creator badge to make it feel authentic!) */}
        <div className="absolute right-3 bottom-24 z-20 flex flex-col gap-4 text-white items-center pointer-events-none">
          <div className="flex flex-col items-center">
            <span className="w-10 h-10 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center font-bold text-xs shadow-md">HC</span>
            <span className="text-[10px] mt-0.5 text-zinc-300 font-medium">Host</span>
          </div>
        </div>

        {/* Header Ribbon */}
        <div className="absolute top-10 left-4 z-20 flex items-center gap-2 pointer-events-none bg-black/40 backdrop-blur-md py-1 px-3 rounded-full border border-white/10">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-[10px] text-zinc-100 font-semibold font-mono uppercase tracking-wider">Hinglish Live</span>
        </div>

        {/* Media Controls Footer Container */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col gap-2">
          {/* Timeline Micro-Draggger */}
          <div
            id="drag-timeline-progress"
            className="w-full h-1.5 bg-white/20 rounded-full cursor-pointer relative overflow-hidden transition-all group hover:h-2"
            onClick={handleProgressBarClick}
          >
            <div
              className="absolute left-0 top-0 h-full bg-amber-500 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center justify-between text-white text-xs">
            <div className="flex items-center gap-3">
              <button
                id="btn-play-preview"
                onClick={togglePlay}
                className="hover:text-amber-400 p-1 rounded-full hover:bg-white/10 transition active:scale-90 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              </button>
              <button
                id="btn-restart-preview"
                onClick={restartVideo}
                className="hover:text-amber-400 p-1 rounded-full hover:bg-white/10 transition active:scale-90 cursor-pointer"
                title="Restart"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                id="btn-mute-preview"
                onClick={toggleMute}
                className="hover:text-amber-400 p-1 rounded-full hover:bg-white/10 transition active:scale-90 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
            
            {/* Timestamp */}
            <span className="font-mono text-[11px] text-zinc-300">
              {currentTime.toFixed(2)}s
            </span>
          </div>
        </div>
      </div>
      
      {/* Subtle Hint */}
      <span className="text-[11px] text-zinc-500 mt-2 font-mono flex items-center gap-1">
        <FileVideo className="w-3.5 h-3.5" />
        Video overlays rendering in real time
      </span>
    </div>
  );
}
