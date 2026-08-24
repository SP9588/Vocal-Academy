import React, { useState, useEffect, useRef } from "react";
import BuyAndDownloadModal from "./BuyAndDownloadModal";
import SocialShareModal from "./SocialShareModal";
import { AudioRecording } from "./AudioRecordingStudio";
import {
  Library,
  Music,
  Video,
  Play,
  Pause,
  Search,
  Filter,
  Folder,
  Star,
  Download,
  Share2,
  Edit3,
  Trash2,
  Clock,
  Check,
  Copy,
  Film,
  FileAudio,
  FileVideo,
  RefreshCw,
  Sparkles,
  SlidersHorizontal,
  Tag,
  Eye,
  X,
  Volume2,
  Plus,
  Mic,
  Award,
  ShoppingBag,
  UploadCloud,
  Upload,
  HardDrive,
  Lock,
  CheckCircle2,
  RotateCcw
} from "lucide-react";

interface StudentLibrarySectionProps {
  student?: any;
  onOpenStudio?: () => void;
}

export default function StudentLibrarySection({ student, onOpenStudio }: StudentLibrarySectionProps) {
  const [recordings, setRecordings] = useState<AudioRecording[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Filters & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [mediaTypeFilter, setMediaTypeFilter] = useState<"ALL" | "VIDEO" | "AUDIO">("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "duration" | "title">("newest");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string>("All");

  // Local Starred items state (persisted in localStorage or server)
  const [starredIds, setStarredIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("bva_starred_recordings");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active Playback, Share & Buy Portal State
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);
  const [activeVideoModal, setActiveVideoModal] = useState<AudioRecording | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [buyingRecording, setBuyingRecording] = useState<AudioRecording | null>(null);
  const [sharingRecording, setSharingRecording] = useState<AudioRecording | null>(null);

  // Purchased Recordings state (persisted in localStorage)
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

  // File Upload State & Dropzone Ref
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Direct File Upload from Computer or Mobile Phone
  const handleDirectFileUpload = async (file: File) => {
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
          title: cleanName || (isVid ? "Uploaded Video Performance" : "Uploaded Vocal Track"),
          notes: `Uploaded file from device (${file.name}, ${(file.size / (1024 * 1024)).toFixed(2)} MB)`,
          category: isVid ? "Video Performance" : "Kharaj Riyaaz",
          duration: 0,
          studentId: student?.id || "guest",
          studentName: student?.name || "Academy Vocalist",
          isVideo: isVid
        };

        const res = await fetch("/api/audio/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (data.success) {
          setSuccessMsg(`File "${file.name}" uploaded & saved directly on the backend server! Available to all users.`);
          fetchRecordings();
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

  const handleDropFile = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleDirectFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Edit Recording Details State
  const [editingRecording, setEditingRecording] = useState<AudioRecording | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const categories = [
    "All",
    "Video Performance",
    "Kharaj Riyaaz",
    "Alankar Practice",
    "Vocal Expression",
    "Song Cover",
    "Class Submission",
    "Uncategorized"
  ];

  const [undoToastItem, setUndoToastItem] = useState<{ id: string; title: string } | null>(null);
  const folders = ["All", "Riyaaz Archives", "Audition Tapes", "Homework Submissions", "Favorites"];

  useEffect(() => {
    fetchRecordings();
  }, [student]);

  useEffect(() => {
    localStorage.setItem("bva_starred_recordings", JSON.stringify(starredIds));
  }, [starredIds]);

  const fetchRecordings = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/audio/recordings");
      const data = await res.json();
      if (data.success && Array.isArray(data.recordings)) {
        // Filter student specific if needed or display student's recordings
        setRecordings(data.recordings);
      } else {
        setRecordings([]);
      }
    } catch (err) {
      console.error("Failed to load library recordings:", err);
      setErrorMsg("Could not load recorded sessions from cloud vault.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleStar = (id: string) => {
    setStarredIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDelete = async (id: string) => {
    const target = recordings.find((r) => r.id === id);
    if (!target) return;

    if (!window.confirm(`Are you sure you want to delete "${target.title}"? It will be removed from your UI display and stored safely in backend encrypted trash.`)) return;

    // Immediately remove from front-end display UI
    setRecordings((prev) => prev.filter((r) => r.id !== id));
    setUndoToastItem({ id: target.id, title: target.title });

    try {
      const trashedEntry = {
        id: `trash_server_${Date.now()}_${target.id}`,
        originalId: target.id,
        title: target.title,
        notes: target.notes || "",
        category: target.category || "Student Library Recording",
        duration: target.duration,
        isVideo: target.isVideo || target.mimeType?.includes("video") || false,
        fileUrl: target.fileUrl,
        deletedAt: new Date().toLocaleString(),
        type: "SERVER",
        mimeType: target.mimeType
      };

      try {
        const saved = localStorage.getItem("studio_local_trash_items");
        const list = saved ? JSON.parse(saved) : [];
        list.unshift(trashedEntry);
        localStorage.setItem("studio_local_trash_items", JSON.stringify(list));
      } catch (e) {
        console.error("Error saving item to local trash:", e);
      }

      const res = await fetch(`/api/audio/recordings/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`"${target.title}" removed from UI display and encrypted in backend trash vault.`);
      } else {
        fetchRecordings();
        setErrorMsg(data.error || "Could not delete recording.");
      }
    } catch (err: any) {
      fetchRecordings();
      setErrorMsg("Failed to delete recording: " + err.message);
    }
  };

  const handleUndoDelete = async () => {
    if (!undoToastItem) return;
    const targetId = undoToastItem.id;
    try {
      const res = await fetch(`/api/audio/recordings/${targetId}/undo`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Restored "${undoToastItem.title}" back to active UI display!`);
        fetchRecordings();
      } else {
        setErrorMsg(data.error || "Failed to restore recording.");
      }
      setUndoToastItem(null);
    } catch (err: any) {
      setErrorMsg("Undo failed: " + err.message);
    }
  };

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
        setSuccessMsg("Recording details updated!");
        setEditingRecording(null);
        fetchRecordings();
      } else {
        setErrorMsg(data.error || "Failed to update recording.");
      }
    } catch (err: any) {
      setErrorMsg("Failed to update recording: " + err.message);
    }
  };

  const handleCopyLink = (rec: AudioRecording) => {
    const url = rec.fullHyperlink || `${window.location.origin}${rec.fileUrl}`;
    navigator.clipboard.writeText(url);
    setCopiedId(rec.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleShare = async (rec: AudioRecording) => {
    const url = rec.fullHyperlink || `${window.location.origin}${rec.fileUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: rec.title,
          text: `Check out my recorded singing session: ${rec.title}`,
          url: url
        });
      } catch {
        handleCopyLink(rec);
      }
    } else {
      handleCopyLink(rec);
    }
  };

  // Filter & Sorting Logic
  const filteredRecordings = recordings
    .filter((rec) => {
      const isVid = rec.isVideo || rec.mimeType?.includes("video");
      if (mediaTypeFilter === "VIDEO" && !isVid) return false;
      if (mediaTypeFilter === "AUDIO" && isVid) return false;

      if (selectedCategory !== "All" && rec.category !== selectedCategory) return false;

      if (showFavoritesOnly && !starredIds.includes(rec.id)) return false;

      if (selectedFolder === "Favorites" && !starredIds.includes(rec.id)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = rec.title?.toLowerCase().includes(q);
        const notesMatch = rec.notes?.toLowerCase().includes(q);
        const catMatch = rec.category?.toLowerCase().includes(q);
        if (!titleMatch && !notesMatch && !catMatch) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === "duration") return (b.duration || 0) - (a.duration || 0);
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });

  // Calculate Metrics
  const totalVideoCount = recordings.filter((r) => r.isVideo || r.mimeType?.includes("video")).length;
  const totalAudioCount = recordings.filter((r) => !r.isVideo && !r.mimeType?.includes("video")).length;
  const totalDurationSecs = recordings.reduce((acc, curr) => acc + (curr.duration || 0), 0);
  const totalHours = (totalDurationSecs / 3600).toFixed(1);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="space-y-8">
      {/* LIBRARY HERO HEADER */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-gold-500/25 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-gold-950/80 border border-gold-500/30 text-gold-400 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider">
              <Library className="w-3.5 h-3.5 text-gold-400" />
              <span>Dedicated Recorded Singing Sessions Vault</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-white tracking-tight">
              My Recorded <span className="text-gold-400">Sessions Library</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              Browse, search, organize, play, and share your complete history of video performances, Riyaaz exercises, and class submissions in high fidelity.
            </p>
          </div>

          {onOpenStudio && (
            <button
              onClick={onOpenStudio}
              className="px-6 py-3.5 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-xl hover:brightness-110 transition flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>Record New Session</span>
            </button>
          )}
        </div>

        {/* METRICS SUMMARY COUNTERS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-neutral-800/80">
          <div className="bg-neutral-950/80 p-4 rounded-2xl border border-neutral-800/80 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">Total Sessions</span>
            <div className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center space-x-2">
              <Library className="w-5 h-5 text-gold-400" />
              <span>{recordings.length}</span>
            </div>
          </div>

          <div className="bg-neutral-950/80 p-4 rounded-2xl border border-neutral-800/80 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">Video Clips</span>
            <div className="text-xl sm:text-2xl font-serif font-bold text-amber-400 flex items-center space-x-2">
              <Video className="w-5 h-5 text-amber-400" />
              <span>{totalVideoCount}</span>
            </div>
          </div>

          <div className="bg-neutral-950/80 p-4 rounded-2xl border border-neutral-800/80 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">Audio Tracks</span>
            <div className="text-xl sm:text-2xl font-serif font-bold text-emerald-400 flex items-center space-x-2">
              <Music className="w-5 h-5 text-emerald-400" />
              <span>{totalAudioCount}</span>
            </div>
          </div>

          <div className="bg-neutral-950/80 p-4 rounded-2xl border border-neutral-800/80 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">Total Recorded</span>
            <div className="text-xl sm:text-2xl font-serif font-bold text-gold-400 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-gold-400" />
              <span>{totalHours} hrs</span>
            </div>
          </div>
        </div>
      </div>

      {/* UNDO DELETE INSTANT BANNER */}
      {undoToastItem && (
        <div className="p-4 bg-red-950/90 border-2 border-red-500/80 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-2xl animate-fade-in text-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-red-800 text-red-100 flex items-center justify-center font-bold shrink-0">
              <Trash2 className="w-5 h-5 text-red-300" />
            </div>
            <div>
              <p className="text-xs font-serif font-extrabold text-red-200">
                "{undoToastItem.title}" removed from UI display & encrypted in backend trash.
              </p>
              <p className="text-[11px] text-gray-300 font-mono">
                Click Undo to immediately restore this content back to your front-end user interface view.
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
      {successMsg && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs rounded-2xl flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg("")} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-950/80 border border-red-800 text-red-300 text-xs rounded-2xl flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg("")} className="text-red-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CLOUD MEDIA STORAGE & HYPERLINK VAULT UPLOADER */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDropFile}
        className={`bg-gradient-to-b from-neutral-900 to-neutral-950 border-2 border-dashed transition duration-300 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl relative ${
          isDragOver 
            ? "border-gold-400 bg-gold-500/10 scale-[1.01]" 
            : "border-gold-500/30 hover:border-gold-500/60"
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files?.[0] && handleDirectFileUpload(e.target.files[0])}
          accept="video/*,audio/*"
          className="hidden"
        />

        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-gold-950/90 border border-gold-500/40 text-gold-400 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider">
          <HardDrive className="w-3.5 h-3.5 text-gold-400" />
          <span>Cloud Media Storage & Hyperlink Vault</span>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-400 mx-auto shadow-inner">
          <UploadCloud className={`w-8 h-8 ${isUploading ? "animate-bounce text-emerald-400" : ""}`} />
        </div>

        <div className="space-y-1.5 max-w-2xl mx-auto">
          <h3 className="text-lg sm:text-xl font-serif font-black text-white">
            Upload Songs, Audio & Video Clips to Cloud Vault
          </h3>
          <p className="text-xs text-gray-300 font-light leading-relaxed">
            Drag & drop or select new songs, audio riyaaz tracks, or video files from your device. Every uploaded file is stored in the <strong>Cloud Media Vault</strong> and automatically assigned a shareable <strong>"Buy & Unlock (₹5)" Hyperlink</strong> for listening, streaming, and selling with instant UPI deduction.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <span className="px-2.5 py-1 bg-neutral-950 border border-neutral-800 rounded-lg text-[10px] font-mono text-gray-400">
            FORMATS: MP3, WAV, WEBM, MP4, M4A, MOV, OGG
          </span>
          <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-[10px] font-mono text-emerald-400 font-bold flex items-center space-x-1">
            <Lock className="w-3 h-3 text-emerald-400" />
            <span>HYPERLINK VAULT ENCRYPTED & HOSTED</span>
          </span>
        </div>

        <div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-7 py-3.5 bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 text-luxury-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-xl hover:brightness-110 transition cursor-pointer inline-flex items-center space-x-2"
          >
            <Upload className="w-4 h-4" />
            <span>{isUploading ? "Uploading to Cloud Vault..." : "Upload New File to Vault"}</span>
          </button>
        </div>
      </div>

      {/* ORGANIZER & CONTROLS TOOLBAR */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-5 shadow-xl">
        {/* Top Control Line: Search + Type Selector + Sort */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search library sessions by title, notes, or category..."
              className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-3 text-gray-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Media Type Filter Tabs */}
          <div className="flex items-center space-x-1 bg-neutral-950 p-1 border border-neutral-800 rounded-xl shrink-0">
            <button
              onClick={() => setMediaTypeFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                mediaTypeFilter === "ALL" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"
              }`}
            >
              All ({recordings.length})
            </button>
            <button
              onClick={() => setMediaTypeFilter("VIDEO")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center space-x-1 cursor-pointer ${
                mediaTypeFilter === "VIDEO" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video ({totalVideoCount})</span>
            </button>
            <button
              onClick={() => setMediaTypeFilter("AUDIO")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center space-x-1 cursor-pointer ${
                mediaTypeFilter === "AUDIO" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Audio ({totalAudioCount})</span>
            </button>
          </div>

          {/* Sorting Dropdown */}
          <div className="flex items-center space-x-2 shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gold-400" />
            <span className="text-xs text-gray-400 font-mono">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="duration">Longest Duration</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Secondary Category & Favorites Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-800 text-xs">
          {/* Category Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-mono text-gray-400 flex items-center space-x-1 shrink-0">
              <Tag className="w-3 h-3 text-gold-400" />
              <span>Category:</span>
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-gold-500/20 text-gold-400 border border-gold-500/40"
                    : "bg-neutral-950 text-gray-400 border border-neutral-800 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Starred Favorites Toggle */}
          <button
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
              showFavoritesOnly
                ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                : "bg-neutral-950 text-gray-400 border border-neutral-800 hover:text-white"
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${showFavoritesOnly ? "fill-amber-400 text-amber-400" : ""}`} />
            <span>Starred ({starredIds.length})</span>
          </button>
        </div>
      </div>

      {/* SESSIONS GRID DISPLAY */}
      {isLoading ? (
        <div className="text-center py-16 space-y-3 bg-neutral-900 border border-neutral-800 rounded-3xl">
          <RefreshCw className="w-8 h-8 text-gold-400 animate-spin mx-auto" />
          <p className="text-xs text-gray-400 font-mono">Fetching recorded singing sessions...</p>
        </div>
      ) : filteredRecordings.length === 0 ? (
        <div className="text-center py-16 bg-neutral-900 border border-neutral-800 rounded-3xl p-8 space-y-4">
          <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-full w-16 h-16 mx-auto flex items-center justify-center text-gray-500">
            <Film className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif font-bold text-white">No Sessions Found in Library</h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            {searchQuery || selectedCategory !== "All" || showFavoritesOnly
              ? "No recorded sessions match your current filter criteria. Try clearing search filters."
              : "You haven't saved any video performances or audio riyaaz sessions yet."}
          </p>
          {(searchQuery || selectedCategory !== "All" || showFavoritesOnly) && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setShowFavoritesOnly(false);
                setMediaTypeFilter("ALL");
              }}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs rounded-xl transition"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRecordings.map((rec) => {
            const isVid = rec.isVideo || rec.mimeType?.includes("video");
            const isStarred = starredIds.includes(rec.id);
            const fullUrl = rec.fullHyperlink || `${window.location.origin}${rec.fileUrl}`;

            return (
              <div
                key={rec.id}
                className="bg-neutral-900 border border-neutral-800 hover:border-gold-500/40 rounded-3xl p-6 transition duration-300 space-y-5 relative flex flex-col justify-between group shadow-xl"
              >
                {/* Header: Title, Category, Star, Actions */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-mono rounded-md font-bold flex items-center space-x-1 ${
                          isVid
                            ? "bg-amber-500/10 border border-amber-500/30 text-amber-400"
                            : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                        }`}
                      >
                        {isVid ? <FileVideo className="w-3 h-3" /> : <FileAudio className="w-3 h-3" />}
                        <span>{isVid ? "VIDEO PERFORMANCE" : "AUDIO RIYAAZ"}</span>
                      </span>

                      <span className="px-2.5 py-0.5 bg-neutral-950 border border-neutral-800 text-gray-300 text-[10px] font-mono rounded-md font-semibold">
                        {rec.category || "General Session"}
                      </span>
                    </div>

                    {/* Star Favorite Button */}
                    <button
                      onClick={() => toggleStar(rec.id)}
                      className={`p-2 rounded-xl border transition cursor-pointer ${
                        isStarred
                          ? "bg-amber-500/20 border-amber-500/40 text-amber-400"
                          : "bg-neutral-950 border-neutral-800 text-gray-500 hover:text-white"
                      }`}
                      title={isStarred ? "Remove from Starred" : "Add to Starred"}
                    >
                      <Star className={`w-4 h-4 ${isStarred ? "fill-amber-400" : ""}`} />
                    </button>
                  </div>

                  <div>
                    <h4 className="text-lg font-serif font-bold text-white group-hover:text-gold-400 transition">
                      {rec.title}
                    </h4>
                    {rec.notes && (
                      <p className="text-xs text-gray-400 mt-1 italic font-light line-clamp-2">
                        "{rec.notes}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] text-gray-500 font-mono">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-gold-400" />
                      <span>{new Date(rec.createdAt).toLocaleDateString()}</span>
                    </span>
                    
                    {purchasedIds.includes(rec.id) ? (
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] rounded-md font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>PURCHASED & UNLOCKED</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] rounded-md font-bold flex items-center space-x-1">
                        <Lock className="w-3 h-3 text-amber-400" />
                        <span>PAYMENT REQUIRED (₹5)</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* MEDIA PREVIEW / PLAYER AREA */}
                <div className="space-y-3 pt-2 border-t border-neutral-800/80">
                  {isVid ? (
                    <div className="relative rounded-2xl overflow-hidden bg-black border border-neutral-800">
                      <video
                        src={rec.fileUrl}
                        controls
                        preload="metadata"
                        className="w-full max-h-60 rounded-2xl object-cover"
                      />
                    </div>
                  ) : (
                    <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-2">
                      <audio src={rec.fileUrl} controls className="w-full h-9 rounded-lg" />
                    </div>
                  )}

                  {/* DIRECT CLOUD VAULT HYPERLINK & BUY LINK */}
                  <div className="bg-neutral-950 border border-gold-500/30 p-3 rounded-2xl space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[10px] font-mono text-gold-400 font-bold">
                      <span className="flex items-center space-x-1">
                        <HardDrive className="w-3.5 h-3.5 text-gold-400" />
                        <span>CLOUD VAULT HYPERLINK (BUY & UNLOCK)</span>
                      </span>
                      <span className="text-gray-400 font-normal">
                        {purchasedIds.includes(rec.id) ? "UNLOCKED" : "LOCKED (SELLABLE @ ₹5)"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-neutral-900 border border-neutral-800 px-3 py-2 rounded-xl">
                      <div className="flex items-center space-x-1.5 overflow-hidden pr-2">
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
                          className="text-[11px] font-mono text-gold-400 hover:text-gold-300 truncate cursor-pointer font-semibold underline decoration-gold-500/40"
                          title={purchasedIds.includes(rec.id) ? "Click to open unlocked media file" : "Click to Buy & Unlock this file"}
                        >
                          {fullUrl}
                        </a>
                      </div>
                      <button
                        onClick={() => {
                          if (purchasedIds.includes(rec.id)) {
                            handleCopyLink(rec);
                          } else {
                            setBuyingRecording(rec);
                          }
                        }}
                        className="px-2.5 py-1 bg-gold-500/20 hover:bg-gold-500/30 border border-gold-500/40 text-gold-300 text-[10px] font-mono font-bold rounded-lg shrink-0 cursor-pointer transition flex items-center space-x-1"
                      >
                        {copiedId === rec.id ? (
                          <span>Copied!</span>
                        ) : purchasedIds.includes(rec.id) ? (
                          <span>Copy Hyperlink</span>
                        ) : (
                          <>
                            <ShoppingBag className="w-3 h-3 text-gold-400" />
                            <span>Buy & Unlock (₹5)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* FOOTER ACTION BUTTONS */}
                  <div className="flex items-center justify-between pt-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setEditingRecording(rec);
                          setEditTitle(rec.title);
                          setEditCategory(rec.category);
                          setEditNotes(rec.notes || "");
                        }}
                        className="p-2 bg-neutral-950 hover:bg-neutral-800 text-gray-300 hover:text-white rounded-xl border border-neutral-800 transition text-xs flex items-center space-x-1 cursor-pointer"
                        title="Edit Details"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                        <span className="text-[11px] font-medium">Edit</span>
                      </button>

                      <button
                        onClick={() => handleDelete(rec.id)}
                        className="px-3 py-2 bg-red-950/80 hover:bg-red-900 border border-red-800/80 text-red-300 rounded-xl transition text-xs flex items-center space-x-1 cursor-pointer font-bold"
                        title="Delete Content File from Library"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        <span>Delete Content</span>
                      </button>
                    </div>

                    <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                      {!purchasedIds.includes(rec.id) ? (
                        <button
                          onClick={() => setBuyingRecording(rec)}
                          className="px-4 py-2 bg-gradient-to-r from-gold-400 via-gold-500 to-amber-500 hover:brightness-110 text-luxury-black font-extrabold rounded-xl text-xs font-mono transition flex items-center space-x-1.5 cursor-pointer shadow-lg"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Buy to Unlock & Download (₹5)</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setSharingRecording(rec);
                            }}
                            className="px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </button>

                          <a
                            href={`/api/audio/download/${rec.id}`}
                            download={`${rec.title.replace(/[^a-zA-Z0-9_-]/g, "_")}.${isVid ? 'webm' : 'webm'}`}
                            className="px-3.5 py-1.5 bg-gold-500 hover:bg-gold-400 text-luxury-black font-bold rounded-xl text-xs font-mono transition flex items-center space-x-1 cursor-pointer shadow-md"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download File</span>
                          </a>

                          <button
                            onClick={() => handleDelete(rec.id)}
                            className="px-3.5 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-300 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1 cursor-pointer shadow-md"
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
              </div>
            );
          })}
        </div>
      )}

      {/* EDIT SESSION MODAL */}
      {editingRecording && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-gold-500/30 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl text-left">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-lg font-serif font-bold text-white flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-gold-400" />
                <span>Edit Session Details</span>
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
                  Session Title *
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
                  Category Tag
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                >
                  {categories.filter((c) => c !== "All").map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-300 uppercase mb-1">
                  Practice Notes / Remarks
                </label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setEditingRecording(null)}
                  className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-gray-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleEditSave}
                  className="px-5 py-2.5 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg hover:brightness-110"
                >
                  Save Changes
                </button>
              </div>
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

      {/* MULTI-PLATFORM SOCIAL SHARE MODAL */}
      {sharingRecording && (
        <SocialShareModal
          recording={sharingRecording}
          onClose={() => setSharingRecording(null)}
        />
      )}
    </div>
  );
}
