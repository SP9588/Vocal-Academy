import React from "react";
import { Check, Info, Award, Music, ShieldCheck } from "lucide-react";
import { curriculumModules } from "../data";

interface CurriculumViewProps {
  setPath: (path: string) => void;
  setCourseToBuy: (course: any) => void;
}

export default function CurriculumView({ setPath, setCourseToBuy }: CurriculumViewProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20 text-left">
      {/* HEADER SECTION */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">12-WEEK TRAINING BLUEPRINT</span>
        <h1 className="text-4xl sm:text-5xl font-serif font-black text-white">
          Our Flagship <span className="gold-text-gradient">Singing Playbook</span>
        </h1>
        <p className="text-gray-400 font-light text-base leading-relaxed">
          From establishing proper abdominal breath-support habits to mic mechanics and live playbacks, our curriculum is engineered specifically for modern singers.
        </p>
      </div>

      {/* CURRICULUM TIMELINE / SECTIONS */}
      <div className="space-y-12 max-w-5xl mx-auto">
        {curriculumModules.map((mod, idx) => (
          <div 
            key={idx} 
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-neutral-900/40 p-8 border border-neutral-800/80 rounded-3xl items-center hover:border-gold-500/20 transition duration-300"
          >
            {/* Left label metadata */}
            <div className="lg:col-span-4 space-y-2">
              <span className="text-xs font-mono text-gold-400 font-bold uppercase tracking-wider block">
                {mod.phase}
              </span>
              <h3 className="text-xl font-serif font-extrabold text-white">
                {mod.title}
              </h3>
            </div>

            {/* Right topics list */}
            <div className="lg:col-span-8">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {mod.topics.map((topic, tIdx) => (
                  <li key={tIdx} className="flex items-start space-x-2.5 text-sm text-gray-300">
                    <div className="p-1 bg-gold-950 text-gold-400 rounded-md shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-light">{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* DETAILED FEATURES COMPARISON TIERS */}
      <div className="space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-serif font-extrabold text-white">Select Your Level of Commitment</h2>
          <p className="text-xs text-gray-400 font-light mt-2">
            Whether you are testing the waters or fully investing in your music career, we have the perfect curriculum.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          {/* Tier 1: Intro webinar */}
          <div className="bg-neutral-900/30 p-8 border border-neutral-800/80 rounded-3xl flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <span className="text-[10px] font-mono uppercase text-gray-400">Day 1 Test Session</span>
                <h3 className="text-lg font-serif font-bold text-white mt-1">Live Swar Webinar</h3>
                <p className="text-xs text-gray-400 font-light mt-1">Perfect overview of pitch correction & breath drills.</p>
              </div>

              <div className="flex items-baseline space-x-1 border-y border-neutral-800/60 py-4">
                <span className="text-3xl font-serif font-black text-white">₹9</span>
                <span className="text-xs text-gray-400">one-time access</span>
              </div>

              <ul className="space-y-3 text-xs text-gray-300">
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>90-Min Live Interactive Zoom</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>Audition Slot Availability</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>Attendance Digital Certificate</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>Practice Guide Downloads</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => setPath("register")}
              className="mt-8 w-full py-3 bg-neutral-900 text-gold-400 border border-gold-900 hover:bg-gold-500 hover:text-luxury-black text-xs font-bold rounded-xl transition duration-300"
            >
              Book for ₹9
            </button>
          </div>

          {/* Tier 2: Foundation */}
          <div className="bg-neutral-900/30 p-8 border border-neutral-800/80 rounded-3xl flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <span className="text-[10px] font-mono uppercase text-gold-400">Self-Paced Practice</span>
                <h3 className="text-lg font-serif font-bold text-white mt-1">Vocal Expression Course</h3>
                <p className="text-xs text-gray-400 font-light mt-1">Master ornaments (Meends, Murkis) & proper diction.</p>
              </div>

              <div className="flex items-baseline space-x-1 border-y border-neutral-800/60 py-4">
                <span className="text-3xl font-serif font-black text-white">₹999</span>
                <span className="text-xs text-gray-400">one-time access</span>
              </div>

              <ul className="space-y-3 text-xs text-gray-300">
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>6 Weeks Pre-recorded Syllabus</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>10 HD Video Singing Drills</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>Lifetime Access to recordings</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>Expression & Diction guides</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                setCourseToBuy({ id: "course_2", title: "Vocal Expression & Voice Modulation Basics", price: 999 });
                setPath("payment");
              }}
              className="mt-8 w-full py-3 bg-neutral-900 text-gold-400 border border-gold-900 hover:bg-gold-500 hover:text-luxury-black text-xs font-bold rounded-xl transition duration-300"
            >
              Enroll for ₹999
            </button>
          </div>

          {/* Tier 3: Professional Playback */}
          <div className="bg-neutral-900/95 p-8 border-2 border-gold-500 rounded-3xl flex flex-col justify-between shadow-2xl relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-gold-500 text-luxury-black font-mono text-[9px] font-black uppercase rounded-md">
              Complete Academy Experience
            </div>
            <div className="space-y-6">
              <div>
                <span className="text-[10px] font-mono uppercase text-gold-400">The Ultimate Blueprint</span>
                <h3 className="text-lg font-serif font-bold text-white mt-1">Mastering Playback Program</h3>
                <p className="text-xs text-gray-400 font-light mt-1">Rigorous 12-week comprehensive playback mastery.</p>
              </div>

              <div className="flex items-baseline space-x-1 border-y border-neutral-800/60 py-4">
                <span className="text-3xl font-serif font-black text-white">₹2,999</span>
                <span className="text-xs text-gray-400">one-time access</span>
              </div>

              <ul className="space-y-3 text-xs text-gray-300 font-medium">
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>12 Weeks Immersive Program</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>24/7 Academic Slack Access</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>1-on-1 Personal Feedback Call</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-gold-500" />
                  <span>Complete Studio Mic Techniques</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => {
                setCourseToBuy({ id: "course_1", title: "Mastering Bollywood Playback Singing", price: 2999 });
                setPath("payment");
              }}
              className="mt-8 w-full py-3 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-black text-xs rounded-xl transition duration-300"
            >
              Enroll for ₹2999
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
