import React, { useState, useEffect, useRef } from "react";
import { 
  Camera, 
  Mic, 
  Video, 
  VideoOff, 
  MicOff, 
  Users, 
  Grid, 
  Tv, 
  Share2, 
  Copy, 
  Check, 
  Volume2, 
  Sparkles, 
  Play, 
  Pause, 
  Square, 
  ShoppingBag, 
  UserPlus, 
  Music, 
  Radio, 
  MessageSquare, 
  Send, 
  Minimize2, 
  Maximize2,
  Heart,
  ThumbsUp,
  Settings,
  Link as LinkIcon
} from "lucide-react";

export type CollaborativeFrameLayout = "solo" | "duet" | "quad" | "broadcast";

interface CoPerformer {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
  isCameraOn: boolean;
  isMicOn: boolean;
  audioLevel: number; // 0 to 100
  pitchNote?: string;
  isHost?: boolean;
}

interface LiveCollaborativeStudioFrameProps {
  activeStream: MediaStream | null;
  isPreviewActive: boolean;
  isRecording: boolean;
  recordingTime: number;
  onEnableCamera: () => void;
  onStartRecording: () => void;
  onPauseRecording: () => void;
  onStopRecording: () => void;
  isPaused: boolean;
  formatTime: (sec: number) => string;
  onOpenBuyModal?: (rec: any) => void;
  onOpenShareModal?: (rec: any) => void;
}

export default function LiveCollaborativeStudioFrame({
  activeStream,
  isPreviewActive,
  isRecording,
  recordingTime,
  onEnableCamera,
  onStartRecording,
  onPauseRecording,
  onStopRecording,
  isPaused,
  formatTime,
  onOpenBuyModal,
  onOpenShareModal
}: LiveCollaborativeStudioFrameProps) {
  // Current Frame Layout
  const [selectedLayout, setSelectedLayout] = useState<CollaborativeFrameLayout>("duet");

  // Local user media toggles
  const [isLocalVideoOn, setIsLocalVideoOn] = useState(true);
  const [isLocalMicOn, setIsLocalMicOn] = useState(true);

  // Live Room Details for Collaboration
  const [roomCode] = useState(`BVA-JAM-${Math.floor(1000 + Math.random() * 9000)}`);
  const [copiedRoomLink, setCopiedRoomLink] = useState(false);

  // Performers list for multi-user frame
  const [performers, setPerformers] = useState<CoPerformer[]>([
    {
      id: "host_local",
      name: "You (Lead Vocalist)",
      role: "Lead Vocalist",
      isCameraOn: true,
      isMicOn: true,
      audioLevel: 75,
      pitchNote: "Sa (C#)",
      isHost: true
    },
    {
      id: "guest_guru",
      name: "Guru Santosh Mahant",
      role: "Vocal Master & Mentor",
      isCameraOn: true,
      isMicOn: true,
      audioLevel: 82,
      pitchNote: "Pa (G#)"
    },
    {
      id: "guest_tabla",
      name: "Pt. Ramesh (Tabla)",
      role: "Rhythm Accompanist",
      isCameraOn: true,
      isMicOn: true,
      audioLevel: 60,
      pitchNote: "Teental"
    },
    {
      id: "guest_harmonium",
      name: "Aarav Sharma (Harmonium)",
      role: "Harmonium / Tanpura",
      isCameraOn: false,
      isMicOn: true,
      audioLevel: 45,
      pitchNote: "Re (D#)"
    }
  ]);

  // Live Audience Chat & Reactions
  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: "Guru Santosh Mahant", text: "Welcome to the live riyaaz jam! Let's start with Raag Yaman bandish.", time: "10:15 AM" },
    { sender: "Student Sneha", text: "Waah! Pitch is perfectly aligned at C#", time: "10:16 AM" }
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const [reactions, setReactions] = useState<{ countWaah: number; countSur: number; countClap: number }>({
    countWaah: 24,
    countSur: 38,
    countClap: 50
  });

  // Local Video Element Ref
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  // Attach activeStream to local preview video tag
  useEffect(() => {
    if (localVideoRef.current && activeStream) {
      localVideoRef.current.srcObject = activeStream;
    }
  }, [activeStream]);

  // Simulate audio level meter fluctuation for live energy
  useEffect(() => {
    const interval = setInterval(() => {
      setPerformers(prev =>
        prev.map(p => ({
          ...p,
          audioLevel: p.isMicOn ? Math.floor(Math.random() * 55) + 35 : 0
        }))
      );
    }, 400);
    return () => clearInterval(interval);
  }, []);

  const roomLink = `${window.location.origin}/live-jam/${roomCode}`;

  const handleCopyRoomLink = () => {
    navigator.clipboard.writeText(roomLink);
    setCopiedRoomLink(true);
    setTimeout(() => setCopiedRoomLink(false), 2500);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { sender: "You", text: inputMsg.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
    setInputMsg("");
  };

  const triggerReaction = (type: "waah" | "sur" | "clap") => {
    if (type === "waah") setReactions(r => ({ ...r, countWaah: r.countWaah + 1 }));
    if (type === "sur") setReactions(r => ({ ...r, countSur: r.countSur + 1 }));
    if (type === "clap") setReactions(r => ({ ...r, countClap: r.countClap + 1 }));
  };

  return (
    <div className="bg-neutral-950 border border-neutral-800 rounded-3xl p-4 sm:p-6 space-y-6 text-left shadow-2xl relative overflow-hidden">
      
      {/* FRAME TOP NAVIGATION & LAYOUT SELECTOR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
        
        {/* Title & Live Badge */}
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 bg-red-600/20 border border-red-500/40 text-red-400 font-mono text-[10px] font-bold rounded-full flex items-center space-x-1.5 uppercase tracking-wider">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
              <span>LIVE COLLABORATIVE STAGE</span>
            </span>
            <span className="text-xs font-mono text-gray-400">ROOM: {roomCode}</span>
          </div>

          <h3 className="text-xl font-serif font-black text-white mt-1">
            Multi-User Live Camera & Microphone Jamming Studio
          </h3>
          <p className="text-xs text-gray-400 font-light max-w-xl">
            Launch or join live sessions with co-vocalists, accompanists, and gurus. Perform together on split camera frames with synced microphones and live audio meters.
          </p>
        </div>

        {/* FRAME SWITCHER BUTTONS */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedLayout("solo")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              selectedLayout === "solo"
                ? "bg-gold-500 text-luxury-black font-extrabold shadow-md"
                : "bg-neutral-900 text-gray-300 hover:bg-neutral-800 border border-neutral-800"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Solo Frame</span>
          </button>

          <button
            onClick={() => setSelectedLayout("duet")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              selectedLayout === "duet"
                ? "bg-gold-500 text-luxury-black font-extrabold shadow-md"
                : "bg-neutral-900 text-gray-300 hover:bg-neutral-800 border border-neutral-800"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Dual Duet Frame</span>
          </button>

          <button
            onClick={() => setSelectedLayout("quad")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              selectedLayout === "quad"
                ? "bg-gold-500 text-luxury-black font-extrabold shadow-md"
                : "bg-neutral-900 text-gray-300 hover:bg-neutral-800 border border-neutral-800"
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>4-User Stage Grid</span>
          </button>

          <button
            onClick={() => setSelectedLayout("broadcast")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              selectedLayout === "broadcast"
                ? "bg-gold-500 text-luxury-black font-extrabold shadow-md"
                : "bg-neutral-900 text-gray-300 hover:bg-neutral-800 border border-neutral-800"
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            <span>Broadcast Stream Frame</span>
          </button>
        </div>

      </div>

      {/* LIVE ROOM SHARE HYPERLINK BAR */}
      <div className="p-3 bg-neutral-900/90 border border-gold-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 overflow-hidden w-full sm:w-auto">
          <UserPlus className="w-4 h-4 text-gold-400 shrink-0" />
          <div className="truncate">
            <span className="text-[10px] text-gray-400 font-mono block">INVITE LINK FOR CO-SINGERS & ACCOMPANISTS:</span>
            <a
              href={roomLink}
              target="_blank"
              rel="noreferrer"
              className="text-gold-400 font-mono font-bold hover:underline truncate text-xs block"
            >
              {roomLink}
            </a>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            onClick={handleCopyRoomLink}
            className="px-3.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-gold-300 rounded-xl text-xs font-mono font-bold flex items-center space-x-1 cursor-pointer transition"
          >
            {copiedRoomLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedRoomLink ? "Copied Room Link" : "Copy Live Join Link"}</span>
          </button>
        </div>
      </div>

      {/* MAIN FRAME GRID DISPLAY AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* CAMERA STAGE AREA (Occupies 3 columns on desktop) */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* LAYOUT 1: SOLO FRAME */}
          {selectedLayout === "solo" && (
            <div className="relative aspect-video w-full bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transform -scale-x-100 ${!isPreviewActive ? "hidden" : "block"}`}
              />

              {!isPreviewActive && (
                <div className="text-center p-6 space-y-3">
                  <Camera className="w-10 h-10 text-gold-400 mx-auto" />
                  <h4 className="text-sm font-bold text-white">Camera Standby</h4>
                  <button
                    onClick={onEnableCamera}
                    className="px-4 py-2 bg-gold-500 text-luxury-black font-extrabold text-xs rounded-xl"
                  >
                    Activate Camera & Mic
                  </button>
                </div>
              )}

              {/* Live Overlay Badge */}
              <div className="absolute top-3 left-3 bg-neutral-950/80 border border-neutral-800 text-gold-400 text-[10px] font-mono px-3 py-1 rounded-lg backdrop-blur-md">
                SOLO VIEW FINDER • PITCH: Sa (C#)
              </div>
            </div>
          )}

          {/* LAYOUT 2: DUAL DUET FRAME (2-User Split View) */}
          {selectedLayout === "duet" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* Tile 1: You (Lead Vocalist) */}
              <div className="relative aspect-video bg-neutral-900 border border-gold-500/40 rounded-2xl overflow-hidden shadow-xl flex items-center justify-center">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover transform -scale-x-100 ${!isPreviewActive ? "hidden" : "block"}`}
                />

                {!isPreviewActive && (
                  <div className="text-center p-4">
                    <Camera className="w-8 h-8 text-gold-400 mx-auto mb-2" />
                    <button
                      onClick={onEnableCamera}
                      className="px-3 py-1.5 bg-gold-500 text-luxury-black font-bold text-[11px] rounded-lg"
                    >
                      Turn On Camera
                    </button>
                  </div>
                )}

                {/* Participant Overlay */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl text-white text-xs">
                  <span className="font-bold font-serif text-gold-400 text-[11px]">You (Lead Vocal)</span>
                  <div className="flex items-center space-x-1.5">
                    <div className="w-16 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 transition-all duration-300" style={{ width: `75%` }} />
                    </div>
                    <Mic className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                </div>
              </div>

              {/* Tile 2: Co-Singer / Guru Santosh Mahant */}
              <div className="relative aspect-video bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl flex items-center justify-center">
                <div className="w-full h-full bg-gradient-to-br from-neutral-900 to-neutral-950 flex flex-col items-center justify-center p-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-gold-500/20 border border-gold-500/50 flex items-center justify-center text-gold-400 font-serif font-black text-xl mb-2">
                    SM
                  </div>
                  <h5 className="text-xs font-serif font-bold text-white">Guru Santosh Mahant</h5>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full mt-1 border border-emerald-500/30">
                    LIVE • PITCH: Pa (G#)
                  </span>
                </div>

                {/* Participant Overlay */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl text-white text-xs">
                  <span className="font-bold text-gray-200 text-[11px]">Guru Santosh (Mentor)</span>
                  <div className="flex items-center space-x-1.5">
                    <div className="w-16 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 transition-all duration-300" style={{ width: `82%` }} />
                    </div>
                    <Mic className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* LAYOUT 3: 4-USER STAGE GRID */}
          {selectedLayout === "quad" && (
            <div className="grid grid-cols-2 gap-3">
              {performers.map((p) => (
                <div
                  key={p.id}
                  className="relative aspect-video bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-lg flex items-center justify-center"
                >
                  {p.isHost && isPreviewActive ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  ) : (
                    <div className="w-full h-full bg-neutral-950 flex flex-col items-center justify-center p-3 text-center">
                      <div className="w-12 h-12 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-gold-400 font-bold text-sm mb-1">
                        {p.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span className="text-[11px] font-bold text-white truncate max-w-[120px]">{p.name}</span>
                      <span className="text-[9px] font-mono text-gray-400">{p.role}</span>
                    </div>
                  )}

                  {/* Tile Bottom Bar */}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] text-white">
                    <span className="truncate max-w-[100px] text-gold-400 font-bold">{p.name}</span>
                    <div className="flex items-center space-x-1">
                      <div className="w-10 h-1 bg-neutral-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-400" style={{ width: `${p.audioLevel}%` }} />
                      </div>
                      <Mic className="w-3 h-3 text-emerald-400" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* LAYOUT 4: BROADCAST STREAM FRAME */}
          {selectedLayout === "broadcast" && (
            <div className="relative aspect-video w-full bg-neutral-900 border border-gold-500/50 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transform -scale-x-100 ${!isPreviewActive ? "hidden" : "block"}`}
              />

              {!isPreviewActive && (
                <div className="text-center p-6 space-y-2">
                  <Radio className="w-10 h-10 text-gold-400 mx-auto animate-pulse" />
                  <h4 className="text-sm font-bold text-white">Live Broadcast Standby</h4>
                  <p className="text-xs text-gray-400">Masterclass & Live Concert Broadcast Stream</p>
                </div>
              )}

              {/* Broadcast PIP Overlay for Co-Performer */}
              <div className="absolute top-4 right-4 w-32 aspect-video bg-neutral-950 border border-gold-500/40 rounded-xl overflow-hidden shadow-2xl flex flex-col items-center justify-center text-[10px]">
                <span className="text-gold-400 font-bold">Pt. Ramesh</span>
                <span className="text-gray-400 text-[8px]">Tabla Sync</span>
              </div>

              {/* Lower Third Broadcast Banner */}
              <div className="absolute bottom-4 left-4 right-4 bg-gradient-to-r from-neutral-950/90 via-neutral-900/90 to-neutral-950/90 border border-gold-500/30 p-3 rounded-xl backdrop-blur-md flex items-center justify-between text-xs">
                <div>
                  <h5 className="font-serif font-bold text-gold-400">Live Vocal Masterclass & Duet</h5>
                  <p className="text-[10px] text-gray-300">Raag Yaman • Tanpura Drone Sync @ C# (340 Hz)</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-1 bg-red-600 text-white font-mono text-[9px] font-bold rounded-md uppercase animate-pulse">
                    LIVE BROADCAST
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ACTION CONTROL BAR */}
          <div className="p-3.5 bg-neutral-900 border border-neutral-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
            
            <div className="flex items-center space-x-2">
              {!isRecording ? (
                <button
                  onClick={onStartRecording}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center space-x-2 transition cursor-pointer shadow-lg"
                >
                  <Video className="w-4 h-4 animate-bounce" />
                  <span>Record Live Session</span>
                </button>
              ) : (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={onPauseRecording}
                    className="px-4 py-2 bg-amber-500/20 text-amber-400 border border-amber-500/40 font-bold text-xs rounded-xl"
                  >
                    {isPaused ? "Resume" : "Pause"}
                  </button>
                  <button
                    onClick={onStopRecording}
                    className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-xl"
                  >
                    Stop Recording
                  </button>
                </div>
              )}

              {/* Camera & Mic Toggle */}
              <button
                onClick={() => setIsLocalMicOn(!isLocalMicOn)}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  isLocalMicOn ? "bg-neutral-950 text-emerald-400 border-neutral-800" : "bg-red-500/20 text-red-400 border-red-500/40"
                }`}
                title="Toggle Microphone"
              >
                {isLocalMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setIsLocalVideoOn(!isLocalVideoOn)}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  isLocalVideoOn ? "bg-neutral-950 text-gold-400 border-neutral-800" : "bg-red-500/20 text-red-400 border-red-500/40"
                }`}
                title="Toggle Camera"
              >
                {isLocalVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
            </div>

            {/* Timer Display */}
            <div className="flex items-center space-x-2 bg-neutral-950 border border-neutral-800 px-3 py-1.5 rounded-xl font-mono text-xs">
              <span className={`w-2 h-2 rounded-full ${isRecording ? "bg-red-500 animate-ping" : "bg-gray-500"}`} />
              <span className="font-bold text-white">{formatTime(recordingTime)}</span>
            </div>

          </div>

        </div>

        {/* SIDEBAR: LIVE INTERACTIONS, AUDIENCE & CHAT (1 Column) */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
          
          {/* Reaction Buttons */}
          <div className="space-y-2 border-b border-neutral-800 pb-3">
            <span className="text-[10px] font-mono text-gray-400 uppercase block font-bold">LIVE AUDIENCE REACTIONS:</span>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <button
                onClick={() => triggerReaction("waah")}
                className="p-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-gold-400 rounded-xl font-bold flex flex-col items-center justify-center transition cursor-pointer"
              >
                <span className="text-base">🎶</span>
                <span>Waah ({reactions.countWaah})</span>
              </button>

              <button
                onClick={() => triggerReaction("sur")}
                className="p-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-emerald-400 rounded-xl font-bold flex flex-col items-center justify-center transition cursor-pointer"
              >
                <span className="text-base">🎯</span>
                <span>Sur ({reactions.countSur})</span>
              </button>

              <button
                onClick={() => triggerReaction("clap")}
                className="p-2 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-amber-400 rounded-xl font-bold flex flex-col items-center justify-center transition cursor-pointer"
              >
                <span className="text-base">👏</span>
                <span>Claps ({reactions.countClap})</span>
              </button>
            </div>
          </div>

          {/* Live Chat Box */}
          <div className="flex-1 space-y-2 flex flex-col justify-between min-h-[220px]">
            <span className="text-[10px] font-mono text-gray-400 uppercase block font-bold flex items-center space-x-1">
              <MessageSquare className="w-3 h-3 text-gold-400" />
              <span>LIVE RIYAAZ CHAT</span>
            </span>

            <div className="p-2.5 bg-neutral-950 border border-neutral-800 rounded-xl space-y-2 max-h-[180px] overflow-y-auto text-xs">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
                    <span className="text-gold-400 font-bold">{msg.sender}</span>
                    <span>{msg.time}</span>
                  </div>
                  <p className="text-gray-200 text-[11px] leading-tight">{msg.text}</p>
                </div>
              ))}
            </div>

            {/* Chat Input Form */}
            <form onSubmit={handleSendChat} className="flex items-center space-x-1.5 pt-1">
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Type a comment..."
                className="w-full px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs outline-none focus:border-gold-500 font-mono"
              />
              <button
                type="submit"
                className="p-2 bg-gold-500 hover:bg-gold-400 text-luxury-black rounded-xl cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
