import React, { useState } from "react";
import { 
  X, 
  Share2, 
  Facebook, 
  Instagram, 
  Youtube, 
  Twitter, 
  Send, 
  MessageSquare, 
  Pin, 
  Music, 
  Store, 
  Copy, 
  Check, 
  ExternalLink, 
  Sparkles, 
  Tag, 
  DollarSign, 
  Globe, 
  FileVideo, 
  FileAudio, 
  Download,
  ShieldCheck,
  ShoppingBag
} from "lucide-react";
import { AudioRecording } from "./AudioRecordingStudio";

interface SocialShareModalProps {
  recording: AudioRecording;
  onClose: () => void;
}

export default function SocialShareModal({ recording, onClose }: SocialShareModalProps) {
  const [activeTab, setActiveTab] = useState<
    "ALL" | "FACEBOOK_MARKETPLACE" | "INSTAGRAM" | "YOUTUBE" | "WHATSAPP" | "STARMAKER" | "DISCORD" | "PINTEREST"
  >("ALL");

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Facebook Marketplace Listing State
  const [itemTitle, setItemTitle] = useState(`${recording.title} - Vocal Performance / Audio Gear`);
  const [itemPrice, setItemPrice] = useState("499");
  const [itemCategory, setItemCategory] = useState("Musical Instruments / Vocal Equipment");
  const [itemCondition, setItemCondition] = useState("New / Digital Performance Access");
  const [itemLocation, setItemLocation] = useState("India / Online Access");
  const [itemDescription, setItemDescription] = useState(
    `🎼 Premium Vocal Track / Masterclass Access: "${recording.title}".\n\nCategory: ${recording.category}\nListen/Watch Live Demo: ${recording.fullHyperlink || `${window.location.origin}${recording.fileUrl}`}\n\nCoached under Bollywood Vocal Academy with Coach Santosh Mahant.`
  );

  const fullUrl = recording.fullHyperlink || `${window.location.origin}${recording.fileUrl}`;
  const isVid = recording.isVideo || recording.mimeType?.includes("video");
  const mediaLabel = isVid ? "Video Performance" : "Swar Riyaaz Audio";

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: recording.title,
          text: `🎼 ${recording.title} - ${mediaLabel} on Bollywood Vocal Academy`,
          url: fullUrl
        });
      } catch (e) {
        // Fallback to copy link
        handleCopyText(fullUrl, "native_share");
      }
    } else {
      handleCopyText(fullUrl, "native_share");
    }
  };

  // Pre-formatted share strings
  const shareText = `🎼 Listen to my ${mediaLabel} "${recording.title}" on Bollywood Vocal Academy!\n\n🔗 ${fullUrl}`;
  const encodedText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(fullUrl);

  // Direct Social Share URLs
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const facebookMarketplaceUrl = `https://www.facebook.com/marketplace/create/item`;
  const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodedText}&hashtags=BollywoodVocalAcademy,Riyaaz,Singing`;
  const threadsShareUrl = `https://www.threads.net/intent/post?text=${encodedText}`;
  const waPersonalUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
  const waBusinessUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`[ACADEMY OFFICIAL] ${shareText}`)}`;
  const telegramShareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(`🎼 ${recording.title} - Bollywood Vocal Academy Performance`)}`;
  const pinterestShareUrl = `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodeURIComponent(recording.title)}`;
  const youtubeUploadUrl = `https://www.youtube.com/upload`;
  const instagramWebUrl = `https://www.instagram.com/`;
  const starMakerWebUrl = `https://www.starmakerstudios.com/`;
  const starMakerAppUrl = `starmaker://cover?title=${encodeURIComponent(recording.title)}&url=${encodedUrl}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-neutral-900 border border-gold-500/30 rounded-3xl max-w-3xl w-full p-5 sm:p-7 space-y-6 text-left shadow-2xl relative my-auto">
        
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-neutral-950 text-gray-400 hover:text-white rounded-full border border-neutral-800 cursor-pointer transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HEADER */}
        <div className="space-y-2 border-b border-neutral-800 pb-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-gold-500/10 border border-gold-500/30 rounded-full text-gold-400 text-[11px] font-mono">
            <Share2 className="w-3.5 h-3.5" />
            <span>MULTI-PLATFORM SOCIAL MEDIA & MARKETPLACE PUBLISHING</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-black text-white">
            Share "{recording.title}" Across All Networks
          </h2>
          <p className="text-xs text-gray-400 font-light">
            Instantly publish or list your video performance and audio riyaaz tracks across Facebook (including Facebook Marketplace), Instagram, YouTube, WhatsApp, Telegram, Twitter (X), Threads, Discord, Pinterest & StarMaker App.
          </p>
        </div>

        {/* ACCESSIBLE BUY & DIRECT DOWNLOAD HYPERLINK BAR */}
        <div className="p-3.5 bg-neutral-950 border border-gold-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 overflow-hidden w-full sm:w-auto">
            <ShoppingBag className="w-4 h-4 text-gold-400 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-gray-400 font-mono block uppercase">Accessible Hyperlink to Buy / Download File:</span>
              <a
                href={recording.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-gold-400 hover:underline font-mono truncate font-bold block"
                title="Direct link to audio/video file"
              >
                {fullUrl}
              </a>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0 w-full sm:w-auto justify-end flex-wrap gap-y-2">
            <button
              onClick={handleNativeShare}
              className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-luxury-black font-extrabold rounded-xl text-xs font-mono transition flex items-center space-x-1.5 cursor-pointer shadow-md"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share via Device Apps</span>
            </button>

            <button
              onClick={() => handleCopyText(fullUrl, "direct_hyperlink")}
              className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-gray-300 border border-neutral-800 rounded-xl text-xs font-mono transition cursor-pointer"
            >
              {copiedKey === "direct_hyperlink" ? "Copied Link!" : "Copy Hyperlink"}
            </button>

            <a
              href={`/api/audio/download/${recording.id}`}
              download={`${recording.title.replace(/[^a-zA-Z0-9_-]/g, "_")}.${isVid ? 'webm' : 'webm'}`}
              className="px-3.5 py-1.5 bg-gold-500 hover:bg-gold-400 text-luxury-black font-extrabold rounded-xl text-xs transition flex items-center space-x-1.5 cursor-pointer shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Buy & Download File</span>
            </a>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex flex-wrap gap-2 border-b border-neutral-800 pb-3">
          <button
            onClick={() => setActiveTab("ALL")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
              activeTab === "ALL" 
                ? "bg-gold-500 text-luxury-black" 
                : "bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800"
            }`}
          >
            All Platforms
          </button>

          <button
            onClick={() => setActiveTab("FACEBOOK_MARKETPLACE")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === "FACEBOOK_MARKETPLACE" 
                ? "bg-blue-600 text-white shadow-lg" 
                : "bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800"
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Facebook & Marketplace</span>
          </button>

          <button
            onClick={() => setActiveTab("INSTAGRAM")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === "INSTAGRAM" 
                ? "bg-pink-600 text-white shadow-lg" 
                : "bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800"
            }`}
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>Instagram</span>
          </button>

          <button
            onClick={() => setActiveTab("YOUTUBE")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === "YOUTUBE" 
                ? "bg-red-600 text-white shadow-lg" 
                : "bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800"
            }`}
          >
            <Youtube className="w-3.5 h-3.5" />
            <span>YouTube / Shorts</span>
          </button>

          <button
            onClick={() => setActiveTab("STARMAKER")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              activeTab === "STARMAKER" 
                ? "bg-amber-500 text-luxury-black shadow-lg" 
                : "bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800"
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>StarMaker App</span>
          </button>
        </div>

        {/* TAB 1: ALL PLATFORMS GRID */}
        {activeTab === "ALL" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
              
              {/* WhatsApp */}
              <a
                href={waPersonalUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-neutral-950 hover:bg-emerald-950/40 border border-neutral-800 hover:border-emerald-500/50 rounded-2xl text-gray-200 hover:text-emerald-400 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Send className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition" />
                <span className="font-bold">WhatsApp</span>
                <span className="text-[10px] text-gray-500">Personal Direct</span>
              </a>

              {/* WhatsApp Business */}
              <a
                href={waBusinessUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-neutral-950 hover:bg-emerald-950/40 border border-neutral-800 hover:border-emerald-500/50 rounded-2xl text-gray-200 hover:text-emerald-300 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <MessageSquare className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition" />
                <span className="font-bold">WA Business</span>
                <span className="text-[10px] text-gray-500">Client Broadcast</span>
              </a>

              {/* Facebook Feed */}
              <a
                href={facebookShareUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-neutral-950 hover:bg-blue-950/40 border border-neutral-800 hover:border-blue-500/50 rounded-2xl text-gray-200 hover:text-blue-400 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Facebook className="w-5 h-5 text-blue-400 group-hover:scale-110 transition" />
                <span className="font-bold">Facebook Post</span>
                <span className="text-[10px] text-gray-500">Timeline Feed</span>
              </a>

              {/* Facebook Marketplace */}
              <button
                onClick={() => setActiveTab("FACEBOOK_MARKETPLACE")}
                className="p-3.5 bg-neutral-950 hover:bg-blue-950/40 border border-neutral-800 hover:border-blue-500/50 rounded-2xl text-gray-200 hover:text-blue-300 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Store className="w-5 h-5 text-blue-400 group-hover:scale-110 transition" />
                <span className="font-bold">FB Marketplace</span>
                <span className="text-[10px] text-gray-500">Sell / Resell Tool</span>
              </button>

              {/* Instagram */}
              <button
                onClick={() => setActiveTab("INSTAGRAM")}
                className="p-3.5 bg-neutral-950 hover:bg-pink-950/40 border border-neutral-800 hover:border-pink-500/50 rounded-2xl text-gray-200 hover:text-pink-400 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Instagram className="w-5 h-5 text-pink-400 group-hover:scale-110 transition" />
                <span className="font-bold">Instagram</span>
                <span className="text-[10px] text-gray-500">Reels & Stories</span>
              </button>

              {/* YouTube */}
              <button
                onClick={() => setActiveTab("YOUTUBE")}
                className="p-3.5 bg-neutral-950 hover:bg-red-950/40 border border-neutral-800 hover:border-red-500/50 rounded-2xl text-gray-200 hover:text-red-400 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Youtube className="w-5 h-5 text-red-500 group-hover:scale-110 transition" />
                <span className="font-bold">YouTube</span>
                <span className="text-[10px] text-gray-500">Shorts & Upload</span>
              </button>

              {/* Twitter / X */}
              <a
                href={twitterShareUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-gray-500 rounded-2xl text-gray-200 hover:text-white transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Twitter className="w-5 h-5 text-sky-400 group-hover:scale-110 transition" />
                <span className="font-bold">Twitter (X)</span>
                <span className="text-[10px] text-gray-500">Tweet Post</span>
              </a>

              {/* Threads */}
              <a
                href={threadsShareUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-purple-500/50 rounded-2xl text-gray-200 hover:text-purple-300 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Globe className="w-5 h-5 text-purple-400 group-hover:scale-110 transition" />
                <span className="font-bold">Threads</span>
                <span className="text-[10px] text-gray-500">Meta Threads</span>
              </a>

              {/* Telegram */}
              <a
                href={telegramShareUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-neutral-950 hover:bg-sky-950/40 border border-neutral-800 hover:border-sky-500/50 rounded-2xl text-gray-200 hover:text-sky-300 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Send className="w-5 h-5 text-sky-400 group-hover:scale-110 transition" />
                <span className="font-bold">Telegram</span>
                <span className="text-[10px] text-gray-500">Channel & Group</span>
              </a>

              {/* Discord */}
              <button
                onClick={() => setActiveTab("DISCORD")}
                className="p-3.5 bg-neutral-950 hover:bg-indigo-950/40 border border-neutral-800 hover:border-indigo-500/50 rounded-2xl text-gray-200 hover:text-indigo-300 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <MessageSquare className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition" />
                <span className="font-bold">Discord</span>
                <span className="text-[10px] text-gray-500">Embed Copy</span>
              </button>

              {/* Pinterest */}
              <a
                href={pinterestShareUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 bg-neutral-950 hover:bg-red-950/40 border border-neutral-800 hover:border-red-500/50 rounded-2xl text-gray-200 hover:text-red-400 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Pin className="w-5 h-5 text-red-500 group-hover:scale-110 transition" />
                <span className="font-bold">Pinterest</span>
                <span className="text-[10px] text-gray-500">Visual Pin</span>
              </a>

              {/* StarMaker App */}
              <button
                onClick={() => setActiveTab("STARMAKER")}
                className="p-3.5 bg-neutral-950 hover:bg-amber-950/40 border border-neutral-800 hover:border-amber-500/50 rounded-2xl text-gray-200 hover:text-amber-400 transition flex flex-col items-center justify-center space-y-2 group text-center cursor-pointer"
              >
                <Music className="w-5 h-5 text-amber-400 group-hover:scale-110 transition" />
                <span className="font-bold">StarMaker App</span>
                <span className="text-[10px] text-gray-500">Karaoke / Singing</span>
              </button>

            </div>

            {/* Direct Hyperlink Box */}
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-2">
              <label className="text-[11px] font-mono text-gray-400 uppercase font-bold block">
                Direct Cloud Media Hyperlink
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={fullUrl}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl font-mono text-xs text-gold-400 focus:outline-none select-all"
                />
                <button
                  onClick={() => handleCopyText(fullUrl, "direct_url")}
                  className="px-4 py-2 bg-gold-500 hover:bg-gold-400 text-luxury-black font-bold text-xs rounded-xl flex items-center space-x-1.5 shrink-0 cursor-pointer"
                >
                  {copiedKey === "direct_url" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey === "direct_url" ? "Copied!" : "Copy Link"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FACEBOOK & FACEBOOK MARKETPLACE */}
        {activeTab === "FACEBOOK_MARKETPLACE" && (
          <div className="space-y-5 text-xs">
            <div className="p-4 bg-blue-950/30 border border-blue-500/30 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-blue-400 font-bold">
                  <Store className="w-4 h-4" />
                  <span className="font-serif text-sm">Facebook Marketplace Listing Generator</span>
                </div>
                <a
                  href={facebookMarketplaceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] rounded-lg flex items-center space-x-1 cursor-pointer"
                >
                  <span>Open FB Marketplace</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-gray-300 font-light">
                Use this tool to list vocal equipment (microphones, sound cards, audio interfaces) or resell course seats directly on Facebook Marketplace with formatted details and your cloud audio/video demo link.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">
                  Item / Listing Title *
                </label>
                <input
                  type="text"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-sans text-xs focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">
                  Price (₹ INR) *
                </label>
                <input
                  type="number"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-xs focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-sans text-xs focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">
                  Condition / Format
                </label>
                <input
                  type="text"
                  value={itemCondition}
                  onChange={(e) => setItemCondition(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-sans text-xs focus:border-gold-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">
                Marketplace Description & Performance Link
              </label>
              <textarea
                rows={4}
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono text-xs focus:border-gold-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => handleCopyText(`TITLE: ${itemTitle}\nPRICE: ₹${itemPrice}\nCATEGORY: ${itemCategory}\n\nDESCRIPTION:\n${itemDescription}`, "fb_listing")}
                className="px-5 py-2.5 bg-gold-500 hover:bg-gold-400 text-luxury-black font-extrabold text-xs rounded-xl flex items-center space-x-2 cursor-pointer shadow-lg"
              >
                {copiedKey === "fb_listing" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedKey === "fb_listing" ? "Listing Copied!" : "Copy Marketplace Details"}</span>
              </button>

              <a
                href={facebookShareUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center space-x-2 cursor-pointer"
              >
                <Facebook className="w-4 h-4" />
                <span>Share to Standard Facebook Feed</span>
              </a>
            </div>
          </div>
        )}

        {/* TAB 3: INSTAGRAM */}
        {activeTab === "INSTAGRAM" && (
          <div className="space-y-5 text-xs">
            <div className="p-4 bg-pink-950/30 border border-pink-500/30 rounded-2xl space-y-2">
              <div className="flex items-center space-x-2 text-pink-400 font-bold text-sm">
                <Instagram className="w-4 h-4" />
                <span>Instagram Reels & Stories Helper</span>
              </div>
              <p className="text-gray-300 font-light">
                Instagram requires media uploads through its mobile app or website. Copy your optimized caption below and open Instagram to upload your video/audio cover.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold">
                Instagram Caption & Hashtag Template
              </label>
              <textarea
                rows={5}
                readOnly
                value={`🎤 Vocal Performance: "${recording.title}"\n✨ Coached under @BollywoodVocalAcademy by Coach Santosh Mahant\n\n🎧 Full Audio/Video Link in bio or visit:\n${fullUrl}\n\n#BollywoodVocalAcademy #VoiceCulture #Singing #Riyaaz #SwarTraining #BollywoodSinging #VocalCoach #MusicLearning`}
                className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-pink-300 font-mono text-xs focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleCopyText(`🎤 Vocal Performance: "${recording.title}"\n✨ Coached under @BollywoodVocalAcademy by Coach Santosh Mahant\n\n🎧 Full Audio/Video Link:\n${fullUrl}\n\n#BollywoodVocalAcademy #VoiceCulture #Singing #Riyaaz #SwarTraining`, "insta_caption")}
                className="px-5 py-2.5 bg-pink-600 hover:bg-pink-500 text-white font-extrabold text-xs rounded-xl flex items-center space-x-2 cursor-pointer shadow-lg"
              >
                {copiedKey === "insta_caption" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedKey === "insta_caption" ? "Caption Copied!" : "Copy Instagram Caption"}</span>
              </button>

              <a
                href={instagramWebUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gray-200 text-xs rounded-xl flex items-center space-x-2 cursor-pointer"
              >
                <Instagram className="w-4 h-4 text-pink-400" />
                <span>Open Instagram App / Web</span>
              </a>
            </div>
          </div>
        )}

        {/* TAB 4: YOUTUBE & YOUTUBE SHORTS */}
        {activeTab === "YOUTUBE" && (
          <div className="space-y-5 text-xs">
            <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-2xl space-y-2">
              <div className="flex items-center space-x-2 text-red-400 font-bold text-sm">
                <Youtube className="w-4 h-4" />
                <span>YouTube & YouTube Shorts Metadata Generator</span>
              </div>
              <p className="text-gray-300 font-light">
                Directly launch YouTube Studio upload page with pre-written title, description, and tags for optimal search visibility.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">
                  YouTube Video Title
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${recording.title} | Bollywood Vocal Academy Performance | Coach Santosh Mahant`}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold mb-1">
                  YouTube Description
                </label>
                <textarea
                  rows={4}
                  readOnly
                  value={`Watch/Listen to "${recording.title}" recorded during vocal riyaaz training at Bollywood Vocal Academy.\n\n🎵 Academy Website & Full Recording Vault: ${fullUrl}\n👨‍🏫 Coach: Santosh Mahant\n\n#VocalRiyaaz #BollywoodVocalAcademy #SwarPractice #VoiceCulture`}
                  className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-red-300 font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={youtubeUploadUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl flex items-center space-x-2 cursor-pointer shadow-lg"
              >
                <Youtube className="w-4 h-4" />
                <span>Open YouTube Upload Studio</span>
              </a>

              <a
                href={`/api/audio/download/${recording.id}`}
                download
                className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gold-400 text-xs rounded-xl flex items-center space-x-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Media File for YouTube</span>
              </a>
            </div>
          </div>
        )}

        {/* TAB 5: STARMAKER SINGING APP */}
        {activeTab === "STARMAKER" && (
          <div className="space-y-5 text-xs">
            <div className="p-4 bg-amber-950/30 border border-amber-500/30 rounded-2xl space-y-2">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                <Music className="w-4 h-4" />
                <span>StarMaker Karaoke & Singing Community Integration</span>
              </div>
              <p className="text-gray-300 font-light">
                Share your vocal recording with the millions of singers on StarMaker app. Copy your track hyperlink or open StarMaker directly.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-mono uppercase text-gray-400 font-bold">
                StarMaker Cover Share Snippet
              </label>
              <textarea
                rows={3}
                readOnly
                value={`🎵 Check out my vocal cover "${recording.title}" trained at Bollywood Vocal Academy!\nListen here: ${fullUrl}`}
                className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-amber-300 font-mono text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={starMakerAppUrl}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-luxury-black font-extrabold text-xs rounded-xl flex items-center space-x-2 cursor-pointer shadow-lg"
              >
                <Music className="w-4 h-4" />
                <span>Open StarMaker App</span>
              </a>

              <a
                href={starMakerWebUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gray-200 text-xs rounded-xl flex items-center space-x-2 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-amber-400" />
                <span>StarMaker Web Portal</span>
              </a>
            </div>
          </div>
        )}

        {/* TAB 6: DISCORD */}
        {activeTab === "DISCORD" && (
          <div className="space-y-5 text-xs">
            <div className="p-4 bg-indigo-950/30 border border-indigo-500/30 rounded-2xl space-y-2">
              <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
                <MessageSquare className="w-4 h-4" />
                <span>Discord Rich Embed / Markdown Snippet</span>
              </div>
              <p className="text-gray-300 font-light">
                Copy formatted Discord markdown text below to drop into music channels or server listening parties.
              </p>
            </div>

            <textarea
              rows={4}
              readOnly
              value={`**🎼 ${recording.title}**\n*Category:* ${recording.category} | *Type:* ${isVid ? "Video" : "Audio"}\nListen live on Bollywood Vocal Academy: <${fullUrl}>`}
              className="w-full p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-indigo-300 font-mono text-xs"
            />

            <button
              onClick={() => handleCopyText(`**🎼 ${recording.title}**\n*Category:* ${recording.category}\nListen live on Bollywood Vocal Academy: <${fullUrl}>`, "discord_embed")}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl flex items-center space-x-2 cursor-pointer shadow-lg"
            >
              {copiedKey === "discord_embed" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === "discord_embed" ? "Markdown Copied!" : "Copy Discord Snippet"}</span>
            </button>
          </div>
        )}

        {/* COPYRIGHT LEGAL SAFE HARBOR NOTICE FOOTNOTE */}
        <div className="pt-4 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-gray-500">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>DMCA Safe Harbor & Fair Use Educational Disclaimer Compliant</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gray-300 rounded-lg text-xs cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
