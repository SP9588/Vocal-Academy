import React from "react";
import { Award, ShieldCheck, Heart, Users, Star, ArrowRight, Play } from "lucide-react";

interface AboutViewProps {
  setPath: (path: string) => void;
}

export default function AboutView({ setPath }: AboutViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20 text-left">
      {/* HEADER SECTION */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">ABOUT OUR ACADEMY</span>
        <h1 className="text-4xl sm:text-5xl font-serif font-black text-white">
          Where Passion Meets <span className="gold-text-gradient">Vocal Perfection</span>
        </h1>
        <p className="text-gray-400 font-light text-base leading-relaxed">
          Bollywood Vocal Academy was founded in Mumbai with a singular vision: to bring professional playbacks, voice modulation, and classical swara techniques out of exclusive studios directly to passionate singers worldwide.
        </p>
      </div>

      {/* CORE STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center bg-neutral-900/40 p-8 border border-gold-900/20 rounded-3xl">
        <div className="space-y-2">
          <span className="block text-4xl font-serif font-black text-gold-400">20+ Years</span>
          <h4 className="text-sm font-bold text-white">Vocal Coach Pedigree</h4>
          <p className="text-xs text-gray-400">Coaching students from beginner scales to Bollywood playbacks.</p>
        </div>
        <div className="space-y-2 border-y md:border-y-0 md:border-x border-neutral-800 py-6 md:py-0">
          <span className="block text-4xl font-serif font-black text-gold-400">50,000+</span>
          <h4 className="text-sm font-bold text-white">Global Graduates</h4>
          <p className="text-xs text-gray-400">Empowering singers across India, UK, USA, UAE, and Singapore.</p>
        </div>
        <div className="space-y-2">
          <span className="block text-4xl font-serif font-black text-gold-400">98.4%</span>
          <h4 className="text-sm font-bold text-white">Swar Pitch Mastery</h4>
          <p className="text-xs text-gray-400">Success rate in stabilizing pitch, dynamics, and vocal stamina.</p>
        </div>
      </div>

      {/* VISION & MISSION SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl font-serif font-extrabold text-white">Our Mission & Artistic Vision</h2>
          <p className="text-sm text-gray-300 font-light leading-relaxed">
            Music is an emotional expression. In Bollywood playback singing, a vocalist must have both the technical agility of classical training and the subtle micro-expressions (Bhaav) of romantic pop. We bridges this gap.
          </p>
          <div className="space-y-4 font-light text-sm text-gray-300">
            <div className="flex items-start space-x-3">
              <div className="p-1 bg-gold-950 text-gold-400 rounded-md mt-1">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <p><strong>Accessible Guru Interaction:</strong> Every student gets a direct performance review during our live webinars.</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="p-1 bg-gold-950 text-gold-400 rounded-md mt-1">
                <Heart className="w-4 h-4" />
              </div>
              <p><strong>Therapeutic Riyaaz:</strong> Voice culture exercises designed not just to train but to heal and preserve vocal cord longevity.</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="p-1 bg-gold-950 text-gold-400 rounded-md mt-1">
                <Users className="w-4 h-4" />
              </div>
              <p><strong>Diverse Community:</strong> Join an active alumni circle of singers supporting each other's digital songbook releases.</p>
            </div>
          </div>
        </div>

        {/* Studio Image */}
        <div className="relative rounded-3xl overflow-hidden border border-gold-900/30 group">
          <img 
            src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600" 
            alt="Recording Studio" 
            className="w-full h-80 object-cover opacity-80 group-hover:scale-103 transition duration-500"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-transparent to-transparent"></div>
          <div className="absolute bottom-6 left-6 flex items-center space-x-3 bg-neutral-900/90 border border-gold-500/20 px-4 py-2.5 rounded-2xl">
            <Award className="w-5 h-5 text-gold-400" />
            <span className="text-xs font-mono text-white font-bold">Standard Studio Curriculum Approved</span>
          </div>
        </div>
      </div>

      {/* FINAL CALL OUT */}
      <div className="bg-neutral-900/60 border border-gold-900/30 p-10 rounded-3xl text-center space-y-6 max-w-4xl mx-auto">
        <h3 className="text-2xl font-serif font-extrabold text-white">Experience a Live Lesson Today</h3>
        <p className="text-sm text-gray-300 max-w-xl mx-auto font-light leading-relaxed">
          Don't take our word for it. Attend a live 90-minute online session with Santosh Mahant for only ₹9 and discover the science of breath-based singing.
        </p>
        <button
          onClick={() => setPath("register")}
          className="px-8 py-3 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-extrabold text-sm rounded-full shadow-lg hover:scale-103 transition duration-300"
        >
          Book My Seat (₹9)
        </button>
      </div>
    </div>
  );
}
