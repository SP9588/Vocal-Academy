import React, { useState, useEffect, useRef } from "react";
import AudioRecordingStudio from "./AudioRecordingStudio";
import { 
  Mic, Sparkles, Clock, ShieldCheck, Play, Award, CheckCircle2, 
  ChevronRight, Star, Heart, Volume2, Music, Users, ArrowRight 
} from "lucide-react";
import { motion } from "motion/react";
import { testimonials } from "../data";

interface HomeViewProps {
  setPath: (path: string) => void;
  setCourseToBuy: (course: any) => void;
}

export default function HomeView({ setPath, setCourseToBuy }: HomeViewProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 45, seconds: 12 });
  const [isAgilityActive, setIsAgilityActive] = useState(false);
  const [simulatedPitch, setSimulatedPitch] = useState(440); // A4
  const [simulatedVolume, setSimulatedVolume] = useState(0);
  const [micState, setMicState] = useState<"idle" | "error" | "listening">("idle");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 3, minutes: 0, seconds: 0 }; // Loop back for simulation
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Web Audio or Simulation Pitch/Wave Animation
  useEffect(() => {
    let interval: any;
    if (isAgilityActive) {
      if (micState === "listening" && canvasRef.current) {
        // Draw real microphone analyzer wave
        const drawWave = () => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext("2d");
          const analyser = analyserRef.current;
          if (!ctx || !analyser) return;

          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          analyser.getByteTimeDomainData(dataArray);

          ctx.fillStyle = "#121212";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.lineWidth = 3;

          // Draw neon golden-to-red gradient wave
          const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
          gradient.addColorStop(0, "#dbb367");
          gradient.addColorStop(0.5, "#f5edcb");
          gradient.addColorStop(1, "#c5a043");
          ctx.strokeStyle = gradient;

          ctx.beginPath();
          const sliceWidth = (canvas.width * 1.0) / bufferLength;
          let x = 0;

          // Calculate a simulated pitch/avg volume for display text
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = (v * canvas.height) / 2;

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
            x += sliceWidth;
            sum += Math.abs(dataArray[i] - 128);
          }
          ctx.lineTo(canvas.width, canvas.height / 2);
          ctx.stroke();

          // Calculate mock pitch based on frequency energy
          const avgDev = sum / bufferLength;
          setSimulatedVolume(Math.round(avgDev * 3));
          const mockHz = Math.round(150 + avgDev * 12);
          setSimulatedPitch(mockHz);

          animationFrameRef.current = requestAnimationFrame(drawWave);
        };
        drawWave();
      } else {
        // Fallback Simulation Waves
        interval = setInterval(() => {
          setSimulatedPitch(Math.round(200 + Math.random() * 300));
          setSimulatedVolume(Math.round(40 + Math.random() * 50));
          
          // Draw on canvas
          const canvas = canvasRef.current;
          if (canvas) {
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.fillStyle = "#121212";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              
              // Draw moving sine wave
              ctx.beginPath();
              ctx.lineWidth = 3;
              ctx.strokeStyle = "#dbb367";
              const time = Date.now() * 0.005;
              for (let i = 0; i < canvas.width; i++) {
                const y = canvas.height / 2 + Math.sin(i * 0.05 + time) * 25 * (simulatedVolume / 100);
                if (i === 0) ctx.moveTo(i, y);
                else ctx.lineTo(i, y);
              }
              ctx.stroke();
            }
          }
        }, 100);
      }
    } else {
      // Draw flatline
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#121212";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.beginPath();
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#443015";
          ctx.moveTo(0, canvas.height / 2);
          ctx.lineTo(canvas.width, canvas.height / 2);
          ctx.stroke();
        }
      }
    }

    return () => {
      if (interval) clearInterval(interval);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isAgilityActive, micState]);

  const handleStartVocalTest = async () => {
    setIsAgilityActive(true);
    if (micState === "idle") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Setup Web Audio nodes
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);

        audioCtxRef.current = audioCtx;
        analyserRef.current = analyser;
        setMicState("listening");
      } catch (err) {
        console.warn("Microphone access denied or unavailable in this container iframe. Using simulated vocal generator.", err);
        setMicState("error");
      }
    }
  };

  const handleStopVocalTest = () => {
    setIsAgilityActive(false);
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setMicState("idle");
    setSimulatedVolume(0);
    setSimulatedPitch(440);
  };

  return (
    <div className="space-y-24 pb-20 overflow-x-hidden">
      {/* SECTION 1: HERO BANNER & REALTIME COUNTDOWN */}
      <header className="relative bg-gradient-to-b from-luxury-black via-neutral-950 to-luxury-black pt-16 pb-28 px-4 sm:px-6 lg:px-8 border-b border-gold-900/10">
        {/* Decorative ambient glowing backdrops */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-gold-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-10 right-10 w-48 h-48 bg-purple-900/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left: Headlines & Core Value Prop */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-gold-900/30 border border-gold-500/30"
            >
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-gold-300">
                Santosh Mahant's Signature Singing Masterclass
              </span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight text-white leading-[1.1]"
            >
              Unleash Your True <br />
              <span className="gold-text-gradient">Bollywood Voice</span> <br />
              With Professional Riyaaz
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg text-gray-300 max-w-xl font-light leading-relaxed"
            >
              Learn playback artistry, breath control, and classic Bollywood harkats live with premium vocal coach <strong className="text-gold-400">Santosh Mahant</strong>. No prior classical knowledge required.
            </motion.p>

            {/* Price Badge callout */}
            <div className="flex flex-wrap gap-4 items-center bg-neutral-900/60 p-4 border border-gold-900/20 rounded-2xl max-w-lg">
              <div className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-amber-600 text-white font-black text-xl rounded-xl shadow-lg animate-bounce">
                ₹9 ONLY
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Introductory Webinar Session (90 Mins)</p>
                <p className="text-xs text-gray-400">Includes live performance assessments & signed digital certificate.</p>
              </div>
            </div>

            {/* Direct CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => setPath("register")}
                className="px-8 py-4 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-extrabold text-base tracking-wide rounded-full shadow-2xl shadow-gold-500/20 hover:scale-103 transition-transform duration-300 flex items-center justify-center space-x-2"
              >
                <span>Book Live Seat (₹9)</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => {
                  const element = document.getElementById("vocal-test-section");
                  element?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-8 py-4 bg-neutral-950 text-gray-300 border border-gold-900 hover:text-white hover:bg-neutral-900 hover:border-gold-500 rounded-full transition duration-300 flex items-center justify-center space-x-2"
              >
                <Mic className="w-4 h-4 text-gold-400" />
                <span>Test Vocal Frequency</span>
              </button>
            </div>

            {/* Guarantees list */}
            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-gray-400 pt-4">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500" />
                <span>Zoom Access Emailed Instantly</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500" />
                <span>Recording Lifetime Access</span>
              </div>
            </div>
          </div>

          {/* Hero Right: Countdown Timer and Poster card */}
          <div className="lg:col-span-5 relative" id="hero-countdown-box">
            <div className="relative mx-auto max-w-sm bg-neutral-900/90 border border-gold-500/30 p-6 rounded-3xl shadow-2xl space-y-6">
              {/* Decorative dynamic badge */}
              <div className="absolute -top-3 -right-3 px-3 py-1 bg-red-600 text-white text-[10px] font-mono tracking-widest uppercase font-black rounded-lg animate-pulse">
                Hurry! Seats filling
              </div>

              {/* Webinar Image Banner placeholder */}
              <div className="relative h-48 bg-neutral-950 rounded-2xl overflow-hidden group">
                <img 
                  src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400" 
                  alt="Singing Academy" 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 text-left">
                  <span className="px-2.5 py-1 bg-gold-500 text-luxury-black text-[10px] font-mono font-bold uppercase rounded-md">
                    LIVE ZOOM MASTERCLASS
                  </span>
                  <h4 className="text-white font-serif text-base mt-2 font-bold leading-tight">
                    Singing Riyaz Secrets & Swar Technique
                  </h4>
                </div>
              </div>

              {/* Countdown Clocks */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-gold-400 font-bold uppercase tracking-wider">
                  <span>Next Live Session Starts In:</span>
                  <Clock className="w-4 h-4" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-luxury-black p-3.5 rounded-xl border border-gold-900/20">
                    <span className="block font-mono text-2xl font-extrabold text-white">{timeLeft.hours.toString().padStart(2, '0')}</span>
                    <span className="block text-[9px] font-mono tracking-widest text-gray-500 uppercase">Hours</span>
                  </div>
                  <div className="bg-luxury-black p-3.5 rounded-xl border border-gold-900/20">
                    <span className="block font-mono text-2xl font-extrabold text-white">{timeLeft.minutes.toString().padStart(2, '0')}</span>
                    <span className="block text-[9px] font-mono tracking-widest text-gray-500 uppercase">Minutes</span>
                  </div>
                  <div className="bg-luxury-black p-3.5 rounded-xl border border-gold-900/20">
                    <span className="block font-mono text-2xl font-extrabold text-white">{timeLeft.seconds.toString().padStart(2, '0')}</span>
                    <span className="block text-[9px] font-mono tracking-widest text-gray-500 uppercase">Seconds</span>
                  </div>
                </div>
              </div>

              {/* Quick Details */}
              <div className="space-y-2.5 border-t border-neutral-800 pt-4 text-left">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Mentor:</span>
                  <span className="text-white font-bold">Santosh Mahant</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Duration:</span>
                  <span className="text-white font-bold">90 Mins Live Q&A</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Timing:</span>
                  <span className="text-gold-400 font-mono font-bold">Today, 7:00 PM (IST)</span>
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={() => setPath("register")}
                className="w-full py-3 bg-gradient-to-r from-gold-500 to-gold-600 hover:brightness-110 text-luxury-black font-extrabold text-sm rounded-xl transition duration-300 flex items-center justify-center space-x-2 shadow-lg shadow-gold-500/10"
              >
                <span>Reserve Seat for ₹9</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ACADEMY KEY METRICS COUNTER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 bg-neutral-900/50 p-8 border border-gold-900/20 rounded-3xl text-center">
          <div>
            <span className="block text-3xl sm:text-4xl font-serif font-black text-gold-400">50,000+</span>
            <span className="block text-xs font-mono uppercase text-gray-400 tracking-wider mt-1">Students Coached</span>
          </div>
          <div>
            <span className="block text-3xl sm:text-4xl font-serif font-black text-gold-400">20+ Yrs</span>
            <span className="block text-xs font-mono uppercase text-gray-400 tracking-wider mt-1">Teaching Pedigree</span>
          </div>
          <div>
            <span className="block text-3xl sm:text-4xl font-serif font-black text-gold-400">4.9 / 5</span>
            <span className="block text-xs font-mono uppercase text-gray-400 tracking-wider mt-1">Google & Facebook Rating</span>
          </div>
          <div>
            <span className="block text-3xl sm:text-4xl font-serif font-black text-gold-400">100%</span>
            <span className="block text-xs font-mono uppercase text-gray-400 tracking-wider mt-1">Vocal Improvement</span>
          </div>
        </div>
      </section>

      {/* INTERACTIVE VOCAL TESTER & MIC WAVE (SYNCHRONOUS VIDEO & AUDIO STUDIO) */}
      <section id="vocal-test-section" className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="bg-neutral-900/90 border border-gold-500/30 p-6 sm:p-8 rounded-3xl text-center space-y-6 relative shadow-2xl">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-gold-950 text-gold-400 rounded-full border border-gold-500/20 text-[10px] font-mono tracking-wider font-bold">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              <span>SYNCHRONOUS VIDEO & AUDIO RECORDING VAULT</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-serif font-extrabold text-white">
              Activate Camera & Mic to <span className="text-gold-400">Sing & Record</span>
            </h3>
            <p className="text-sm text-gray-400 max-w-xl mx-auto leading-relaxed">
              Turns on your Camera and Microphone synchronously. Record your video performance and audio riyaaz simultaneously, auto-save to cloud, and play or stop immediately with instant control!
            </p>
          </div>

          {/* Embedded Recording Studio Vault Component */}
          <div className="text-left">
            <AudioRecordingStudio compact={true} />
          </div>
        </div>
      </section>

      {/* TRAINER SPOTLIGHT (SANTOSH MAHANT) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Biography & Achievements (Left) */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <div className="inline-flex items-center space-x-1 text-gold-400 text-xs font-mono uppercase tracking-widest font-bold">
            <Award className="w-4 h-4" />
            <span>MEET YOUR GURU</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
            Meet Coach <span className="gold-text-gradient">Santosh Mahant</span>
          </h2>
          <p className="text-base text-gray-300 font-light leading-relaxed">
            Santosh Mahant is an esteemed Bollywood vocal coach and performer with over **20 years of singing experience**. He specializes in grooming amateur singers, band vocalists, and playback enthusiasts into professional musicians using structured Riyaaz guidelines and dynamic voice culture techniques.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-neutral-900/40 border border-neutral-800 rounded-2xl flex items-start space-x-3">
              <div className="p-2 bg-gold-950 text-gold-400 rounded-lg">
                <Music className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Master of Expression</h4>
                <p className="text-xs text-gray-400 mt-0.5">Teaches Harkat, Meend, and pure Bhaav for playback authenticity.</p>
              </div>
            </div>

            <div className="p-4 bg-neutral-900/40 border border-neutral-800 rounded-2xl flex items-start space-x-3">
              <div className="p-2 bg-gold-950 text-gold-400 rounded-lg">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Voice Culture Pro</h4>
                <p className="text-xs text-gray-400 mt-0.5">Deep expertise in vocal range expansions, posture, and resonance.</p>
              </div>
            </div>
          </div>

          {/* Social icons / signature branding */}
          <div className="flex items-center space-x-4 pt-4 border-t border-neutral-800">
            <div>
              <span className="block text-[10px] font-mono tracking-widest uppercase text-gray-500">Endorsed Certification</span>
              <span className="block font-serif text-lg italic text-gold-300 mt-1 font-semibold">Santosh Mahant Signature</span>
            </div>
          </div>
        </div>

        {/* Video Placeholder Box / Profile Image (Right) */}
        <div className="lg:col-span-5 relative">
          <div className="relative mx-auto max-w-sm rounded-3xl overflow-hidden bg-neutral-900 border border-gold-900/30 shadow-2xl group">
            <img 
              src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500" 
              alt="Santosh Mahant Singing Coach" 
              className="w-full h-96 object-cover opacity-75 group-hover:scale-102 transition duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-transparent to-transparent"></div>
            
            {/* Centered Welcome Video play button */}
            <div className="absolute inset-0 flex items-center justify-center">
              <button 
                onClick={() => setPath("about")}
                className="p-5 bg-gradient-to-r from-gold-500 to-gold-600 rounded-full text-luxury-black shadow-2xl hover:scale-110 transition duration-300"
              >
                <Play className="w-6 h-6 fill-luxury-black text-luxury-black ml-0.5" />
              </button>
            </div>

            <div className="absolute bottom-6 left-6 right-6 text-left">
              <span className="px-3 py-1 bg-gold-400 text-luxury-black text-[10px] font-mono uppercase tracking-wider rounded-full font-bold">
                20+ Years Experience
              </span>
              <h4 className="text-lg font-serif font-black text-white mt-2 leading-tight">
                Watch Introductory Riyaaz Tutorial
              </h4>
            </div>
          </div>
        </div>
      </section>

      {/* CORE BENEFITS & LEARNING OUTCOMES */}
      <section className="bg-neutral-950 py-20 border-y border-gold-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">Curated Curriculum</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              What You Will Master in the Live Webinar
            </h2>
            <p className="text-sm text-gray-400 max-w-xl mx-auto font-light">
              We focus on practical, actionable skills that immediately increase your vocal tone warmth, stability, and scale control.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-luxury-gray p-8 border border-neutral-800 rounded-3xl text-left space-y-4 hover:border-gold-500/30 transition duration-300">
              <div className="w-12 h-12 bg-gold-950 text-gold-400 flex items-center justify-center rounded-2xl">
                <Volume2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Vocal Tone Culture</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                Learn how to project warm resonance instead of nasal tones. Perfect your chest and head voice blending for beautiful vocals.
              </p>
            </div>

            <div className="bg-luxury-gray p-8 border border-neutral-800 rounded-3xl text-left space-y-4 hover:border-gold-500/30 transition duration-300">
              <div className="w-12 h-12 bg-gold-950 text-gold-400 flex items-center justify-center rounded-2xl">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Microphone dynamics</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                Master proximity distance control and tilt angles to sing verses warmly and belt powerful high-volume hooks with zero audio distortion.
              </p>
            </div>

            <div className="bg-luxury-gray p-8 border border-neutral-800 rounded-3xl text-left space-y-4 hover:border-gold-500/30 transition duration-300">
              <div className="w-12 h-12 bg-gold-950 text-gold-400 flex items-center justify-center rounded-2xl">
                <Music className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Emotional Expression (Bhaav)</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                Sing with deep soulfulness. Santosh Sir decodes exactly when to apply meends and soft glides to touch the hearts of your audience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PREMIUM ACADEMY MONETIZATION PATHS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        <div className="space-y-2">
          <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">Next Level Growth</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
            Premium Courses & Lifetime Bundles
          </h2>
          <p className="text-sm text-gray-400 max-w-xl mx-auto font-light">
            Loved the intro webinar? Advance your musical journey by enrolling directly in our structured, self-paced master courses.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Package 1: Foundation */}
          <div className="bg-neutral-900/50 p-6 border border-neutral-800 hover:border-gold-500/30 rounded-3xl text-left space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="px-3 py-1 bg-neutral-800 text-gold-400 font-mono text-[10px] tracking-wider uppercase rounded-md font-bold">
                Foundation Level
              </span>
              <h3 className="text-xl font-serif font-extrabold text-white">
                Breath Control & Voice Culture Foundation
              </h3>
              <p className="text-xs text-gray-400 font-light">
                Perfect for amateurs wanting to overcome vocal fatigue and expand their range via legendary warm-up drills.
              </p>
              <ul className="space-y-2.5 text-xs text-gray-300 pt-2 border-t border-neutral-800">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>4 Weeks Structured Syllabus</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>Diaphragmatic Posture Routines</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>3 HD Practice Guides Included</span>
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-neutral-800 space-y-3">
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl font-serif font-black text-white">₹499</span>
                <span className="text-xs text-gray-500">one-time payment</span>
              </div>
              <button
                onClick={() => {
                  setCourseToBuy({ id: "course_3", title: "Breath Control & Voice Culture Foundation", price: 499 });
                  setPath("payment");
                }}
                className="w-full py-2.5 bg-neutral-900 text-gold-400 hover:bg-gold-500 hover:text-luxury-black font-extrabold text-xs rounded-xl border border-gold-900 transition duration-300"
              >
                Enroll & Pay ₹499
              </button>
            </div>
          </div>

          {/* Package 2: Intermediate - Best value */}
          <div className="bg-neutral-900/90 p-6 border-2 border-gold-500 rounded-3xl text-left space-y-6 relative flex flex-col justify-between shadow-2xl">
            <div className="absolute top-4 right-4 px-2.5 py-1 bg-gold-500 text-luxury-black font-mono text-[9px] tracking-widest uppercase font-black rounded-md">
              Best Seller
            </div>
            <div className="space-y-4">
              <span className="px-3 py-1 bg-gold-950 text-gold-400 font-mono text-[10px] tracking-wider uppercase rounded-md font-bold">
                Intermediate level
              </span>
              <h3 className="text-xl font-serif font-extrabold text-white">
                Vocal Expression & Voice Modulation Basics
              </h3>
              <p className="text-xs text-gray-400 font-light">
                Master classical and playbacks ornaments (Murkis, Meends, and vibrato) to infuse pure warmth and emotion.
              </p>
              <ul className="space-y-2.5 text-xs text-gray-300 pt-2 border-t border-neutral-800">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>6 Weeks Agility Practice</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>Diction & Pronunciation Coaching</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>Singing with Dynamic Backings</span>
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-neutral-800 space-y-3">
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl font-serif font-black text-white">₹999</span>
                <span className="text-xs text-gray-500">one-time payment</span>
              </div>
              <button
                onClick={() => {
                  setCourseToBuy({ id: "course_2", title: "Vocal Expression & Voice Modulation Basics", price: 999 });
                  setPath("payment");
                }}
                className="w-full py-3 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-black text-xs rounded-xl transition duration-300 shadow-md shadow-gold-500/10"
              >
                Enroll & Pay ₹999
              </button>
            </div>
          </div>

          {/* Package 3: Masterclass */}
          <div className="bg-neutral-900/50 p-6 border border-neutral-800 hover:border-gold-500/30 rounded-3xl text-left space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="px-3 py-1 bg-neutral-800 text-gold-400 font-mono text-[10px] tracking-wider uppercase rounded-md font-bold">
                Advanced Level
              </span>
              <h3 className="text-xl font-serif font-extrabold text-white">
                Mastering Bollywood Playback Singing
              </h3>
              <p className="text-xs text-gray-400 font-light">
                A rigorous, full-featured academy flagship program that prepares students for actual studio recording and commercial playback.
              </p>
              <ul className="space-y-2.5 text-xs text-gray-300 pt-2 border-t border-neutral-800">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>12 Weeks Full Playbook Training</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>Microphone Distance Artistry</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-gold-500" />
                  <span>1-on-1 Feedback & Review Session</span>
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-neutral-800 space-y-3">
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl font-serif font-black text-white">₹2,999</span>
                <span className="text-xs text-gray-500">one-time payment</span>
              </div>
              <button
                onClick={() => {
                  setCourseToBuy({ id: "course_1", title: "Mastering Bollywood Playback Singing", price: 2999 });
                  setPath("payment");
                }}
                className="w-full py-2.5 bg-neutral-900 text-gold-400 hover:bg-gold-500 hover:text-luxury-black font-extrabold text-xs rounded-xl border border-gold-900 transition duration-300"
              >
                Enroll & Pay ₹2999
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* RECENT FEEDBACK TESTIMONIALS */}
      <section className="bg-neutral-950 py-20 border-y border-gold-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">ALUMNI VOICES</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              Swar alumni feedback
            </h2>
            <p className="text-sm text-gray-400 max-w-xl mx-auto font-light">
              See how our students evolved their vocal agility, pitch accuracy, and public performance after training with Coach Santosh.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.slice(0, 4).map((test) => (
              <div key={test.id} className="bg-luxury-gray p-6 border border-neutral-800 rounded-3xl text-left space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={test.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"} 
                      alt={test.name} 
                      className="w-12 h-12 rounded-full object-cover border border-gold-400/30"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-white">{test.name}</h4>
                      <p className="text-xs text-gray-400">{test.role}</p>
                    </div>
                  </div>
                  <div className="flex text-gold-400">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed italic">
                  "{test.text}"
                </p>
                <div className="flex items-center justify-between text-[10px] font-mono text-gold-400 pt-3 border-t border-neutral-800">
                  <span>Enrolled In:</span>
                  <span className="font-bold uppercase tracking-wider">{test.courseCompleted}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL HIGH CONVERTING CALL TO ACTION BANNER */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="relative bg-gradient-to-r from-gold-900 via-gold-800 to-gold-900 border border-gold-500/40 p-10 sm:p-14 rounded-3xl text-center space-y-8 overflow-hidden shadow-2xl shadow-gold-500/10">
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="relative space-y-4 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-white leading-tight">
              Begin Your Riyaaz Journey Today for <span className="underline decoration-gold-400">₹9 Only</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-100 font-light max-w-lg mx-auto">
              Seats are highly limited to preserve student performance critique ratios. Reserve your spot today and unlock instant access to practice files.
            </p>
          </div>

          <div className="relative flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              onClick={() => setPath("register")}
              className="px-10 py-4 bg-white text-luxury-black hover:bg-gold-100 font-extrabold text-base tracking-wide rounded-full shadow-2xl transition duration-300"
            >
              Reserve My Seat Now (₹9)
            </button>
            <button
              onClick={() => setPath("faq")}
              className="px-8 py-4 bg-transparent text-white border border-white/60 hover:bg-white/10 rounded-full text-sm font-semibold transition"
            >
              Have Questions? Check FAQs
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
