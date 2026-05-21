import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, UploadCloud, FileText, Sparkles, Volume2, AlertCircle, RefreshCw, FileCode } from "lucide-react";
import { CaptionSegment } from "../types";

interface AudioRecorderProps {
  onTranscribeComplete: (segments: CaptionSegment[], mediaBlobUrl?: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const SHREWD_LOADING_STEPS = [
  "Inhaling audio waves...",
  "Translating syntax to Hinglish vocabulary...",
  "Calibrating word-level clock timing...",
  "Polishing energetic slang tone...",
  "Readying your short-form vertical captions..."
];

export default function AudioRecorder({
  onTranscribeComplete,
  isLoading,
  setIsLoading,
}: AudioRecorderProps) {
  const [activeTab, setActiveTab] = useState<"mic" | "upload" | "srt" | "text">("upload");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [textToTranslate, setTextToTranslate] = useState("");
  const [srtContent, setSrtContent] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [compressionProgress, setCompressionProgress] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Rotate loading step messages for premium look
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStepIdx(0);
      interval = setInterval(() => {
        setLoadingStepIdx((prev) => (prev + 1) % SHREWD_LOADING_STEPS.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Handle Recording Timer
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const startRecording = async () => {
    setErrorMessage(null);
    audioChunksRef.current = [];
    try {
      // Check frame permissions
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const options = { mimeType: "audio/webm" };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (e) {
        // Fallback for Safari
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType });
        const mediaUrl = URL.createObjectURL(audioBlob);
        
        // Transcribe through API
        await transcribeBlob(audioBlob, recorder.mimeType, mediaUrl);
      };

      recorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error("Recording start failed:", err);
      setErrorMessage("Could not access microphone. Ensure permissions are allowed.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Stop all mic tracks
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
  };

  // Convert blob to base64 and hit the transcription endpoint
  const transcribeBlob = async (blob: Blob, mimeType: string, localMediaUrl: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const base64 = await convertBlobToBase64(blob);
      
      const response = await fetch("/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audio: base64,
          mimeType: mimeType,
          style: "urban",
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Server transcription failed");
      }

      const result = await response.json();
      if (result.segments && result.segments.length > 0) {
        onTranscribeComplete(result.segments, localMediaUrl);
      } else {
        setErrorMessage("Gemini worked but returned empty caption segments.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to transcribe audio.");
    } finally {
      setIsLoading(false);
    }
  };

  const convertBlobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(",")[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setErrorMessage(null);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await handleUploadedFile(file);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await handleUploadedFile(e.target.files[0]);
    }
  };

  const bufferToWav = (buffer: AudioBuffer): Blob => {
    const numOfChan = 1;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;
    const result = buffer.getChannelData(0);
    const bufferLength = result.length;
    const wavBuffer = new ArrayBuffer(44 + bufferLength * 2);
    const view = new DataView(wavBuffer);
    
    const writeString = (v: DataView, offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        v.setUint8(offset + i, str.charCodeAt(i));
      }
    };
    
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + bufferLength * 2, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numOfChan, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numOfChan * (bitDepth / 8), true);
    view.setUint16(32, numOfChan * (bitDepth / 8), true);
    view.setUint16(34, bitDepth, true);
    writeString(view, 36, 'data');
    view.setUint32(40, bufferLength * 2, true);
    
    let offset = 44;
    for (let i = 0; i < result.length; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, result[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    
    return new Blob([view], { type: 'audio/wav' });
  };

  const extractAndResampleAudio = async (file: File): Promise<Blob> => {
    setCompressionProgress("Reading media file...");
    const arrayBuffer = await file.arrayBuffer();
    
    setCompressionProgress("Initializing Web Audio decoder...");
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioCtx = new AudioContextClass();
    
    setCompressionProgress("Decoding audio track from container (CORS Safe)...");
    let originalBuffer: AudioBuffer;
    try {
      originalBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    } catch (err) {
      console.error("Audio decoding failed, attempting standard upload:", err);
      audioCtx.close();
      throw new Error("Unable to decode the media track. Ensure the video/audio file is not corrupted.");
    }
    
    const duration = originalBuffer.duration;
    let finalSampleRate = 16000;
    
    if (duration > 600) { // Over 10 mins
      finalSampleRate = 12000; // Use compact sample rate
    } else if (duration > 900) { // Over 15 mins
      finalSampleRate = 8000;
    }
    
    setCompressionProgress(`Resampling stream to ${finalSampleRate}Hz (reducing payload)...`);

    const offlineCtx = new OfflineAudioContext(
      1, // mono
      Math.floor(duration * finalSampleRate),
      finalSampleRate
    );
    
    const source = offlineCtx.createBufferSource();
    source.buffer = originalBuffer;
    source.connect(offlineCtx.destination);
    source.start();
    
    const resampledBuffer = await offlineCtx.startRendering();
    audioCtx.close();
    
    setCompressionProgress("Assembling optimized mono WAV stream...");
    return bufferToWav(resampledBuffer);
  };

  const handleUploadedFile = async (file: File) => {
    const validAudio = ["audio/mp3", "audio/mpeg", "audio/wav", "audio/ogg", "audio/webm", "audio/m4a", "audio/x-m4a"];
    const validVideo = ["video/mp4", "video/webm", "video/quicktime"];

    const isAudio = validAudio.includes(file.type) || file.name.endsWith(".mp3") || file.name.endsWith(".m4a") || file.name.endsWith(".wav");
    const isVideo = validVideo.includes(file.type) || file.name.endsWith(".mp4") || file.name.endsWith(".mov");

    if (!isAudio && !isVideo) {
      setErrorMessage("Please upload a supported audio (MP3/WAV/M4A) or video (MP4/WebM) file.");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setIsLoading(true);
    setErrorMessage(null);
    setCompressionProgress("Analyzing media headers...");

    try {
      let finalBlob: Blob = file;
      let finalMime = file.type || "audio/mp3";

      // Compress/downsample if it's a video file or any manual audio file that exceeds 10MB
      if (isVideo || file.size > 10 * 1024 * 1024) {
        setCompressionProgress("Extracting and compressing audio track...");
        finalBlob = await extractAndResampleAudio(file);
        finalMime = "audio/wav";
      }

      setCompressionProgress(null);
      await transcribeBlob(finalBlob, finalMime, localUrl);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to process audio track.");
      setCompressionProgress(null);
      setIsLoading(false);
    }
  };

  // Convert raw pasted paragraphs into sequential Hinglish blocks
  const handleTextTranslate = async () => {
    if (!textToTranslate.trim()) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/translate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToTranslate,
          style: "urban",
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Translation failed");
      }

      const result = await response.json();
      if (result.segments) {
        onTranscribeComplete(result.segments);
      } else {
        setErrorMessage("Empty translations response.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to translate pasted script.");
    } finally {
      setIsLoading(false);
    }
  };

  // Parse SRT pasted raw file content
  const handleSrtTranslate = async () => {
    if (!srtContent.trim()) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const parsedSegments = parseSRTToSegments(srtContent);
      if (parsedSegments.length === 0) {
        throw new Error("Invalid or unsupported SRT format. Ensure traditional SRT spacing.");
      }

      const response = await fetch("/api/translate-subtitle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segments: parsedSegments,
          style: "urban",
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Translation of SRT segments failed");
      }

      const result = await response.json();
      if (result.segments) {
        onTranscribeComplete(result.segments);
      } else {
        setErrorMessage("SRT translate returned blank values.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to translate SRT file content.");
    } finally {
      setIsLoading(false);
    }
  };

  // Standard regex to parse SRT subtitles safely
  const parseSRTToSegments = (srtText: string): CaptionSegment[] => {
    const regex = /(\d+)\r?\n(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})\r?\n([\s\S]*?)(?=\r?\n\r?\n\d|\r?\n\r?\n?$)/g;
    const parsed: CaptionSegment[] = [];
    let match;

    const timeToSecs = (timeStr: string) => {
      const parts = timeStr.replace(",", ".").split(":");
      const hours = parseFloat(parts[0]) || 0;
      const minutes = parseFloat(parts[1]) || 0;
      const seconds = parseFloat(parts[2]) || 0;
      return hours * 3600 + minutes * 60 + seconds;
    };

    while ((match = regex.exec(srtText)) !== null) {
      parsed.push({
        id: match[1],
        start: parseFloat(timeToSecs(match[2]).toFixed(2)),
        end: parseFloat(timeToSecs(match[3]).toFixed(2)),
        text: match[4].replace(/\r?\n/g, " ").trim(),
      });
    }

    return parsed;
  };

  return (
    <div className="bg-[#0F0F0F] rounded-2xl border border-white/10 p-5 flex flex-col gap-4">
      
      {/* Dynamic Header Setup */}
      <div className="border-b border-white/10 pb-3">
        <h3 className="font-sans font-bold text-zinc-100 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          AI Ingestion Suite
        </h3>
        <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider mt-0.5">
          Upload files or record to auto-generate subtitles
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#0A0A0A] p-1 rounded-xl border border-white/10">
        {[
          { id: "upload", label: "Media Upload", icon: UploadCloud },
          { id: "mic", label: "Mic Record", icon: Mic },
          { id: "srt", label: "Translate SRT", icon: FileCode },
          { id: "text", label: "Paste Script", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer select-none ${
                isSelected
                  ? "bg-[#1A1A1A] text-amber-500 border border-white/5 shadow"
                  : "text-gray-400 hover:text-zinc-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Loader wrapper displaying customized quirky logs */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 text-center rounded-2xl bg-[#0A0A0A] p-6 border border-white/10">
          <div className="relative mb-4 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin"></div>
            <Volume2 className="w-5 h-5 text-amber-500 absolute self-center animate-pulse" />
          </div>
          <span className="text-zinc-200 text-sm font-semibold mb-1">
            {compressionProgress || SHREWD_LOADING_STEPS[loadingStepIdx]}
          </span>
          <p className="text-gray-400 text-xs font-mono max-w-xs leading-normal">
            {compressionProgress 
              ? "Executing fully client-side offline audio extraction & WAV optimization..." 
              : "We are channeling Gemini 3.5 audio modality. Large files can take up to 30–60 seconds. Please stand by..."}
          </p>
        </div>
      ) : (
        <div id="tab-panels" className="min-h-[140px] flex flex-col justify-center">
          
          {/* TAB 1: Media File Upload Drag-and-Drop */}
          {activeTab === "upload" && (
            <div
              id="file-dropzone"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2.5 hover:bg-white/5 ${
                dragActive
                  ? "border-amber-500 bg-amber-500/5"
                  : "border-white/10 bg-black/20"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="audio/*,video/*"
              />
              <UploadCloud className="w-8 h-8 text-gray-500" />
              <div>
                <span className="text-xs font-bold text-zinc-350 block">
                  Drag and drop local Audio or Video file
                </span>
                <span className="text-[10px] text-gray-505 font-mono mt-1 block uppercase">
                  MP3, WAV, M4A, MP4, MOV (max 500MB, supports videos over 10 mins)
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: Live Mic Recording */}
          {activeTab === "mic" && (
            <div className="flex flex-col items-center justify-center p-6 gap-3 bg-[#0A0A0A]/40 rounded-2xl border border-white/10 border-dashed">
              <div className="flex justify-center items-center gap-4">
                {isRecording ? (
                  <button
                    onClick={stopRecording}
                    className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg transform hover:scale-105 active:scale-95 transition cursor-pointer"
                    title="Stop record"
                  >
                    <Square className="w-5 h-5 text-white fill-white" />
                  </button>
                ) : (
                  <button
                    onClick={startRecording}
                    className="w-14 h-14 rounded-full bg-amber-500 hover:bg-amber-400 flex items-center justify-center shadow-lg transform hover:scale-105 active:scale-95 transition cursor-pointer"
                    title="Start record"
                  >
                    <Mic className="w-6 h-6 text-black" />
                  </button>
                )}
              </div>

              <div className="text-center">
                <span className="text-xs font-bold text-zinc-300">
                  {isRecording ? "Listening to your voice..." : "Click mic to speak in Hindi or English"}
                </span>
                {isRecording && (
                  <span className="text-xs font-mono text-red-400 font-bold block mt-1 animate-pulse">
                    Recording: {recordingSeconds}s
                  </span>
                )}
                {!isRecording && (
                  <span className="text-[10px] text-gray-500 font-mono block mt-1 uppercase">
                    Speeches convert instantly into fully styled Hinglish timeline segments
                  </span>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Paste SRT File Content */}
          {activeTab === "srt" && (
            <div className="flex flex-col gap-2">
              <textarea
                value={srtContent}
                onChange={(e) => setSrtContent(e.target.value)}
                placeholder={`1\n00:00:01,000 --> 00:00:03,500\nWelcome guys! Today we are coding a mobile-vibe captions generator.\n\n2\n00:00:03,800 --> 00:00:06,900\nThis runs on Express and standard Google Gemini models.`}
                className="w-full h-[100px] bg-[#0A0A0A] border border-white/10 text-zinc-100 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500/40 font-mono"
              />
              <button
                onClick={handleSrtTranslate}
                disabled={!srtContent.trim()}
                className="w-full bg-amber-500 text-black py-2 rounded-xl text-xs font-bold hover:bg-amber-400 hover:shadow active:scale-95 transition disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Translate Subtitle SRT to Hinglish
              </button>
            </div>
          )}

          {/* TAB 4: Paste Raw Text Script Paragraph */}
          {activeTab === "text" && (
            <div className="flex flex-col gap-2">
              <textarea
                value={textToTranslate}
                onChange={(e) => setTextToTranslate(e.target.value)}
                placeholder="Paste your plain English scripts or notes here. Gemini will segment it into timed blocks and translate lines to Hinglish..."
                className="w-full h-[100px] bg-[#0A0A0A] border border-white/10 text-zinc-100 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-500/40 font-mono"
              />
              <button
                onClick={handleTextTranslate}
                disabled={!textToTranslate.trim()}
                className="w-full bg-amber-500 text-black py-2 rounded-xl text-xs font-bold hover:bg-amber-400 hover:shadow active:scale-95 transition disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                Auto-Segment & Translate to Hinglish
              </button>
            </div>
          )}

        </div>
      )}

      {/* Error Notifications Panel */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 text-[11px] leading-relaxed flex items-start gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
          <div className="flex-1">
            <span className="font-bold">Error encountered: </span>
            <p className="mt-0.5 text-zinc-300 select-all">{errorMessage}</p>
          </div>
        </div>
      )}

    </div>
  );
}
