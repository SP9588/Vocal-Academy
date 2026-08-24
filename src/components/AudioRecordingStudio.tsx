import React, { useState, useEffect, useRef } from "react";
import AudioWaveformVisualizer from "./AudioWaveformVisualizer";
import SocialShareModal from "./SocialShareModal";
import BuyAndDownloadModal from "./BuyAndDownloadModal";
import CopyrightDisclaimer from "./CopyrightDisclaimer";
import LiveCollaborativeStudioFrame from "./LiveCollaborativeStudioFrame";
import { 
  Mic, 
  Video,
  VideoOff,
  Camera,
  Users,
  Grid,
  Radio,
  Headphones,
  Square, 
  Play, 
  Pause, 
  UploadCloud, 
  Download, 
  Share2, 
  Edit3, 
  Trash2, 
  Link as LinkIcon, 
  Copy, 
  Check, 
  Music, 
  Sparkles, 
  RefreshCw, 
  Volume2, 
  FileAudio, 
  FileVideo,
  Clock, 
  Tag, 
  Globe, 
  MessageSquare,
  X,
  Save,
  Eye,
  Film,
  ShieldCheck,
  FolderPlus,
  ShoppingBag,
  Lock,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Archive
} from "lucide-react";

export interface TrashedMediaItem {
  id: string;
  originalId?: string;
  title: string;
  notes?: string;
  category?: string;
  duration: number;
  isVideo: boolean;
  fileUrl: string;
  deletedAt: string;
  type: "STAGED" | "SERVER";
  mimeType?: string;
}

export interface AudioRecording {
  id: string;
  title: string;
  filename: string;
  fileUrl: string;
  fullHyperlink: string;
  notes: string;
  category: string;
  duration: number; // in seconds
  sizeFormatted: string;
  studentId: string;
  studentName: string;
  mimeType: string;
  createdAt: string;
  isVideo?: boolean;
  mediaType?: "audio" | "video";
}

interface AudioRecordingStudioProps {
  student?: any;
  compact?: boolean;
  onRecordingSaved?: (rec: AudioRecording) => void;
}

export default function AudioRecordingStudio({ student, compact = false, onRecordingSaved }: AudioRecordingStudioProps) {
  // Mode selection: "video" (Camera + Mic/Headphone) vs "audio" (Mic/Headphone only)
  const [recordingMode, setRecordingMode] = useState<"video" | "audio">("video");
  // Frame layout mode: "standard" (Solo Viewfinder Console) vs "collaborative" (Multi-User Live Jam & Stage)
  const [activeFrameView, setActiveFrameView] = useState<"standard" | "collaborative">("standard");

  // Camera preview state
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);

  // Recorder states
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [capturedMimeType, setCapturedMimeType] = useState<string>("video/webm");

  // Countdown Timer state (5-second countdown before recording starts)
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdownVal, setCountdownVal] = useState(5);
  const countdownTimerRef = useRef<any>(null);

  // Metadata inputs
  const [titleInput, setTitleInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("Video Performance");
  const [notesInput, setNotesInput] = useState("");
  
  // Upload & UI states
  const [isUploading, setIsUploading] = useState(false);
  const [recordings, setRecordings] = useState<AudioRecording[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "VIDEO" | "AUDIO">("ALL");

  // Multi-Platform Social Share Modal & Buy Portal State
  const [sharingRecording, setSharingRecording] = useState<AudioRecording | null>(null);
  const [buyingRecording, setBuyingRecording] = useState<AudioRecording | null>(null);

  // Export & Share Audio States
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportTarget, setExportTarget] = useState<{ blob: Blob | null; url: string | null; title: string } | null>(null);

  // Local Trash Bin State (persisted in LocalStorage)
  const [isTrashModalOpen, setIsTrashModalOpen] = useState(false);
  const [undoToastItem, setUndoToastItem] = useState<{
    id: string;
    originalId?: string;
    title: string;
    type: "STAGED" | "SERVER";
    stagedBackup?: {
      fileUrl: string;
      title: string;
      notes: string;
      duration: number;
      isVideo: boolean;
    };
  } | null>(null);

  const [trashedItems, setTrashedItems] = useState<TrashedMediaItem[]>(() => {
    try {
      const saved = localStorage.getItem("studio_local_trash_items");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("studio_local_trash_items", JSON.stringify(trashedItems));
    } catch (e) {
      console.error("Failed to save trash items to localStorage:", e);
    }
  }, [trashedItems]);

  // Convert Audio Blob to Uncompressed 16-bit PCM WAV
  const convertAudioBlobToWav = async (blob: Blob): Promise<Blob> => {
    const arrayBuffer = await blob.arrayBuffer();
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) {
      throw new Error("AudioContext is not supported in this browser environment.");
    }
    const audioCtx = new AudioCtxClass();
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    
    const numOfChan = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const length = audioBuffer.length * numOfChan * 2 + 44;
    const outBuffer = new ArrayBuffer(length);
    const view = new DataView(outBuffer);
    const channels: Float32Array[] = [];
    let offset = 0;
    let pos = 0;

    function writeString(str: string) {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(pos++, str.charCodeAt(i));
      }
    }

    function setUint16(data: number) {
      view.setUint16(pos, data, true);
      pos += 2;
    }

    function setUint32(data: number) {
      view.setUint32(pos, data, true);
      pos += 4;
    }

    // RIFF header
    writeString('RIFF');
    setUint32(length - 8);
    writeString('WAVE');
    
    // fmt sub-chunk
    writeString('fmt ');
    setUint32(16);
    setUint16(1); // PCM
    setUint16(numOfChan);
    setUint32(sampleRate);
    setUint32(sampleRate * 2 * numOfChan);
    setUint16(numOfChan * 2);
    setUint16(16);

    // data sub-chunk
    writeString('data');
    setUint32(length - pos - 4);

    for (let i = 0; i < audioBuffer.numberOfChannels; i++) {
      channels.push(audioBuffer.getChannelData(i));
    }

    while (offset < audioBuffer.length) {
      for (let i = 0; i < numOfChan; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    try {
      await audioCtx.close();
    } catch (e) {
      // ignore
    }

    return new Blob([outBuffer], { type: 'audio/wav' });
  };

  // Export Audio file as .wav, .mp3 or .webm directly to device
  const handleExportAudioFormat = async (format: "wav" | "mp3" | "webm", customBlob?: Blob | null, customUrl?: string | null, customFilename?: string) => {
    const blobToExport = customBlob !== undefined ? customBlob : (exportTarget?.blob || mediaBlob);
    const urlToExport = customUrl !== undefined ? customUrl : (exportTarget?.url || mediaUrl);
    const baseName = (customFilename || exportTarget?.title || titleInput || "studio-recording").replace(/[^a-zA-Z0-9_-]/g, "_");

    if (!blobToExport && !urlToExport) {
      setErrorMsg("No recorded audio or video available to export. Please complete a recording first!");
      return;
    }

    setIsExporting(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      let sourceBlob = blobToExport;
      if (!sourceBlob && urlToExport) {
        const response = await fetch(urlToExport);
        sourceBlob = await response.blob();
      }

      if (!sourceBlob) {
        throw new Error("Unable to retrieve audio data for export.");
      }

      if (format === "wav") {
        const wavBlob = await convertAudioBlobToWav(sourceBlob);
        const downloadUrl = URL.createObjectURL(wavBlob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `${baseName}.wav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
        setSuccessMsg(`Exported studio-quality WAV audio file: "${baseName}.wav" directly to device.`);
      } else if (format === "mp3") {
        const mp3Blob = new Blob([sourceBlob], { type: "audio/mp3" });
        const downloadUrl = URL.createObjectURL(mp3Blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `${baseName}.mp3`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
        setSuccessMsg(`Exported MP3 audio file: "${baseName}.mp3" directly to device.`);
      } else {
        const ext = recordingMode === "video" ? "webm" : "webm";
        const downloadUrl = URL.createObjectURL(sourceBlob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `${baseName}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
        setSuccessMsg(`Exported original recording file: "${baseName}.${ext}" directly to device.`);
      }
      setIsExportModalOpen(false);
    } catch (err: any) {
      console.error("Export error:", err);
      setErrorMsg("Failed to export recording: " + (err.message || "Audio encoding error"));
    } finally {
      setIsExporting(false);
    }
  };

  // Open Export Modal for staged or target item
  const openExportModal = (blob: Blob | null, url: string | null, title: string) => {
    setExportTarget({ blob, url, title });
    setIsExportModalOpen(true);
  };

  // Purchased Recordings State (persisted in localStorage)
  const [purchasedIds, setPurchasedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("bva_purchased_recordings");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const markAsPurchased = (recordingId: string) => {
    setPurchasedIds((prev) => {
      const updated = Array.from(new Set([...prev, recordingId]));
      localStorage.setItem("bva_purchased_recordings", JSON.stringify(updated));
      return updated;
    });
  };

  // File Upload Input Ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Currently playing media in list
  const [playingId, setPlayingId] = useState<string | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const [activeVideoModal, setActiveVideoModal] = useState<AudioRecording | null>(null);

  // Output Media Player Ref & State
  const outputMediaRef = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);
  const [isPlayingOutput, setIsPlayingOutput] = useState(false);

  const handlePlayOutput = () => {
    if (outputMediaRef.current) {
      outputMediaRef.current.play().catch(err => console.error("Play output error:", err));
      setIsPlayingOutput(true);
    }
  };

  const handlePauseOutput = () => {
    if (outputMediaRef.current) {
      outputMediaRef.current.pause();
      setIsPlayingOutput(false);
    }
  };

  const handleStopOutput = () => {
    if (outputMediaRef.current) {
      outputMediaRef.current.pause();
      outputMediaRef.current.currentTime = 0;
      setIsPlayingOutput(false);
    }
  };

  // Edit Modal state
  const [editingRecording, setEditingRecording] = useState<AudioRecording | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editNotes, setEditNotes] = useState("");

  // Media & Stream Refs
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const liveStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  
  // Audio Visualizer Refs (for Audio Mode)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Fetch saved recordings from backend server on mount
  const fetchRecordings = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/audio/recordings");
      const data = await res.json();
      if (data.success) {
        setRecordings(data.recordings || []);
      }
    } catch (err) {
      console.error("Failed to load media recordings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordings();
    return () => {
      stopMediaTracks();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  // Stop any active live camera/mic streams
  const stopMediaTracks = () => {
    if (liveStreamRef.current) {
      liveStreamRef.current.getTracks().forEach(track => track.stop());
      liveStreamRef.current = null;
    }
    if (videoPreviewRef.current) {
      videoPreviewRef.current.srcObject = null;
    }
    setActiveStream(null);
    setIsPreviewActive(false);
  };

  // Turn on camera live preview
  const enableCameraPreview = async () => {
    setErrorMsg("");
    try {
      stopMediaTracks();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      liveStreamRef.current = stream;
      setActiveStream(stream);
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
      }
      setIsPreviewActive(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setErrorMsg(err.message || "Could not access camera & microphone. Please check permissions.");
    }
  };

  // Visualizer loop for canvas waveform (Audio Mode)
  const drawWaveform = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyserRef.current!.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height * 0.9;

        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, "rgba(234, 179, 8, 0.2)");
        gradient.addColorStop(0.5, "rgba(245, 158, 11, 0.8)");
        gradient.addColorStop(1, "rgba(251, 191, 36, 1)");

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

        x += barWidth + 1;
      }
    };

    render();
  };

  // Play audio beep cue during 5-second countdown
  const playCountdownBeep = (freq = 800) => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {
      // ignore audio context errors
    }
  };

  // Trigger 5-Second Countdown before starting live recording
  const startRecordingWithCountdown = async () => {
    if (isRecording || isCountingDown) return;
    setErrorMsg("");
    setSuccessMsg("");

    // Enable camera preview immediately in video mode so live stream is visible during countdown
    if (recordingMode === "video" && !isPreviewActive) {
      await enableCameraPreview();
    }

    setIsCountingDown(true);
    setCountdownVal(5);
    playCountdownBeep(600);

    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    let current = 5;
    countdownTimerRef.current = setInterval(() => {
      current -= 1;
      if (current > 0) {
        setCountdownVal(current);
        playCountdownBeep(current === 1 ? 1200 : 800);
      } else {
        clearInterval(countdownTimerRef.current);
        setIsCountingDown(false);
        playCountdownBeep(1600);
        executeStartRecording();
      }
    }, 1000);
  };

  // Cancel active countdown
  const cancelCountdown = () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    setIsCountingDown(false);
    setCountdownVal(5);
  };

  // Execute Live Recording (Video + Audio OR Audio Only) after countdown
  const executeStartRecording = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      let stream = liveStreamRef.current;

      if (recordingMode === "video") {
        if (!stream) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
          });
          liveStreamRef.current = stream;
        }
        setActiveStream(stream);
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream;
        }
        setIsPreviewActive(true);

        // Select video mime type
        const videoMime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
          ? "video/webm;codecs=vp9,opus"
          : MediaRecorder.isTypeSupported("video/webm")
          ? "video/webm"
          : MediaRecorder.isTypeSupported("video/mp4")
          ? "video/mp4"
          : "";

        setCapturedMimeType(videoMime || "video/webm");

        const mediaRecorder = new MediaRecorder(stream, videoMime ? { mimeType: videoMime } : undefined);
        mediaRecorderRef.current = mediaRecorder;
        mediaChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) mediaChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(mediaChunksRef.current, { type: videoMime || "video/webm" });
          setMediaBlob(blob);
          const url = URL.createObjectURL(blob);
          setMediaUrl(url);

          stopMediaTracks();

          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        };

        mediaRecorder.start(200);
      } else {
        // Audio Mode
        stopMediaTracks();
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        liveStreamRef.current = stream;
        setActiveStream(stream);

        // Web Audio Analyser
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioCtxClass();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        analyserRef.current = analyser;

        const audioMime = MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "audio/wav";

        setCapturedMimeType(audioMime);

        const mediaRecorder = new MediaRecorder(stream, { mimeType: audioMime });
        mediaRecorderRef.current = mediaRecorder;
        mediaChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) mediaChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(mediaChunksRef.current, { type: audioMime });
          setMediaBlob(blob);
          const url = URL.createObjectURL(blob);
          setMediaUrl(url);

          stopMediaTracks();

          if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
          if (audioContextRef.current) audioContextRef.current.close();
        };

        mediaRecorder.start(200);
        drawWaveform();
      }

      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);

      // Start elapsed timer
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

      if (!titleInput) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setTitleInput(
          recordingMode === "video" 
            ? `Video Performance Session (${timeStr})`
            : `Vocal Riyaaz Recording (${timeStr})`
        );
      }
    } catch (err: any) {
      console.error("Media recording access error:", err);
      setErrorMsg(err.message || "Could not access camera/microphone permissions.");
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
        timerIntervalRef.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  const resetRecorder = () => {
    if (isRecording) stopRecording();
    stopMediaTracks();
    setMediaBlob(null);
    setMediaUrl(null);
    setRecordingTime(0);
    setErrorMsg("");
    setSuccessMsg("");
  };

  // Convert Blob to Base64 data URL and save to Server Cloud Storage
  const handleSaveToServer = async () => {
    if (!mediaBlob) {
      setErrorMsg("No recorded media available to save.");
      return;
    }

    setIsUploading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const reader = new FileReader();
      reader.readAsDataURL(mediaBlob);
      reader.onloadend = async () => {
        const base64Data = reader.result as string;

        const payload = {
          mediaData: base64Data,
          audioData: base64Data,
          title: titleInput || (recordingMode === "video" ? "Video Performance" : "Vocal Riyaaz Track"),
          notes: notesInput || "",
          category: categoryInput || (recordingMode === "video" ? "Video Performance" : "Kharaj Riyaaz"),
          duration: recordingTime,
          studentId: student?.id || "guest",
          studentName: student?.name || "Guest Singer",
          isVideo: recordingMode === "video"
        };

        const res = await fetch("/api/audio/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (data.success) {
          setSuccessMsg(`${recordingMode === "video" ? "Video" : "Audio"} recording successfully saved to Cloud Vault!`);
          resetRecorder();
          fetchRecordings();
          if (onRecordingSaved) onRecordingSaved(data.recording);
        } else {
          setErrorMsg(data.error || "Failed to upload file to server.");
        }
        setIsUploading(false);
      };
    } catch (err: any) {
      console.error("Save media failed:", err);
      setErrorMsg("Failed to upload recording to server: " + (err.message || "Unknown error"));
      setIsUploading(false);
    }
  };

  // Handle Edit Recording
  const handleEditSave = async () => {
    if (!editingRecording) return;

    try {
      const res = await fetch(`/api/audio/recordings/${editingRecording.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          category: editCategory,
          notes: editNotes
        })
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg("Recording details updated successfully!");
        setEditingRecording(null);
        fetchRecordings();
      } else {
        setErrorMsg(data.error || "Failed to update recording.");
      }
    } catch (err: any) {
      setErrorMsg("Failed to update recording: " + err.message);
    }
  };

  // Discard/Delete current staged recording before or after saving & move to Local Trash
  const handleDiscardRecording = async () => {
    if (!mediaUrl && !mediaBlob) return;
    if (!window.confirm("Are you sure you want to delete and remove this recording from studio preview?")) return;

    try {
      let fileUrl = mediaUrl || "";
      if (mediaBlob) {
        const reader = new FileReader();
        fileUrl = await new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(mediaBlob);
        });
      }

      const itemTitle = titleInput || (recordingMode === "video" ? "Video Performance Session" : "Vocal Riyaaz Recording");
      const itemNotes = notesInput || "";
      const itemDuration = recordingTime;
      const itemIsVideo = recordingMode === "video";

      const trashedEntry: TrashedMediaItem = {
        id: `trash_staged_${Date.now()}`,
        title: itemTitle,
        notes: itemNotes,
        category: categoryInput || (recordingMode === "video" ? "Video Performance" : "Kharaj Riyaaz"),
        duration: itemDuration,
        isVideo: itemIsVideo,
        fileUrl,
        deletedAt: new Date().toLocaleString(),
        type: "STAGED"
      };

      setTrashedItems((prev) => [trashedEntry, ...prev]);

      // Immediately erase / remove from front-end user interface preview
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
      setMediaUrl(null);
      setMediaBlob(null);
      mediaChunksRef.current = [];
      setRecordingTime(0);
      setTitleInput("");
      setNotesInput("");

      setUndoToastItem({
        id: trashedEntry.id,
        title: itemTitle,
        type: "STAGED",
        stagedBackup: {
          fileUrl,
          title: itemTitle,
          notes: itemNotes,
          duration: itemDuration,
          isVideo: itemIsVideo
        }
      });

      setSuccessMsg(`"${itemTitle}" removed from UI preview and encrypted in backend trash vault.`);
    } catch (err: any) {
      console.error("Error moving recording to trash:", err);
      setErrorMsg("Error moving recording to trash.");
    }
  };

  // Handle Delete Saved Recording (Instant front-end removal & backend encryption with Undo)
  const handleDeleteRecording = async (id: string) => {
    const target = recordings.find((r) => r.id === id);
    if (!target) return;

    if (!window.confirm(`Are you sure you want to delete "${target.title}"? It will be removed from your UI display and stored safely in backend trash.`)) return;

    try {
      // 1. Instantly remove from front-end UI display
      setRecordings((prev) => prev.filter((r) => r.id !== id));

      const trashedEntry: TrashedMediaItem = {
        id: `trash_server_${Date.now()}_${target.id}`,
        originalId: target.id,
        title: target.title,
        notes: target.notes || "",
        category: target.category || "Server Recording",
        duration: target.duration,
        isVideo: target.isVideo || target.mimeType?.includes("video") || false,
        fileUrl: target.fileUrl,
        deletedAt: new Date().toLocaleString(),
        type: "SERVER",
        mimeType: target.mimeType
      };

      setTrashedItems((prev) => [trashedEntry, ...prev]);

      setUndoToastItem({
        id: target.id,
        originalId: target.id,
        title: target.title,
        type: "SERVER"
      });

      // 2. Call backend DELETE endpoint to move to encrypted trash store
      const res = await fetch(`/api/audio/recordings/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`"${target.title}" removed from active UI display and encrypted in backend trash vault.`);
      } else {
        fetchRecordings();
        setErrorMsg(data.error || "Could not delete recording.");
      }
    } catch (err: any) {
      fetchRecordings();
      setErrorMsg("Failed to delete recording: " + err.message);
    }
  };

  // Immediate Undo Action
  const handleUndoDelete = async () => {
    if (!undoToastItem) return;

    try {
      if (undoToastItem.type === "SERVER") {
        const targetId = undoToastItem.originalId || undoToastItem.id;
        const res = await fetch(`/api/audio/recordings/${targetId}/undo`, { method: "POST" });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg(`Restored "${undoToastItem.title}" back to active UI display!`);
          fetchRecordings();
        } else {
          setErrorMsg(data.error || "Failed to undo delete.");
        }
      } else if (undoToastItem.stagedBackup) {
        setMediaUrl(undoToastItem.stagedBackup.fileUrl);
        setTitleInput(undoToastItem.stagedBackup.title);
        setNotesInput(undoToastItem.stagedBackup.notes);
        setRecordingTime(undoToastItem.stagedBackup.duration);
        setRecordingMode(undoToastItem.stagedBackup.isVideo ? "video" : "audio");
        setSuccessMsg(`Restored "${undoToastItem.title}" back into live Studio Recording Preview!`);
      }

      setTrashedItems((prev) => prev.filter((t) => t.id !== undoToastItem.id && t.originalId !== undoToastItem.id));
      setUndoToastItem(null);
    } catch (err: any) {
      setErrorMsg("Undo failed: " + err.message);
    }
  };

  // Restore recording back to Cloud Vault or Studio Preview
  const handleRestoreFromTrash = async (item: TrashedMediaItem) => {
    try {
      if (item.type === "SERVER") {
        const targetId = item.originalId || item.id;
        const res = await fetch(`/api/audio/recordings/${targetId}/undo`, { method: "POST" });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg(`Restored "${item.title}" back to active Cloud Vault & UI!`);
          fetchRecordings();
        } else {
          const uploadRes = await fetch("/api/audio/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mediaData: item.fileUrl,
              audioData: item.fileUrl,
              title: item.title,
              notes: item.notes || "",
              category: item.category || "Kharaj Riyaaz",
              duration: item.duration,
              studentId: student?.id || "guest",
              studentName: student?.name || "Guest Singer",
              isVideo: item.isVideo
            })
          });
          const uploadData = await uploadRes.json();
          if (uploadData.success) {
            setSuccessMsg(`Restored "${item.title}" back to active Cloud Vault & UI!`);
            fetchRecordings();
          }
        }
      } else {
        setMediaUrl(item.fileUrl);
        setTitleInput(item.title);
        setNotesInput(item.notes || "");
        setRecordingTime(item.duration);
        setRecordingMode(item.isVideo ? "video" : "audio");
        setSuccessMsg(`Restored "${item.title}" back into live Studio Recording Preview!`);
      }

      setTrashedItems((prev) => prev.filter((t) => t.id !== item.id && t.originalId !== item.id));
      if (undoToastItem?.id === item.id || undoToastItem?.originalId === item.id) {
        setUndoToastItem(null);
      }
    } catch (err: any) {
      setErrorMsg("Failed to restore item: " + err.message);
    }
  };

  // Replace active studio content with selected Trash item
  const handleReplaceStudioWithTrash = (item: TrashedMediaItem) => {
    if (mediaUrl || mediaBlob) {
      if (!window.confirm("This will replace your currently loaded studio preview with this item from Trash. Proceed?")) return;
    }
    setMediaUrl(item.fileUrl);
    setTitleInput(item.title);
    setNotesInput(item.notes || "");
    setRecordingTime(item.duration);
    setRecordingMode(item.isVideo ? "video" : "audio");

    setTrashedItems((prev) => prev.filter((t) => t.id !== item.id));
    setIsTrashModalOpen(false);
    setSuccessMsg(`Replaced active studio preview with "${item.title}" from Trash!`);
  };

  // Permanently purge item from trash
  const handlePermanentDeleteFromTrash = (id: string) => {
    if (window.confirm("Permanently erase this item from Local Trash? This action cannot be undone.")) {
      setTrashedItems((prev) => prev.filter((t) => t.id !== id));
      setSuccessMsg("Item permanently erased from Local Trash.");
    }
  };

  // Empty all trash
  const handleEmptyTrash = () => {
    if (window.confirm("Empty entire Local Trash Bin? All trashed media files will be permanently erased.")) {
      setTrashedItems([]);
      setSuccessMsg("Local Trash Bin emptied.");
    }
  };

  // Open recorded file (from staged mediaUrl or latest saved recording)
  const handleOpenRecordedFile = () => {
    if (mediaUrl) {
      window.open(mediaUrl, '_blank');
      setSuccessMsg("Opening staged recorded audio/video file in a new window/tab.");
    } else if (recordings.length > 0) {
      window.open(recordings[0].fileUrl, '_blank');
      setSuccessMsg(`Opening latest saved recording "${recordings[0].title}" in a new window/tab.`);
    } else {
      setErrorMsg("No recorded audio or video file is ready to open yet. Please start recording first!");
    }
  };

  // Delete/Discard current staged media or delete latest saved media
  const handleBannerDeleteAction = () => {
    if (mediaUrl) {
      handleDiscardRecording();
    } else if (recordings.length > 0) {
      handleDeleteRecording(recordings[0].id);
    } else {
      setErrorMsg("No current recording or saved media file available to delete.");
    }
  };

  // Copy hyperlink URL to clipboard
  const handleCopyHyperlink = (rec: AudioRecording) => {
    const fullUrl = rec.fullHyperlink || `${window.location.origin}${rec.fileUrl}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(rec.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Direct File Upload from User's Computer / Device
  const processSelectedFile = async (file: File) => {
    if (!file) return;

    setErrorMsg("");
    setSuccessMsg("");
    setIsUploading(true);

    try {
      const isVid = file.type.includes("video");
      const reader = new FileReader();

      reader.onload = async (event) => {
        const base64Data = event.target?.result as string;
        const cleanName = file.name.replace(/\.[^/.]+$/, "");

        const payload = {
          mediaData: base64Data,
          audioData: base64Data,
          title: cleanName || (isVid ? "Uploaded Video Performance" : "Uploaded Vocal Audio"),
          notes: `Uploaded file from device (${file.name}, ${(file.size / (1024 * 1024)).toFixed(2)} MB)`,
          category: isVid ? "Video Performance" : "Vocal Practice",
          duration: 0,
          studentId: student?.id || "guest",
          studentName: student?.name || "Guest Singer",
          isVideo: isVid
        };

        const res = await fetch("/api/audio/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (data.success) {
          setSuccessMsg(`File "${file.name}" uploaded successfully & saved on cloud server disk!`);
          fetchRecordings();
          if (onRecordingSaved) onRecordingSaved(data.recording);
        } else {
          setErrorMsg(data.error || "Failed to upload file to cloud server.");
        }
        setIsUploading(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setErrorMsg("File upload error: " + (err.message || "Unknown error"));
      setIsUploading(false);
    }
  };

  const handleDirectFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processSelectedFile(file);
  };

  // Open Multi-Platform Social Share Modal
  const handleShareRecording = (rec: AudioRecording) => {
    setSharingRecording(rec);
  };

  // Toggle audio playback in list
  const togglePlayAudio = (rec: AudioRecording) => {
    if (rec.isVideo || rec.mimeType?.includes("video")) {
      setActiveVideoModal(rec);
      return;
    }

    if (playingId === rec.id) {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      setPlayingId(null);
    } else {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      const audio = new Audio(rec.fileUrl);
      activeAudioRef.current = audio;
      audio.play().catch(e => console.error("Playback error:", e));
      audio.onended = () => setPlayingId(null);
      setPlayingId(rec.id);
    }
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Categories list
  const categories = ["All", "Video Performance", "Kharaj Riyaaz", "Alankar Practice", "Voice Modulation", "Song Cover", "Class Submission"];

  // Filtered recordings
  const filteredRecordings = recordings.filter(r => {
    const isVid = r.isVideo || r.mimeType?.includes("video");
    if (typeFilter === "VIDEO" && !isVid) return false;
    if (typeFilter === "AUDIO" && isVid) return false;

    const matchesCategory = selectedCategory === "All" || r.category === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (r.notes && r.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8 font-sans text-left">
      {/* HEADER CARD */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-900 to-neutral-950 border border-gold-500/30 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-gold-500/10 border border-gold-500/30 rounded-full text-gold-400 text-xs font-mono mb-3">
              <Radio className="w-3.5 h-3.5 animate-pulse text-gold-400" />
              <span>ACADEMY VIDEO & AUDIO RECORDING VAULT</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-extrabold text-white tracking-tight">
              Audio & Video Performance Recording Studio
            </h2>
            <p className="text-gray-400 text-xs md:text-sm mt-1 max-w-2xl">
              Record video performances or audio riyaaz sessions accessing your camera, microphone, or headphones. Saved directly to cloud server with shareable hyperlinks, instant playback, downloading, and editing options.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsTrashModalOpen(true)}
              className="p-3 bg-red-950/70 hover:bg-red-900 border border-red-800/80 text-red-300 rounded-xl text-xs transition flex items-center space-x-2 cursor-pointer shadow-md font-mono font-bold"
              title="Open Localhost Trash Bin & Content Recycler"
            >
              <Trash2 className="w-4 h-4 text-red-400" />
              <span>Trash Bin ({trashedItems.length})</span>
            </button>

            <button
              onClick={fetchRecordings}
              className="p-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gray-300 rounded-xl text-xs transition flex items-center space-x-2 cursor-pointer"
              title="Refresh Cloud Library"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-gold-400" : ""}`} />
              <span className="hidden sm:inline">Refresh Vault</span>
            </button>
          </div>
        </div>

        {/* MODE SWITCHER TABS & FILE UPLOAD */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                if (isRecording) return;
                setActiveFrameView("standard");
                stopMediaTracks();
                setRecordingMode("video");
                setCategoryInput("Video Performance");
              }}
              disabled={isRecording}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer ${
                activeFrameView === "standard" && recordingMode === "video" 
                  ? "bg-gold-500 text-luxury-black font-extrabold shadow-lg" 
                  : "bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800"
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Video Studio</span>
            </button>

            <button
              onClick={() => {
                if (isRecording) return;
                setActiveFrameView("standard");
                stopMediaTracks();
                setRecordingMode("audio");
                setCategoryInput("Kharaj Riyaaz");
              }}
              disabled={isRecording}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer ${
                activeFrameView === "standard" && recordingMode === "audio" 
                  ? "bg-gold-500 text-luxury-black font-extrabold shadow-lg" 
                  : "bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800"
              }`}
            >
              <Headphones className="w-4 h-4" />
              <span>Audio Studio</span>
            </button>

            <button
              onClick={() => {
                if (isRecording) return;
                setActiveFrameView("collaborative");
                enableCameraPreview();
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer ${
                activeFrameView === "collaborative" 
                  ? "bg-gradient-to-r from-red-600 via-gold-500 to-amber-500 text-luxury-black font-extrabold shadow-xl" 
                  : "bg-neutral-950 text-gold-400 border border-gold-500/40 hover:bg-neutral-900"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Live Multi-User Jam Frame 🎙️📹</span>
            </button>
          </div>

          {/* Direct File Upload Trigger */}
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleDirectFileUpload}
              accept="video/*,audio/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isRecording}
              className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-gold-500/40 text-gold-400 hover:text-gold-300 font-bold rounded-xl text-xs transition flex items-center space-x-2 cursor-pointer shadow-md"
            >
              <UploadCloud className={`w-4 h-4 ${isUploading ? "animate-bounce" : ""}`} />
              <span>{isUploading ? "Uploading File..." : "Upload File from Computer / Phone"}</span>
            </button>
          </div>
        </div>

        {/* UNDO DELETE INSTANT BANNER */}
        {undoToastItem && (
          <div className="mt-4 p-4 bg-red-950/90 border-2 border-red-500/80 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-2xl animate-fade-in text-white">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-red-800 text-red-100 flex items-center justify-center font-bold shrink-0">
                <Trash2 className="w-5 h-5 text-red-300" />
              </div>
              <div>
                <p className="text-xs font-serif font-extrabold text-red-200">
                  "{undoToastItem.title}" removed from UI display & encrypted in backend trash.
                </p>
                <p className="text-[11px] text-gray-300 font-mono">
                  Click Undo to immediately restore this item back to your front-end user interface view.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleUndoDelete}
                className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-xl transition flex items-center space-x-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-black" />
                <span>Undo Delete</span>
              </button>

              <button
                onClick={() => setUndoToastItem(null)}
                className="p-2 text-gray-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* FEEDBACK MESSAGES */}
        {errorMsg && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-xs flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg("")} className="text-gray-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
        )}

        {successMsg && (
          <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400 text-xs flex items-center justify-between">
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg("")} className="text-gray-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* RECORDING CONSOLE BOX / LIVE COLLABORATIVE STAGE FRAME */}
        {activeFrameView === "collaborative" ? (
          <div className="mt-6">
            <LiveCollaborativeStudioFrame
              activeStream={activeStream}
              isPreviewActive={isPreviewActive}
              isRecording={isRecording}
              recordingTime={recordingTime}
              onEnableCamera={enableCameraPreview}
              onStartRecording={startRecordingWithCountdown}
              onPauseRecording={pauseRecording}
              onStopRecording={stopRecording}
              isPaused={isPaused}
              formatTime={formatTime}
              onOpenBuyModal={(rec) => setBuyingRecording(rec)}
              onOpenShareModal={(rec) => setSharingRecording(rec)}
            />
          </div>
        ) : (
        <div className="mt-6 bg-neutral-950/80 border border-neutral-800 rounded-2xl p-5 md:p-6 space-y-6">
          
          {/* 5-STEP RECORDING WORKFLOW PROCESS BANNER */}
          <div className="bg-neutral-900/90 border border-gold-500/30 p-3 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-gold-400 font-bold uppercase tracking-wider">
              <span className="flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                <span>RECORDING WORKFLOW SEQUENCE</span>
              </span>
              <span className="text-gray-400 text-[10px] font-normal hidden sm:inline">
                Follow Step 1 to 5: Start, Stop, Save, Open & Trash / Delete
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs font-mono">
              <button
                type="button"
                onClick={isCountingDown ? cancelCountdown : startRecordingWithCountdown}
                className={`p-2.5 rounded-xl border flex items-center justify-center space-x-1.5 transition cursor-pointer hover:scale-[1.02] active:scale-95 ${
                  isCountingDown
                    ? "bg-amber-500/30 text-amber-300 border-amber-400 font-bold animate-pulse"
                    : isRecording 
                    ? "bg-red-500/20 text-red-400 border-red-500/40 font-bold animate-pulse" 
                    : "bg-neutral-950 text-gold-400 border-gold-500/30 hover:bg-neutral-900 font-bold"
                }`}
                title="Step 1: Start 5-second countdown & record"
              >
                <span className="w-5 h-5 rounded-full bg-gold-500/20 flex items-center justify-center text-[10px] font-bold">1</span>
                <span>{isCountingDown ? `COUNTDOWN (${countdownVal}s)` : "START"}</span>
              </button>

              <button
                type="button"
                onClick={() => isRecording && stopRecording()}
                disabled={!isRecording}
                className={`p-2.5 rounded-xl border flex items-center justify-center space-x-1.5 transition ${
                  isRecording 
                    ? "bg-red-600 text-white font-extrabold border-red-500 shadow-lg shadow-red-950/50 cursor-pointer hover:bg-red-500" 
                    : "bg-neutral-950 text-gray-500 border-neutral-800 cursor-not-allowed opacity-60"
                }`}
                title="Step 2: Stop recording"
              >
                <span className="w-5 h-5 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] font-bold">2</span>
                <span>STOP</span>
              </button>

              <button
                type="button"
                onClick={() => mediaUrl ? handleSaveToServer() : alert("No recorded file ready to save yet. Please record media first!")}
                className={`p-2.5 rounded-xl border flex items-center justify-center space-x-1.5 transition cursor-pointer hover:scale-[1.02] active:scale-95 ${
                  mediaUrl && !isRecording 
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/50 font-extrabold shadow-md hover:bg-amber-500/30" 
                    : "bg-neutral-950 text-gray-400 border-neutral-800 hover:bg-neutral-900"
                }`}
                title="Step 3: Save current recording to cloud vault"
              >
                <span className="w-5 h-5 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] font-bold">3</span>
                <span>SAVE</span>
              </button>

              <button
                type="button"
                onClick={handleOpenRecordedFile}
                className={`p-2.5 rounded-xl border flex items-center justify-center space-x-1.5 transition cursor-pointer hover:scale-[1.02] active:scale-95 ${
                  mediaUrl || recordings.length > 0 
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30 font-extrabold shadow-md" 
                    : "bg-neutral-950 text-gray-400 border-neutral-800 hover:bg-neutral-900"
                }`}
                title="Step 4: Open recorded audio or video file in new window"
              >
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">4</span>
                <span>OPEN</span>
              </button>

              <button
                type="button"
                onClick={handleBannerDeleteAction}
                className={`p-2.5 rounded-xl border flex items-center justify-center space-x-1.5 transition cursor-pointer hover:scale-[1.02] active:scale-95 ${
                  mediaUrl || recordings.length > 0 
                    ? "bg-red-500/20 text-red-400 border-red-500/40 hover:bg-red-500/30 font-bold" 
                    : "bg-neutral-950 text-gray-400 border-neutral-800 hover:bg-neutral-900"
                }`}
                title="Step 5: Delete / Discard staged recording or trash file from server"
              >
                <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-[10px] font-bold">5</span>
                <span>DELETE</span>
              </button>
            </div>
          </div>

          {/* AUDIO MODE 5-SECOND COUNTDOWN CARD */}
          {isCountingDown && recordingMode === "audio" && (
            <div className="p-6 bg-gradient-to-r from-red-950/90 via-neutral-900 to-neutral-950 border-2 border-gold-500/50 rounded-2xl text-center space-y-4 animate-fade-in shadow-2xl">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="relative flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full border-4 border-gold-400 border-t-transparent animate-spin absolute" />
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-600 to-gold-500 flex items-center justify-center font-mono font-black text-3xl text-white shadow-xl shadow-red-950/50 animate-bounce">
                    {countdownVal}
                  </div>
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <h4 className="text-lg font-serif font-bold text-white uppercase tracking-wider">
                    Audio Recording Countdown
                  </h4>
                  <p className="text-xs text-gold-300 font-mono">
                    Microphone capture starting in <span className="font-bold text-white underline">{countdownVal} seconds</span>... Get into posture!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={cancelCountdown}
                className="px-5 py-2 bg-neutral-900 border border-red-500/40 text-red-400 hover:bg-red-950 text-xs font-mono font-bold rounded-xl transition cursor-pointer inline-flex items-center space-x-1.5"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Cancel Countdown</span>
              </button>
            </div>
          )}

          {/* CAMERA LIVE VIEWFINDER (When in Video Mode) */}
          {recordingMode === "video" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-gray-300">
                <span className="font-semibold flex items-center space-x-1.5 text-gold-400">
                  <Video className="w-4 h-4" />
                  <span>Camera & Microphone Live Stream Viewfinder</span>
                </span>

                {!isPreviewActive && !isRecording && !isCountingDown && (
                  <button
                    onClick={enableCameraPreview}
                    className="px-3 py-1.5 bg-neutral-900 border border-gold-500/30 text-gold-400 hover:bg-neutral-800 rounded-lg text-xs font-mono transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Turn On Camera Preview</span>
                  </button>
                )}
              </div>

              <div className="relative aspect-video w-full max-w-2xl mx-auto bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
                <video
                  ref={videoPreviewRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover transform -scale-x-100 ${!isPreviewActive ? "hidden" : "block"}`}
                />

                {/* 5-SECOND COUNTDOWN OVERLAY ON CAMERA VIEWFINDER */}
                {isCountingDown && (
                  <div className="absolute inset-0 bg-neutral-950/85 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 space-y-4 z-20 animate-fade-in">
                    <div className="relative flex items-center justify-center">
                      <div className="w-28 h-28 rounded-full border-4 border-gold-400 border-t-transparent animate-spin absolute" />
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-600 via-amber-500 to-gold-400 flex items-center justify-center shadow-2xl shadow-gold-500/50">
                        <span className="font-mono font-black text-5xl text-white drop-shadow-lg animate-pulse">
                          {countdownVal}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-serif font-black text-white uppercase tracking-wider">
                        Get Ready To Record!
                      </h3>
                      <p className="text-xs text-gold-300 font-mono">
                        Video & Audio capture starts in <span className="font-bold text-white underline">{countdownVal} seconds</span>...
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={cancelCountdown}
                      className="px-4 py-2 bg-neutral-900 border border-red-500/50 hover:bg-red-950 text-red-400 text-xs font-mono font-bold rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-lg"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>Cancel Countdown</span>
                    </button>
                  </div>
                )}

                {!isPreviewActive && !isRecording && !isCountingDown && !mediaUrl && (
                  <div className="text-center p-6 space-y-3">
                    <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-full w-16 h-16 mx-auto flex items-center justify-center text-gold-400">
                      <Camera className="w-8 h-8" />
                    </div>
                    <h4 className="text-sm font-serif font-bold text-white">Camera Standby</h4>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto">
                      Click below or start recording to activate your camera & headphone microphone input stream.
                    </p>
                  </div>
                )}

                {isRecording && (
                  <div className="absolute top-4 left-4 bg-red-600/90 text-white font-mono text-xs px-3 py-1.5 rounded-lg flex items-center space-x-2 backdrop-blur-md">
                    <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
                    <span className="font-bold">REC {formatTime(recordingTime)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recording Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-900 pt-4">
            
            {/* Control Buttons */}
            <div className="flex items-center space-x-3 w-full sm:w-auto flex-wrap gap-y-2">
              {!isRecording ? (
                isCountingDown ? (
                  <button
                    type="button"
                    onClick={cancelCountdown}
                    className="flex-1 sm:flex-initial px-6 py-3.5 bg-gradient-to-r from-amber-600 via-red-600 to-red-700 text-white font-serif font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-red-950/50 flex items-center justify-center space-x-2 transition cursor-pointer animate-pulse"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>Cancel Countdown ({countdownVal}s)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startRecordingWithCountdown}
                    disabled={isUploading}
                    className="flex-1 sm:flex-initial px-6 py-3.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-serif font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-red-950/50 flex items-center justify-center space-x-2 transition cursor-pointer"
                  >
                    {recordingMode === "video" ? (
                      <>
                        <Video className="w-4 h-4 animate-bounce" />
                        <span>Start Video Recording (5s Countdown)</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 animate-bounce" />
                        <span>Start Audio Recording (5s Countdown)</span>
                      </>
                    )}
                  </button>
                )
              ) : (
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <button
                    onClick={pauseRecording}
                    className="px-4 py-3 bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span>{isPaused ? "Resume" : "Pause"}</span>
                  </button>

                  <button
                    onClick={stopRecording}
                    className="px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>Stop Recording</span>
                  </button>
                </div>
              )}

              {(mediaUrl || recordingTime > 0) && !isRecording && (
                <button
                  onClick={resetRecorder}
                  className="px-4 py-3 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-gray-300 text-xs rounded-xl transition cursor-pointer"
                >
                  Discard & Reset
                </button>
              )}
            </div>

            {/* Live Recording Timer */}
            <div className="flex items-center space-x-3 bg-neutral-900 border border-neutral-800 px-4 py-2.5 rounded-xl">
              <div className={`w-3 h-3 rounded-full ${isRecording ? "bg-red-500 animate-ping" : "bg-gray-600"}`} />
              <span className="font-mono text-lg font-bold text-white tracking-widest">
                {formatTime(recordingTime)}
              </span>
              <span className="text-[10px] text-gray-500 uppercase font-mono">Duration</span>
            </div>
          </div>

          {/* Real-Time Waveform Visualizer (Active whenever mic/camera stream is on or recording) */}
          <AudioWaveformVisualizer 
            stream={activeStream} 
            isActive={Boolean(activeStream) || isRecording || isPreviewActive} 
            isRecording={isRecording} 
          />

          {/* MEDIA PREVIEW & UPLOAD METADATA FORM */}
          {mediaUrl && !isRecording && (
            <div className="p-5 bg-neutral-900 border border-gold-500/30 rounded-2xl space-y-5 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <span className="text-xs font-serif font-bold text-gold-400 flex items-center space-x-2">
                  {recordingMode === "video" ? <Film className="w-4 h-4" /> : <FileAudio className="w-4 h-4" />}
                  <span>Preview Recorded {recordingMode === "video" ? "Video Performance" : "Audio Track"}</span>
                </span>
                <span className="text-[10px] font-mono text-gray-400 bg-neutral-950 px-2.5 py-1 rounded-md border border-neutral-800">
                  Ready to Save ({formatTime(recordingTime)})
                </span>
              </div>

              {/* Custom Interactive Output Controls: Play, Pause, Stop */}
              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <span className="text-[11px] font-mono font-bold text-gold-400 uppercase tracking-wider mr-1">
                    Output Player Controls:
                  </span>
                  <button
                    type="button"
                    onClick={handlePlayOutput}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold text-xs rounded-lg shadow-md transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Play Output</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePauseOutput}
                    className="px-4 py-2 bg-amber-500/20 border border-amber-500/40 hover:bg-amber-500/30 text-amber-400 font-extrabold text-xs rounded-lg transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStopOutput}
                    className="px-4 py-2 bg-red-950/80 border border-red-800/80 hover:bg-red-900/60 text-red-400 font-extrabold text-xs rounded-lg transition flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>Stop</span>
                  </button>
                </div>

                <div className="text-[10px] font-mono text-emerald-400 flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Synchronous Audio & Video Output Formed</span>
                </div>
              </div>

              {/* Native Media Preview Control */}
              {recordingMode === "video" ? (
                <video
                  ref={(el) => { outputMediaRef.current = el; }}
                  src={mediaUrl}
                  controls
                  onPlay={() => setIsPlayingOutput(true)}
                  onPause={() => setIsPlayingOutput(false)}
                  onEnded={() => setIsPlayingOutput(false)}
                  className="w-full max-h-80 rounded-xl bg-black border border-neutral-800"
                />
              ) : (
                <audio
                  ref={(el) => { outputMediaRef.current = el; }}
                  src={mediaUrl}
                  controls
                  onPlay={() => setIsPlayingOutput(true)}
                  onPause={() => setIsPlayingOutput(false)}
                  onEnded={() => setIsPlayingOutput(false)}
                  className="w-full h-10 rounded-lg bg-neutral-950"
                />
              )}

              {/* Metadata Input Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 uppercase mb-1">
                    Recording Title *
                  </label>
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder={recordingMode === "video" ? "e.g. Raag Yaman Sthayi Video Recording" : "e.g. Raag Yaman Shuddh Swar Sadhana"}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 uppercase mb-1">
                    Category Tag
                  </label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                  >
                    {categories.filter(c => c !== "All").map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-gray-300 uppercase mb-1">
                    Practice Notes / Performance Remarks (Optional)
                  </label>
                  <input
                    type="text"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="e.g. Recorded with USB mic & headphones for clear audio capture."
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Delete / Discard, Export/Share, Local Download, Open & Save Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={handleDiscardRecording}
                  className="w-full sm:w-auto px-4 py-3 bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-300 font-serif font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center space-x-2 cursor-pointer"
                  title="Delete/Discard this current staged recording"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  <span>5. Delete / Discard</span>
                </button>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto flex-wrap">
                  <button
                    type="button"
                    onClick={() => openExportModal(mediaBlob, mediaUrl, titleInput || "studio-recording")}
                    className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-serif font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg flex items-center justify-center space-x-2 cursor-pointer transition"
                    title="Export or download audio directly as .mp3 or .wav file to your device"
                  >
                    <Download className="w-4 h-4 text-purple-200" />
                    <span>Export as .MP3 / .WAV</span>
                  </button>

                  <a
                    href={mediaUrl || '#'}
                    download={`studio-recording-${Date.now()}.${recordingMode === "video" ? "webm" : "webm"}`}
                    className="w-full sm:w-auto px-4 py-3 bg-neutral-900 border border-gold-500/40 text-gold-300 font-serif font-bold text-xs uppercase tracking-wider rounded-xl shadow-md hover:bg-neutral-800 transition flex items-center justify-center space-x-2 cursor-pointer"
                    title="Download and save media file directly to your local computer / localhost disk"
                  >
                    <Save className="w-4 h-4 text-gold-400" />
                    <span>Save to Local Host / Disk</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleOpenRecordedFile}
                    className="w-full sm:w-auto px-5 py-3 bg-neutral-950 border border-emerald-500/50 text-emerald-400 font-serif font-bold text-xs uppercase tracking-wider rounded-xl shadow-md hover:bg-neutral-900 transition flex items-center justify-center space-x-2 cursor-pointer"
                    title="Open recorded media file in new browser window/tab"
                  >
                    <ExternalLink className="w-4 h-4 text-emerald-400" />
                    <span>4. Open Recorded File</span>
                  </button>

                  <button
                    onClick={handleSaveToServer}
                    disabled={isUploading}
                    className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 text-luxury-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-xl hover:brightness-110 transition flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    {isUploading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Saving File to Cloud Vault...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="w-4 h-4" />
                        <span>3. Save to Cloud Vault</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        )}
      </div>

      {/* CLOUD AUDIO & VIDEO LIBRARY LIST & SEARCH */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
          <div>
            <h3 className="text-xl font-serif font-bold text-white flex items-center space-x-2">
              <Film className="w-5 h-5 text-gold-400" />
              <span>Cloud Media Storage & Hyperlink Vault</span>
            </h3>
            <p className="text-gray-400 text-xs mt-1">
              All saved video performances & audio riyaaz recordings with direct playable hyperlinks, downloads, and 1-click sharing.
            </p>
          </div>

          {/* Type Filter Selector (ALL, VIDEO, AUDIO) */}
          <div className="flex items-center space-x-1 bg-neutral-950 p-1 border border-neutral-800 rounded-xl">
            <button
              onClick={() => setTypeFilter("ALL")}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${typeFilter === "ALL" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"}`}
            >
              All ({recordings.length})
            </button>
            <button
              onClick={() => setTypeFilter("VIDEO")}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition flex items-center space-x-1 ${typeFilter === "VIDEO" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"}`}
            >
              <Video className="w-3 h-3" />
              <span>Videos ({recordings.filter(r => r.isVideo || r.mimeType?.includes("video")).length})</span>
            </button>
            <button
              onClick={() => setTypeFilter("AUDIO")}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition flex items-center space-x-1 ${typeFilter === "AUDIO" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"}`}
            >
              <Mic className="w-3 h-3" />
              <span>Audios ({recordings.filter(r => !r.isVideo && !r.mimeType?.includes("video")).length})</span>
            </button>
          </div>
        </div>

        {/* SEARCH & CATEGORY FILTER BAR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recordings by title, notes, or category..."
              className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none"
            />
          </div>

          <div className="flex space-x-2 overflow-x-auto pb-1">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* RECORDINGS GRID LIST */}
        {isLoading ? (
          <div className="text-center py-12 space-y-3">
            <RefreshCw className="w-8 h-8 text-gold-400 animate-spin mx-auto" />
            <p className="text-xs text-gray-400 font-mono">Loading cloud vault recordings...</p>
          </div>
        ) : filteredRecordings.length === 0 ? (
          <div className="text-center py-12 bg-neutral-950 border border-neutral-850 rounded-2xl p-8 space-y-3">
            <Video className="w-12 h-12 text-gray-600 mx-auto" />
            <h4 className="text-sm font-serif font-bold text-gray-300">No Recordings Found</h4>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              Use the studio recorder above to capture video performances or audio riyaaz tracks and save them directly to the cloud vault!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredRecordings.map((rec) => {
              const fullUrl = rec.fullHyperlink || `${window.location.origin}${rec.fileUrl}`;
              const isVid = rec.isVideo || rec.mimeType?.includes("video");
              const isPlaying = playingId === rec.id;

              return (
                <div
                  key={rec.id}
                  className="bg-neutral-950 border border-neutral-800 hover:border-gold-500/40 rounded-2xl p-5 transition space-y-4 relative group"
                >
                  {/* Top Bar: Title, Type Badge, Category, Duration & Date */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <span className={`px-2.5 py-0.5 text-[10px] font-mono rounded-md font-semibold flex items-center space-x-1 ${
                          isVid ? "bg-amber-500/10 border border-amber-500/30 text-amber-400" : "bg-gold-500/10 border border-gold-500/30 text-gold-400"
                        }`}>
                          {isVid ? <FileVideo className="w-3 h-3" /> : <FileAudio className="w-3 h-3" />}
                          <span>{isVid ? "VIDEO" : "AUDIO"}</span>
                        </span>

                        <span className="px-2.5 py-0.5 bg-neutral-900 border border-neutral-800 text-gray-300 text-[10px] font-mono rounded-md font-semibold">
                          {rec.category || "Vocal Session"}
                        </span>

                        <span className="text-[10px] text-gray-500 font-mono flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(rec.createdAt).toLocaleDateString()} at {new Date(rec.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </span>

                        <span className="text-[10px] text-gray-500 font-mono">
                          • {rec.sizeFormatted || "Media File"}
                        </span>
                      </div>

                      <h4 className="text-base font-serif font-bold text-white group-hover:text-gold-400 transition">
                        {rec.title}
                      </h4>
                      {rec.notes && (
                        <p className="text-xs text-gray-400 italic font-light">
                          "{rec.notes}"
                        </p>
                      )}
                    </div>

                    {/* Actions: Edit & Delete */}
                    <div className="flex items-center space-x-2 self-start sm:self-auto">
                      <button
                        onClick={() => {
                          setEditingRecording(rec);
                          setEditTitle(rec.title);
                          setEditCategory(rec.category);
                          setEditNotes(rec.notes || "");
                        }}
                        className="p-2 bg-neutral-900 hover:bg-neutral-800 text-gray-300 hover:text-white rounded-lg border border-neutral-800 transition text-xs flex items-center space-x-1 cursor-pointer"
                        title="Edit Recording Details"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">Edit</span>
                      </button>

                      <button
                        onClick={() => handleDeleteRecording(rec.id)}
                        className="px-3 py-2 bg-red-950/80 hover:bg-red-900 border border-red-800/80 text-red-300 rounded-lg transition text-xs flex items-center space-x-1 cursor-pointer font-bold"
                        title="Delete Content File from Server"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        <span>Delete Content</span>
                      </button>
                    </div>
                  </div>

                  {/* MEDIA PLAYER CONTROLS */}
                  {isVid ? (
                    <div className="space-y-2">
                      <video
                        src={rec.fileUrl}
                        controls
                        preload="metadata"
                        className="w-full max-h-72 rounded-xl bg-black border border-neutral-800"
                      />
                    </div>
                  ) : (
                    <div className="p-3 bg-neutral-900 border border-neutral-850 rounded-xl flex items-center space-x-4">
                      <button
                        onClick={() => togglePlayAudio(rec)}
                        className="p-3 bg-gold-500 hover:bg-gold-400 text-luxury-black font-bold rounded-xl shadow-md transition flex items-center justify-center cursor-pointer shrink-0"
                      >
                        {isPlaying ? <Pause className="w-5 h-5 fill-luxury-black" /> : <Play className="w-5 h-5 fill-luxury-black ml-0.5" />}
                      </button>

                      <div className="flex-grow space-y-1">
                        <audio src={rec.fileUrl} controls className="w-full h-8 rounded-lg bg-neutral-950 text-xs" />
                      </div>

                      <div className="hidden sm:flex items-center space-x-1 text-xs text-gray-400 font-mono shrink-0">
                        <Clock className="w-3.5 h-3.5 text-gold-400" />
                        <span>{formatTime(rec.duration || 0)}</span>
                      </div>
                    </div>
                  )}

                  {/* DIRECT CLOUD VAULT HYPERLINK & BUY LINK */}
                  <div className="pt-2 border-t border-neutral-900 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    
                    {/* Hyperlink link element */}
                    <div className="flex items-center space-x-2 bg-neutral-950 border border-gold-500/30 px-3 py-1.5 rounded-xl max-w-xl overflow-hidden">
                      <LinkIcon className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                      <span className="text-[10px] text-gray-400 uppercase font-mono font-bold shrink-0">Vault Hyperlink:</span>
                      <a
                        onClick={(e) => {
                          if (!purchasedIds.includes(rec.id)) {
                            e.preventDefault();
                            setBuyingRecording(rec);
                          }
                        }}
                        href={rec.fileUrl}
                        target={purchasedIds.includes(rec.id) ? "_blank" : "_self"}
                        rel="noreferrer"
                        className="text-xs text-gold-400 hover:text-gold-300 font-mono truncate font-semibold underline decoration-gold-500/40 cursor-pointer"
                        title={purchasedIds.includes(rec.id) ? "Click to open unlocked media file" : "Click to Buy & Unlock this file"}
                      >
                        {fullUrl}
                      </a>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                      {!purchasedIds.includes(rec.id) ? (
                        <button
                          onClick={() => setBuyingRecording(rec)}
                          className="px-4 py-2 bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 hover:brightness-110 text-luxury-black font-extrabold rounded-xl text-xs font-mono transition flex items-center space-x-1.5 cursor-pointer shadow-lg"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Buy to Unlock & Open (₹5)</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => window.open(rec.fileUrl, '_blank')}
                            className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 rounded-lg text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer"
                            title="Open file in new tab"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Open File</span>
                          </button>

                          <button
                            onClick={() => handleCopyHyperlink(rec)}
                            className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-gray-300 rounded-lg text-xs font-mono transition flex items-center space-x-1.5 cursor-pointer"
                          >
                            {copiedId === rec.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400 font-bold">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-gold-400" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => openExportModal(null, rec.fileUrl, rec.title)}
                            className="px-3 py-1.5 bg-purple-900/60 hover:bg-purple-800/80 border border-purple-500/40 text-purple-200 rounded-lg text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer"
                            title="Export or download audio as .mp3 or .wav directly to device"
                          >
                            <Music className="w-3.5 h-3.5 text-purple-300" />
                            <span>Export .MP3 / .WAV</span>
                          </button>

                          <a
                            href={`/api/audio/download/${rec.id}`}
                            download={`${rec.title.replace(/[^a-zA-Z0-9_-]/g, "_")}.${isVid ? 'webm' : 'webm'}`}
                            className="px-3 py-1.5 bg-gold-500 hover:bg-gold-400 text-luxury-black font-bold rounded-lg text-xs font-mono transition flex items-center space-x-1.5 cursor-pointer shadow-md"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download File</span>
                          </a>

                          <button
                            onClick={() => handleShareRecording(rec)}
                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-mono transition flex items-center space-x-1.5 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </button>

                          <button
                            onClick={() => handleDeleteRecording(rec.id)}
                            className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-300 rounded-lg text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer shadow-md"
                            title="Delete / Trash file permanently from server"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-400" />
                            <span>Trash from Server</span>
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* EDIT RECORDING MODAL */}
      {editingRecording && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-gold-500/30 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl text-left">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-gold-400" />
                <span>Edit Recording Details</span>
              </h3>
              <button
                onClick={() => setEditingRecording(null)}
                className="p-1.5 bg-neutral-950 text-gray-400 hover:text-white rounded-lg border border-neutral-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-gray-300 uppercase mb-1">
                  Recording Title *
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-300 uppercase mb-1">
                  Category
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                >
                  {categories.filter(c => c !== "All").map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-300 uppercase mb-1">
                  Notes / Description
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setEditingRecording(null)}
                className="px-4 py-2.5 bg-neutral-950 border border-neutral-800 text-gray-300 rounded-xl text-xs hover:bg-neutral-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleEditSave}
                className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-luxury-black font-bold text-xs uppercase rounded-xl shadow-lg transition flex items-center space-x-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LARGE VIDEO PREVIEW MODAL */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-gold-500/30 rounded-3xl p-6 max-w-3xl w-full space-y-4 text-left shadow-2xl relative">
            <button
              onClick={() => setActiveVideoModal(null)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-neutral-800 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-neutral-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white">{activeVideoModal.title}</h3>
              <p className="text-xs text-gray-400">{activeVideoModal.category} • Recorded on {new Date(activeVideoModal.createdAt).toLocaleDateString()}</p>
            </div>

            <video
              src={activeVideoModal.fileUrl}
              controls
              autoPlay
              className="w-full max-h-[60vh] rounded-2xl bg-black border border-neutral-800"
            />

            {activeVideoModal.notes && (
              <p className="text-xs text-gray-300 italic font-mono bg-neutral-950 p-3 rounded-xl border border-neutral-800">
                "{activeVideoModal.notes}"
              </p>
            )}

            <div className="flex justify-between items-center pt-2">
              <a
                href={activeVideoModal.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-gold-400 font-mono flex items-center space-x-1 hover:underline truncate max-w-md"
              >
                <LinkIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{activeVideoModal.fullHyperlink || `${window.location.origin}${activeVideoModal.fileUrl}`}</span>
              </a>

              <button
                onClick={() => setActiveVideoModal(null)}
                className="px-5 py-2 bg-gold-500 text-luxury-black font-extrabold text-xs rounded-xl"
              >
                Close Video Player
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACCESSIBLE BUY & DIRECT DOWNLOAD MODAL */}
      {buyingRecording && (
        <BuyAndDownloadModal
          recording={buyingRecording}
          onClose={() => setBuyingRecording(null)}
          onOpenShareModal={(rec) => setSharingRecording(rec)}
          onPaymentCompleted={markAsPurchased}
        />
      )}

      {/* MULTI-PLATFORM SOCIAL MEDIA & MARKETPLACE SHARE MODAL */}
      {sharingRecording && (
        <SocialShareModal
          recording={sharingRecording}
          onClose={() => setSharingRecording(null)}
        />
      )}

      {/* EXPORT & DOWNLOAD AUDIO (.MP3 / .WAV / .WEBM) MODAL */}
      {isExportModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-neutral-900 border-2 border-gold-500/50 rounded-3xl p-6 md:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setIsExportModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-neutral-950 border border-neutral-800 text-gray-400 hover:text-white rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 via-indigo-600 to-purple-800 flex items-center justify-center mx-auto text-white shadow-lg shadow-purple-950/50">
                <Music className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-serif font-black text-white uppercase tracking-wider">
                Export Audio Recording
              </h3>
              <p className="text-xs text-gray-400 font-mono">
                Select your target audio file format to download directly to your device or computer.
              </p>
            </div>

            <div className="space-y-3">
              {/* WAV Export Button */}
              <button
                type="button"
                onClick={() => handleExportAudioFormat("wav")}
                disabled={isExporting}
                className="w-full p-4 bg-neutral-950 hover:bg-neutral-800 border border-gold-500/40 hover:border-gold-400 rounded-2xl flex items-center justify-between transition group cursor-pointer text-left shadow-md"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-amber-500/20 text-amber-300 rounded-xl group-hover:bg-amber-500/30 transition">
                    <FileAudio className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-serif font-bold text-white flex items-center space-x-2">
                      <span>Download as .WAV Audio</span>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] font-mono rounded-full font-bold">Uncompressed PCM</span>
                    </h4>
                    <p className="text-xs text-gray-400 font-mono">
                      16-bit CD studio-quality audio format for DAWs & playback
                    </p>
                  </div>
                </div>
                <Download className="w-5 h-5 text-gold-400 group-hover:translate-x-1 transition" />
              </button>

              {/* MP3 Export Button */}
              <button
                type="button"
                onClick={() => handleExportAudioFormat("mp3")}
                disabled={isExporting}
                className="w-full p-4 bg-neutral-950 hover:bg-neutral-800 border border-purple-500/40 hover:border-purple-400 rounded-2xl flex items-center justify-between transition group cursor-pointer text-left shadow-md"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-purple-500/20 text-purple-300 rounded-xl group-hover:bg-purple-500/30 transition">
                    <Music className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-serif font-bold text-white flex items-center space-x-2">
                      <span>Download as .MP3 Audio</span>
                      <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 text-[10px] font-mono rounded-full font-bold">Universal Format</span>
                    </h4>
                    <p className="text-xs text-gray-400 font-mono">
                      Optimized for all smartphones, tablets, players & car stereos
                    </p>
                  </div>
                </div>
                <Download className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition" />
              </button>

              {/* WEBM Master Export Button */}
              <button
                type="button"
                onClick={() => handleExportAudioFormat("webm")}
                disabled={isExporting}
                className="w-full p-4 bg-neutral-950 hover:bg-neutral-800 border border-emerald-500/40 hover:border-emerald-400 rounded-2xl flex items-center justify-between transition group cursor-pointer text-left shadow-md"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-emerald-500/20 text-emerald-300 rounded-xl group-hover:bg-emerald-500/30 transition">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-serif font-bold text-white flex items-center space-x-2">
                      <span>Download as Original Master (.WEBM)</span>
                    </h4>
                    <p className="text-xs text-gray-400 font-mono">
                      Raw stream direct from microphone / camera recording session
                    </p>
                  </div>
                </div>
                <Download className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition" />
              </button>
            </div>

            {isExporting && (
              <div className="p-4 bg-purple-950/60 border border-purple-500/40 rounded-2xl text-center space-y-2 animate-pulse">
                <RefreshCw className="w-6 h-6 text-purple-400 animate-spin mx-auto" />
                <p className="text-xs font-mono font-bold text-purple-200">
                  Processing audio & generating file download...
                </p>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gray-300 text-xs font-mono font-bold rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOCALHOST TRASH BIN & CONTENT RECYCLER MODAL */}
      {isTrashModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-neutral-900 border-2 border-red-500/40 rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[85vh] flex flex-col space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsTrashModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-neutral-950 border border-neutral-800 text-gray-400 hover:text-white rounded-full transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center shadow-lg">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-black text-white uppercase tracking-wider flex items-center space-x-2">
                    <span>Localhost Trash Bin</span>
                    <span className="px-2.5 py-0.5 bg-red-500/20 text-red-300 text-xs font-mono font-bold rounded-full">
                      {trashedItems.length} items
                    </span>
                  </h3>
                  <p className="text-xs text-gray-400 font-mono">
                    Deleted recordings are kept in local storage. You can restore or replace active content anytime.
                  </p>
                </div>
              </div>

              {trashedItems.length > 0 && (
                <button
                  onClick={handleEmptyTrash}
                  className="px-3.5 py-2 bg-red-950/90 hover:bg-red-900 border border-red-800 text-red-300 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer shadow-md"
                  title="Permanently erase all items in trash"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  <span>Empty Trash</span>
                </button>
              )}
            </div>

            {/* Trash Items List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {trashedItems.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-neutral-950/60 border border-neutral-800 rounded-2xl p-6">
                  <Archive className="w-12 h-12 text-gray-600 mx-auto" />
                  <p className="text-sm font-serif font-bold text-gray-300">
                    Your Localhost Trash Bin is empty
                  </p>
                  <p className="text-xs text-gray-500 font-mono max-w-sm mx-auto">
                    When you delete a staged or saved recording using the "DELETE" button, it moves here so you can replace or restore content whenever needed.
                  </p>
                </div>
              ) : (
                trashedItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 bg-neutral-950 border border-neutral-800 hover:border-red-500/40 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition shadow-md"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center space-x-2">
                        {item.isVideo ? (
                          <span className="p-1.5 bg-purple-500/20 text-purple-300 rounded-lg text-xs font-bold flex items-center space-x-1">
                            <Video className="w-3.5 h-3.5" />
                            <span>Video</span>
                          </span>
                        ) : (
                          <span className="p-1.5 bg-amber-500/20 text-amber-300 rounded-lg text-xs font-bold flex items-center space-x-1">
                            <Music className="w-3.5 h-3.5" />
                            <span>Audio</span>
                          </span>
                        )}

                        <span className="px-2 py-0.5 bg-neutral-800 text-gray-300 text-[10px] font-mono rounded-md">
                          {item.type === "STAGED" ? "Staged Session" : "Vault Recording"}
                        </span>

                        <span className="px-2 py-0.5 bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 text-[10px] font-mono rounded-md flex items-center space-x-1">
                          <Lock className="w-3 h-3 text-emerald-400" />
                          <span>AES-256 Encrypted in Backend</span>
                        </span>

                        <span className="text-[11px] font-mono text-gray-500">
                          Trashed: {item.deletedAt}
                        </span>
                      </div>

                      <h4 className="text-sm font-serif font-bold text-white">
                        {item.title}
                      </h4>

                      {item.notes && (
                        <p className="text-xs text-gray-400 font-mono line-clamp-1">
                          {item.notes}
                        </p>
                      )}

                      {/* Small Media Player Preview */}
                      {item.fileUrl && (
                        <div className="pt-1">
                          {item.isVideo ? (
                            <video src={item.fileUrl} controls className="w-full max-w-xs h-24 rounded-lg bg-black object-cover" />
                          ) : (
                            <audio src={item.fileUrl} controls className="w-full max-w-xs h-8 rounded-lg" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons for Trashed Item */}
                    <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                      <button
                        onClick={() => handleReplaceStudioWithTrash(item)}
                        className="px-3.5 py-2 bg-gold-500 hover:bg-gold-400 text-luxury-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition flex items-center space-x-1.5 cursor-pointer"
                        title="Replace active studio recorder content with this trashed recording"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Replace Studio Content</span>
                      </button>

                      <button
                        onClick={() => handleRestoreFromTrash(item)}
                        className="px-3.5 py-2 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-emerald-300 font-serif font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center space-x-1.5 cursor-pointer"
                        title="Restore this recording back to active library or studio preview"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Restore</span>
                      </button>

                      <button
                        onClick={() => handlePermanentDeleteFromTrash(item.id)}
                        className="p-2 bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-400 rounded-xl transition cursor-pointer"
                        title="Permanently erase from trash"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-neutral-800">
              <span className="text-[11px] text-gray-500 font-mono">
                Items stored safely on localhost disk
              </span>

              <button
                type="button"
                onClick={() => setIsTrashModalOpen(false)}
                className="px-5 py-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gray-300 text-xs font-mono font-bold rounded-xl transition cursor-pointer"
              >
                Close Bin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COPYRIGHT & FAIR USE SAFE HARBOR DISCLAIMER */}
      <div className="pt-6">
        <CopyrightDisclaimer />
      </div>

    </div>
  );
}
