import React, { useState, useEffect } from "react";
import { Clock, Calendar, Video, Award, Star, ArrowRight, ShieldCheck, CheckCircle2, ChevronRight, Play } from "lucide-react";

interface WebinarDetailsViewProps {
  setPath: (path: string) => void;
}

export default function WebinarDetailsView({ setPath }: WebinarDetailsViewProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 45, seconds: 12 });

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
          return { hours: 3, minutes: 0, seconds: 0 };
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const agendaPoints = [
    { time: "00:00 - 00:15", title: "Intro & Demystifying Voice Culture", desc: "Understand why traditional classical lessons take years, and how contemporary voice mechanics let you fix your pitch on day one." },
    { time: "00:15 - 00:35", title: "The Diaphragm Core Workout", desc: "Interactive breathing exercise. Santosh Sir demonstrates how abdominal pressure changes tone warmth and note sustain times." },
    { time: "00:35 - 00:55", title: "Decoding Harkat, Meend & Murki", desc: "Learn the exact physical movements of the larynx needed to produce emotional slurs, slides, and fast note ornamentations." },
    { time: "00:55 - 01:15", title: "Live Auditions & Dynamic Criticisms", desc: "Santosh Sir invites volunteers from the live Zoom audience to sing 1-2 verses and provides on-the-spot customized voice fixes." },
    { time: "01:15 - 01:30", title: "Playback Studio Microphones & Q&A", desc: "Understanding stage proximity dynamics, using backing tracks correctly, and personal Q&A with Coach Santosh Mahant." }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20 text-left">
      {/* HEADER SECTION */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="px-3 py-1 bg-gold-950 text-gold-400 font-mono text-[10px] tracking-wider uppercase rounded-full font-bold">
          LIVE WORKSHOP REGISTRATION
        </span>
        <h1 className="text-4xl sm:text-5xl font-serif font-black text-white">
          The 90-Minute Live <span className="gold-text-gradient">Swar Mastery</span> Session
        </h1>
        <p className="text-gray-400 font-light text-base leading-relaxed">
          Unlock the secrets of professional Bollywood playback singing. Join Coach Santosh Mahant live on Zoom to analyze your pitch, extend your vocal range, and build robust diaphragmatic stamina.
        </p>
      </div>

      {/* QUICK CARD SPECS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-neutral-900/40 p-6 border border-neutral-800 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-gold-950 text-gold-400 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase text-gray-400">Duration</h4>
            <span className="text-base font-bold text-white">90 Mins Live Lesson</span>
          </div>
        </div>

        <div className="bg-neutral-900/40 p-6 border border-neutral-800 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-gold-950 text-gold-400 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase text-gray-400">Timing</h4>
            <span className="text-base font-bold text-white">Today, 7:00 PM IST</span>
          </div>
        </div>

        <div className="bg-neutral-900/40 p-6 border border-neutral-800 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-gold-950 text-gold-400 rounded-xl">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-mono uppercase text-gray-400">Platform</h4>
            <span className="text-base font-bold text-white">Secure Zoom Meeting</span>
          </div>
        </div>
      </div>

      {/* DETAILS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Webinar Agenda (Left) */}
        <div className="lg:col-span-7 space-y-8">
          <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-white">Webinar Master Plan</h2>
          
          <div className="relative border-l border-neutral-800 pl-6 space-y-8">
            {agendaPoints.map((point, idx) => (
              <div key={idx} className="relative">
                {/* timeline dot */}
                <div className="absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full bg-gold-500 border-2 border-luxury-black"></div>
                
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-gold-400 font-bold tracking-wider uppercase">{point.time}</span>
                  <h3 className="text-base font-serif font-bold text-white">{point.title}</h3>
                  <p className="text-xs text-gray-400 font-light leading-relaxed">{point.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Countdown & Registration Card (Right) */}
        <div className="lg:col-span-5 relative">
          <div className="bg-neutral-900 border border-gold-500/30 p-8 rounded-3xl space-y-6 shadow-2xl relative">
            <div className="absolute -top-3 left-6 px-3 py-1 bg-red-600 text-white text-[10px] font-mono tracking-widest uppercase font-black rounded-lg">
              96% Seats booked
            </div>

            <div className="space-y-2 text-center border-b border-neutral-800 pb-4">
              <span className="text-xs font-mono text-gray-400 tracking-wider">SECURE SEAT RESERVATION</span>
              <div className="flex items-baseline justify-center space-x-2">
                <span className="text-4xl font-serif font-black text-white">₹9</span>
                <span className="text-xs text-gray-400 line-through">₹499</span>
                <span className="text-xs text-emerald-400 font-bold uppercase">(98% OFF)</span>
              </div>
            </div>

            {/* Countdown timer */}
            <div className="space-y-2">
              <span className="block text-center text-[10px] font-mono uppercase text-gold-400 tracking-widest font-bold">
                Special Pricing Closes In:
              </span>
              <div className="grid grid-cols-3 gap-2 text-center max-w-xs mx-auto">
                <div className="bg-luxury-black py-2.5 rounded-lg border border-gold-900/20">
                  <span className="block font-mono text-lg font-black text-white">{timeLeft.hours.toString().padStart(2, '0')}</span>
                  <span className="block text-[8px] font-mono tracking-widest text-gray-500 uppercase">Hrs</span>
                </div>
                <div className="bg-luxury-black py-2.5 rounded-lg border border-gold-900/20">
                  <span className="block font-mono text-lg font-black text-white">{timeLeft.minutes.toString().padStart(2, '0')}</span>
                  <span className="block text-[8px] font-mono tracking-widest text-gray-500 uppercase">Mins</span>
                </div>
                <div className="bg-luxury-black py-2.5 rounded-lg border border-gold-900/20">
                  <span className="block font-mono text-lg font-black text-white">{timeLeft.seconds.toString().padStart(2, '0')}</span>
                  <span className="block text-[8px] font-mono tracking-widest text-gray-500 uppercase">Secs</span>
                </div>
              </div>
            </div>

            <ul className="space-y-3 text-xs text-gray-300">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0" />
                <span>Immediate Zoom Meeting credentials</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0" />
                <span>Signed PDF Student Certificate</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0" />
                <span>3 Free Practice Guide downloads</span>
              </li>
            </ul>

            <button
              onClick={() => setPath("register")}
              className="w-full py-4 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 hover:brightness-110 text-luxury-black font-black text-sm tracking-wide rounded-xl shadow-lg shadow-gold-500/10 transition duration-300"
            >
              Book My Seat (₹9)
            </button>

            <div className="flex items-center justify-center space-x-1.5 text-[10px] font-mono text-gray-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Secure Checkout via Razorpay</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
