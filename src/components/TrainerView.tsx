import React from "react";
import { Award, Music, Check, Star, Play, StarHalf, Heart, HelpCircle } from "lucide-react";

interface TrainerViewProps {
  setPath: (path: string) => void;
}

export default function TrainerView({ setPath }: TrainerViewProps) {
  const expertiseList = [
    { title: "Bollywood Playback Singing", description: "Mastering micro-tonal shifts, romantic vibrations, and fast-tempo playback rhythms." },
    { title: "Hindi Classical Swar Technique", description: "Structuring proper Riyaaz rules, Swara alignment, and Tanpura-based pitch stabilization." },
    { title: "English Pop & Crossover Voice", description: "Seamless transitions between chest voice, head register, and falsetto structures." },
    { title: "Breath Control (Diaphragmatic)", description: "Enhancing vocal stamina, high pitch belting, and sustaining long, emotion-filled notes." },
    { title: "Voice Modulation & Diction", description: "Improving lyrics pronunciation (Shuddh Hindi/Urdu), micro-expressions, and volume textures." },
    { title: "Performance Coaching & Stage Dynamics", description: "Overcoming stage fright, standard microphone proximity controls, and stage visual posture." }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20 text-left">
      {/* BIO HEADER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Trainer Image (Left) */}
        <div className="lg:col-span-5 relative">
          <div className="relative rounded-3xl overflow-hidden border-2 border-gold-500/40 bg-neutral-900 shadow-2xl">
            <img 
              src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500" 
              alt="Santosh Mahant - Vocal Coach" 
              className="w-full h-[450px] object-cover opacity-80"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6 text-left">
              <span className="px-3 py-1 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-mono text-xs uppercase tracking-wider rounded-full font-bold">
                Professional Vocal Architect
              </span>
              <h2 className="text-2xl font-serif font-bold text-white mt-2">Santosh Mahant</h2>
              <p className="text-xs text-gray-400 mt-1">20+ Years Mentoring Global Bollywood Aspirants</p>
            </div>
          </div>
        </div>

        {/* Biography Content (Right) */}
        <div className="lg:col-span-7 space-y-6">
          <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">MEET THE FOUNDER</span>
          <h1 className="text-4xl font-serif font-black text-white">
            Meet Coach <span className="gold-text-gradient">Santosh Mahant</span>
          </h1>
          
          <p className="text-sm text-gray-300 font-light leading-relaxed">
            With over two decades spent inside professional music recording studios, music academies, and live stage events across Asia, Santosh Mahant is recognized as a master of contemporary **Bollywood Voice Culture**. 
          </p>
          <p className="text-sm text-gray-300 font-light leading-relaxed">
            He has mentored Bollywood playback candidates, independent recording artists, TV reality show contestants, and thousands of absolute beginners who initially struggled to hit a single flat swar scale. His instruction is grounded in simple physical analogies rather than rigid, complicated jargon.
          </p>

          <blockquote className="border-l-2 border-gold-500 pl-4 py-1 italic text-gold-200 text-sm font-light">
            "Your vocal cords are muscles. With the correct posture, breath pressure, and emotional alignment, anyone with passion can learn to sing beautifully. Singing is not a rare genetic gift—it is a trained athletic coordination."
          </blockquote>

          {/* Core Credentials */}
          <div className="grid grid-cols-2 gap-4 text-xs font-mono text-gray-400 pt-4 border-t border-neutral-800">
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-gold-500" />
              <span>Certified Vocal Coach</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-gold-500" />
              <span>20+ Years Industry Experience</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-gold-500" />
              <span>Mentor to 50,000+ Singers</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-gold-500" />
              <span>Expert in Indian Raga Modulations</span>
            </div>
          </div>
        </div>
      </div>

      {/* DETAILED EXPERTISE GRID */}
      <div className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">FIELDS OF EXPERT MENTORSHIP</span>
          <h2 className="text-3xl font-serif font-extrabold text-white">Santosh's Core Vocal Disciplines</h2>
          <p className="text-xs text-gray-400 font-light">
            Learn the exact mechanics behind world-class contemporary Indian and contemporary pop vocal production.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {expertiseList.map((exp, idx) => (
            <div key={idx} className="bg-neutral-900/40 p-6 border border-neutral-800/80 rounded-2xl space-y-3 hover:border-gold-500/20 transition duration-300">
              <div className="w-10 h-10 bg-gold-950 text-gold-400 flex items-center justify-center rounded-xl">
                <Music className="w-5 h-5" />
              </div>
              <h3 className="text-base font-serif font-bold text-white">{exp.title}</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">{exp.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* TRAINER FOOTER CTA */}
      <div className="relative bg-gradient-to-r from-luxury-gray via-neutral-900 to-luxury-gray p-8 rounded-3xl border border-gold-900/20 text-center max-w-4xl mx-auto">
        <h3 className="text-xl font-serif font-extrabold text-white">Have Santosh Listen to Your Voice Live</h3>
        <p className="text-xs text-gray-400 max-w-xl mx-auto mt-2 leading-relaxed font-light">
          In our live ₹9 webinar, Santosh Sir selects voluntary students from the Zoom audience to sing live, and provides immediate, constructive corrections on pitch, scales, and breathing on the spot.
        </p>
        <button
          onClick={() => setPath("register")}
          className="mt-6 px-8 py-3 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-extrabold text-xs rounded-full shadow-lg"
        >
          Book Live Seat (₹9)
        </button>
      </div>
    </div>
  );
}
