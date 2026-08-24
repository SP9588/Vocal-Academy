import React, { useState } from "react";
import { Music, Phone, Mail, Send, CheckCircle2, Sparkles, ShieldCheck, Loader2, Instagram, Youtube, Facebook } from "lucide-react";

interface FooterProps {
  setPathWithScroll: (path: string) => void;
}

export default function Footer({ setPathWithScroll }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setMessage("Please enter a valid email address.");
      setIsSuccess(false);
      return;
    }

    setSubscribing(true);
    setMessage("");

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to subscribe");
      }

      setIsSuccess(true);
      setMessage(data.message || "Thank you for subscribing to masterclass announcements!");
      setEmail("");
    } catch (err: any) {
      setIsSuccess(false);
      setMessage(err.message || "Unable to subscribe right now. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="bg-neutral-950 border-t border-neutral-900 pt-12 pb-8 text-xs text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* NEWSLETTER SIGNUP BANNER */}
        <div className="mb-14 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-neutral-950 border border-gold-500/20 shadow-2xl relative overflow-hidden">
          {/* Subtle gold glow behind */}
          <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-gold-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            {/* Column 1: Info & Pitch */}
            <div className="lg:col-span-6 space-y-2 text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-gold-500/10 border border-gold-500/30 text-gold-400 text-[11px] font-mono font-bold rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                <span>Masterclass & Vocal Insights Newsletter</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-black text-white tracking-tight">
                Never Miss an Upcoming Live Masterclass
              </h3>
              <p className="text-xs text-gray-400 font-light leading-relaxed max-w-xl">
                Get direct email alerts for Coach Santosh Mahant's live Zoom workshops, voice-culture tips, and exclusive early-bird discounts.
              </p>
            </div>

            {/* Column 2: Form */}
            <div className="lg:col-span-6 text-left">
              <form onSubmit={handleSubscribe} className="space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email for masterclass alerts..."
                      className="w-full pl-10 pr-4 py-3 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs placeholder-gray-500 focus:outline-none focus:border-gold-500/80 transition"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={subscribing}
                    className="px-6 py-3 bg-gradient-to-r from-gold-500 to-amber-600 hover:brightness-110 text-luxury-black font-extrabold text-xs tracking-wider uppercase rounded-xl transition duration-200 flex items-center justify-center space-x-2 shrink-0 cursor-pointer shadow-lg disabled:opacity-50"
                  >
                    {subscribing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-luxury-black" />
                        <span>Subscribing...</span>
                      </>
                    ) : (
                      <>
                        <span>Subscribe</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {/* Response Feedback */}
                {message && (
                  <div className={`p-2.5 rounded-xl text-xs flex items-center space-x-2 ${
                    isSuccess 
                      ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-400" 
                      : "bg-red-950/40 border border-red-500/30 text-red-400"
                  }`}>
                    {isSuccess ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <ShieldCheck className="w-4 h-4 shrink-0" />}
                    <span>{message}</span>
                  </div>
                )}

                <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-400/80" />
                  <span>🔒 No spam. Unsubscribe anytime with 1 click.</span>
                </div>
              </form>
            </div>

          </div>
        </div>

        {/* 4-COLUMN FOOTER LINKS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 text-left mb-12">
          
          {/* Box 1: Brand & Bio */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-gold-500 rounded-lg text-luxury-black">
                <Music className="w-5 h-5" />
              </div>
              <span className="font-serif font-extrabold text-base text-white tracking-tight">
                Bollywood Vocal Academy
              </span>
            </div>
            <p className="font-light leading-relaxed">
              Premium contemporary voice-culture training blueprint founded by Coach Santosh Mahant. Learn proper diaphragmatic posture, Swar scaling, and studio recording mechanics on Zoom.
            </p>
            <div className="flex items-center space-x-3 text-xs text-gold-400 font-mono">
              <Phone className="w-4 h-4 shrink-0" />
              <span>+91 97912 0271 (Chhattisgarh)</span>
            </div>

            {/* Social Media Links */}
            <div className="pt-2 space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 font-bold block">
                Official Social Channels
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://instagram.com/bollywoodvocalacademy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-pink-500/50 rounded-xl text-gray-300 hover:text-pink-400 transition duration-200 cursor-pointer flex items-center space-x-1.5 text-[11px] font-mono group"
                  title="Follow on Instagram"
                >
                  <Instagram className="w-3.5 h-3.5 text-pink-400 group-hover:scale-110 transition" />
                  <span>Instagram</span>
                </a>
                <a
                  href="https://youtube.com/@bollywoodvocalacademy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-red-500/50 rounded-xl text-gray-300 hover:text-red-400 transition duration-200 cursor-pointer flex items-center space-x-1.5 text-[11px] font-mono group"
                  title="Subscribe on YouTube"
                >
                  <Youtube className="w-3.5 h-3.5 text-red-500 group-hover:scale-110 transition" />
                  <span>YouTube</span>
                </a>
                <a
                  href="https://facebook.com/bollywoodvocalacademy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-blue-500/50 rounded-xl text-gray-300 hover:text-blue-400 transition duration-200 cursor-pointer flex items-center space-x-1.5 text-[11px] font-mono group"
                  title="Join Facebook Community"
                >
                  <Facebook className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>
          </div>

          {/* Box 2: Academic Program Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-serif font-extrabold text-white tracking-wide">Course Programs</h4>
            <ul className="space-y-2.5 font-light">
              <li>
                <button onClick={() => setPathWithScroll("webinar-details")} className="hover:text-white transition cursor-pointer">
                  Live Swar Masterclass (₹9)
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("curriculum")} className="hover:text-white transition cursor-pointer">
                  Vocal Modulations Course (₹999)
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("curriculum")} className="hover:text-white transition cursor-pointer">
                  Complete Playback Bootcamp (₹2,999)
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("blog")} className="hover:text-white transition cursor-pointer">
                  The Riyaaz Chronicles (Vocal Blog)
                </button>
              </li>
            </ul>
          </div>

          {/* Box 3: Academic Resources */}
          <div className="space-y-4">
            <h4 className="text-sm font-serif font-extrabold text-white tracking-wide">Academy Assistance</h4>
            <ul className="space-y-2.5 font-light">
              <li>
                <button onClick={() => setPathWithScroll("trainer")} className="hover:text-white transition cursor-pointer">
                  Meet Coach Santosh Mahant
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("about")} className="hover:text-white transition cursor-pointer">
                  About Bollywood Vocal Academy
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("faq")} className="hover:text-white transition cursor-pointer">
                  Frequently Asked Questions (FAQs)
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("contact")} className="hover:text-white transition cursor-pointer">
                  Helpline Support Desk
                </button>
              </li>
            </ul>
          </div>

          {/* Box 4: Legal & Policy Compliance */}
          <div className="space-y-4">
            <h4 className="text-sm font-serif font-extrabold text-white tracking-wide">Compliance Guidelines</h4>
            <ul className="space-y-2.5 font-light">
              <li>
                <button onClick={() => setPathWithScroll("privacy")} className="hover:text-white transition cursor-pointer">
                  Privacy & Data Policy
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("terms")} className="hover:text-white transition cursor-pointer">
                  Academy Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("disclaimer")} className="hover:text-white transition text-gold-400 font-bold cursor-pointer">
                  Disclaimer & Copyright Policy
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("refund")} className="hover:text-white transition cursor-pointer">
                  Fees Refund & Cancellation Guide
                </button>
              </li>
              <li>
                <button onClick={() => setPathWithScroll("login")} className="hover:text-white transition text-gold-400 font-mono cursor-pointer">
                  Go to Student/Guru Login
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar copyright & PCI certification icons */}
        <div className="border-t border-neutral-900 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="font-light">
            © 2026 Bollywood Vocal Academy. Engineered with Luxury Design Guidelines. All rights reserved.
          </p>
          <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>PCI-DSS SSL SECURED CHECKOUT VIA RAZORPAY</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
