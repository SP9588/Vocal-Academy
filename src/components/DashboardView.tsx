import React, { useState } from "react";
import { 
  Play, BookOpen, Download, Award, Video, FileText, ChevronRight, CheckCircle2, 
  HelpCircle, User, Activity, Flame, ShieldAlert, Sparkles, RefreshCw, Printer,
  Star, Clock, Calendar, Check, AlertCircle, Target, Plus, Minus, TrendingUp,
  Bell, BellOff, Volume2, Trophy, Crown, Lock, Unlock, Pause, Timer,
  Heart, Send, Quote, Users, MessageSquare, Mic, MicOff, Copy, Gift, CreditCard, Share2, Edit, Library, FolderPlus
} from "lucide-react";
import CircularProgress from "./CircularProgress";
import LivePitchMonitor from "./LivePitchMonitor";
import AffiliatePortal from "./AffiliatePortal";
import AudioRecordingStudio from "./AudioRecordingStudio";
import StudentLibrarySection from "./StudentLibrarySection";
import ProjectsManager from "./ProjectsManager";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from "recharts";


interface DashboardViewProps {
  setPath: (path: string) => void;
  student: any;
  setStudent: (student: any) => void;
}

const WARMUP_ROUTINES = [
  {
    dayName: "Sunday",
    title: "Kharaj Sadhana (Lower Octave Hum)",
    focus: "Chest Resonance & Vocal Cord Relaxation",
    emoji: "🧘",
    benefit: "Strengthens baseline pitch and reduces tension in vocal muscles.",
    steps: [
      { name: "Step 1: Nasal Kharaj Hum", duration: "0s - 40s", instruction: "Take a deep breath and hum a soft, steady 'Mmm' at your lowest comfortable pitch. Feel the vibration in your upper chest and throat." },
      { name: "Step 2: Low Swar Transition", duration: "40s - 80s", instruction: "Gently open your mouth to shape the hum into an 'Ooo' sound on low Sa. Maintain the exact same pitch and resonance." },
      { name: "Step 3: Stable Low Sa Hold", duration: "80s - 120s", instruction: "Hold a relaxed 'Aaaah' swar on low Sa. Relax your jaw, drop your shoulders, and sustain the sound evenly until your breath naturally empties." }
    ]
  },
  {
    dayName: "Monday",
    title: "Swar Sthapana (Vowel Alignment)",
    focus: "Intonation Precision & Vowel Consistency",
    emoji: "🎯",
    benefit: "Ensures vowels are perfectly centered without altering pitch accuracy.",
    steps: [
      { name: "Step 1: Steady Hum", duration: "0s - 40s", instruction: "Sing a clear, centered 'Mmm' on middle-register Sa. Align your focus with the center of the Tanpura drone." },
      { name: "Step 2: Vowel Swapping", duration: "40s - 80s", instruction: "Without stopping the sound, slide slowly from 'Mmm' to 'Aaa', then to 'Eee', then 'Ooo', maintaining the exact same frequency." },
      { name: "Step 3: Continuous Akar", duration: "80s - 120s", instruction: "Sustain a pure 'Aaaah' vowel. Keep your tongue flat and throat wide open, letting the sound float effortlessly." }
    ]
  },
  {
    dayName: "Tuesday",
    title: "Alankar Speed Drill (Agility Boost)",
    focus: "Vocal Flexibility & Speed Control",
    emoji: "📈",
    benefit: "Improves responsiveness of vocal cords when switching swars rapidly.",
    steps: [
      { name: "Step 1: Basic Ascent/Descent", duration: "0s - 40s", instruction: "Sing 'Sa Re Ga Ma Pa, Pa Ma Ga Re Sa' upward and downward in a single comfortable breath." },
      { name: "Step 2: Double-Tempo Run", duration: "40s - 80s", instruction: "Accelerate the sequence! Try 'Sa-Re-Ga-Ma Pa-Ma-Ga-Re Sa' at double speed while keeping notes distinct (not slurred)." },
      { name: "Step 3: Rapid Vowel Staccato", duration: "80s - 120s", instruction: "Vocalise rapid 'Ah-Ah-Ah-Ah' pulses to warm up your vocal cord elasticity and diaphragm support." }
    ]
  },
  {
    dayName: "Wednesday",
    title: "Pancham Sthirta (Sustaining the Fifth)",
    focus: "Breath Control & High Register Stability",
    emoji: "🎶",
    benefit: "Expands vocal reach and creates confidence in holding long high notes.",
    steps: [
      { name: "Step 1: Middle Sa to Pa", duration: "0s - 40s", instruction: "Sing Sa, then glide smoothly up to the fifth note Pancham (Pa). Hold Pa for 5 seconds and return gracefully to Sa." },
      { name: "Step 2: Pa Swar Hold", duration: "40s - 80s", instruction: "Take a deep diaphragmatic breath and hold a bright, ringing 'Pa' sound. Keep your posture tall and throat free." },
      { name: "Step 3: Meend Sweep (Slide)", duration: "80s - 120s", instruction: "Sustain continuous pitch slides between Sa and Pa (Meend) without breaking the sound. Smooth out any bumps." }
    ]
  },
  {
    dayName: "Thursday",
    title: "Yawn-Sigh Release (Throat Opening)",
    focus: "Tension Release & Throat Relaxation",
    emoji: "💨",
    benefit: "Opens up the pharynx, creating a richer, warmer tone with natural resonance.",
    steps: [
      { name: "Step 1: The Yawn Inhale", duration: "0s - 40s", instruction: "Inhale slowly as if beginning a wide yawn, lifting your soft palate. Exhale on a gentle, sighing 'Aaaah' downward." },
      { name: "Step 2: Vocal Sirens", duration: "40s - 80s", instruction: "Make a soft 'Ooo' sound and slide your pitch up to the top of your comfortable register, then slide all the way down like a siren." },
      { name: "Step 3: Warm Inner Smile", duration: "80s - 120s", instruction: "Sustain 'Mmm' with a warm 'inner smile' inside your mouth. Your teeth should be separated but lips closed." }
    ]
  },
  {
    dayName: "Friday",
    title: "Pranayama & Sustenance",
    focus: "Diaphragmatic Breath & Slow Air Release",
    emoji: "🌬️",
    benefit: "Builds a steady stream of air to eliminate shaking or cracking during singing.",
    steps: [
      { name: "Step 1: Box Breathing Loop", duration: "0s - 40s", instruction: "Inhale for 4s, hold for 4s, exhale on an even, steady hiss sound 'Ssss' for 8s. Control the airflow from your lower belly." },
      { name: "Step 2: Hiss to Hum", duration: "40s - 80s", instruction: "Repeat the deep inhale, but exhale while sustaining a soft, steady hum. Try to make the hum completely unwavering." },
      { name: "Step 3: Golden Thread Breath", duration: "80s - 120s", instruction: "Inhale and sing a thin, highly focused 'Aaa' swar on Sa, as if trailing a single golden thread of sound in the air." }
    ]
  },
  {
    dayName: "Saturday",
    title: "Akar & Interval Leaps",
    focus: "Interval Precision & Throat Space",
    emoji: "⚡",
    benefit: "Trains your muscles to hit intermediate swars accurately without sliding.",
    steps: [
      { name: "Step 1: The Basic Octave Leap", duration: "0s - 40s", instruction: "Sing Middle Sa, then Leap straight to Upper Sa (Taar Sa), and return to Middle Sa. Use the 'Aaa' vowel." },
      { name: "Step 2: Swar Jumping Drill", duration: "40s - 80s", instruction: "Practice steps: Sa-Ga-Sa, Sa-Ma-Sa, Sa-Pa-Sa. Hit each note clean in the center of the pitch." },
      { name: "Step 3: Upper Octave Soft Sustenance", duration: "80s - 120s", instruction: "Hold a soft, head-voice 'Aaa' on Taar Sa. Keep it quiet, delicate, and stable to build pure vocal control." }
    ]
  }
];

export default function DashboardView({
  setPath,
  student,
  setStudent
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<"webinar" | "courses" | "recordings" | "vocal_recorder" | "projects" | "session_library" | "certificates" | "downloads" | "affiliate">("webinar");
  const [playingLecture, setPlayingLecture] = useState<{ courseId: string; lessonIdx: number; title: string } | null>(null);
  const [updatingProgress, setUpdatingProgress] = useState(false);

  // Affiliate Marketing States
  const [affiliateProfile, setAffiliateProfile] = useState<any>(null);
  const [loadingAffiliate, setLoadingAffiliate] = useState<boolean>(false);
  const [affiliateError, setAffiliateError] = useState<string>("");
  const [affiliateSuccess, setAffiliateSuccess] = useState<string>("");
  const [customCodeInput, setCustomCodeInput] = useState<string>("");
  const [payoutUpiInput, setPayoutUpiInput] = useState<string>("");
  const [isSavingCode, setIsSavingCode] = useState<boolean>(false);
  const [isSavingUpi, setIsSavingUpi] = useState<boolean>(false);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  const fetchAffiliateProfile = async () => {
    try {
      setLoadingAffiliate(true);
      setAffiliateError("");
      const res = await fetch(`/api/student/${student.id}/affiliate`);
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliateProfile(data);
        setCustomCodeInput(data.promoCode || "");
        setPayoutUpiInput(data.payoutUpiId || "");
      } else {
        setAffiliateError(data.error || "Failed to load affiliate details.");
      }
    } catch (err) {
      console.error("Error fetching affiliate profile:", err);
      setAffiliateError("Failed to fetch affiliate details. Please try again.");
    } finally {
      setLoadingAffiliate(false);
    }
  };

  React.useEffect(() => {
    if (activeTab === "affiliate") {
      fetchAffiliateProfile();
    }
  }, [activeTab, student.id]);

  const handleUpdatePayoutUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingUpi(true);
    setAffiliateError("");
    setAffiliateSuccess("");

    try {
      const res = await fetch(`/api/student/${student.id}/affiliate/update-upi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payoutUpiId: payoutUpiInput })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliateProfile((prev: any) => ({ ...prev, payoutUpiId: data.payoutUpiId }));
        setAffiliateSuccess("Payout UPI ID updated successfully!");
        setTimeout(() => setAffiliateSuccess(""), 3000);
      } else {
        setAffiliateError(data.error || "Failed to update UPI ID.");
      }
    } catch (err) {
      console.error(err);
      setAffiliateError("Network error. Please try again.");
    } finally {
      setIsSavingUpi(false);
    }
  };

  const handleUpdatePromoCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingCode(true);
    setAffiliateError("");
    setAffiliateSuccess("");

    try {
      const res = await fetch(`/api/student/${student.id}/affiliate/update-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promoCode: customCodeInput })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliateProfile((prev: any) => ({ ...prev, promoCode: data.promoCode }));
        setAffiliateSuccess(`Dynamic promo code updated to "${data.promoCode}" successfully!`);
        setTimeout(() => setAffiliateSuccess(""), 3000);
      } else {
        setAffiliateError(data.error || "Failed to update custom promo code.");
      }
    } catch (err) {
      console.error(err);
      setAffiliateError("Network error. Please try again.");
    } finally {
      setIsSavingCode(false);
    }
  };

  const handleCopyReferralLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Riyaaz Leaderboard States
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [currentStudentRank, setCurrentStudentRank] = useState<any | null>(null);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(true);
  const [leaderboardError, setLeaderboardError] = useState<string>("");

  const fetchLeaderboard = async () => {
    try {
      setLoadingLeaderboard(true);
      const res = await fetch(`/api/student/leaderboard?studentId=${student.id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setLeaderboardData(data.leaderboard);
        setCurrentStudentRank(data.currentStudentRank);
        setLeaderboardError("");
      } else {
        setLeaderboardError("Could not fetch rankings.");
      }
    } catch (err) {
      console.error("Error fetching leaderboard:", err);
      setLeaderboardError("Network error while loading leaderboard.");
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  // Riyaaz Feed States
  const [feedPosts, setFeedPosts] = useState<any[]>([]);
  const [newPostContent, setNewPostContent] = useState<string>("");
  const [newPostCategory, setNewPostCategory] = useState<"update" | "quote" | "milestone">("update");
  const [isSubmittingPost, setIsSubmittingPost] = useState<boolean>(false);
  const [feedError, setFeedError] = useState<string>("");
  const [feedLoading, setFeedLoading] = useState<boolean>(false);

  const fetchRiyaazFeed = async () => {
    try {
      setFeedLoading(true);
      const res = await fetch("/api/student/riyaaz-feed");
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedPosts(data.feed);
      }
    } catch (err) {
      console.error("Failed to fetch Riyaaz Feed:", err);
    } finally {
      setFeedLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    setIsSubmittingPost(true);
    setFeedError("");
    try {
      const res = await fetch("/api/student/riyaaz-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          content: newPostContent,
          category: newPostCategory
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedPosts(data.feed);
        setNewPostContent("");
        setNewPostCategory("update");
      } else {
        setFeedError(data.error || "Failed to publish post.");
      }
    } catch (err) {
      console.error("Error creating post:", err);
      setFeedError("Network error. Try again.");
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      const res = await fetch("/api/student/riyaaz-feed/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          studentId: student.id
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedPosts(data.feed);
      }
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  React.useEffect(() => {
    fetchLeaderboard();
    fetchRiyaazFeed();
  }, [student.id, student.practiceLogs]);

  // Swar Practice Log States
  const [logDate, setLogDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  });
  const [logMinutes, setLogMinutes] = useState<number>(30);
  const [logNotes, setLogNotes] = useState("");
  const [isLogging, setIsLogging] = useState(false);
  const [logSuccess, setLogSuccess] = useState(false);
  const [logError, setLogError] = useState("");

  // In-App Riyaaz Stopwatch/Timer States
  const [riyaazMode, setRiyaazMode] = useState<"manual" | "timer">("manual");
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerIsActive, setTimerIsActive] = useState<boolean>(false);
  const [timerNotes, setTimerNotes] = useState<string>("");
  const [isTimerLogging, setIsTimerLogging] = useState<boolean>(false);
  const [timerSuccess, setTimerSuccess] = useState<boolean>(false);
  const [timerError, setTimerError] = useState<string>("");

  // Stopwatch post-session voice reflection states
  const [vocalFeeling, setVocalFeeling] = useState<string>("");
  const [vocalTags, setVocalTags] = useState<string[]>([]);
  const [voiceReflection, setVoiceReflection] = useState<string>("");

  // Daily Vocal Warm-up States
  const [warmupSecondsLeft, setWarmupSecondsLeft] = useState<number>(120);
  const [warmupIsActive, setWarmupIsActive] = useState<boolean>(false);
  const [warmupCompleted, setWarmupCompleted] = useState<boolean>(false);
  const [isDronePlaying, setIsDronePlaying] = useState<boolean>(false);
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const oscillatorsRef = React.useRef<any[]>([]);
  const warmupTimerRef = React.useRef<any>(null);

  React.useEffect(() => {
    return () => {
      if (warmupTimerRef.current) {
        clearInterval(warmupTimerRef.current);
      }
      if (oscillatorsRef.current.length > 0) {
        oscillatorsRef.current.forEach(osc => {
          try { osc.stop(); } catch (e) {}
        });
      }
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) {}
      }
    };
  }, []);

  const stopTanpuraDrone = () => {
    if (oscillatorsRef.current.length > 0) {
      oscillatorsRef.current.forEach(osc => {
        try { osc.stop(); } catch (e) {}
      });
      oscillatorsRef.current = [];
    }
    setIsDronePlaying(false);
  };

  const toggleTanpuraDrone = () => {
    if (isDronePlaying) {
      stopTanpuraDrone();
    } else {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        // Warm drone representing classical Indian Tanpura (Sa + Pa + High Sa)
        const frequencies = [138.59, 207.65, 277.18];
        const types: OscillatorType[] = ["triangle", "sine", "triangle"];
        const gains = [0.12, 0.06, 0.08];

        frequencies.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = types[idx];
          osc.frequency.value = freq;
          osc.detune.value = idx === 1 ? 5 : idx === 2 ? -5 : 2;

          gainNode.gain.setValueAtTime(0, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(gains[idx], ctx.currentTime + 1.5);

          osc.connect(gainNode);
          gainNode.connect(ctx.destination);

          osc.start();
          oscillatorsRef.current.push(osc);
        });

        setIsDronePlaying(true);
      } catch (err) {
        console.error("Web Audio failed to start:", err);
      }
    }
  };

  const handleToggleWarmupTimer = () => {
    if (warmupIsActive) {
      if (warmupTimerRef.current) {
        clearInterval(warmupTimerRef.current);
        warmupTimerRef.current = null;
      }
      setWarmupIsActive(false);
    } else {
      setWarmupIsActive(true);
      setWarmupCompleted(false);
      warmupTimerRef.current = setInterval(() => {
        setWarmupSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(warmupTimerRef.current);
            warmupTimerRef.current = null;
            setWarmupIsActive(false);
            setWarmupCompleted(true);
            stopTanpuraDrone();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleResetWarmup = () => {
    if (warmupTimerRef.current) {
      clearInterval(warmupTimerRef.current);
      warmupTimerRef.current = null;
    }
    setWarmupSecondsLeft(120);
    setWarmupIsActive(false);
    setWarmupCompleted(false);
  };

  React.useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerIsActive) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerIsActive]);

  const handleStopwatchSave = async () => {
    // Session needs to be at least 5 seconds to log (so they can test easily)
    if (timerSeconds < 5) {
      setTimerError("Practice session must be at least 5 seconds long to register.");
      setTimeout(() => setTimerError(""), 4000);
      return;
    }

    setIsTimerLogging(true);
    setTimerError("");
    setTimerSuccess(false);

    // Calculate minutes. If less than 60 seconds but >= 5 seconds, log 1 minute.
    const minsToLog = timerSeconds < 60 ? 1 : Math.round(timerSeconds / 60);

    // Combine manual notes with structured voice reflections/feelings/tags
    const combinedNotesParts = [];
    if (vocalFeeling) {
      combinedNotesParts.push(`Feeling: ${vocalFeeling}`);
    }
    if (vocalTags.length > 0) {
      combinedNotesParts.push(`Tags: ${vocalTags.join(", ")}`);
    }
    if (voiceReflection.trim()) {
      combinedNotesParts.push(`Reflection: ${voiceReflection.trim()}`);
    }
    if (timerNotes.trim()) {
      combinedNotesParts.push(`Focus: ${timerNotes.trim()}`);
    }

    const finalNotes = combinedNotesParts.join(" | ") || "In-App Stopwatch Practice Session";

    try {
      const res = await fetch("/api/student/practice-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          date: new Date().toISOString().split("T")[0],
          minutes: minsToLog,
          notes: finalNotes
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStudent(data.student);
        setTimerSuccess(true);
        setTimerSeconds(0);
        setTimerIsActive(false);
        setTimerNotes("");
        setVocalFeeling("");
        setVocalTags([]);
        setVoiceReflection("");
        fetchLeaderboard();
        setTimeout(() => setTimerSuccess(false), 4000);
      } else {
        setTimerError(data.error || "Failed to log practice session.");
      }
    } catch (err) {
      console.error("Failed to save practice log:", err);
      setTimerError("Network error. Please try again.");
    } finally {
      setIsTimerLogging(false);
    }
  };
  
  // Daily Riyaaz Goal States
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(() => {
    const saved = localStorage.getItem("dailyRiyaazGoalMinutes");
    return saved ? Number(saved) : 45;
  });

  const handleUpdateDailyGoal = (mins: number) => {
    const val = Math.max(5, Math.min(300, mins));
    setDailyGoalMinutes(val);
    localStorage.setItem("dailyRiyaazGoalMinutes", String(val));
  };

  // Student Achievements & Streak Simulation States
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationMsg, setSimulationMsg] = useState("");

  const handleSimulateStreak = async (days: number) => {
    setIsSimulating(true);
    setSimulationMsg("");
    try {
      const res = await fetch("/api/student/simulate-streak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: student.id, days })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStudent(data.student);
        setSimulationMsg(`Successfully unlocked logs for a ${days}-day streak! Check your new medals 🏅`);
        fetchLeaderboard();
        setTimeout(() => setSimulationMsg(""), 4000);
      } else {
        setSimulationMsg("Failed to simulate streak logs.");
      }
    } catch (err) {
      console.error(err);
      setSimulationMsg("Network error simulating streak.");
    } finally {
      setIsSimulating(false);
    }
  };

  // Calculate longest streak of days meeting dailyGoalMinutes
  const getSwarStreak = () => {
    if (!student || !student.practiceLogs || student.practiceLogs.length === 0) return 0;
    
    // Extract unique dates of logs meeting the dailyGoalMinutes
    const metGoalDates = student.practiceLogs
      .filter((log: any) => log.minutes >= dailyGoalMinutes)
      .map((log: any) => log.date);
    
    if (metGoalDates.length === 0) return 0;
    
    // Sort dates ascending
    const sortedDates = Array.from(new Set(metGoalDates)).sort() as string[];
    
    let maxStreak = 0;
    let currentStreak = 0;
    let lastDate: Date | null = null;
    
    for (const dateStr of sortedDates) {
      const parts = dateStr.split("-");
      // Use localized midnight or simple date constructor to avoid timezone offset shifts
      const currentD = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      
      if (lastDate === null) {
        currentStreak = 1;
      } else {
        const diffTime = currentD.getTime() - lastDate.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          currentStreak += 1;
        } else if (diffDays > 1) {
          if (currentStreak > maxStreak) {
            maxStreak = currentStreak;
          }
          currentStreak = 1;
        }
      }
      lastDate = currentD;
    }
    
    if (currentStreak > maxStreak) {
      maxStreak = currentStreak;
    }
    
    return maxStreak;
  };

  // Swar Daily Reminders & Notifications
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("riyaazRemindersEnabled");
    return saved === "false" ? false : true;
  });
  const [reminderTime, setReminderTime] = useState<string>(() => {
    const saved = localStorage.getItem("riyaazReminderTime");
    return saved || "19:00"; // Default: 7:00 PM
  });
  const [reminderInApp, setReminderInApp] = useState<boolean>(() => {
    const saved = localStorage.getItem("riyaazReminderInApp");
    return saved === "false" ? false : true;
  });
  const [reminderBrowser, setReminderBrowser] = useState<boolean>(() => {
    const saved = localStorage.getItem("riyaazReminderBrowser");
    return saved === "true" ? true : false;
  });
  const [browserPermission, setBrowserPermission] = useState<string>(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      return Notification.permission;
    }
    return "unsupported";
  });
  const [showInAppToast, setShowInAppToast] = useState<boolean>(false);
  const [reminderConfigError, setReminderConfigError] = useState<string>("");

  const requestNotificationPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setReminderConfigError("Desktop notifications are not supported in this browser.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setBrowserPermission(permission);
      if (permission === "granted") {
        setReminderBrowser(true);
        localStorage.setItem("riyaazReminderBrowser", "true");
        setReminderConfigError("");
      } else {
        setReminderBrowser(false);
        localStorage.setItem("riyaazReminderBrowser", "false");
        setReminderConfigError("Permission denied. Enable browser notifications for this site.");
      }
    } catch (err) {
      console.error("Failed to request permission:", err);
    }
  };

  const handleToggleBrowserReminders = async (checked: boolean) => {
    setReminderConfigError("");
    if (checked) {
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          setReminderBrowser(true);
          localStorage.setItem("riyaazReminderBrowser", "true");
        } else if (Notification.permission === "default") {
          await requestNotificationPermission();
        } else {
          setReminderBrowser(false);
          localStorage.setItem("riyaazReminderBrowser", "false");
          setReminderConfigError("Browser notifications are blocked. Check your site permissions.");
        }
      } else {
        setReminderConfigError("Desktop notifications are not supported in this browser.");
      }
    } else {
      setReminderBrowser(false);
      localStorage.setItem("riyaazReminderBrowser", "false");
    }
  };

  const handleTestReminder = () => {
    // Show in-app reminder toast
    if (reminderInApp) {
      setShowInAppToast(true);
    }

    // Try triggering browser notification
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification("Swar Riyaaz Reminder! 🎼", {
          body: `Time for your daily ${dailyGoalMinutes}-minute riyaaz session. Align your vocal scale today!`,
          icon: "https://cdn-icons-png.flaticon.com/512/3039/3039527.png"
        });
      } catch (err) {
        console.error("Failed to show browser notification:", err);
      }
    } else if ("Notification" in window && Notification.permission === "default") {
      requestNotificationPermission();
    }
  };

  const handleToggleRemindersGlobal = (enabled: boolean) => {
    setRemindersEnabled(enabled);
    localStorage.setItem("riyaazRemindersEnabled", String(enabled));
  };

  const handleUpdateReminderTime = (time: string) => {
    setReminderTime(time);
    localStorage.setItem("riyaazReminderTime", time);
  };

  const handleToggleInAppReminders = (checked: boolean) => {
    setReminderInApp(checked);
    localStorage.setItem("riyaazReminderInApp", String(checked));
  };

  // Run background reminder check
  React.useEffect(() => {
    if (!remindersEnabled) return;

    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHours}:${currentMinutes}`;

      if (currentTimeStr === reminderTime) {
        const todayDateStr = now.toISOString().split("T")[0];
        const lastTriggered = localStorage.getItem("riyaazReminderLastTriggered");

        if (lastTriggered !== todayDateStr) {
          localStorage.setItem("riyaazReminderLastTriggered", todayDateStr);
          
          if (reminderInApp) {
            setShowInAppToast(true);
          }

          if (reminderBrowser && "Notification" in window && Notification.permission === "granted") {
            try {
              new Notification("Swar Riyaaz Reminder! 🎼", {
                body: `It is time for your daily ${dailyGoalMinutes}-minute practice. Take some time to align your swars!`,
                icon: "https://cdn-icons-png.flaticon.com/512/3039/3039527.png"
              });
            } catch (err) {
              console.error("Failed to show browser notification:", err);
            }
          }
        }
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [remindersEnabled, reminderTime, reminderInApp, reminderBrowser, dailyGoalMinutes]);

  const handleSavePracticeLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (logMinutes < 1 || logMinutes > 300) {
      setLogError("Please enter realistic practice minutes (1 to 300 mins).");
      return;
    }
    setIsLogging(true);
    setLogError("");
    setLogSuccess(false);

    try {
      const res = await fetch("/api/student/practice-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          date: logDate,
          minutes: Number(logMinutes),
          notes: logNotes
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStudent(data.student);
        setLogSuccess(true);
        setLogNotes("");
        fetchLeaderboard();
        setTimeout(() => setLogSuccess(false), 3000);
      } else {
        setLogError(data.error || "Failed to save practice log.");
      }
    } catch (err) {
      console.error("Failed to save practice log:", err);
      setLogError("Network error. Please try again.");
    } finally {
      setIsLogging(false);
    }
  };

  // Helper to generate last 7 days
  const getLast7Days = () => {
    const days = [];
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayName = weekdays[d.getDay()];
      days.push({
        date: dateStr,
        dayName: dayName,
        dayOfMonth: d.getDate()
      });
    }
    return days;
  };

  const last7DaysList = getLast7Days();
  const practiceLogsData = last7DaysList.map(day => {
    const log = student?.practiceLogs?.find((l: any) => l.date === day.date);
    return {
      date: day.date,
      name: day.dayName,
      label: `${day.dayName} (${day.dayOfMonth})`,
      minutes: log ? log.minutes : 0,
      notes: log ? log.notes : ""
    };
  });

  // Calculate metrics
  const totalMinutesThisWeek = practiceLogsData.reduce((acc, curr) => acc + curr.minutes, 0);
  const avgMinutesPerDay = Math.round(totalMinutesThisWeek / 7);
  const activeDaysCount = practiceLogsData.filter(d => d.minutes > 0).length;

  const selectedDateLog = student?.practiceLogs?.find((l: any) => l.date === logDate);
  const selectedDateMinutes = selectedDateLog ? selectedDateLog.minutes : 0;
  const percentComplete = Math.max(0, Math.min(100, Math.round((selectedDateMinutes / dailyGoalMinutes) * 100)));
  const completedDaysCount = practiceLogsData.filter(d => d.minutes >= dailyGoalMinutes).length;

  const goalStatusText = selectedDateMinutes === 0 
    ? "No riyaaz logged yet 🎼" 
    : percentComplete >= 100 
      ? "Goal achieved! 🌟" 
      : `${percentComplete}% completed! 🎤`;

  const goalStatusColor = selectedDateMinutes === 0 
    ? "text-gray-400" 
    : percentComplete >= 100 
      ? "text-gold-400 font-bold" 
      : "text-amber-400";

  // Feedback States
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackHover, setFeedbackHover] = useState<number>(0);
  const [feedbackComments, setFeedbackComments] = useState<string>("");
  const [feedbackSession, setFeedbackSession] = useState<string>("Live Swar Masterclass");
  const [feedbackSubmitting, setFeedbackSubmitting] = useState<boolean>(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);
  const [feedbackError, setFeedbackError] = useState<string>("");

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackSubmitting(true);
    setFeedbackError("");

    try {
      const res = await fetch("/api/student/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          rating: feedbackRating,
          comments: `[${feedbackSession}] ${feedbackComments}`,
          sessionDate: new Date().toISOString().split("T")[0]
        })
      });
      const data = await res.json();
      if (res.ok) {
        setFeedbackSubmitted(true);
        setFeedbackComments("");
      } else {
        setFeedbackError(data.error || "Failed to submit feedback");
      }
    } catch (err) {
      console.error("Feedback submission failed:", err);
      setFeedbackError("Network error. Please try again later.");
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  if (!student) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-6 text-left">
        <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-3xl text-red-400 inline-block">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif font-black text-white">Student Portal Protected</h2>
        <p className="text-sm text-gray-400">
          You must log in to view your learning dashboard and join live webinars.
        </p>
        <button
          onClick={() => setPath("login")}
          className="px-6 py-2.5 bg-gold-500 hover:bg-gold-600 text-luxury-black font-extrabold text-sm rounded-xl"
        >
          Go to Login Screen
        </button>
      </div>
    );
  }

  // Pre-seed available materials in dashboard
  const downloadsList = [
    { title: "Diaphragmatic Riyaaz Blueprint", size: "2.4 MB", type: "PDF Guide" },
    { title: "Tanpura Drone scale C# & G#", size: "18.5 MB", type: "High-Quality Audio Pack" },
    { title: "Bollywood Expression Mastery cheat-sheet", size: "1.2 MB", type: "Swar Chart" }
  ];

  const recordings = [
    { title: "Live Riyaaz Warmup and Swar Mastery (July 2026)", duration: "90 Mins", views: "12,401" },
    { title: "Larynx & Breath Control Workout (June 2026)", duration: "84 Mins", views: "9,802" },
    { title: "Mastering Sufi High Notes (May 2026)", duration: "110 Mins", views: "15,392" }
  ];

  const coursesSeed = [
    {
      id: "course_1",
      title: "Mastering Bollywood Playback Singing",
      trainer: "Santosh Mahant",
      duration: "12 Weeks",
      lessons: [
        "Lesson 1: Introduction to Voice Culture",
        "Lesson 2: Sargam & Alankars for Vocal Agility",
        "Lesson 3: Breath Control and Microphone Technique",
        "Lesson 4: Expressing Emotion & Harkat in Playback",
        "Lesson 5: Vocal Modulation & Pitch Perfection",
        "Lesson 6: Overcoming Stage Fright & Final Practice"
      ]
    },
    {
      id: "course_2",
      title: "Vocal Expression & Voice Modulation Basics",
      trainer: "Santosh Mahant",
      duration: "6 Weeks",
      lessons: [
        "Lesson 1: Decoding Playback Expressions",
        "Lesson 2: Soft (Komal) and Powerful (Teevra) tones",
        "Lesson 3: Modulating for Romance & Melodrama",
        "Lesson 4: Agility drills and fast Harkat practices"
      ]
    }
  ];

  // Complete a lecture & increment progress dynamically
  const handleWatchLecture = async (courseId: string, lessonIdx: number, title: string) => {
    setPlayingLecture({ courseId, lessonIdx, title });
    setUpdatingProgress(true);

    try {
      const res = await fetch("/api/student/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: student.id, courseId, increment: 20 })
      });
      const data = await res.json();
      if (res.ok) {
        setStudent({ ...student, progress: data.progress });
      }
    } catch (err) {
      console.error("Failed to update progress", err);
    } finally {
      setUpdatingProgress(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left relative">
      {/* IN-APP FLOATING REMINDER TOAST */}
      {showInAppToast && (
        <div id="riyaaz-reminder-toast" className="fixed top-6 right-6 z-50 max-w-md w-full bg-neutral-900 border-2 border-gold-500 rounded-2xl shadow-[0_0_30px_rgba(218,165,32,0.15)] overflow-hidden animate-in fade-in slide-in-from-top duration-300">
          <div className="p-4 sm:p-5 flex gap-4">
            <div className="p-2.5 bg-gold-950 text-gold-400 rounded-xl border border-gold-500/20 h-fit self-start shrink-0">
              <Bell className="w-6 h-6 text-gold-400 animate-bounce" />
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex justify-between items-start">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-gold-400">Riyaaz Daily Reminder</span>
                <button
                  type="button"
                  onClick={() => setShowInAppToast(false)}
                  className="text-gray-500 hover:text-white transition p-0.5 cursor-pointer"
                >
                  <span className="text-lg font-bold leading-none">&times;</span>
                </button>
              </div>
              <h4 className="text-sm font-bold text-white leading-tight font-serif">Vocal Alignment Practice Time! 🎼</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Take {dailyGoalMinutes} minutes today to practice your Kharaj riyaaz and Komal swar pitch holds.
              </p>
              <div className="flex gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowInAppToast(false);
                    const el = document.getElementById("riyaaz-tracker");
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-luxury-black text-xs font-bold rounded-lg transition cursor-pointer"
                >
                  Start Practice Log
                </button>
                <button
                  type="button"
                  onClick={() => setShowInAppToast(false)}
                  className="px-3 py-1.5 bg-neutral-950 text-gray-400 hover:text-white border border-neutral-800 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Snooze
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* HEADER SECTION WITH USER METRICS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-neutral-900/60 p-6 sm:p-8 border border-gold-900/15 rounded-3xl gap-6 mb-10">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gold-950 text-gold-400 rounded-full border border-gold-500/20">
            <User className="w-8 h-8" />
          </div>
          <div>
            <span className="text-xs font-mono tracking-widest text-gold-400 font-bold uppercase">Welcome Back</span>
            <h2 className="text-2xl font-serif font-black text-white">{student.name}</h2>
            <p className="text-xs text-gray-400 font-mono mt-0.5">Registration ID: {student.registrationId || "PENDING PAYMENT"}</p>
          </div>
        </div>

        <div className="flex space-x-6">
          <div className="bg-neutral-950 px-5 py-3 border border-neutral-800 rounded-2xl text-center">
            <span className="block text-xl font-mono font-black text-gold-400">1</span>
            <span className="block text-[9px] font-mono tracking-widest text-gray-500 uppercase">Streak Days</span>
          </div>
          <div className="bg-neutral-950 px-5 py-3 border border-neutral-800 rounded-2xl text-center">
            <span className="block text-xl font-mono font-black text-gold-400">
              {student.enrolledCourses?.length || 0}
            </span>
            <span className="block text-[9px] font-mono tracking-widest text-gray-500 uppercase">Courses</span>
          </div>
        </div>
      </div>

      {/* MOBILE RESPONSIVE TABS BAR */}
      <div className="flex space-x-2 overflow-x-auto no-scrollbar border-b border-neutral-800 pb-3 mb-8">
        {[
          { id: "webinar", label: "Live Webinar & Zoom", icon: Video },
          { id: "courses", label: "Premium Courses", icon: BookOpen },
          { id: "vocal_recorder", label: "Video & Audio Studio Vault", icon: Mic },
          { id: "projects", label: "Projects & Social Store", icon: FolderPlus },
          { id: "session_library", label: "Recorded Sessions Library", icon: Library },
          { id: "recordings", label: "Webinar Recordings", icon: Play },
          { id: "certificates", label: "My Certificates", icon: Award },
          { id: "downloads", label: "Study Materials", icon: Download },
          { id: "affiliate", label: "Referrals & Earnings", icon: Gift }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition duration-300 shrink-0 ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black shadow-lg"
                  : "bg-neutral-900 text-gray-400 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* CORE VIEWPORT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Dynamic Left Area based on Tab */}
        <div className="lg:col-span-8 space-y-6">
          {/* DAILY SWAR PRACTICE TRACKER */}
          <div id="riyaaz-tracker" className="bg-neutral-900 p-6 sm:p-8 border border-gold-900/15 rounded-3xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-800 pb-4 gap-4">
              <div>
                <h3 className="text-xl font-serif font-black text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-gold-400 animate-pulse" />
                  <span>Daily Swar Riyaaz Tracker</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Log your vocal stability minutes and monitor your weekly consistency.
                </p>
              </div>
              <div className="flex items-center space-x-2 bg-neutral-950/60 px-3 py-1.5 border border-neutral-800 rounded-2xl">
                <Clock className="w-4 h-4 text-gold-400" />
                <span className="text-xs font-mono text-gray-300">
                  Weekly Goal: <strong className="text-gold-400">150 mins</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 xl:grid-cols-12 gap-8">
              {/* Logging Form with Manual vs Stopwatch Timer Switcher */}
              <div className="lg:col-span-6 xl:col-span-4 space-y-4 border-b lg:border-b-0 xl:border-r border-neutral-800/40 pb-6 lg:pb-0 pr-0 xl:pr-6">
                {/* Visual Tab Switcher */}
                <div className="flex bg-neutral-950 p-1 rounded-2xl border border-neutral-850">
                  <button
                    type="button"
                    onClick={() => setRiyaazMode("manual")}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition duration-300 cursor-pointer flex items-center justify-center gap-1.5 ${
                      riyaazMode === "manual"
                        ? "bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black shadow-md"
                        : "text-gray-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Manual Log</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRiyaazMode("timer")}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition duration-300 cursor-pointer flex items-center justify-center gap-1.5 ${
                      riyaazMode === "timer"
                        ? "bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black shadow-md"
                        : "text-gray-400 hover:text-white hover:bg-neutral-900/40"
                    }`}
                  >
                    <Timer className="w-3.5 h-3.5" />
                    <span>Riyaaz Stopwatch</span>
                  </button>
                </div>

                {riyaazMode === "manual" ? (
                  <form onSubmit={handleSavePracticeLog} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-500" />
                        <span>Select Date</span>
                      </label>
                      <input
                        type="date"
                        value={logDate}
                        max={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setLogDate(e.target.value)}
                        className="w-full bg-neutral-950 text-white border border-neutral-800 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-gold-500/50"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-gold-500" />
                          <span>Swar Practice Minutes</span>
                        </label>
                        <span className="text-xs font-mono font-bold text-gold-400 bg-gold-950/40 px-2 py-0.5 rounded-md border border-gold-900/10">
                          {logMinutes} mins
                        </span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="120"
                        step="5"
                        value={logMinutes}
                        onChange={(e) => setLogMinutes(Number(e.target.value))}
                        className="w-full accent-gold-500 bg-neutral-950 h-1.5 rounded-lg cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                        <span>5m</span>
                        <span>30m</span>
                        <span>60m</span>
                        <span>90m</span>
                        <span>120m</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">Vocal Notes / Focus Raag</label>
                      <input
                        type="text"
                        placeholder="e.g. Kharaj riyaaz on Komal swars"
                        value={logNotes}
                        onChange={(e) => setLogNotes(e.target.value)}
                        className="w-full bg-neutral-950 text-white placeholder-gray-600 border border-neutral-800 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-gold-500/50"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isLogging}
                      className="w-full py-2.5 px-4 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-luxury-black font-bold text-sm rounded-xl shadow-lg hover:shadow-gold-500/10 transition duration-150 flex items-center justify-center gap-2 disabled:opacity-55 cursor-pointer"
                    >
                      {isLogging ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      <span>Log Practice Session</span>
                    </button>

                    {logSuccess && (
                      <div className="flex items-center gap-2 p-2.5 bg-emerald-950/60 border border-emerald-900/30 rounded-xl text-emerald-400 text-xs animate-fade-in">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Practice minutes registered successfully! Keep up the riyaaz.</span>
                      </div>
                    )}

                    {logError && (
                      <div className="flex items-center gap-2 p-2.5 bg-red-950/60 border border-red-900/30 rounded-xl text-red-400 text-xs animate-fade-in">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{logError}</span>
                      </div>
                    )}
                  </form>
                ) : (
                  <div className="space-y-4">
                    {/* Stopwatch interface */}
                    <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-850 flex flex-col items-center justify-center relative overflow-hidden space-y-4">
                      {/* Live dot if active */}
                      {timerIsActive && (
                        <div className="absolute top-3 left-3 flex items-center space-x-1.5 bg-red-950/40 border border-red-500/20 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
                          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-red-400">Riyaaz Active</span>
                        </div>
                      )}

                      {/* Display Numbers */}
                      <div className="text-center space-y-1 pt-2 select-none">
                        <span className={`block text-3xl font-mono font-black tracking-widest transition duration-150 ${timerIsActive ? "text-gold-400 drop-shadow-[0_0_12px_rgba(218,165,32,0.45)] animate-pulse" : "text-gray-400"}`}>
                          {(() => {
                            const hrs = Math.floor(timerSeconds / 3600);
                            const mins = Math.floor((timerSeconds % 3600) / 60);
                            const secs = timerSeconds % 60;
                            const pad = (n: number) => String(n).padStart(2, "0");
                            return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
                          })()}
                        </span>
                        <span className="block text-[9px] font-mono tracking-widest text-gray-500 uppercase">
                          Practice Elapsed Time
                        </span>
                      </div>

                      {/* Control buttons */}
                      <div className="flex items-center justify-center gap-3 w-full">
                        <button
                          type="button"
                          onClick={() => setTimerIsActive(!timerIsActive)}
                          className={`p-3 rounded-full border transition flex items-center justify-center cursor-pointer ${
                            timerIsActive
                              ? "bg-amber-950 text-amber-400 border-amber-500/40 hover:bg-amber-900"
                              : "bg-gold-500 text-luxury-black border-gold-400 hover:bg-gold-400"
                          }`}
                          title={timerIsActive ? "Pause Practice" : "Start Practice"}
                        >
                          {timerIsActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setTimerSeconds(0);
                            setTimerIsActive(false);
                          }}
                          className="p-3 bg-neutral-900 border border-neutral-800 text-gray-400 hover:text-white rounded-full transition flex items-center justify-center cursor-pointer"
                          title="Reset Stopwatch"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setTimerSeconds((prev) => prev + 300)}
                          className="px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-gold-500/30 text-[10px] font-mono font-bold text-gold-400 rounded-xl transition cursor-pointer"
                          title="Simulate 5 minutes of practice"
                        >
                          +5 Mins
                        </button>
                      </div>
                    </div>

                    {/* Practice details notes input */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400">Vocal Notes / Focus Raag</label>
                      <input
                        type="text"
                        placeholder="e.g. practicing Bhairav morning swars"
                        value={timerNotes}
                        onChange={(e) => setTimerNotes(e.target.value)}
                        className="w-full bg-neutral-950 text-white placeholder-gray-600 border border-neutral-800 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-gold-500/50"
                      />
                    </div>

                    {/* Post-Session Vocal reflections and feelings */}
                    {timerSeconds > 0 && (
                      <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850 space-y-4 text-left animate-fade-in">
                        <div className="border-b border-neutral-900 pb-2 flex justify-between items-center">
                          <span className="text-xs font-bold text-gold-400 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                            <span>Vocal Reflection & Self-Assessment</span>
                          </span>
                          {!timerIsActive ? (
                            <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">
                              Ready to Reflect
                            </span>
                          ) : (
                            <span className="text-[9px] font-mono text-gray-500">
                              Timer running...
                            </span>
                          )}
                        </div>

                        {/* Vocal feeling selector */}
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            How did your voice / throat feel?
                          </label>
                          <div className="grid grid-cols-4 gap-2">
                            {[
                              { label: "Strained", emoji: "😩", desc: "Fatigued" },
                              { label: "Normal", emoji: "😐", desc: "Stable" },
                              { label: "Warm & Open", emoji: "😊", desc: "Clear" },
                              { label: "Resonant", emoji: "🎤", desc: "In Sur" }
                            ].map((feel) => {
                              const isSelected = vocalFeeling === feel.label;
                              return (
                                <button
                                  type="button"
                                  key={feel.label}
                                  onClick={() => setVocalFeeling(isSelected ? "" : feel.label)}
                                  className={`p-2 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                                    isSelected
                                      ? "bg-gold-500/10 border-gold-500/50 text-gold-400"
                                      : "bg-neutral-900/50 border-neutral-800/60 text-gray-400 hover:border-neutral-700 hover:text-white"
                                  }`}
                                >
                                  <span className="text-lg">{feel.emoji}</span>
                                  <span className="text-[8px] font-bold font-mono tracking-tight leading-none block">{feel.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Vocal tags */}
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            Vocal Attributes Observed
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { tag: "Pitch Stable (Sur) 🎯", value: "Pitch Stable" },
                              { tag: "Breath Sustained 💨", value: "Breath Sustained" },
                              { tag: "High Octave Reached 📈", value: "High Octave" },
                              { tag: "Throat Dry/Fatigued 🍂", value: "Throat Fatigued" },
                              { tag: "Rhythm is Steady 🥁", value: "Rhythm Steady" }
                            ].map((item) => {
                              const isSelected = vocalTags.includes(item.value);
                              return (
                                <button
                                  type="button"
                                  key={item.value}
                                  onClick={() => {
                                    if (isSelected) {
                                      setVocalTags(vocalTags.filter((t) => t !== item.value));
                                    } else {
                                      setVocalTags([...vocalTags, item.value]);
                                    }
                                  }}
                                  className={`px-2.5 py-1 rounded-lg border text-[10px] transition cursor-pointer font-medium ${
                                    isSelected
                                      ? "bg-gold-950 text-gold-300 border-gold-500/40"
                                      : "bg-neutral-900/50 border-neutral-850 text-gray-400 hover:text-gray-200"
                                  }`}
                                >
                                  {item.tag}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Voice reflection text */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            Short Progress Notes & Reflections
                          </label>
                          <textarea
                            rows={2}
                            placeholder="Jot down specific achievements, guru feedback, or voice reflections..."
                            value={voiceReflection}
                            onChange={(e) => setVoiceReflection(e.target.value)}
                            className="w-full bg-neutral-900 text-white placeholder-gray-600 border border-neutral-800 p-2.5 rounded-xl text-xs focus:outline-none focus:border-gold-500/50 resize-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* Submit Log Button */}
                    <button
                      type="button"
                      onClick={handleStopwatchSave}
                      disabled={isTimerLogging || timerSeconds === 0}
                      className="w-full py-2.5 px-4 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-luxury-black font-bold text-sm rounded-xl shadow-lg hover:shadow-gold-500/10 transition duration-150 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isTimerLogging ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      <span>Stop & Save Practice</span>
                    </button>

                    {/* stopwatch feedback alerts */}
                    {timerSuccess && (
                      <div className="flex items-center gap-2 p-2.5 bg-emerald-950/60 border border-emerald-900/30 rounded-xl text-emerald-400 text-xs animate-fade-in">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Stopwatch session recorded successfully! Great riyaaz!</span>
                      </div>
                    )}

                    {timerError && (
                      <div className="flex items-center gap-2 p-2.5 bg-red-950/60 border border-red-900/30 rounded-xl text-red-400 text-xs animate-fade-in">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{timerError}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Daily Goal & Progress (col-span-1 lg:col-span-6 xl:col-span-3) */}
              <div className="lg:col-span-6 xl:col-span-3 flex flex-col justify-between p-5 bg-neutral-950/45 border border-neutral-800/40 rounded-2xl space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-neutral-900 pb-2">
                    <span className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-gold-400" />
                      <span>Riyaaz Goal Status</span>
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">
                      {logDate === new Date().toISOString().split("T")[0] ? "Today" : logDate}
                    </span>
                  </div>

                  {/* Circular Progress Ring */}
                  <div className="flex flex-col items-center justify-center py-2 space-y-2">
                    <div className="relative flex items-center justify-center select-none" style={{ width: 105, height: 105 }}>
                      <svg width={105} height={105} className="transform -rotate-90">
                        <defs>
                          <linearGradient id="goalRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#cca43b" />
                            <stop offset="100%" stopColor="#e5c158" />
                          </linearGradient>
                          <filter id="goldGlowRing" x="-15%" y="-15%" width="130%" height="130%">
                            <feGaussianBlur stdDeviation="1.5" result="blur" />
                            <feComposite in="SourceGraphic" in2="blur" operator="over" />
                          </filter>
                        </defs>

                        {/* Background track circle */}
                        <circle
                          cx={52.5}
                          cy={52.5}
                          r={46}
                          stroke="#171717"
                          strokeWidth={7}
                          fill="transparent"
                        />

                        {/* Active Progress circle */}
                        <circle
                          cx={52.5}
                          cy={52.5}
                          r={46}
                          stroke="url(#goalRingGradient)"
                          strokeWidth={7}
                          fill="transparent"
                          strokeLinecap="round"
                          style={{
                            strokeDasharray: 2 * Math.PI * 46,
                            strokeDashoffset: (2 * Math.PI * 46) - ((2 * Math.PI * 46) * percentComplete) / 100,
                            transition: "stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)"
                          }}
                          filter={percentComplete > 0 ? "url(#goldGlowRing)" : undefined}
                        />
                      </svg>

                      {/* Centered text */}
                      <div className="absolute flex flex-col items-center justify-center text-center">
                        <span className="text-lg font-mono font-black text-white leading-none">
                          {selectedDateMinutes}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">
                          / {dailyGoalMinutes}m
                        </span>
                      </div>
                    </div>

                    <div className="text-center h-5">
                      <span className={`text-xs ${goalStatusColor} tracking-wide`}>
                        {goalStatusText}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Adjust Goal Panel */}
                <div className="space-y-2 border-t border-neutral-900 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-gray-400">Set Daily Goal:</span>
                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => handleUpdateDailyGoal(dailyGoalMinutes - 5)}
                        className="p-1 hover:bg-neutral-900 rounded-md border border-neutral-800 text-gray-400 hover:text-white transition cursor-pointer"
                        title="Decrease by 5 mins"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-mono font-bold text-gold-400 w-12 text-center">
                        {dailyGoalMinutes}m
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateDailyGoal(dailyGoalMinutes + 5)}
                        className="p-1 hover:bg-neutral-900 rounded-md border border-neutral-800 text-gray-400 hover:text-white transition cursor-pointer"
                        title="Increase by 5 mins"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Goal Presets */}
                  <div className="flex justify-between gap-1.5">
                    {[30, 45, 60, 90].map((mins) => {
                      const isActive = dailyGoalMinutes === mins;
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => handleUpdateDailyGoal(mins)}
                          className={`flex-1 py-1 text-[10px] font-mono font-bold rounded-lg border transition cursor-pointer ${
                            isActive
                              ? "bg-gold-500/10 text-gold-400 border-gold-500/30"
                              : "bg-neutral-950 text-gray-400 border-neutral-800 hover:text-white hover:bg-neutral-900"
                          }`}
                        >
                          {mins}m
                        </button>
                      );
                    })}
                  </div>

                  {/* Consistency Stat */}
                  <div className="mt-2 p-2 bg-neutral-950/80 rounded-xl border border-neutral-900 text-center flex items-center justify-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[10px] text-gray-400 leading-snug">
                      Hit goal <strong className="text-emerald-400">{completedDaysCount} of last 7</strong> days
                    </span>
                  </div>
                </div>
              </div>

              {/* Chart & Metrics (col-span-1 lg:col-span-12 xl:col-span-5) */}
              <div className="lg:col-span-12 xl:col-span-5 flex flex-col justify-between space-y-6">
                <div className="h-48 w-full bg-neutral-950/30 rounded-2xl p-2 border border-neutral-800/50 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={practiceLogsData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        stroke="#737373" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <YAxis 
                        stroke="#737373" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false} 
                        allowDecimals={false}
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(218, 165, 32, 0.05)' }}
                        content={({ active, payload }: any) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-neutral-950 p-3 border border-gold-900/15 rounded-xl shadow-2xl text-left font-sans text-xs">
                                <p className="text-gray-400 font-semibold mb-1">{data.label}</p>
                                <p className="text-gold-400 font-bold mb-1">Practice: {data.minutes} mins</p>
                                {data.notes && (
                                  <p className="text-[11px] text-gray-500 max-w-[180px] italic leading-snug">
                                    "{data.notes}"
                                  </p>
                                )}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                        {practiceLogsData.map((entry, index) => {
                          const isToday = entry.date === new Date().toISOString().split("T")[0];
                          return (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={isToday ? "url(#todayGoldGrad)" : "url(#goldGrad)"}
                              className="transition-all duration-300 hover:opacity-85" 
                            />
                          );
                        })}
                      </Bar>
                      <defs>
                        <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#cca43b" stopOpacity={0.9} />
                          <stop offset="100%" stopColor="#cca43b" stopOpacity={0.4} />
                        </linearGradient>
                        <linearGradient id="todayGoldGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#e5c158" stopOpacity={1} />
                          <stop offset="100%" stopColor="#cca43b" stopOpacity={0.8} />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Metrics row */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-neutral-950/50 p-3 rounded-2xl border border-neutral-800 text-center space-y-1">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Weekly Total</span>
                    <span className="text-base font-mono font-bold text-white block">{totalMinutesThisWeek} <span className="text-[10px] text-gray-400 font-sans font-normal">mins</span></span>
                  </div>
                  <div className="bg-neutral-950/50 p-3 rounded-2xl border border-neutral-800 text-center space-y-1">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Daily Avg</span>
                    <span className="text-base font-mono font-bold text-white block">{avgMinutesPerDay} <span className="text-[10px] text-gray-400 font-sans font-normal">mins</span></span>
                  </div>
                  <div className="bg-neutral-950/50 p-3 rounded-2xl border border-neutral-800 text-center space-y-1">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Active Days</span>
                    <span className="text-base font-mono font-bold text-white block">{activeDaysCount} <span className="text-[10px] text-gray-400 font-sans font-normal">/ 7 days</span></span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIYAAZ REMINDERS CONFIGURATION SECTION */}
            <div id="riyaaz-reminders-panel" className="border-t border-neutral-800/60 pt-6 mt-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    {remindersEnabled ? (
                      <Bell className="w-4.5 h-4.5 text-gold-400 animate-bounce" />
                    ) : (
                      <BellOff className="w-4.5 h-4.5 text-gray-500" />
                    )}
                    <span>Daily Swar Riyaaz Reminders</span>
                  </h4>
                  <p className="text-xs text-gray-400">
                    Set daily alarms or in-app alerts to keep your voice aligned and never miss your practice session.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold font-mono tracking-wider uppercase ${remindersEnabled ? "text-emerald-400" : "text-gray-500"}`}>
                    {remindersEnabled ? "Alarms Enabled" : "Alarms Disabled"}
                  </span>
                  
                  {/* Elegant Custom Toggle Switch */}
                  <button
                    id="btn-toggle-reminders"
                    type="button"
                    onClick={() => handleToggleRemindersGlobal(!remindersEnabled)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      remindersEnabled ? "bg-gold-500" : "bg-neutral-800"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        remindersEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {remindersEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-4 rounded-2xl bg-neutral-950/45 border border-neutral-800/40">
                  {/* Time Setting & Type Selector */}
                  <div className="md:col-span-4 space-y-3">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                      Reminder Time (Daily)
                    </label>
                    <div className="relative">
                      <input
                        type="time"
                        value={reminderTime}
                        onChange={(e) => handleUpdateReminderTime(e.target.value)}
                        className="w-full bg-neutral-900 text-white border border-neutral-800 px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-gold-500/50 font-mono tracking-wider"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 block leading-tight">
                      Alerts trigger at <strong className="text-gold-400 font-mono">{reminderTime}</strong> each day.
                    </span>
                  </div>

                  {/* Channel Preferences (Checkboxes) */}
                  <div className="md:col-span-5 space-y-3">
                    <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                      Reminder Methods
                    </label>
                    <div className="space-y-2.5">
                      <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={reminderInApp}
                          onChange={(e) => handleToggleInAppReminders(e.target.checked)}
                          className="mt-1 h-4 w-4 rounded border-neutral-850 bg-neutral-950 text-gold-500 focus:ring-gold-500 focus:ring-offset-neutral-900 accent-gold-500"
                        />
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-gray-300">In-App Floating Banner Alert</span>
                          <p className="text-[10px] text-gray-500">Shows an eye-catching golden banner inside the platform with a 1-click 'Log Practice' CTA.</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={reminderBrowser}
                          onChange={(e) => handleToggleBrowserReminders(e.target.checked)}
                          className="mt-1 h-4 w-4 rounded border-neutral-850 bg-neutral-950 text-gold-500 focus:ring-gold-500 focus:ring-offset-neutral-900 accent-gold-500"
                        />
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                            <span>Browser Push Notification</span>
                            {browserPermission === "granted" && (
                              <span className="text-[9px] px-1 bg-emerald-950 text-emerald-400 rounded-md border border-emerald-900/20 font-bold uppercase">Active</span>
                            )}
                          </span>
                          <p className="text-[10px] text-gray-500 font-normal">Triggers a standard browser notification reminder even if you are on another tab.</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Test & Troubleshooting Action */}
                  <div className="md:col-span-3 flex flex-col justify-between gap-3 border-l border-neutral-800/40 pl-0 md:pl-5">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                        Verify Settings
                      </span>
                      <p className="text-[10px] text-gray-500 leading-tight">
                        Test the configured reminder behaviors immediately.
                      </p>
                    </div>

                    <button
                      id="btn-test-reminder"
                      type="button"
                      onClick={handleTestReminder}
                      className="w-full py-2 px-3 bg-neutral-950 hover:bg-neutral-900 text-gold-400 hover:text-gold-300 border border-neutral-800 hover:border-gold-500/20 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Test Reminder</span>
                    </button>
                  </div>
                </div>
              )}

              {reminderConfigError && (
                <div id="reminder-config-error" className="p-2.5 bg-amber-950/50 border border-amber-900/30 rounded-xl text-amber-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{reminderConfigError}</span>
                </div>
              )}
            </div>
          </div>

          {/* DAILY VOCAL WARM-UP SECTION */}
          <div id="daily-vocal-warmup" className="bg-neutral-900 p-6 sm:p-8 border border-gold-900/15 rounded-3xl space-y-6 text-left relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-gold-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-800 pb-4 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-black text-gold-400 bg-gold-950/40 px-2.5 py-1 rounded-full border border-gold-900/10 inline-flex items-center gap-1.5 uppercase tracking-wider">
                  <Clock className="w-3 h-3 text-gold-400" />
                  <span>Routine of the Day • {WARMUP_ROUTINES[new Date().getDay()].dayName}</span>
                </span>
                <h3 className="text-xl font-serif font-black text-white flex items-center gap-2 mt-1">
                  <Activity className="w-5.5 h-5.5 text-gold-400" />
                  <span>Daily Vocal Warm-up</span>
                </h3>
                <p className="text-xs text-gray-400">
                  Prepare your vocal cords, larynx, and posture with this quick 2-minute daily classical Indian music warm-up sequence.
                </p>
              </div>

              <div className="shrink-0 flex items-center gap-3">
                {/* Tanpura Drone Selector Button */}
                <button
                  type="button"
                  onClick={toggleTanpuraDrone}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    isDronePlaying
                      ? "bg-amber-950 text-gold-300 border-gold-500/50 shadow-md animate-pulse"
                      : "bg-neutral-950 border-neutral-850 text-gray-400 hover:text-white"
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5 text-gold-400" />
                  <span>{isDronePlaying ? "Stop Tanpura Drone" : "Play Tanpura Drone"}</span>
                </button>
              </div>
            </div>

            {/* Routine details */}
            {(() => {
              const currentDayIndex = new Date().getDay();
              const todayRoutine = WARMUP_ROUTINES[currentDayIndex];
              const elapsedSeconds = 120 - warmupSecondsLeft;
              const activeStepIdx = Math.min(2, Math.floor(elapsedSeconds / 40));

              // Breath Loop calculations: 10s cycle (4s inhale, 2s hold, 4s vocalise/exhale)
              const breathCycleSec = elapsedSeconds % 10;
              let breathingInstruction = "Ready to start warm-up";
              let breathingScaleClass = "scale-100 bg-neutral-950 border-neutral-800";
              let breathingStatusColor = "text-gray-500";

              if (warmupIsActive) {
                if (breathCycleSec < 4) {
                  breathingInstruction = "Inhale slowly & fill your lungs... 👃";
                  breathingScaleClass = "scale-115 bg-gold-500/10 border-gold-500/40 shadow-[0_0_15px_rgba(218,165,32,0.15)]";
                  breathingStatusColor = "text-gold-400 font-bold";
                } else if (breathCycleSec < 6) {
                  breathingInstruction = "Hold & stabilize your diaphragm... 🛑";
                  breathingScaleClass = "scale-115 bg-amber-500/20 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.15)]";
                  breathingStatusColor = "text-amber-400 font-bold";
                } else {
                  breathingInstruction = "Vocalise smoothly on swar... 💨";
                  breathingScaleClass = "scale-95 bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.1)]";
                  breathingStatusColor = "text-emerald-400 font-bold";
                }
              } else if (warmupCompleted) {
                breathingInstruction = "Warm-up Routine Completed! 🎉";
                breathingScaleClass = "scale-100 bg-emerald-950/20 border-emerald-500/30";
                breathingStatusColor = "text-emerald-400 font-black";
              }

              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: Interactive Timer & Breath Cues */}
                  <div className="lg:col-span-5 p-5 bg-neutral-950 rounded-2xl border border-neutral-850 flex flex-col items-center justify-between space-y-5 text-center relative overflow-hidden">
                    <div className="space-y-1 w-full">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Today's Focus</span>
                      <h4 className="text-sm font-bold text-white flex items-center justify-center gap-1.5">
                        <span className="text-base">{todayRoutine.emoji}</span>
                        <span>{todayRoutine.title}</span>
                      </h4>
                      <p className="text-[11px] text-gray-400 max-w-xs mx-auto italic">
                        "{todayRoutine.focus}"
                      </p>
                    </div>

                    {/* Timer Circle */}
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      {/* Outer circular track */}
                      <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="6"
                          fill="transparent"
                          className="text-neutral-900"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="6"
                          fill="transparent"
                          strokeDasharray={351.8}
                          strokeDashoffset={351.8 - (351.8 * warmupSecondsLeft) / 120}
                          className="text-gold-500 transition-all duration-1000 ease-linear"
                        />
                      </svg>

                      {/* Display Numbers */}
                      <div className="text-center z-10 space-y-0.5">
                        <span className="text-2xl font-mono font-bold tracking-tight text-white block">
                          {Math.floor(warmupSecondsLeft / 60).toString().padStart(2, "0")}:
                          {(warmupSecondsLeft % 60).toString().padStart(2, "0")}
                        </span>
                        <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-widest">
                          {warmupIsActive ? "ACTIVE" : warmupCompleted ? "FINISHED" : "PAUSED"}
                        </span>
                      </div>
                    </div>

                    {/* Breathing Circular Cue */}
                    <div className="w-full space-y-2">
                      <div className="flex items-center justify-center gap-2">
                        <div className={`w-6 h-6 rounded-full border transition-all duration-1000 ease-in-out flex items-center justify-center ${breathingScaleClass}`}>
                          <div className="w-2.5 h-2.5 rounded-full bg-gold-400"></div>
                        </div>
                        <span className={`text-[11px] uppercase tracking-wider font-mono ${breathingStatusColor}`}>
                          {warmupIsActive ? `Breath Step: ${Math.floor(breathCycleSec)}s` : "BREATH GUIDE"}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-gray-200 h-5 flex items-center justify-center">
                        {breathingInstruction}
                      </p>
                    </div>

                    {/* Timer Controls */}
                    <div className="flex gap-2.5 w-full pt-1">
                      <button
                        type="button"
                        onClick={handleToggleWarmupTimer}
                        className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
                          warmupIsActive
                            ? "bg-neutral-900 border border-neutral-800 text-gray-300 hover:text-white"
                            : "bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black font-extrabold shadow-md hover:from-gold-600 hover:to-gold-700"
                        }`}
                      >
                        {warmupIsActive ? (
                          <>
                            <Pause className="w-3.5 h-3.5 text-gray-400" />
                            <span>Pause Routine</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{warmupSecondsLeft === 120 ? "Start Warm-up" : "Resume Warm-up"}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleResetWarmup}
                        className="p-2 bg-neutral-900 border border-neutral-800 hover:bg-neutral-850 hover:border-neutral-700 text-gray-400 hover:text-white rounded-xl transition cursor-pointer"
                        title="Reset Warm-up"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Step Instructions with Highlights */}
                  <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                    {/* Completion Message or Routine Benefits */}
                    {warmupCompleted ? (
                      <div className="p-4 bg-emerald-950/40 border border-emerald-500/20 rounded-2xl space-y-2 text-left animate-fade-in">
                        <h5 className="text-xs font-black text-emerald-400 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-gold-400" />
                          <span>Vocal Cords Completely Prepared!</span>
                        </h5>
                        <p className="text-[11px] text-gray-300 leading-relaxed">
                          Fantastic work! Your throat is fully relaxed, and your resonance is aligned with the swar. You are now perfectly primed to start your daily Riyaaz logs. Keep this discipline up!
                        </p>
                      </div>
                    ) : (
                      <div className="p-3.5 bg-neutral-950/40 rounded-2xl border border-neutral-850 flex items-start gap-2.5">
                        <span className="text-lg leading-none mt-0.5">🌟</span>
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-gold-400 uppercase tracking-wider block">Today's Benefit</span>
                          <p className="text-[11px] text-gray-400 leading-tight">
                            {todayRoutine.benefit}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Step Cards */}
                    <div className="space-y-3">
                      {todayRoutine.steps.map((step, idx) => {
                        const isCurrentStep = warmupIsActive && idx === activeStepIdx;
                        const isCompletedStep = warmupIsActive && idx < activeStepIdx;
                        
                        return (
                          <div
                            key={step.name}
                            className={`p-3.5 rounded-2xl border transition duration-300 relative text-left ${
                              isCurrentStep
                                ? "bg-gradient-to-r from-gold-950/30 to-neutral-950 border-gold-500/45 shadow-[0_0_15px_rgba(218,165,32,0.04)]"
                                : isCompletedStep
                                ? "bg-neutral-950/20 border-neutral-900 opacity-60"
                                : "bg-neutral-950/50 border-neutral-850"
                            }`}
                          >
                            {/* Step Badge */}
                            <span className="absolute top-3 right-3 flex items-center gap-1">
                              {isCurrentStep ? (
                                <span className="text-[8px] font-mono font-bold bg-gold-950/80 text-gold-400 px-2 py-0.5 rounded border border-gold-500/20 uppercase tracking-widest animate-pulse">
                                  ● Active
                                </span>
                              ) : isCompletedStep ? (
                                <span className="text-[8px] font-mono font-bold bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-900/30 uppercase tracking-widest flex items-center gap-1">
                                  <Check className="w-2.5 h-2.5" />
                                  <span>Done</span>
                                </span>
                              ) : (
                                <span className="text-[8px] font-mono font-semibold bg-neutral-900 text-gray-500 px-2 py-0.5 rounded border border-neutral-800 uppercase tracking-widest">
                                  {step.duration}
                                </span>
                              )}
                            </span>

                            <div className="space-y-1 pr-14">
                              <h5 className={`text-xs font-bold leading-none ${isCurrentStep ? "text-gold-400" : "text-gray-300"}`}>
                                {step.name}
                              </h5>
                              <p className={`text-[11px] leading-relaxed font-light ${isCurrentStep ? "text-white font-medium" : "text-gray-400"}`}>
                                {step.instruction}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* LIVE VOCAL PITCH MONITOR SECTION */}
          <div id="vocal-pitch-monitor" className="bg-neutral-900 p-6 sm:p-8 border border-gold-900/15 rounded-3xl space-y-6 text-left relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-gold-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="border-b border-neutral-800 pb-4">
              <span className="text-[10px] font-mono font-black text-gold-400 bg-gold-950/40 px-2.5 py-1 rounded-full border border-gold-900/10 inline-flex items-center gap-1.5 uppercase tracking-wider mb-2">
                <Mic className="w-3 h-3 text-gold-400 animate-pulse" />
                <span>Microphone Intonation Analysis</span>
              </span>
              <h3 className="text-xl font-serif font-black text-white flex items-center gap-2">
                <Target className="w-5.5 h-5.5 text-gold-400" />
                <span>Real-Time Sur Pitch Monitor</span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Sing directly into your device's mic to see your frequency, microtonal deviation in cents, and sustain stability.
              </p>
            </div>

            <LivePitchMonitor />
          </div>

          {/* STUDENT ACHIEVEMENTS BADGE SYSTEM */}
          <div id="student-achievements" className="bg-neutral-900 p-6 sm:p-8 border border-gold-900/15 rounded-3xl space-y-6 text-left relative overflow-hidden">
            {/* Soft decorative background radial glow */}
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-gold-500/5 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-800 pb-4 gap-4">
              <div>
                <h3 className="text-xl font-serif font-black text-white flex items-center gap-2">
                  <Award className="w-5.5 h-5.5 text-gold-400" />
                  <span>Student Achievements & Medals</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Meet your daily Riyaaz minutes goal consistently to unlock classical voice credentials.
                </p>
              </div>

              {/* Quick Status Pill */}
              <div className="flex items-center gap-2 bg-neutral-950 px-3.5 py-1.5 rounded-full border border-neutral-800">
                <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
                <span className="text-xs font-mono font-bold text-orange-400">Streak: {getSwarStreak()} Days</span>
              </div>
            </div>

            {/* Achievement Medals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  id: "7_day_bronze",
                  targetDays: 7,
                  title: "Swar Sadhaka Medallion",
                  description: "Unlock by meeting your daily Riyaaz goal consistently for 7 days.",
                  badgeIcon: Trophy,
                  rarity: "Bronze Tier",
                  bgColor: "from-amber-950/20 to-amber-900/10",
                  borderColor: "border-amber-700/30",
                  iconColor: "text-amber-500",
                  glowColor: "shadow-amber-500/5",
                  unlockedBorder: "border-amber-500/40",
                  unlockedGlow: "shadow-[0_0_15px_rgba(245,158,11,0.15)] bg-amber-950/20",
                  lore: "Seeker who has stabilized their fundamental Kharaj octave."
                },
                {
                  id: "30_day_silver",
                  targetDays: 30,
                  title: "Raag Acharya Medallion",
                  description: "Unlock by meeting your daily Riyaaz goal consistently for 30 days.",
                  badgeIcon: Award,
                  rarity: "Silver Tier",
                  bgColor: "from-slate-900/40 to-slate-800/10",
                  borderColor: "border-slate-700/30",
                  iconColor: "text-slate-300",
                  glowColor: "shadow-slate-300/5",
                  unlockedBorder: "border-slate-300/40",
                  unlockedGlow: "shadow-[0_0_15px_rgba(203,213,225,0.15)] bg-slate-900/30",
                  lore: "Demonstrates deep control over microtones and classical compositions."
                },
                {
                  id: "100_day_gold",
                  targetDays: 100,
                  title: "Sangeet Guru Medallion",
                  description: "Unlock by meeting your daily Riyaaz goal consistently for 100 days.",
                  badgeIcon: Crown,
                  rarity: "Golden Master Tier",
                  bgColor: "from-yellow-950/20 to-amber-900/5",
                  borderColor: "border-gold-700/20",
                  iconColor: "text-gold-400",
                  glowColor: "shadow-gold-500/5",
                  unlockedBorder: "border-gold-500/40",
                  unlockedGlow: "shadow-[0_0_20px_rgba(218,165,32,0.25)] bg-gold-950/35",
                  lore: "Absolute vocal mastery, perfect pitch retention, and artistic depth."
                }
              ].map((badge) => {
                const streak = getSwarStreak();
                const isUnlocked = streak >= badge.targetDays;
                const progressPercent = Math.min(100, Math.round((streak / badge.targetDays) * 100));
                const BadgeIcon = badge.badgeIcon;

                return (
                  <div
                    key={badge.id}
                    className={`relative p-5 rounded-2xl border transition duration-300 flex flex-col justify-between space-y-4 overflow-hidden ${
                      isUnlocked 
                        ? `${badge.unlockedGlow} ${badge.unlockedBorder}` 
                        : `bg-neutral-950/30 ${badge.borderColor}`
                    }`}
                  >
                    {/* Locked/Unlocked status top-right corner pill */}
                    <div className="absolute top-3 right-3">
                      {isUnlocked ? (
                        <span className="flex items-center gap-1 text-[8px] font-mono font-black tracking-widest text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                          <Unlock className="w-2.5 h-2.5" />
                          <span>Unlocked</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[8px] font-mono font-bold tracking-widest text-gray-500 bg-neutral-900/95 px-2 py-0.5 rounded border border-neutral-800 uppercase">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-3">
                      {/* Medal visual */}
                      <div className="flex items-center space-x-3.5">
                        <div className={`p-3 rounded-xl border transition-transform duration-500 ${
                          isUnlocked 
                            ? `bg-neutral-900 border-gold-500/30 scale-110 ${badge.iconColor}` 
                            : 'bg-neutral-950 border-neutral-850 text-gray-600'
                        }`}>
                          <BadgeIcon className="w-7 h-7" />
                        </div>
                        <div className="text-left">
                          <span className="block text-[9px] font-mono font-bold uppercase tracking-wider text-gold-400/80">
                            {badge.rarity}
                          </span>
                          <h4 className={`text-sm font-bold font-serif leading-tight ${isUnlocked ? 'text-white' : 'text-gray-400'}`}>
                            {badge.title}
                          </h4>
                        </div>
                      </div>

                      {/* Lore or criteria text */}
                      <p className="text-[11px] text-gray-400 leading-relaxed font-light">
                        {isUnlocked ? (
                          <span className="text-gold-200/95 font-medium italic">"{badge.lore}"</span>
                        ) : (
                          badge.description
                        )}
                      </p>
                    </div>

                    {/* Progress tracking bar */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-[10px] font-mono">
                        <span className="text-gray-500">Streak Progress</span>
                        <span className={isUnlocked ? "text-gold-400 font-bold" : "text-gray-400"}>
                          {streak} / {badge.targetDays} Days ({progressPercent}%)
                        </span>
                      </div>
                      <div className="h-1.5 bg-neutral-950 rounded-full overflow-hidden w-full border border-neutral-900">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            isUnlocked 
                              ? "bg-gradient-to-r from-gold-400 to-amber-500" 
                              : "bg-neutral-850"
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Simulated consistency and debug controller */}
            <div className="pt-4 border-t border-neutral-800/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-gold-400/80 font-bold uppercase tracking-widest">Student Practice & Progress Simulator</span>
                <p className="text-[11px] text-gray-500">
                  Simulate consistent daily practice sessions instantly to see the medals unlock and experience the gamified learning path.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSimulateStreak(7)}
                  disabled={isSimulating}
                  className="px-3.5 py-1.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-855 hover:border-amber-500/30 rounded-xl text-[11px] font-bold text-amber-500 transition cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Simulate 7 Days</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSimulateStreak(30)}
                  disabled={isSimulating}
                  className="px-3.5 py-1.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-855 hover:border-slate-300/30 rounded-xl text-[11px] font-bold text-slate-300 transition cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Simulate 30 Days</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSimulateStreak(100)}
                  disabled={isSimulating}
                  className="px-3.5 py-1.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-855 hover:border-gold-500/30 rounded-xl text-[11px] font-bold text-gold-400 transition cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Simulate 100 Days</span>
                </button>
              </div>
            </div>

            {simulationMsg && (
              <div className="p-3 bg-gold-950/60 border border-gold-500/20 text-gold-300 text-xs rounded-xl flex items-center gap-2 animate-pulse">
                <Sparkles className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{simulationMsg}</span>
              </div>
            )}
          </div>

          {/* COMMUNITY RIYAAZ FEED */}
          <div id="riyaaz-community-feed" className="bg-neutral-900 p-6 sm:p-8 border border-gold-900/15 rounded-3xl space-y-6 text-left relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute -top-10 -right-10 w-28 h-28 bg-gold-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-800 pb-4 gap-4">
              <div>
                <h3 className="text-xl font-serif font-black text-white flex items-center gap-2">
                  <Users className="w-5.5 h-5.5 text-gold-400" />
                  <span>Swar Community Riyaaz Feed</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Share brief practice updates, vocal breakthrough milestones, or motivational quotes with your fellow students.
                </p>
              </div>
              <span className="text-[10px] font-mono font-bold text-gold-400 bg-gold-950/40 px-3 py-1 rounded-full border border-gold-900/10 flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 bg-gold-400 rounded-full animate-ping"></span>
                <span>Community Active</span>
              </span>
            </div>

            {/* Post Publisher Form */}
            <form onSubmit={handleCreatePost} className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
                <span className="text-xs font-bold text-gray-300">Share your progress today:</span>
                
                {/* Category Selector */}
                <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto">
                  {[
                    { val: "update", label: "📢 Practice Update" },
                    { val: "quote", label: "💬 Inspiring Quote" },
                    { val: "milestone", label: "🏆 Milestone" }
                  ].map((cat) => (
                    <button
                      key={cat.val}
                      type="button"
                      onClick={() => setNewPostCategory(cat.val as any)}
                      className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                        newPostCategory === cat.val
                          ? "bg-gold-500 text-luxury-black font-extrabold shadow-sm"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Textarea Input */}
              <div className="relative">
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value.slice(0, 250))}
                  placeholder={
                    newPostCategory === "update"
                      ? "Describe your practice focus, which swars you are holding, or physical vocal alignment..."
                      : newPostCategory === "quote"
                      ? "Share a classical wisdom quote or a motivational vocal quote..."
                      : "Did you hit a streak, reach a high note, or unlock a medallion? Celebrate here!"
                  }
                  rows={3}
                  className="w-full bg-neutral-900 text-white placeholder-gray-650 border border-neutral-800 p-3 rounded-xl text-xs focus:outline-none focus:border-gold-500/50 resize-none pr-12"
                  required
                />
                <span className="absolute bottom-2.5 right-3 text-[10px] font-mono text-gray-500">
                  {newPostContent.length}/250
                </span>
              </div>

              <div className="flex justify-between items-center pt-1">
                {feedError ? (
                  <span className="text-[10px] text-red-400 font-medium">{feedError}</span>
                ) : (
                  <span className="text-[10px] text-gray-500 font-light">
                    Your post will appear instantly in the global academy feed.
                  </span>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingPost || !newPostContent.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-luxury-black font-black text-xs rounded-xl shadow-md transition duration-155 flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  {isSubmittingPost ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  <span>Publish to Feed</span>
                </button>
              </div>
            </form>

            {/* Community Feed Posts Stack */}
            <div className="space-y-4 max-h-[460px] overflow-y-auto pr-2 scrollbar-thin">
              {feedLoading && feedPosts.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-gold-400 mx-auto" />
                  <p className="text-xs font-mono text-gray-500">Loading collective riyaaz thoughts...</p>
                </div>
              ) : feedPosts.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-neutral-800 rounded-2xl">
                  <MessageSquare className="w-8 h-8 text-neutral-700 mx-auto mb-2" />
                  <p className="text-xs text-gray-400 font-medium">No posts in the community feed yet.</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Be the first to share your practice update!</p>
                </div>
              ) : (
                feedPosts.map((post) => {
                  const hasLiked = post.likedBy?.includes(student.id);
                  const isOwnPost = post.studentId === student.id;

                  return (
                    <div
                      key={post.id}
                      className={`p-4 rounded-2xl border transition duration-350 relative overflow-hidden text-left ${
                        post.category === "milestone"
                          ? "bg-gradient-to-r from-gold-950/20 to-neutral-900 border-gold-500/20 shadow-[0_0_12px_rgba(218,165,32,0.03)]"
                          : post.category === "quote"
                          ? "bg-neutral-950/40 border-neutral-850"
                          : "bg-neutral-950/20 border-neutral-850/60"
                      }`}
                    >
                      {/* Category Label badge */}
                      <span className="absolute top-3.5 right-3.5">
                        {post.category === "milestone" ? (
                          <span className="text-[8px] font-mono font-bold bg-amber-950/80 text-gold-400 px-2 py-0.5 rounded border border-gold-500/10 uppercase tracking-wider">
                            🏆 Milestone
                          </span>
                        ) : post.category === "quote" ? (
                          <span className="text-[8px] font-mono font-bold bg-neutral-900 text-amber-500/90 px-2 py-0.5 rounded border border-neutral-800 uppercase tracking-wider">
                            💬 Swar Quote
                          </span>
                        ) : (
                          <span className="text-[8px] font-mono font-bold bg-neutral-900 text-gray-400 px-2 py-0.5 rounded border border-neutral-800 uppercase tracking-wider">
                            📢 Practice Log
                          </span>
                        )}
                      </span>

                      {/* Header */}
                      <div className="flex items-center space-x-2.5">
                        <div className={`w-8 h-8 rounded-full font-serif font-black text-xs flex items-center justify-center ${
                          isOwnPost
                            ? "bg-gradient-to-r from-gold-400 to-gold-500 text-luxury-black"
                            : "bg-neutral-850 text-gray-300"
                        }`}>
                          {post.studentName ? post.studentName.charAt(0) : "S"}
                        </div>
                        <div className="text-left leading-tight">
                          <span className="font-bold text-xs text-white block">
                            {post.studentName} {isOwnPost && <span className="text-[9px] font-mono font-bold text-gold-400 bg-gold-950/40 px-1 rounded ml-1 border border-gold-900/10">You</span>}
                          </span>
                          <span className="text-[9px] text-gray-500 font-mono">
                            {post.studentCity} • {(() => {
                              const diff = Date.now() - new Date(post.timestamp).getTime();
                              const mins = Math.floor(diff / 60000);
                              if (mins < 1) return "Just now";
                              if (mins < 60) return `${mins}m ago`;
                              const hrs = Math.floor(mins / 60);
                              if (hrs < 24) return `${hrs}h ago`;
                              return new Date(post.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                            })()}
                          </span>
                        </div>
                      </div>

                      {/* Content Section */}
                      <div className="mt-3 pl-10">
                        {post.category === "quote" ? (
                          <div className="relative pl-4 border-l-2 border-gold-500/40 py-1 italic text-gold-200/90 text-xs font-serif leading-relaxed">
                            <Quote className="w-3 h-3 text-gold-500/20 absolute -top-1 -left-1 transform -rotate-180" />
                            "{post.content}"
                          </div>
                        ) : (
                          <p className="text-gray-300 text-xs leading-relaxed font-light whitespace-pre-wrap">
                            {post.content}
                          </p>
                        )}
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-3.5 pl-10 pt-2 border-t border-neutral-900/40 flex justify-between items-center">
                        <button
                          type="button"
                          onClick={() => handleLikePost(post.id)}
                          className={`flex items-center space-x-1.5 transition text-[11px] font-mono cursor-pointer ${
                            hasLiked
                              ? "text-red-500 font-bold"
                              : "text-gray-500 hover:text-white"
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${hasLiked ? "fill-current scale-110" : ""}`} />
                          <span>{post.likes || 0}</span>
                        </button>

                        <span className="text-[9px] text-gray-600 font-mono">
                          Bollywood Vocal Academy
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* TAB 1: WEBINAR ACCESS */}
          {activeTab === "webinar" && (
            <div className="bg-neutral-900 p-8 border border-gold-900/15 rounded-3xl space-y-6">
              <div className="border-b border-neutral-800 pb-4">
                <h3 className="text-xl font-serif font-black text-white">Your Live Webinar Access</h3>
                <p className="text-xs text-gray-400 mt-1">Join Coach Santosh Mahant on Zoom to establish your swar stability.</p>
              </div>

              {student.hasWebinarAccess ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-4">
                    <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-900/30 rounded-full text-[10px] font-mono tracking-wider uppercase font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Reserved Seat Confirmed</span>
                    </div>

                    <div className="space-y-2 text-left">
                      <p className="text-sm font-semibold text-white">Live Swar masterclass & Assessment</p>
                      <p className="text-xs text-gray-400">Timings: Today, 7:00 PM IST (GMT+5:30)</p>
                      <p className="text-xs text-gray-400">Registration ID: <strong className="text-gold-400 font-mono">{student.registrationId}</strong></p>
                    </div>

                    {/* Zoom Details */}
                    <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl font-mono text-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Meeting ID:</span>
                        <span className="text-white font-bold">{student.webinarMeetingId || "849 2038 1024"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Zoom Passcode:</span>
                        <span className="text-gold-400 font-bold">{student.webinarPasscode || "SURAALAP"}</span>
                      </div>
                    </div>

                    <a
                      href={student.webinarJoinUrl || "https://zoom.us"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center space-x-2 w-full py-3 bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black font-extrabold text-sm rounded-xl hover:brightness-110"
                    >
                      <Video className="w-4 h-4" />
                      <span>Launch Zoom Webinar</span>
                    </a>
                  </div>

                  {/* Quick counselor advice */}
                  <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-3">
                    <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
                      <Sparkles className="w-4 h-4 text-gold-400" />
                      <span>Day 1 Preparation Checklist:</span>
                    </h4>
                    <ul className="space-y-2 text-xs text-gray-400">
                      <li>• Install the latest Zoom app on your device</li>
                      <li>• Keep headphones with microphone ready for singing feedback</li>
                      <li>• Sit in a quiet room with stable internet connection</li>
                      <li>• Hum or drink lukewarm water to soften your vocal cords!</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 space-y-4">
                  <p className="text-xs text-gray-400">You haven't registered for the live webinar yet.</p>
                  <button
                    onClick={() => setPath("register")}
                    className="px-6 py-2.5 bg-gold-500 text-luxury-black font-extrabold text-xs rounded-xl"
                  >
                    Register Seat (₹9)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PREMIUM COURSES */}
          {activeTab === "courses" && (
            <div className="bg-neutral-900 p-8 border border-gold-900/15 rounded-3xl space-y-6">
              <div className="border-b border-neutral-800 pb-4">
                <h3 className="text-xl font-serif font-black text-white">Your Premium Academy Courses</h3>
                <p className="text-xs text-gray-400 mt-1">Study self-paced lessons, practice alankars, and track completion progress.</p>
              </div>

              {student.enrolledCourses?.length > 0 ? (
                <div className="space-y-6">
                  {/* Lecture Player Mock Panel */}
                  {playingLecture && (
                    <div className="p-4 bg-neutral-950 border border-gold-500/20 rounded-2xl space-y-3">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-gold-400">PLAYING LECTURE</span>
                        <button onClick={() => setPlayingLecture(null)} className="text-gray-500 hover:text-white">Close player</button>
                      </div>
                      <div className="h-44 bg-neutral-900 rounded-xl flex flex-col items-center justify-center space-y-2 border border-neutral-800 relative overflow-hidden">
                        {/* Interactive sound wave graphic mock */}
                        <div className="flex space-x-1.5 items-end h-12">
                          <span className="w-1.5 h-6 bg-gold-500 animate-pulse"></span>
                          <span className="w-1.5 h-10 bg-gold-400 animate-pulse delay-100"></span>
                          <span className="w-1.5 h-8 bg-gold-500 animate-pulse delay-200"></span>
                          <span className="w-1.5 h-12 bg-gold-600 animate-pulse delay-300"></span>
                          <span className="w-1.5 h-4 bg-gold-500 animate-pulse delay-700"></span>
                        </div>
                        <p className="text-xs font-semibold text-white mt-2">{playingLecture.title}</p>
                        <p className="text-[10px] font-mono text-gray-500">Vocal Feedback Node Active | Synchronizing study state...</p>
                      </div>
                    </div>
                  )}

                  {/* List Enrolled Courses */}
                  <div className="space-y-6">
                    {coursesSeed
                      .filter((c) => student.enrolledCourses.includes(c.id))
                      .map((course) => {
                        const progress = student.progress[course.id] || 0;
                        return (
                          <div key={course.id} className="p-6 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-4">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                              <div>
                                <span className="text-[10px] font-mono text-gold-400 font-bold uppercase">{course.duration} Curriculum</span>
                                <h4 className="text-base font-serif font-bold text-white mt-0.5">{course.title}</h4>
                                <p className="text-xs text-gray-400">Mentor: Santosh Mahant</p>
                              </div>

                              {/* Circular Progress Indicator with Framer Motion */}
                              <div className="flex items-center space-x-4 bg-neutral-900/40 px-4 py-3 rounded-2xl border border-neutral-800/60 shrink-0 self-start sm:self-auto">
                                <CircularProgress percentage={progress} size={60} strokeWidth={5} />
                                <div className="text-left">
                                  <span className="block text-[9px] font-mono text-gray-500 uppercase tracking-widest">Course Progress</span>
                                  <span className="block text-xs font-semibold text-white mt-0.5">
                                    {progress === 100 ? "Completed! 🎓" : `${progress}% Done`}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Lessons List */}
                            <div className="pt-4 border-t border-neutral-900 grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {course.lessons.map((lesson, lIdx) => (
                                <button
                                  key={lIdx}
                                  onClick={() => handleWatchLecture(course.id, lIdx, lesson)}
                                  className="p-3 bg-neutral-900/60 hover:bg-gold-500/5 hover:border-gold-500/20 text-left rounded-xl border border-neutral-800 flex items-center justify-between text-xs text-gray-300 transition"
                                >
                                  <div className="flex items-center space-x-2">
                                    <Play className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                                    <span className="line-clamp-1">{lesson}</span>
                                  </div>
                                  <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-4">
                  <div className="p-3 bg-neutral-900 text-gray-500 rounded-full inline-block">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">No Premium Courses Yet</h4>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto">
                    Advance your Bollywood agility! Check our curriculum catalogs on the homepage or register for the ₹2,999 complete playback singing bootcamp.
                  </p>
                  <button
                    onClick={() => setPath("home")}
                    className="px-5 py-2 bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black font-extrabold text-xs rounded-xl"
                  >
                    Explore Course Catalogs
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VOCAL AUDIO RECORDER & CLOUD VAULT */}
          {activeTab === "vocal_recorder" && (
            <AudioRecordingStudio student={student} />
          )}

          {/* TAB: PROJECTS & SOCIAL STORE HUB */}
          {activeTab === "projects" && (
            <ProjectsManager student={student} setPath={setPath} />
          )}

          {/* TAB: RECORDED SESSIONS LIBRARY */}
          {activeTab === "session_library" && (
            <StudentLibrarySection student={student} onOpenStudio={() => setActiveTab("vocal_recorder")} />
          )}

          {/* TAB 4: WEBINAR RECORDINGS & VOCAL RECORDINGS */}
          {activeTab === "recordings" && (
            <div className="space-y-8">
              <AudioRecordingStudio student={student} />

              <div className="bg-neutral-900 p-8 border border-gold-900/15 rounded-3xl space-y-6">
                <div className="border-b border-neutral-800 pb-4">
                  <h3 className="text-xl font-serif font-black text-white">Live Webinar Class Archives</h3>
                  <p className="text-xs text-gray-400 mt-1">Replay full 90-minute live webinars hosted by Coach Santosh Mahant.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recordings.map((rec, idx) => (
                    <div key={idx} className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-3">
                      <div className="relative h-32 bg-neutral-900 rounded-xl overflow-hidden flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <div className="p-3 bg-gold-500 text-luxury-black rounded-full shadow-lg">
                            <Play className="w-4 h-4 fill-luxury-black ml-0.5" />
                          </div>
                        </div>
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/75 text-[9px] font-mono text-gray-400 rounded">
                          {rec.duration}
                        </span>
                      </div>
                      <div className="text-left space-y-1">
                        <h4 className="text-xs font-bold text-white line-clamp-1">{rec.title}</h4>
                        <p className="text-[10px] font-mono text-gray-500">Views: {rec.views} | Signed Attendance only</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CERTIFICATES & PRINTING */}
          {activeTab === "certificates" && (
            <div className="bg-neutral-900 p-8 border border-gold-900/15 rounded-3xl space-y-6">
              <div className="border-b border-neutral-800 pb-4">
                <h3 className="text-xl font-serif font-black text-white">Your Signed Digital Certificates</h3>
                <p className="text-xs text-gray-400 mt-1">Export, share, or print high-resolution certificates authorized by Santosh Mahant.</p>
              </div>

              <div className="space-y-6">
                {/* Printable SVG Certificate Frame Box */}
                <div 
                  id="certificate-print-area"
                  className="relative p-8 border-8 border-double border-gold-500/80 bg-neutral-950 text-center space-y-6 rounded-2xl max-w-2xl mx-auto shadow-2xl overflow-hidden"
                  style={{ backgroundImage: "radial-gradient(circle, #101010 0%, #050505 100%)" }}
                >
                  {/* Decorative vintage borders */}
                  <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-gold-400/30"></div>
                  <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-gold-400/30"></div>
                  <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-gold-400/30"></div>
                  <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-gold-400/30"></div>

                  {/* Ribbon icon */}
                  <div className="mx-auto w-16 h-16 text-gold-400 border border-gold-500/30 p-2 rounded-full bg-gold-950/20 flex items-center justify-center">
                    <Award className="w-10 h-10" />
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-serif italic text-gold-300 text-xl font-medium">Bollywood Vocal Academy</h2>
                    <h3 className="font-serif text-3xl font-extrabold uppercase tracking-wide text-white">Certificate of Achievement</h3>
                    <p className="text-[10px] font-mono uppercase text-gray-400 tracking-widest">This is proudly awarded to:</p>
                  </div>

                  <div className="border-b border-neutral-800 py-1.5 max-w-md mx-auto">
                    <span className="font-serif text-2xl font-black text-white underline decoration-gold-500 tracking-wide decoration-1">
                      {student.name}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 max-w-md mx-auto font-light leading-relaxed">
                    for successfully completing the live <strong className="text-gold-400">Bollywood Swar Masterclass & Riyaaz Agenda</strong>, showcasing agility, scale accuracy, and understanding of diaphragmatic voice dynamics under live critique.
                  </p>

                  {/* Signatures & Metadata footer */}
                  <div className="grid grid-cols-2 gap-8 pt-6 border-t border-neutral-900/60 text-xs max-w-lg mx-auto font-mono text-gray-500">
                    <div className="text-left space-y-1">
                      <span>Course Instructor:</span>
                      <strong className="block text-gold-400 font-serif italic text-sm font-semibold">Santosh Mahant</strong>
                      <span className="block text-[9px]">Bollywood Vocal Coach</span>
                    </div>
                    <div className="text-right space-y-1">
                      <span>Certification Code:</span>
                      <strong className="block text-white font-mono text-xs">{student.registrationId || "BVA-2026-9402"}</strong>
                      <span className="block text-[9px]">Date: July 2026</span>
                    </div>
                  </div>
                </div>

                {/* Print button controls */}
                <div className="flex justify-center">
                  <button
                    onClick={handlePrint}
                    className="px-6 py-3 bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black font-extrabold text-sm rounded-xl hover:brightness-110 flex items-center space-x-2 shadow-lg shadow-gold-500/10"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Certificate (High-Res PDF)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: STUDY DOWNLOADS */}
          {activeTab === "downloads" && (
            <div className="bg-neutral-900 p-8 border border-gold-900/15 rounded-3xl space-y-6">
              <div className="border-b border-neutral-800 pb-4">
                <h3 className="text-xl font-serif font-black text-white">Vocal Study Materials</h3>
                <p className="text-xs text-gray-400 mt-1">Download reference books, exercises, and high-quality Tanpura soundboards.</p>
              </div>

              <div className="space-y-4">
                {downloadsList.map((dl, idx) => (
                  <div key={idx} className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center space-x-3.5">
                      <div className="p-2.5 bg-neutral-900 text-gold-400 rounded-xl">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-white">{dl.title}</h4>
                        <span className="block text-[9px] font-mono text-gray-500 mt-0.5">{dl.type} | Size: {dl.size}</span>
                      </div>
                    </div>
                    <button className="p-2 bg-neutral-900 hover:bg-gold-500/10 hover:text-gold-400 border border-neutral-800 rounded-xl transition">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: REFERRALS & AFFILIATE PORTAL */}
          {activeTab === "affiliate" && <AffiliatePortal student={student} />}
        </div>

        {/* Dynamic Right Area: Support / Quick Info (Always Visible) */}
        <div className="lg:col-span-4 space-y-6">
          {/* RIYAAZ LEADERBOARD GAMIFICATION WIDGET */}
          <div className="bg-neutral-900 p-6 border border-gold-900/15 rounded-3xl space-y-4 text-left relative overflow-hidden">
            {/* Decorative soft gold light radial glow in the corner */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-gold-500/5 rounded-full blur-2xl pointer-events-none"></div>

            <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-gold-950 text-gold-400 rounded-xl border border-gold-500/20">
                  <Trophy className="w-4.5 h-4.5 text-gold-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white tracking-wide font-serif">Riyaaz Leaderboard</h4>
                  <p className="text-[10px] text-gray-400 font-mono">Top Vocalists of the Week</p>
                </div>
              </div>

              <button
                type="button"
                onClick={fetchLeaderboard}
                disabled={loadingLeaderboard}
                className="p-1.5 text-gray-500 hover:text-gold-400 hover:bg-neutral-950 rounded-lg transition cursor-pointer"
                title="Refresh Leaderboard"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLeaderboard ? "animate-spin text-gold-400" : ""}`} />
              </button>
            </div>

            {loadingLeaderboard && leaderboardData.length === 0 ? (
              <div className="space-y-3 py-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex items-center justify-between animate-pulse">
                    <div className="flex items-center space-x-3 w-2/3">
                      <div className="w-6 h-6 bg-neutral-950 rounded-full shrink-0"></div>
                      <div className="space-y-1.5 w-full">
                        <div className="h-3 bg-neutral-950 rounded w-3/4"></div>
                        <div className="h-2 bg-neutral-950 rounded w-1/2"></div>
                      </div>
                    </div>
                    <div className="w-12 h-3 bg-neutral-950 rounded"></div>
                  </div>
                ))}
              </div>
            ) : leaderboardError ? (
              <div className="py-6 text-center">
                <p className="text-xs text-red-400">{leaderboardError}</p>
                <button
                  type="button"
                  onClick={fetchLeaderboard}
                  className="mt-2 text-[10px] text-gold-400 underline hover:text-gold-300"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="space-y-2.5">
                  {leaderboardData.map((vocalist, idx) => {
                    const isCurrentUser = vocalist.id === student.id;
                    const maxMinutes = leaderboardData[0]?.totalMinutes || 1;
                    const relativeWidth = Math.max(10, Math.min(100, (vocalist.totalMinutes / maxMinutes) * 100));

                    return (
                      <div
                        key={vocalist.id}
                        className={`p-2.5 rounded-2xl border transition duration-300 flex flex-col space-y-1.5 ${
                          isCurrentUser
                            ? "bg-gold-500/10 border-gold-500/30 shadow-[0_0_15px_rgba(218,165,32,0.1)]"
                            : "bg-neutral-950/40 border-neutral-800/40 hover:bg-neutral-950/70 hover:border-neutral-800"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2.5 min-w-0">
                            {/* Rank Badging */}
                            <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-mono text-xs font-black">
                              {vocalist.rank === 1 ? (
                                <Crown className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                              ) : vocalist.rank === 2 ? (
                                <span className="text-slate-300">🥈</span>
                              ) : vocalist.rank === 3 ? (
                                <span className="text-amber-600">🥉</span>
                              ) : (
                                <span className="text-gray-500 text-[11px]">#{vocalist.rank}</span>
                              )}
                            </div>

                            <div className="text-left min-w-0">
                              <span className={`block text-xs font-bold truncate ${isCurrentUser ? "text-gold-300" : "text-white"}`}>
                                {vocalist.name} {isCurrentUser && <span className="text-[9px] font-mono font-black tracking-wider uppercase bg-gold-950 text-gold-400 px-1.5 py-0.5 rounded border border-gold-500/20 ml-1">You</span>}
                              </span>
                              <span className="block text-[9px] text-gray-500 font-mono truncate">
                                {vocalist.city} • {vocalist.sessionCount} Riyaaz sessions
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0 flex items-center space-x-2">
                            <div className="flex items-center space-x-1">
                              <Flame className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                              <span className="text-[10px] font-mono font-bold text-orange-400">{vocalist.streak}d</span>
                            </div>
                            <div className="text-right">
                              <span className="block text-xs font-mono font-black text-white">{vocalist.totalMinutes}</span>
                              <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-widest">Mins</span>
                            </div>
                          </div>
                        </div>

                        {/* relative achievement slider/bar graph */}
                        <div className="h-1 bg-neutral-900 rounded-full overflow-hidden w-full">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCurrentUser
                                ? "bg-gradient-to-r from-gold-400 to-amber-500"
                                : vocalist.rank === 1
                                ? "bg-gradient-to-r from-yellow-400 to-amber-500"
                                : "bg-gradient-to-r from-neutral-800 to-gold-600/60"
                            }`}
                            style={{ width: `${relativeWidth}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* current user status rank footer if they are NOT in top 5 */}
                {currentStudentRank && currentStudentRank.rank > 5 && (
                  <div className="pt-2 border-t border-neutral-800/60 mt-2">
                    <div className="p-3 bg-neutral-950/90 border border-neutral-850 rounded-2xl flex items-center justify-between">
                      <div className="text-left space-y-0.5">
                        <span className="block text-[10px] font-mono uppercase text-gray-400 font-bold tracking-wider">Your Position</span>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-base font-mono font-black text-gold-400">Rank #{currentStudentRank.rank}</span>
                          <span className="text-[10px] text-gray-400">• Total {currentStudentRank.totalMinutes} Mins</span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <span className="inline-flex items-center space-x-1 text-[10px] font-mono font-bold text-gold-300 bg-gold-950/60 border border-gold-500/10 py-1 px-2.5 rounded-xl">
                          <TrendingUp className="w-3 h-3 text-gold-400" />
                          <span>Keep Practicing!</span>
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Rate Your Last Session (Feedback Widget) */}
          <div className="bg-neutral-900 p-6 border border-gold-900/15 rounded-3xl space-y-4 text-left">
            <h4 className="text-sm font-bold text-white flex items-center space-x-1.5 border-b border-neutral-800 pb-2.5">
              <Star className="w-4 h-4 text-gold-400 fill-gold-400/20" />
              <span>Session Feedback & Rating</span>
            </h4>
            
            {feedbackSubmitted ? (
              <div className="space-y-3 py-2 text-center">
                <div className="w-10 h-10 bg-emerald-950/50 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h5 className="text-xs font-bold text-white">Dhanyavaad!</h5>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Your rating & comments have been logged in the secure Guru database. This directly helps Coach Santosh Mahant monitor session outcomes and refine vocal pedagogy!
                </p>
                <button
                  type="button"
                  onClick={() => setFeedbackSubmitted(false)}
                  className="text-[10px] text-gold-400 underline hover:text-gold-300 transition"
                >
                  Submit another rating
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitFeedback} className="space-y-3.5">
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Rate your last voice session or webinar with Coach Santosh Mahant to contribute to the performance matrix.
                </p>

                {/* Session type dropdown */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Select Session</label>
                  <select
                    value={feedbackSession}
                    onChange={(e) => setFeedbackSession(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-[11px] text-white focus:outline-none"
                  >
                    <option value="Live Swar Masterclass">Live Swar Masterclass (₹9)</option>
                    <option value="Voice Modulation Bootcamp">Vocal Expressions (₹999)</option>
                    <option value="Sargam / Riyaaz Practice">Sargam / Riyaaz Practice</option>
                    <option value="One-on-One Vocal Audit">1-on-1 Voice Audit</option>
                  </select>
                </div>

                {/* Stars container */}
                <div className="space-y-1.5 text-center bg-neutral-950/40 py-2.5 rounded-xl border border-neutral-800/40">
                  <label className="block text-[10px] text-gray-500 uppercase tracking-wider font-mono">Vocal Instruction Rating</label>
                  <div className="flex justify-center space-x-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isActive = (feedbackHover || feedbackRating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFeedbackRating(star)}
                          onMouseEnter={() => setFeedbackHover(star)}
                          onMouseLeave={() => setFeedbackHover(0)}
                          className="p-1 text-gray-600 hover:scale-110 active:scale-95 transition focus:outline-none"
                        >
                          <Star 
                            className={`w-5 h-5 transition duration-150 ${
                              isActive ? "text-gold-400 fill-gold-400" : "text-neutral-700 fill-neutral-800/30"
                            }`} 
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="block text-[10px] font-semibold text-gold-300">
                    {feedbackRating === 5 && "Excellent (Perfect Swar!) 🌟"}
                    {feedbackRating === 4 && "Very Good (Smooth modulations) 👍"}
                    {feedbackRating === 3 && "Average (Good, needs alankars) 👌"}
                    {feedbackRating === 2 && "Fair (Need more posture work) ⚖"}
                    {feedbackRating === 1 && "Poor (Lacking pitch stability) ⚠"}
                  </span>
                </div>

                {/* Comments text box */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">Optional Feedback / Notes</label>
                  <textarea
                    rows={2}
                    value={feedbackComments}
                    onChange={(e) => setFeedbackComments(e.target.value)}
                    placeholder="E.g. Breath workouts were amazing, alankar speed was perfect..."
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-[11px] text-white placeholder-gray-700 focus:outline-none resize-none"
                  ></textarea>
                </div>

                {feedbackError && (
                  <p className="text-[10px] text-red-400">{feedbackError}</p>
                )}

                <button
                  type="submit"
                  disabled={feedbackSubmitting}
                  className="w-full py-2 bg-gradient-to-r from-gold-500 to-gold-600 hover:brightness-110 text-luxury-black font-extrabold text-[11px] rounded-xl transition shadow-lg shadow-gold-500/5 flex items-center justify-center space-x-1.5"
                >
                  {feedbackSubmitting ? (
                    <span>Recording Feedback...</span>
                  ) : (
                    <>
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>Submit Secure Rating</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="bg-neutral-900 p-6 border border-gold-900/15 rounded-3xl space-y-4 text-left">
            <h4 className="text-sm font-bold text-white flex items-center space-x-1.5 border-b border-neutral-800 pb-2.5">
              <Activity className="w-4 h-4 text-gold-400" />
              <span>Vocal Fitness Tracker</span>
            </h4>
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Scale Practice:</span>
                <span className="text-white font-bold">15 Mins Today</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Vocal register:</span>
                <span className="text-gold-400 font-bold">Chest Voice / Mix</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Weekly Target:</span>
                <span className="text-emerald-400 font-bold">✔ REACHED</span>
              </div>
            </div>
          </div>

          <div className="bg-neutral-900 p-6 border border-gold-900/15 rounded-3xl space-y-4 text-left">
            <h4 className="text-sm font-bold text-white flex items-center space-x-1.5 border-b border-neutral-800 pb-2.5">
              <HelpCircle className="w-4 h-4 text-gold-400" />
              <span>Academic Helpline</span>
            </h4>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Facing audio delays during webinars or need clarification on alankars? Reach out directly via Student Helpdesk.
            </p>
            <button className="w-full py-2 bg-neutral-950 text-gray-300 border border-neutral-800 text-xs font-semibold rounded-xl hover:text-white hover:border-gold-500/20 transition">
              Chat on WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
