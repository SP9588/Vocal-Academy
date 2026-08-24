import React from "react";
import { ShieldCheck, Scale, AlertTriangle, FileText, Lock, CheckCircle2, HelpCircle } from "lucide-react";

interface CopyrightDisclaimerProps {
  compact?: boolean;
}

export default function CopyrightDisclaimer({ compact = false }: CopyrightDisclaimerProps) {
  return (
    <div className={`space-y-6 text-left font-sans text-gray-300 ${compact ? "p-4 bg-neutral-950 border border-neutral-800 rounded-2xl" : "p-6 md:p-8 bg-neutral-950/80 border border-gold-500/30 rounded-3xl"}`}>
      
      {/* TITLE BADGE */}
      <div className="space-y-2 border-b border-neutral-800 pb-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-gold-500/10 border border-gold-500/30 rounded-full text-gold-400 text-xs font-mono">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>OFFICIAL LEGAL DISCLAIMER & COPYRIGHT SAFE HARBOR NOTICE</span>
        </div>
        <h2 className="text-xl md:text-2xl font-serif font-black text-white">
          Copyright, Fair Use & Privacy Safe Harbor Policy
        </h2>
        <p className="text-xs text-gray-400 font-light">
           Bollywood Vocal Academy operates in strict compliance with the Digital Millennium Copyright Act (DMCA), Section 107 of the U.S. Copyright Act, and Section 52 of the Indian Copyright Act (1957).
        </p>
      </div>

      {/* 4 CORE LEGAL CLAUSES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        
        {/* Box 1: Educational Fair Use */}
        <div className="p-4 bg-neutral-900/90 border border-neutral-800 rounded-2xl space-y-2">
          <div className="flex items-center space-x-2 text-gold-400 font-serif font-bold text-sm">
            <Scale className="w-4 h-4" />
            <span>1. Educational Fair Use Safe Harbor</span>
          </div>
          <p className="text-gray-400 font-light leading-relaxed">
            All audio and video recordings uploaded, created, or demonstrated on this website are strictly utilized for non-commercial educational instruction, vocal pitch analysis, Swar practice, and student performance appraisal. No commercial resale of copyrighted compositions is performed by the Academy.
          </p>
        </div>

        {/* Box 2: Third-Party Copyright Ownership */}
        <div className="p-4 bg-neutral-900/90 border border-neutral-800 rounded-2xl space-y-2">
          <div className="flex items-center space-x-2 text-gold-400 font-serif font-bold text-sm">
            <FileText className="w-4 h-4" />
            <span>2. Third-Party Intellectual Property</span>
          </div>
          <p className="text-gray-400 font-light leading-relaxed">
            All original musical compositions, song lyrics, melodies, and backing tracks remain the exclusive intellectual property of their respective copyright holders, music production houses, and record labels (e.g., T-Series, Zee Music Co., Sony Music India, YRF).
          </p>
        </div>

        {/* Box 3: User-Generated Content (UGC) Liability Exemption */}
        <div className="p-4 bg-neutral-900/90 border border-neutral-800 rounded-2xl space-y-2">
          <div className="flex items-center space-x-2 text-gold-400 font-serif font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>3. UGC Liability Exemption</span>
          </div>
          <p className="text-gray-400 font-light leading-relaxed">
            Students and users uploading video or audio performance files to the website warrant that such media is for personal educational practice. Bollywood Vocal Academy acts solely as a passive hosting service provider and is exempt from copyright infringement liability under safe harbor provisions.
          </p>
        </div>

        {/* Box 4: DMCA Takedown Procedure */}
        <div className="p-4 bg-neutral-900/90 border border-neutral-800 rounded-2xl space-y-2">
          <div className="flex items-center space-x-2 text-gold-400 font-serif font-bold text-sm">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>4. 24-Hour DMCA Takedown Protocol</span>
          </div>
          <p className="text-gray-400 font-light leading-relaxed">
            If you are a copyright owner or authorized representative and believe any user-uploaded content infringes upon your copyright, please submit a written takedown notice to <strong className="text-white">santoshmusic9588@gmail.com</strong>. We will review and remove the material within 24 hours.
          </p>
        </div>

      </div>

      {/* PRIVACY & DATA GUARANTEE */}
      <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Privacy Policy & SSL Data Encryption Protection</span>
          </div>
          <p className="text-gray-300 font-light">
            All user media files and personal authentication details are transmitted over encrypted HTTPS protocol and hosted on secure cloud vaults with restricted access controls.
          </p>
        </div>
      </div>

    </div>
  );
}
