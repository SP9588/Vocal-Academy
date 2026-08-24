import React, { useEffect, useRef, useState } from "react";
import { Activity, Mic, Volume2, ShieldAlert, Sparkles, Sliders } from "lucide-react";

interface AudioWaveformVisualizerProps {
  stream: MediaStream | null;
  isActive: boolean;
  isRecording?: boolean;
  height?: number;
  showVU?: boolean;
}

export default function AudioWaveformVisualizer({
  stream,
  isActive,
  isRecording = false,
  height = 90,
  showVU = true
}: AudioWaveformVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [visualMode, setVisualMode] = useState<"waveform" | "bars" | "oscilloscope">("waveform");
  const [peakLevel, setPeakLevel] = useState<number>(0); // 0 to 100%
  const [isClipping, setIsClipping] = useState<boolean>(false);
  const [dbLevel, setDbLevel] = useState<number>(-60);

  useEffect(() => {
    if (!stream || !isActive) {
      cleanupAudio();
      return;
    }

    // Ensure audio track exists
    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) {
      cleanupAudio();
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyserRef.current = analyser;

      startDrawing();
    } catch (err) {
      console.error("AudioWaveformVisualizer setup error:", err);
    }

    return () => {
      cleanupAudio();
    };
  }, [stream, isActive, visualMode]);

  const cleanupAudio = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setPeakLevel(0);
    setDbLevel(-60);
    setIsClipping(false);
  };

  const startDrawing = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const freqData = new Uint8Array(bufferLength);
    const timeData = new Uint8Array(bufferLength);

    let peakDecay = 0;

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);

      // Calculate RMS & Peak Volume
      let sum = 0;
      let maxVal = 0;
      for (let i = 0; i < bufferLength; i++) {
        const sample = (timeData[i] - 128) / 128;
        sum += sample * sample;
        if (Math.abs(sample) > maxVal) maxVal = Math.abs(sample);
      }
      const rms = Math.sqrt(sum / bufferLength);
      const currentPeakPct = Math.min(100, Math.round(maxVal * 100));

      // Calculate approximate dB
      const calculatedDb = rms > 0 ? Math.max(-60, Math.round(20 * Math.log10(rms))) : -60;
      setDbLevel(calculatedDb);

      if (currentPeakPct > peakDecay) {
        peakDecay = currentPeakPct;
      } else {
        peakDecay = Math.max(0, peakDecay - 1.5);
      }
      setPeakLevel(Math.round(peakDecay));
      setIsClipping(maxVal >= 0.98);

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (visualMode === "waveform") {
        // Draw Smooth Time-Domain Waveform Oscilloscope
        ctx.lineWidth = 2.5;
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
        gradient.addColorStop(0, "rgba(245, 158, 11, 0.4)");
        gradient.addColorStop(0.5, "rgba(251, 191, 36, 1)");
        gradient.addColorStop(1, "rgba(16, 185, 129, 0.9)");

        ctx.strokeStyle = gradient;
        ctx.beginPath();

        const sliceWidth = (canvas.width * 1.0) / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = timeData[i] / 128.0;
          const y = (v * canvas.height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();

        // Add glow effect
        ctx.shadowBlur = 8;
        ctx.shadowColor = "rgba(251, 191, 36, 0.6)";

      } else if (visualMode === "bars") {
        // Draw Frequency Spectrum Equalizer Bars
        const barWidth = (canvas.width / bufferLength) * 1.8;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (freqData[i] / 255) * canvas.height;

          const barGrad = ctx.createLinearGradient(0, canvas.height, 0, 0);
          barGrad.addColorStop(0, "rgba(234, 179, 8, 0.15)");
          barGrad.addColorStop(0.6, "rgba(245, 158, 11, 0.8)");
          barGrad.addColorStop(1, freqData[i] > 230 ? "rgba(239, 68, 68, 1)" : "rgba(16, 185, 129, 1)");

          ctx.fillStyle = barGrad;
          ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

          x += barWidth + 1;
        }
      } else {
        // Oscilloscope Circular Radial Pulse
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const baseRadius = Math.min(canvas.width, canvas.height) * 0.25;
        const pulseRadius = baseRadius + (maxVal * 25);

        ctx.beginPath();
        ctx.arc(centerX, centerY, pulseRadius, 0, 2 * Math.PI);
        ctx.strokeStyle = maxVal > 0.9 ? "#ef4444" : "#f59e0b";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = maxVal > 0.9 ? "rgba(239, 68, 68, 0.15)" : "rgba(245, 158, 11, 0.1)";
        ctx.fill();
      }
    };

    draw();
  };

  return (
    <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 space-y-3 shadow-xl">
      {/* Header Info Bar */}
      <div className="flex items-center justify-between text-xs font-mono">
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${isActive ? "bg-emerald-400 animate-ping" : "bg-gray-600"}`} />
          <span className="text-gray-300 font-bold uppercase tracking-wider flex items-center space-x-1.5">
            <Mic className="w-3.5 h-3.5 text-gold-400" />
            <span>Real-Time Mic Audio Signal Level</span>
          </span>
          {isRecording && (
            <span className="px-2 py-0.5 bg-red-950 border border-red-800 text-red-400 text-[9px] rounded font-bold uppercase">
              REC ACTIVE
            </span>
          )}
        </div>

        {/* Mode Selector */}
        <div className="flex items-center space-x-1 bg-neutral-900 p-1 border border-neutral-800 rounded-lg">
          <button
            type="button"
            onClick={() => setVisualMode("waveform")}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${visualMode === "waveform" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"}`}
          >
            Waveform
          </button>
          <button
            type="button"
            onClick={() => setVisualMode("bars")}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${visualMode === "bars" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"}`}
          >
            Bars
          </button>
          <button
            type="button"
            onClick={() => setVisualMode("oscilloscope")}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${visualMode === "oscilloscope" ? "bg-gold-500 text-luxury-black" : "text-gray-400 hover:text-white"}`}
          >
            Radial
          </button>
        </div>
      </div>

      {/* Canvas Visualizer Area */}
      <div className="relative bg-neutral-900/90 border border-neutral-800 rounded-xl overflow-hidden p-1">
        <canvas
          ref={canvasRef}
          width={600}
          height={height}
          className="w-full h-20 block"
        />

        {!isActive && (
          <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-xs flex items-center justify-center text-xs text-gray-500 font-mono space-x-2">
            <Mic className="w-4 h-4 text-gray-600" />
            <span>Microphone Standby • Start Recording or Preview to View Waveform</span>
          </div>
        )}
      </div>

      {/* Peak VU Meter & Signal Diagnostics */}
      {showVU && isActive && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-gray-400 flex items-center space-x-1">
              <Volume2 className="w-3 h-3 text-gold-400" />
              <span>Input Gain: <strong className="text-white">{dbLevel} dB</strong></span>
            </span>

            {isClipping ? (
              <span className="text-red-400 font-bold flex items-center space-x-1 bg-red-950/80 px-2 py-0.5 rounded border border-red-800">
                <ShieldAlert className="w-3 h-3" />
                <span>CLIPPING DETECTED (LOWER GAIN)</span>
              </span>
            ) : peakLevel > 70 ? (
              <span className="text-emerald-400 font-bold">Optimal Singing Range</span>
            ) : peakLevel > 15 ? (
              <span className="text-gold-400 font-semibold">Good Signal</span>
            ) : (
              <span className="text-gray-500">Low Audio Level</span>
            )}

            <span className="text-gold-400 font-bold">{peakLevel}% Peak</span>
          </div>

          {/* VU Level Bar */}
          <div className="h-2 w-full bg-neutral-900 border border-neutral-800 rounded-full overflow-hidden flex">
            <div
              className={`h-full transition-all duration-75 ${
                isClipping 
                  ? "bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500" 
                  : "bg-gradient-to-r from-gold-500 to-emerald-400"
              }`}
              style={{ width: `${peakLevel}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
