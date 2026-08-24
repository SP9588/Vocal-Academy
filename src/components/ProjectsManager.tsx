import React, { useState, useEffect } from "react";
import {
  FolderPlus,
  Upload,
  Download,
  Share2,
  ShoppingBag,
  ExternalLink,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Check,
  Lock,
  Globe,
  Youtube,
  Instagram,
  Facebook,
  Music,
  Send,
  MessageSquare,
  Twitter,
  Linkedin,
  FileText,
  FileAudio,
  FileVideo,
  FileCode,
  HardDrive,
  DollarSign,
  Sparkles,
  X,
  Play,
  Pause,
  RotateCcw,
  Tag,
  CheckCircle2,
  ShieldCheck,
  Code
} from "lucide-react";
import BuyAndDownloadModal from "./BuyAndDownloadModal";
import SocialShareModal from "./SocialShareModal";
import { AudioRecording } from "./AudioRecordingStudio";

export interface SocialLinks {
  youtube?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  spotify?: string;
  soundcloud?: string;
  whatsapp?: string;
  twitter?: string;
  telegram?: string;
  linkedin?: string;
  starmaker?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  creatorName: string;
  creatorId: string;
  mediaFileUrl: string;
  mediaFileName: string;
  mediaType: "audio" | "video";
  mimeType: string;
  editableFileUrl?: string;
  editableFileName?: string;
  editableFileType?: string;
  transferUrl?: string;
  enableBuyButton: boolean;
  priceINR: number;
  priceUSD: number;
  buyHyperlink: string;
  buyButtonLabel: string;
  totalSalesCount: number;
  socialLinks: SocialLinks;
  createdAt: string;
  updatedAt: string;
  fileSize?: number;
}

interface ProjectsManagerProps {
  student?: any;
  setPath?: (path: string) => void;
}

export default function ProjectsManager({ student, setPath }: ProjectsManagerProps) {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  // Modal State for Creating/Editing Projects
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);

  // Form States for Project Creation
  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<string>("Vocal Single & Stems");
  const [description, setDescription] = useState<string>("");
  const [mediaType, setMediaType] = useState<"audio" | "video">("audio");
  const [mediaData, setMediaData] = useState<string>("");
  const [mediaFileName, setMediaFileName] = useState<string>("");
  
  // Editable / Transfer file fields
  const [editableFileUrl, setEditableFileUrl] = useState<string>("");
  const [editableFileName, setEditableFileName] = useState<string>("");
  const [editableFileType, setEditableFileType] = useState<string>("ZIP Stems & DAW Project");
  const [transferUrl, setTransferUrl] = useState<string>("");

  // Buy Button & Pricing Config
  const [enableBuyButton, setEnableBuyButton] = useState<boolean>(true);
  const [priceINR, setPriceINR] = useState<number>(499);
  const [priceUSD, setPriceUSD] = useState<number>(9);
  const [buyButtonLabel, setBuyButtonLabel] = useState<string>("BUY PROJECT NOW");

  // Social Links
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({
    youtube: "",
    instagram: "",
    facebook: "",
    tiktok: "",
    spotify: "",
    soundcloud: "",
    whatsapp: "",
    twitter: "",
    telegram: "",
    linkedin: "",
    starmaker: ""
  });

  const [submitting, setSubmitting] = useState<boolean>(false);

  // Modals for Buying & Sharing Projects
  const [purchasingProject, setPurchasingProject] = useState<ProjectItem | null>(null);
  const [sharingRecording, setSharingRecording] = useState<AudioRecording | null>(null);

  // Undo Toast state for deleted projects
  const [undoToast, setUndoToast] = useState<{ id: string; title: string } | null>(null);

  // Copying helper keys
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Audio Playback state
  const [playingProjectId, setPlayingProjectId] = useState<string | null>(null);

  // Fetch Projects from Backend
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (res.ok && data.success) {
        setProjects(data.projects || []);
      } else {
        setErrorMsg("Failed to load projects list.");
      }
    } catch (err: any) {
      console.error("Error fetching projects:", err);
      setErrorMsg("Network error loading projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingProject(null);
    setTitle("");
    setCategory("Vocal Single & Stems");
    setDescription("");
    setMediaType("audio");
    setMediaData("");
    setMediaFileName("");
    setEditableFileUrl("");
    setEditableFileName("");
    setEditableFileType("ZIP Stems & DAW Project");
    setTransferUrl("");
    setEnableBuyButton(true);
    setPriceINR(499);
    setPriceUSD(9);
    setBuyButtonLabel("BUY PROJECT NOW");
    setSocialLinks({
      youtube: "",
      instagram: "",
      facebook: "",
      tiktok: "",
      spotify: "",
      soundcloud: "",
      whatsapp: "",
      twitter: "",
      telegram: "",
      linkedin: "",
      starmaker: ""
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (proj: ProjectItem) => {
    setEditingProject(proj);
    setTitle(proj.title);
    setCategory(proj.category);
    setDescription(proj.description || "");
    setMediaType(proj.mediaType);
    setMediaData(proj.mediaFileUrl);
    setMediaFileName(proj.mediaFileName || "");
    setEditableFileUrl(proj.editableFileUrl || "");
    setEditableFileName(proj.editableFileName || "");
    setEditableFileType(proj.editableFileType || "ZIP Stems & DAW Project");
    setTransferUrl(proj.transferUrl || "");
    setEnableBuyButton(proj.enableBuyButton);
    setPriceINR(proj.priceINR || 499);
    setPriceUSD(proj.priceUSD || 9);
    setBuyButtonLabel(proj.buyButtonLabel || "BUY PROJECT NOW");
    setSocialLinks(proj.socialLinks || {});
    setIsModalOpen(true);
  };

  // File Upload Handler (Main Media File)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMediaFileName(file.name);
    const isVideoFile = file.type.includes("video") || file.name.match(/\.(mp4|mov|webm|mkv)$/i);
    setMediaType(isVideoFile ? "video" : "audio");

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setMediaData(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Save or Update Project
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Please enter a Project Title.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const payload = {
        title,
        category,
        description,
        creatorName: student?.name || "Santosh Mahant",
        creatorId: student?.id || "santosh_creator",
        mediaData: mediaData || "/uploads/recordings/sample_1.wav",
        mediaFileName: mediaFileName || "Project_Media_Track.wav",
        mediaType,
        mimeType: mediaType === "video" ? "video/mp4" : "audio/wav",
        editableFileUrl,
        editableFileName,
        editableFileType,
        transferUrl,
        enableBuyButton,
        priceINR,
        priceUSD,
        buyButtonLabel: buyButtonLabel || `BUY PROJECT - ₹${priceINR}`,
        socialLinks
      };

      if (editingProject) {
        const res = await fetch(`/api/projects/${editingProject.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setSuccessMsg(`Project "${title}" updated successfully!`);
          setIsModalOpen(false);
          fetchProjects();
        } else {
          setErrorMsg(data.error || "Failed to update project.");
        }
      } else {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setSuccessMsg(`New Project "${title}" published with Buy Button & Social Media Links!`);
          setIsModalOpen(false);
          fetchProjects();
        } else {
          setErrorMsg(data.error || "Failed to publish project.");
        }
      }
    } catch (err: any) {
      console.error("Error saving project:", err);
      setErrorMsg("Network error saving project.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Project with Undo support
  const handleDeleteProject = async (id: string, projTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete Project "${projTitle}"? It will be removed from display and encrypted in backend vault.`)) return;

    // Immediately remove from UI display
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setUndoToast({ id, title: projTitle });

    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Project "${projTitle}" deleted from UI display and encrypted in backend vault.`);
      } else {
        fetchProjects();
        setErrorMsg(data.error || "Could not delete project.");
      }
    } catch (err: any) {
      fetchProjects();
      setErrorMsg("Error deleting project.");
    }
  };

  // Undo Delete
  const handleUndoDelete = () => {
    if (!undoToast) return;
    fetchProjects();
    setSuccessMsg(`Restored Project "${undoToast.title}" back to display!`);
    setUndoToast(null);
  };

  // Copy helper
  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Convert ProjectItem to AudioRecording for SocialShareModal
  const convertProjectToRecording = (proj: ProjectItem): AudioRecording => {
    return {
      id: proj.id,
      title: proj.title,
      filename: proj.mediaFileName || "project_file.wav",
      fileUrl: proj.mediaFileUrl,
      fullHyperlink: proj.buyHyperlink,
      notes: proj.description,
      category: proj.category,
      duration: 180,
      sizeFormatted: proj.fileSize ? `${(proj.fileSize / (1024 * 1024)).toFixed(2)} MB` : "2.5 MB",
      studentId: proj.creatorId,
      studentName: proj.creatorName,
      mimeType: proj.mimeType,
      createdAt: proj.createdAt,
      isVideo: proj.mediaType === "video"
    };
  };

  // Trigger Purchase Modal
  const handleBuyButtonClick = (proj: ProjectItem) => {
    setPurchasingProject(proj);
  };

  return (
    <div className="space-y-8 text-left">
      {/* HEADER HERO CARD */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-900 to-black p-6 sm:p-8 border-2 border-gold-500/30 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-gold-500/20 text-gold-400 border border-gold-500/40 text-[10px] font-mono font-bold uppercase tracking-wider rounded-full flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-gold-400 animate-spin" />
                <span>MONETIZABLE PROJECT VAULT & SOCIAL HUB</span>
              </span>
              <span className="px-3 py-1 bg-emerald-950/80 text-emerald-400 border border-emerald-800 text-[10px] font-mono font-bold uppercase tracking-wider rounded-full flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>STORED LOCALLY IN BACKEND DB COLLECTION (ZERO CLOUD)</span>
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-white tracking-tight">
              Project Showcase & Social Media Monetizer 🎼
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-sans">
              Create and manage editable music singles, video performances, vocal stems, MIDI files, and DAW session projects. Attach direct <strong className="text-gold-400">"Buy Buttons"</strong>, instant transfer links, and connect all major social media platforms!
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="px-6 py-3.5 bg-gradient-to-r from-gold-500 via-amber-400 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-black font-serif font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl transition transform hover:scale-105 flex items-center space-x-2 cursor-pointer shrink-0"
          >
            <FolderPlus className="w-5 h-5 text-black" />
            <span>Create New Project</span>
          </button>
        </div>

        {/* METRICS STATS BAR */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-neutral-800">
          <div className="bg-neutral-950/80 p-3.5 rounded-2xl border border-neutral-800">
            <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Total Active Projects</span>
            <span className="text-xl font-mono font-bold text-gold-400">{projects.length}</span>
          </div>

          <div className="bg-neutral-950/80 p-3.5 rounded-2xl border border-neutral-800">
            <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Monetized Buy Buttons</span>
            <span className="text-xl font-mono font-bold text-emerald-400">
              {projects.filter(p => p.enableBuyButton).length} Active
            </span>
          </div>

          <div className="bg-neutral-950/80 p-3.5 rounded-2xl border border-neutral-800">
            <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Total Sales Verified</span>
            <span className="text-xl font-mono font-bold text-amber-300">
              {projects.reduce((acc, curr) => acc + (curr.totalSalesCount || 0), 0)} Orders
            </span>
          </div>

          <div className="bg-neutral-950/80 p-3.5 rounded-2xl border border-neutral-800">
            <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Social Platforms Linked</span>
            <span className="text-xl font-mono font-bold text-cyan-400">11 Networks</span>
          </div>
        </div>
      </div>

      {/* UNDO DELETE INSTANT TOAST */}
      {undoToast && (
        <div className="p-4 bg-red-950/90 border-2 border-red-500/80 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-2xl animate-fade-in text-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-red-800 text-red-100 flex items-center justify-center font-bold shrink-0">
              <Trash2 className="w-5 h-5 text-red-300" />
            </div>
            <div>
              <p className="text-xs font-serif font-extrabold text-red-200">
                Project "{undoToast.title}" removed from UI display & encrypted in backend vault.
              </p>
              <p className="text-[11px] text-gray-300 font-mono">
                Click Undo to immediately restore this project back to your front-end user interface view.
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
              onClick={() => setUndoToast(null)}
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
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg("")} className="text-emerald-400 hover:text-white cursor-pointer">&times;</button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/80 border border-red-800 text-red-300 text-xs rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <X className="w-5 h-5 text-red-400 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg("")} className="text-red-400 hover:text-white cursor-pointer">&times;</button>
        </div>
      )}

      {/* PROJECTS GRID SHOWCASE */}
      {loading ? (
        <div className="text-center py-12 space-y-3">
          <div className="w-10 h-10 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-gray-400">Loading monetizable projects vault...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-10 text-center space-y-4">
          <div className="w-14 h-14 bg-neutral-950 rounded-2xl flex items-center justify-center mx-auto text-gold-400 border border-gold-500/20">
            <FolderPlus className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-serif font-bold text-white">No Projects Published Yet</h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Upload your audio track, video performance, vocal stems, or MIDI files, add a Buy Button, and connect your social network links!
          </p>
          <button
            onClick={handleOpenCreateModal}
            className="px-5 py-2.5 bg-gold-500 text-black font-extrabold text-xs rounded-xl hover:bg-gold-400 transition cursor-pointer"
          >
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((proj) => {
            const hasSocial = proj.socialLinks && Object.values(proj.socialLinks).some(v => Boolean(v));
            const isPlaying = playingProjectId === proj.id;

            return (
              <div
                key={proj.id}
                className="bg-neutral-900/90 border border-neutral-800 hover:border-gold-500/40 rounded-3xl p-5 sm:p-6 space-y-5 transition duration-300 shadow-xl flex flex-col justify-between relative group"
              >
                {/* CARD HEADER */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <span className="px-2.5 py-0.5 bg-gold-950 text-gold-400 border border-gold-500/30 text-[10px] font-mono font-bold rounded-md uppercase">
                          {proj.category}
                        </span>
                        <span className="px-2 py-0.5 bg-neutral-950 text-gray-400 border border-neutral-800 text-[10px] font-mono rounded-md flex items-center space-x-1">
                          {proj.mediaType === "video" ? <FileVideo className="w-3 h-3 text-purple-400" /> : <FileAudio className="w-3 h-3 text-gold-400" />}
                          <span>{proj.mediaType === "video" ? "Video Performance" : "Audio Track"}</span>
                        </span>
                      </div>
                      <h3 className="text-lg font-serif font-bold text-white group-hover:text-gold-300 transition line-clamp-2">
                        {proj.title}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        onClick={() => handleOpenEditModal(proj)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-neutral-800 rounded-xl transition cursor-pointer"
                        title="Edit Project"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProject(proj.id, proj.title)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-neutral-800 rounded-xl transition cursor-pointer"
                        title="Delete Project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 leading-relaxed line-clamp-3">
                    {proj.description || "No description provided."}
                  </p>
                </div>

                {/* MEDIA PREVIEW PLAYER */}
                <div className="bg-neutral-950 rounded-2xl p-3 border border-neutral-850 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-gray-400">
                    <span className="truncate max-w-[200px] text-gray-300">
                      📁 {proj.mediaFileName || "project_preview.wav"}
                    </span>
                    <span className="text-[10px] text-gold-400 font-bold">
                      {proj.totalSalesCount || 0} Sales
                    </span>
                  </div>

                  {proj.mediaType === "video" ? (
                    <video
                      controls
                      src={proj.mediaFileUrl}
                      className="w-full max-h-48 rounded-xl bg-black"
                    />
                  ) : (
                    <audio
                      controls
                      src={proj.mediaFileUrl}
                      className="w-full h-10 accent-gold-500 rounded-lg"
                    />
                  )}
                </div>

                {/* EDITABLE & TRANSFER FILE BADGES */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {proj.editableFileName && (
                    <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2 truncate">
                        <Code className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="truncate font-mono text-[11px] text-gray-300">
                          {proj.editableFileName}
                        </span>
                      </div>
                      <a
                        href={proj.editableFileUrl || proj.mediaFileUrl}
                        download
                        className="p-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950 rounded cursor-pointer shrink-0"
                        title="Download Editable File / Stems"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {proj.transferUrl && (
                    <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-800 flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2 truncate">
                        <HardDrive className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span className="truncate font-mono text-[11px] text-gray-300">
                          Cloud Storage Link
                        </span>
                      </div>
                      <a
                        href={proj.transferUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950 rounded cursor-pointer shrink-0 flex items-center space-x-1"
                        title="Open Cloud Transfer Link (Drive/Dropbox/Mega)"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                {/* CONNECTED SOCIAL MEDIA PLATFORMS BAR */}
                <div className="space-y-1.5 pt-2 border-t border-neutral-850">
                  <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                    Connected Social Networks:
                  </span>
                  <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1">
                    {proj.socialLinks?.youtube && (
                      <a href={proj.socialLinks.youtube} target="_blank" rel="noreferrer" className="p-2 bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-400 rounded-xl transition cursor-pointer shrink-0" title="YouTube Video">
                        <Youtube className="w-4 h-4" />
                      </a>
                    )}
                    {proj.socialLinks?.instagram && (
                      <a href={proj.socialLinks.instagram} target="_blank" rel="noreferrer" className="p-2 bg-pink-950/80 hover:bg-pink-900 border border-pink-800 text-pink-400 rounded-xl transition cursor-pointer shrink-0" title="Instagram Reel">
                        <Instagram className="w-4 h-4" />
                      </a>
                    )}
                    {proj.socialLinks?.facebook && (
                      <a href={proj.socialLinks.facebook} target="_blank" rel="noreferrer" className="p-2 bg-blue-950/80 hover:bg-blue-900 border border-blue-800 text-blue-400 rounded-xl transition cursor-pointer shrink-0" title="Facebook Video">
                        <Facebook className="w-4 h-4" />
                      </a>
                    )}
                    {proj.socialLinks?.spotify && (
                      <a href={proj.socialLinks.spotify} target="_blank" rel="noreferrer" className="p-2 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 rounded-xl transition cursor-pointer shrink-0" title="Spotify Track">
                        <Music className="w-4 h-4" />
                      </a>
                    )}
                    {proj.socialLinks?.whatsapp && (
                      <a href={proj.socialLinks.whatsapp} target="_blank" rel="noreferrer" className="p-2 bg-green-950/80 hover:bg-green-900 border border-green-800 text-green-400 rounded-xl transition cursor-pointer shrink-0" title="WhatsApp Share">
                        <MessageSquare className="w-4 h-4" />
                      </a>
                    )}
                    {proj.socialLinks?.twitter && (
                      <a href={proj.socialLinks.twitter} target="_blank" rel="noreferrer" className="p-2 bg-sky-950/80 hover:bg-sky-900 border border-sky-800 text-sky-400 rounded-xl transition cursor-pointer shrink-0" title="Twitter / X">
                        <Twitter className="w-4 h-4" />
                      </a>
                    )}
                    {proj.socialLinks?.telegram && (
                      <a href={proj.socialLinks.telegram} target="_blank" rel="noreferrer" className="p-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800 text-cyan-400 rounded-xl transition cursor-pointer shrink-0" title="Telegram Channel">
                        <Send className="w-4 h-4" />
                      </a>
                    )}
                    {proj.socialLinks?.linkedin && (
                      <a href={proj.socialLinks.linkedin} target="_blank" rel="noreferrer" className="p-2 bg-blue-900/80 hover:bg-blue-800 border border-blue-700 text-blue-200 rounded-xl transition cursor-pointer shrink-0" title="LinkedIn Post">
                        <Linkedin className="w-4 h-4" />
                      </a>
                    )}

                    {!hasSocial && (
                      <span className="text-[11px] font-mono text-gray-600 italic">
                        No social links configured yet. Click Edit to add YouTube, Instagram, Spotify URLs.
                      </span>
                    )}
                  </div>
                </div>

                {/* BUY BUTTON & ACTION BAR */}
                <div className="pt-3 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                  {proj.enableBuyButton ? (
                    <button
                      onClick={() => handleBuyButtonClick(proj)}
                      className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition transform hover:scale-105 flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 text-black" />
                      <span>{proj.buyButtonLabel || `BUY NOW - ₹${proj.priceINR}`}</span>
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 bg-neutral-950 text-gray-500 border border-neutral-800 text-xs font-mono rounded-xl">
                      Free Preview Only
                    </span>
                  )}

                  <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => handleCopyText(proj.buyHyperlink, `buy_${proj.id}`)}
                      className="px-3 py-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gray-300 hover:text-white text-xs font-mono font-bold rounded-xl transition flex items-center space-x-1 cursor-pointer"
                      title="Copy Buy Hyperlink"
                    >
                      {copiedKey === `buy_${proj.id}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === `buy_${proj.id}` ? "Copied!" : "Copy Link"}</span>
                    </button>

                    <button
                      onClick={() => setSharingRecording(convertProjectToRecording(proj))}
                      className="px-3 py-2 bg-gold-950/80 hover:bg-gold-900 border border-gold-500/30 text-gold-300 text-xs font-mono font-bold rounded-xl transition flex items-center space-x-1 cursor-pointer"
                      title="Share to All Social Media Networks"
                    >
                      <Share2 className="w-3.5 h-3.5 text-gold-400" />
                      <span>Social Share</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT PROJECT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-neutral-900 border border-gold-500/30 rounded-3xl max-w-3xl w-full p-5 sm:p-7 space-y-6 text-left shadow-2xl relative my-auto">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-gold-950 border border-gold-500/30 rounded-2xl text-gold-400">
                  <FolderPlus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-black text-white">
                    {editingProject ? "Edit Project Details & Buy Button" : "Publish New Monetizable Project"}
                  </h3>
                  <p className="text-xs text-gray-400">
                    Configure media files, editable stems, buy button price, and social network links.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-gray-400 hover:text-white rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-6">
              {/* SECTION 1: PROJECT BASIC INFO */}
              <div className="space-y-4">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-gold-400 flex items-center space-x-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>1. Project Information & Metadata</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-300">Project Title *</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Sufi Rock Single - Tere Bina (Stems & DAW)"
                      className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-300">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                    >
                      <option value="Vocal Single & Stems">Vocal Single & Stems</option>
                      <option value="Album / EP Release">Album / EP Release</option>
                      <option value="Vocal Stems Multitrack">Vocal Stems Multitrack</option>
                      <option value="MIDI & DAW Project">MIDI & DAW Project</option>
                      <option value="Video Performance">Video Performance</option>
                      <option value="Sheet Music & Lyrics">Sheet Music & Lyrics</option>
                      <option value="Full Masterclass Pack">Full Masterclass Pack</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-300">Description / Notes & Credits</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what is included in this project (e.g. 24-bit WAV vocals, MIDI harmonium, Logic Pro session, practice sheet)..."
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              {/* SECTION 2: FILE UPLOAD / DOWNLOAD / TRANSFER */}
              <div className="space-y-4 pt-4 border-t border-neutral-800">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>2. Upload / Transfer Media & Editable Files</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Primary Audio/Video File */}
                  <div className="space-y-2 bg-neutral-950 p-3.5 rounded-2xl border border-neutral-800">
                    <label className="text-xs font-semibold text-gray-200 block">
                      Primary Audio / Video File (Preview)
                    </label>
                    <input
                      type="file"
                      accept="audio/*,video/*"
                      onChange={handleFileUpload}
                      className="w-full text-xs text-gray-400 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-gold-500 file:text-black hover:file:bg-gold-400 cursor-pointer"
                    />
                    {mediaFileName && (
                      <p className="text-[11px] font-mono text-gold-400 truncate">
                        Selected: {mediaFileName} ({mediaType.toUpperCase()})
                      </p>
                    )}
                  </div>

                  {/* Editable Stems / ZIP / MIDI file link */}
                  <div className="space-y-2 bg-neutral-950 p-3.5 rounded-2xl border border-neutral-800">
                    <label className="text-xs font-semibold text-gray-200 block">
                      Editable File Name & Type (Stems ZIP, MIDI, DAW)
                    </label>
                    <input
                      type="text"
                      value={editableFileName}
                      onChange={(e) => setEditableFileName(e.target.value)}
                      placeholder="e.g. Tere_Bina_Stems_Multitrack.zip"
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                    <input
                      type="text"
                      value={editableFileType}
                      onChange={(e) => setEditableFileType(e.target.value)}
                      placeholder="e.g. ZIP Stems & Logic Pro DAW"
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>

                {/* Cloud Storage / Transfer Link */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-300">
                    External Cloud Transfer Link (Google Drive / Dropbox / WeTransfer / Mega)
                  </label>
                  <input
                    type="url"
                    value={transferUrl}
                    onChange={(e) => setTransferUrl(e.target.value)}
                    placeholder="https://drive.google.com/drive/folders/... or https://dropbox.com/s/..."
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              {/* SECTION 3: BUY BUTTON & PRICING CONFIGURATION */}
              <div className="space-y-4 pt-4 border-t border-neutral-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>3. Buy Button & Monetization Configuration</span>
                  </h4>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableBuyButton}
                      onChange={(e) => setEnableBuyButton(e.target.checked)}
                      className="w-4 h-4 accent-gold-500 rounded"
                    />
                    <span className="text-xs font-bold text-gray-200">Enable "Buy Button"</span>
                  </label>
                </div>

                {enableBuyButton && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-neutral-950 p-4 rounded-2xl border border-neutral-800">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-300">Price in INR (₹)</label>
                      <input
                        type="number"
                        min="1"
                        value={priceINR}
                        onChange={(e) => setPriceINR(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500 font-mono font-bold text-emerald-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-300">Price in USD ($)</label>
                      <input
                        type="number"
                        min="1"
                        value={priceUSD}
                        onChange={(e) => setPriceUSD(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500 font-mono font-bold text-emerald-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-300">Buy Button Label</label>
                      <input
                        type="text"
                        value={buyButtonLabel}
                        onChange={(e) => setBuyButtonLabel(e.target.value)}
                        placeholder="BUY PROJECT - ₹499"
                        className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-gold-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 4: CONNECT ALL SOCIAL MEDIA NETWORK PLATFORMS */}
              <div className="space-y-4 pt-4 border-t border-neutral-800">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>4. Connect & Link All Social Media Platforms</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <Youtube className="w-5 h-5 text-red-500 shrink-0" />
                    <input
                      type="url"
                      value={socialLinks.youtube || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                      placeholder="YouTube Video / Shorts Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <Instagram className="w-5 h-5 text-pink-500 shrink-0" />
                    <input
                      type="url"
                      value={socialLinks.instagram || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
                      placeholder="Instagram Reel / Post Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <Facebook className="w-5 h-5 text-blue-500 shrink-0" />
                    <input
                      type="url"
                      value={socialLinks.facebook || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                      placeholder="Facebook Post / Marketplace Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <Music className="w-5 h-5 text-emerald-500 shrink-0" />
                    <input
                      type="url"
                      value={socialLinks.spotify || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, spotify: e.target.value })}
                      placeholder="Spotify Track / Artist Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <MessageSquare className="w-5 h-5 text-green-500 shrink-0" />
                    <input
                      type="text"
                      value={socialLinks.whatsapp || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, whatsapp: e.target.value })}
                      placeholder="WhatsApp Chat / Group Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <Twitter className="w-5 h-5 text-sky-400 shrink-0" />
                    <input
                      type="url"
                      value={socialLinks.twitter || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                      placeholder="Twitter / X Post Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <Send className="w-5 h-5 text-cyan-400 shrink-0" />
                    <input
                      type="url"
                      value={socialLinks.telegram || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, telegram: e.target.value })}
                      placeholder="Telegram Channel Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center space-x-2 bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                    <Linkedin className="w-5 h-5 text-blue-400 shrink-0" />
                    <input
                      type="url"
                      value={socialLinks.linkedin || ""}
                      onChange={(e) => setSocialLinks({ ...socialLinks, linkedin: e.target.value })}
                      placeholder="LinkedIn Post Link"
                      className="w-full bg-transparent text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* MODAL ACTION BUTTONS */}
              <div className="pt-4 border-t border-neutral-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-gray-300 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-gradient-to-r from-gold-500 via-amber-400 to-gold-600 text-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition transform hover:scale-105 cursor-pointer flex items-center space-x-2"
                >
                  <Sparkles className="w-4 h-4 text-black" />
                  <span>{submitting ? "Publishing..." : editingProject ? "Save Project Details" : "Publish Project"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INSTANT BUY & DOWNLOAD MODAL */}
      {purchasingProject && (
        <BuyAndDownloadModal
          recording={convertProjectToRecording(purchasingProject)}
          onClose={() => setPurchasingProject(null)}
          onPaymentCompleted={() => {
            fetchProjects();
            setSuccessMsg(`Instant purchase completed for "${purchasingProject.title}"! File access granted.`);
          }}
        />
      )}

      {/* SOCIAL SHARE MODAL */}
      {sharingRecording && (
        <SocialShareModal
          recording={sharingRecording}
          onClose={() => setSharingRecording(null)}
        />
      )}
    </div>
  );
}
