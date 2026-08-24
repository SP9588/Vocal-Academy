import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Target, Sparkles, AlertCircle, Info, Radio, Activity, Volume2, Check } from "lucide-react";

interface TargetSwar {
  name: string;
  notation: string;
  western: string;
  freq: number;
  description: string;
}

const TWELVE_SWARS: TargetSwar[] = [
  { name: "Sa (Shadj)", notation: "S", western: "C#4", freq: 277.18, description: "The primary tonic foundation. Sustaining this builds the absolute root of your pitch alignment." },
  { name: "Re (Komal)", notation: "r", western: "D4", freq: 293.66, description: "Flat second. Expresses deep pathos, soft yearning, or twilight devotion." },
  { name: "Re (Shuddha)", notation: "R", western: "D#4", freq: 311.13, description: "Natural second. Active, bright, energetic, and highly confident." },
  { name: "Ga (Komal)", notation: "g", western: "E4", freq: 329.63, description: "Flat third. Deeply meditative, gentle, sorrowful, and introspective." },
  { name: "Ga (Shuddha)", notation: "G", western: "F4", freq: 349.23, description: "Natural third. Clear, highly resonant, sweet, and emotionally stable." },
  { name: "Ma (Shuddha)", notation: "m", western: "F#4", freq: 369.99, description: "Natural fourth. Pure, peaceful, bridging the lower and upper registers." },
  { name: "Ma (Teevra)", notation: "M", western: "G4", freq: 392.00, description: "Sharp fourth. Intense, energetic, and bright, the crown jewel of evening Ragas." },
  { name: "Pa (Pancham)", notation: "P", western: "G#4", freq: 415.30, description: "The perfect fifth. Immovable, highly stable, and a crucial second pillar of singing." },
  { name: "Dha (Komal)", notation: "d", western: "A4", freq: 440.00, description: "Flat sixth. Emotional, tender, calling out with twilight nostalgia." },
  { name: "Dha (Shuddha)", notation: "D", western: "A#4", freq: 466.16, description: "Natural sixth. Dignified, powerful, clear, and positive." },
  { name: "Ni (Komal)", notation: "n", western: "B4", freq: 493.88, description: "Flat seventh. Mystical, slightly tense, pulling strongly toward the octave." },
  { name: "Ni (Shuddha)", notation: "N", western: "C5", freq: 523.25, description: "Natural seventh. Highly intense, leading beautifully into the upper octave Sa." },
  { name: "Sa' (Taar Sa)", notation: "S'", western: "C#5", freq: 554.37, description: "Upper octave tonic. Celebratory, expansive, and testing high voice stability." }
];

// Helper function to auto-correlate and detect pitch of vocal sound
function detectVocalPitch(buffer: Float32Array, sampleRate: number): number {
  const SIZE = buffer.length;
  
  // Calculate root mean square (RMS) amplitude to ensure we have actual sound
  let rms = 0;
  for (let i = 0; i < SIZE; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / SIZE);
  
  // Ignore quiet environments/background hiss (threshold of 0.008 is ideal for mics)
  if (rms < 0.008) {
    return -1;
  }

  // Pre-trim buffer to ignore quiet margins
  let r1 = 0;
  let r2 = SIZE - 1;
  const trimThreshold = 0.15;
  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buffer[i]) < trimThreshold) {
      r1 = i;
      break;
    }
  }
  for (let i = SIZE - 1; i >= SIZE / 2; i--) {
    if (Math.abs(buffer[i]) < trimThreshold) {
      r2 = i;
      break;
    }
  }

  const activeBuffer = buffer.subarray(r1, r2);
  const len = activeBuffer.length;

  let bestOffset = -1;
  let bestCorrelation = 0;

  // Vocal range focus: ~70Hz to ~1200Hz
  // Period in samples: sampleRate / pitch
  const minPeriod = Math.floor(sampleRate / 1200);
  const maxPeriod = Math.floor(sampleRate / 70);

  // Simple, highly performant autocorrelation search
  for (let offset = minPeriod; offset < maxPeriod; offset++) {
    let correlation = 0;
    for (let i = 0; i < len - offset; i++) {
      correlation += activeBuffer[i] * activeBuffer[i + offset];
    }
    if (correlation > bestCorrelation) {
      bestCorrelation = correlation;
      bestOffset = offset;
    }
  }

  // If a solid correlation peak is identified, return the frequency
  if (bestCorrelation > 0.05 && bestOffset !== -1) {
    return sampleRate / bestOffset;
  }

  return -1;
}

export default function LivePitchMonitor() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [currentPitch, setCurrentPitch] = useState<number>(-1);
  const [targetSwarIndex, setTargetSwarIndex] = useState<number>(0); // Default to Sa
  const [isAutoDetect, setIsAutoDetect] = useState<boolean>(true);
  const [micError, setMicError] = useState<string | null>(null);
  
  // Real-time metrics
  const [centsDeviation, setCentsDeviation] = useState<number>(0);
  const [matchScore, setMatchScore] = useState<number>(0);
  const [holdStreak, setHoldStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);

  // Web Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streakTimerRef = useRef<any>(null);

  // Canvas Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sound generator (Tanpura pitch reference)
  const [isRefPlaying, setIsRefPlaying] = useState<boolean>(false);
  const refOscillatorRef = useRef<OscillatorNode | null>(null);
  const refGainRef = useRef<GainNode | null>(null);

  const activeTargetSwar = TWELVE_SWARS[targetSwarIndex];

  // Stop monitoring on component unmount
  useEffect(() => {
    return () => {
      stopAudioMonitoring();
      stopRefSound();
    };
  }, []);

  const stopRefSound = () => {
    if (refOscillatorRef.current) {
      try {
        refOscillatorRef.current.stop();
      } catch (e) {}
      refOscillatorRef.current = null;
    }
    setIsRefPlaying(false);
  };

  const playRefSound = () => {
    stopRefSound();
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      let ctx = audioContextRef.current;
      if (!ctx || ctx.state === "closed") {
        ctx = new AudioContextClass();
        audioContextRef.current = ctx;
      }
      
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Set nice warm triangle wave for ear comfort
      osc.type = "triangle";
      
      // Target pitch - we will play Sa (277.18 Hz) or the selected Swar divided by octaves to sound comfortable
      let playFreq = activeTargetSwar.freq;
      while (playFreq > 350) {
        playFreq /= 2; // bring to a comfortable mid range
      }
      while (playFreq < 130) {
        playFreq *= 2; // bring to comfortable range
      }

      osc.frequency.value = playFreq;
      
      // Soft entry
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      
      refOscillatorRef.current = osc;
      refGainRef.current = gain;
      setIsRefPlaying(true);
    } catch (err) {
      console.error("Ref sound failed to start:", err);
    }
  };

  const toggleRefSound = () => {
    if (isRefPlaying) {
      stopRefSound();
    } else {
      playRefSound();
    }
  };

  // Update oscillator frequency if target changes while playing
  useEffect(() => {
    if (isRefPlaying && refOscillatorRef.current && audioContextRef.current) {
      let playFreq = activeTargetSwar.freq;
      while (playFreq > 350) { playFreq /= 2; }
      while (playFreq < 130) { playFreq *= 2; }
      refOscillatorRef.current.frequency.setValueAtTime(playFreq, audioContextRef.current.currentTime);
    }
  }, [targetSwarIndex, isRefPlaying]);

  const startAudioMonitoring = async () => {
    setMicError(null);
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error("Web Audio API is not supported in this browser.");
      }

      // Request stream
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      streamRef.current = stream;

      const audioCtx = new AudioContextClass();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      
      // FFT size of 2048 gives reasonable time resolution and frequency resolution
      analyser.fftSize = 2048;
      analyserRef.current = analyser;

      source.connect(analyser);
      setIsMonitoring(true);

      const bufferLength = analyser.fftSize;
      const dataArray = new Float32Array(bufferLength);
      
      const sampleRate = audioCtx.sampleRate;

      // Real-time looping update
      const process = () => {
        if (!analyserRef.current) return;
        
        // Get time domain data for pitch detection
        analyserRef.current.getFloatTimeDomainData(dataArray);
        
        // 1. Detect frequency using autocorrelation
        const detectedHz = detectVocalPitch(dataArray, sampleRate);
        setCurrentPitch(detectedHz);

        // 2. Draw Waveform Visualizer
        drawWaveform(dataArray);

        if (detectedHz > 0) {
          // Calculate closest swar in the scale if auto detect is enabled
          let matchedSwarIdx = targetSwarIndex;
          if (isAutoDetect) {
            let minDiff = Infinity;
            TWELVE_SWARS.forEach((swar, idx) => {
              // Calculate difference in semitones octave-independent
              const semitoneDiff = 12 * Math.log2(detectedHz / swar.freq);
              const octNormalizedDiff = ((semitoneDiff + 6) % 12 + 12) % 12 - 6;
              const absDiff = Math.abs(octNormalizedDiff);
              if (absDiff < minDiff) {
                minDiff = absDiff;
                matchedSwarIdx = idx;
              }
            });
            setTargetSwarIndex(matchedSwarIdx);
          }

          // Compute distance to locked or auto-detected target swar
          const targetFreq = TWELVE_SWARS[matchedSwarIdx].freq;
          const semitonesDiff = 12 * Math.log2(detectedHz / targetFreq);
          
          // Octave-normalized semitone difference (-6 to +6 semitones)
          const normDiff = ((semitonesDiff + 6) % 12 + 12) % 12 - 6;
          
          // 1 semitone = 100 cents. Calculate deviation in cents
          const deviationCents = Math.round(normDiff * 100);
          setCentsDeviation(deviationCents);

          // Calculate match score: 100% at 0 cents deviation, scaling down to 0% at 75 cents off
          const score = Math.max(0, Math.min(100, Math.round(100 - (Math.abs(deviationCents) / 0.75))));
          setMatchScore(score);

          // If score is high (deviation within 12 cents), start/accumulate hold streak
          if (score >= 85) {
            setHoldStreak((prev) => {
              const next = prev + 0.05; // ~20 FPS interval roughly
              if (next > maxStreak) {
                setMaxStreak(parseFloat(next.toFixed(1)));
              }
              return parseFloat(next.toFixed(2));
            });
          } else {
            setHoldStreak(0);
          }
        } else {
          // No stable pitch detected
          setCentsDeviation(0);
          setMatchScore(0);
          setHoldStreak(0);
        }

        animationFrameRef.current = requestAnimationFrame(process);
      };

      animationFrameRef.current = requestAnimationFrame(process);

    } catch (err: any) {
      console.error("Microphone capture failed:", err);
      setMicError(
        err.name === "NotAllowedError" || err.message?.includes("Permission")
          ? "Microphone access blocked. Please allow microphone permissions in your browser's address bar."
          : `Could not connect microphone: ${err.message || "Unknown error"}`
      );
      setIsMonitoring(false);
    }
  };

  const stopAudioMonitoring = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      // Don't close if ref sound needs it, but we can suspend
      audioContextRef.current.suspend();
    }
    setIsMonitoring(false);
    setCurrentPitch(-1);
    setCentsDeviation(0);
    setMatchScore(0);
    setHoldStreak(0);

    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const handleToggleMonitoring = () => {
    if (isMonitoring) {
      stopAudioMonitoring();
    } else {
      startAudioMonitoring();
    }
  };

  // Waveform visualization drawer
  const drawWaveform = (dataArray: Float32Array) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Draw horizontal zero line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    if (!isMonitoring) return;

    // Visual Waveform
    ctx.lineWidth = 2;
    // Premium gold-to-amber color gradient
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "rgba(218, 165, 32, 0.2)");
    gradient.addColorStop(0.5, "rgba(218, 165, 32, 0.95)");
    gradient.addColorStop(1, "rgba(245, 158, 11, 0.2)");
    ctx.strokeStyle = gradient;

    ctx.beginPath();

    const sliceWidth = width / dataArray.length;
    let x = 0;

    for (let i = 0; i < dataArray.length; i++) {
      // Amplify sample for pleasant visual feedback height
      const v = dataArray[i] * 1.5;
      const y = (v * height) / 2 + height / 2;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.lineTo(width, height / 2);
    ctx.stroke();
  };

  return (
    <div className="space-y-6">
      {/* Target Pitch Monitor Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Widget: Visualizer gauge and Real-time indicators */}
        <div className="lg:col-span-6 p-5 bg-neutral-950 rounded-2xl border border-neutral-850 flex flex-col justify-between space-y-5 text-center relative overflow-hidden">
          
          {/* Header row */}
          <div className="flex justify-between items-center w-full">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              REAL-TIME ANALYSES
            </span>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isMonitoring ? "bg-red-500 animate-pulse" : "bg-neutral-700"}`}></span>
              <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                {isMonitoring ? "Mic Listening" : "Mic Standby"}
              </span>
            </div>
          </div>

          {/* Large Pitch Gauge Display */}
          <div className="space-y-3 relative z-10 py-2">
            
            <div className="flex flex-col items-center justify-center">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block">
                YOUR CURRENT FREQUENCY
              </span>
              <div className="h-16 flex items-baseline justify-center gap-1.5 mt-1">
                {currentPitch > 0 ? (
                  <>
                    <span className="text-4xl sm:text-5xl font-mono font-black text-white tracking-tight animate-pulse">
                      {currentPitch.toFixed(1)}
                    </span>
                    <span className="text-sm font-bold text-gold-400 font-mono">Hz</span>
                  </>
                ) : (
                  <span className="text-2xl font-mono font-bold text-neutral-700">
                    {isMonitoring ? "Sustain a note..." : "Start Listening"}
                  </span>
                )}
              </div>
            </div>

            {/* Target note match HUD */}
            <div className="flex justify-around items-center bg-neutral-900/50 p-2.5 rounded-xl border border-neutral-800/40">
              <div className="text-center">
                <span className="text-[9px] text-gray-500 font-bold uppercase block">LOCKED TARGET</span>
                <span className="text-sm font-bold text-gold-400">
                  {activeTargetSwar.notation} <span className="text-[10px] font-normal text-gray-400">({activeTargetSwar.western})</span>
                </span>
              </div>
              <div className="w-px h-6 bg-neutral-800"></div>
              <div className="text-center">
                <span className="text-[9px] text-gray-500 font-bold uppercase block">ACCURACY SCORE</span>
                <span className={`text-sm font-bold font-mono ${matchScore >= 85 ? "text-emerald-400" : matchScore >= 60 ? "text-amber-400" : "text-gray-400"}`}>
                  {matchScore}%
                </span>
              </div>
              <div className="w-px h-6 bg-neutral-800"></div>
              <div className="text-center">
                <span className="text-[9px] text-gray-500 font-bold uppercase block">STABILITY HOLD</span>
                <span className="text-sm font-bold text-white font-mono flex items-center gap-1 justify-center">
                  <span>{holdStreak.toFixed(1)}s</span>
                  {holdStreak >= 3 && <Sparkles className="w-3.5 h-3.5 text-gold-400 animate-spin" />}
                </span>
              </div>
            </div>

            {/* Microtonal tuning slider (Visual dial) */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-[10px] font-mono text-gray-500 px-1">
                <span className="text-red-500 font-bold">FLAT (-50c)</span>
                <span className="text-emerald-400 font-bold">IN SUR (0c)</span>
                <span className="text-red-500 font-bold">SHARP (+50c)</span>
              </div>

              {/* Slider track bar */}
              <div className="relative w-full h-3 bg-neutral-900 rounded-full border border-neutral-800 overflow-hidden">
                {/* Center Target Zone Highlight */}
                <div className="absolute top-0 bottom-0 left-[42%] right-[42%] bg-emerald-500/20 border-x border-emerald-500/30"></div>
                
                {/* Needle Indicator */}
                {currentPitch > 0 && (
                  <div
                    className={`absolute top-0 bottom-0 w-2.5 rounded-full transition-all duration-100 ease-out ${
                      Math.abs(centsDeviation) <= 15
                        ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                        : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"
                    }`}
                    style={{
                      left: `calc(${Math.max(0, Math.min(100, ((centsDeviation + 50) / 100) * 100))}% - 5px)`
                    }}
                  />
                )}
              </div>

              {/* Deviation Label message */}
              <div className="h-4">
                {currentPitch > 0 ? (
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${
                    Math.abs(centsDeviation) <= 15
                      ? "text-emerald-400"
                      : centsDeviation < 0
                      ? "text-amber-500"
                      : "text-amber-500"
                  }`}>
                    {Math.abs(centsDeviation) <= 15
                      ? "✨ Perfect Pitch! Keep Holding!"
                      : centsDeviation < 0
                      ? `Flat by ${Math.abs(centsDeviation)} cents (Sing Higher)`
                      : `Sharp by ${Math.abs(centsDeviation)} cents (Sing Lower)`}
                  </p>
                ) : (
                  <p className="text-[10px] text-gray-500">Wait for vocal signal...</p>
                )}
              </div>
            </div>
          </div>

          {/* Micro Oscilloscope Waveform Canvas */}
          <div className="relative w-full h-16 bg-neutral-900/60 rounded-xl border border-neutral-850 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={400}
              height={64}
              className="w-full h-full block"
            />
            {holdStreak >= 3 && (
              <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none flex items-center justify-center border border-emerald-500/20 rounded-xl">
                <span className="text-[9px] font-mono font-bold text-emerald-400 tracking-widest uppercase animate-pulse">
                  ● Sur Control Locked! Perfect Sustenance!
                </span>
              </div>
            )}
          </div>

          {/* Error notifications */}
          {micError && (
            <div className="p-2.5 bg-red-950/40 border border-red-500/20 rounded-xl text-[11px] text-red-400 flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{micError}</span>
            </div>
          )}

          {/* Primary Listening Button */}
          <div className="flex gap-2.5 w-full pt-1">
            <button
              type="button"
              onClick={handleToggleMonitoring}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs transition duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                isMonitoring
                  ? "bg-red-950 text-red-300 border border-red-500/35 hover:bg-red-900/40 shadow-sm"
                  : "bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black font-extrabold shadow-md hover:from-gold-600 hover:to-gold-700 hover:scale-[1.01]"
              }`}
            >
              {isMonitoring ? (
                <>
                  <MicOff className="w-4 h-4 text-red-300 animate-pulse" />
                  <span>Stop Pitch Monitor</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 fill-current" />
                  <span>Activate Live Pitch Monitor</span>
                </>
              )}
            </button>

            {/* Tanpura reference pitch tone button */}
            <button
              type="button"
              onClick={toggleRefSound}
              className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-center ${
                isRefPlaying
                  ? "bg-gold-500 text-luxury-black border-gold-500 shadow-md animate-pulse font-extrabold"
                  : "bg-neutral-900 border-neutral-800 text-gray-400 hover:text-white"
              }`}
              title={isRefPlaying ? "Stop Reference Tone" : "Play Reference Tone"}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Widget: Target Swar Selector & Explanations */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
          
          {/* Practice target selection and toggle mode */}
          <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850 space-y-4">
            
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-gold-400" />
                  <span>Choose Practice Swar</span>
                </span>
                <p className="text-[10px] text-gray-500">
                  Select a specific swar to test your hold, or let auto-detect trace your vocal movement.
                </p>
              </div>

              {/* Mode Select toggle pill */}
              <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setIsAutoDetect(true)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg transition cursor-pointer ${
                    isAutoDetect
                      ? "bg-gold-500 text-luxury-black font-extrabold shadow-sm"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Auto-Detect
                </button>
                <button
                  type="button"
                  onClick={() => setIsAutoDetect(false)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg transition cursor-pointer ${
                    !isAutoDetect
                      ? "bg-gold-500 text-luxury-black font-extrabold shadow-sm"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Manual Lock
                </button>
              </div>
            </div>

            {/* Swar Selector grid buttons */}
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {TWELVE_SWARS.map((swar, idx) => {
                const isSelected = targetSwarIndex === idx;
                return (
                  <button
                    key={swar.name}
                    type="button"
                    onClick={() => {
                      setTargetSwarIndex(idx);
                      setIsAutoDetect(false); // Switch to lock mode automatically when clicking a note
                    }}
                    className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center relative cursor-pointer group ${
                      isSelected
                        ? "bg-gradient-to-br from-gold-950/50 to-neutral-900 border-gold-500/80 text-white shadow-[0_0_12px_rgba(218,165,32,0.1)]"
                        : "bg-neutral-900 border-neutral-850 text-gray-400 hover:text-white hover:border-neutral-700"
                    }`}
                  >
                    <span className="text-xs font-black tracking-tight block">
                      {swar.notation}
                    </span>
                    <span className="text-[9px] font-mono text-gray-500 block">
                      {swar.western}
                    </span>
                    
                    {/* Tiny green check dot if perfect lock occurs on this active swar */}
                    {isSelected && matchScore >= 85 && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Note Description Card */}
          <div className="p-4 bg-neutral-950/40 rounded-2xl border border-neutral-850 flex items-start gap-3 text-left">
            <span className="text-xl p-2 bg-gold-950/40 border border-gold-500/10 rounded-xl text-gold-400 block shrink-0 font-serif font-black">
              {activeTargetSwar.notation}
            </span>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-black text-white">{activeTargetSwar.name}</span>
                <span className="text-[10px] text-gray-500 font-mono">({activeTargetSwar.western} • {activeTargetSwar.freq} Hz)</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-normal">
                {activeTargetSwar.description}
              </p>
            </div>
          </div>

          {/* Streak achievements rewards panel */}
          <div className="p-4 bg-gold-950/10 border border-gold-900/10 rounded-2xl space-y-2 text-left">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span className="text-xs font-black text-gold-400 uppercase tracking-wider">
                Sur Stability Milestone
              </span>
            </div>
            <p className="text-[11px] text-gray-300 leading-snug">
              Holding a perfect pitch (Score &gt; 85%) for 3 seconds trains your vocal support muscles. Try to beat your all-time record hold and lock your voice perfectly in the green center!
            </p>
            
            <div className="flex justify-between items-center pt-2 border-t border-gold-900/10 text-[10px] font-mono text-gray-500">
              <span>All-time Max Hold:</span>
              <span className="text-gold-400 font-bold">{maxStreak > 0 ? `${maxStreak} seconds` : "None yet"}</span>
            </div>
          </div>

        </div>

      </div>

      {/* Guide/Help Card */}
      <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-2xl flex items-start gap-3 text-left">
        <Info className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <h4 className="font-bold text-white">How to Practice Sur Stability:</h4>
          <ol className="list-decimal pl-4 space-y-1 text-gray-400 text-[11px] leading-relaxed">
            <li>Choose a pitch that matches your natural voice octave (male/female register doesn't matter, our octave-independent detector auto-normalizes!).</li>
            <li>Click <strong>Play Reference Tone</strong> (or use the main Tanpura Drone) to hear the correct pitch in your ears.</li>
            <li>Press <strong>Activate Live Pitch Monitor</strong> and allow microphone permission.</li>
            <li>Sing a long, steady <strong>"Aaaah"</strong> vowel. Keep your posture straight, drop your chest stress, and relax your jaw.</li>
            <li>Watch the needle: if it tilts to the left, raise your pitch slightly; if it tilts to the right, lower it. Aim for a bright green center hold!</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
