import React, { useState } from "react";
import { 
  ShieldCheck, HelpCircle, Key, Phone, CheckCircle2, AlertCircle, 
  Mail, MessageSquare, Star, ArrowRight, Video, Download, BookOpen, Clock 
} from "lucide-react";
import { faqs, blogs } from "../data";
import { Blog } from "../types";
import ThankYouView from "./ThankYouView";

interface OtherViewsProps {
  viewType: "login" | "faq" | "contact" | "blog" | "privacy" | "terms" | "refund" | "thank-you" | "disclaimer";
  setPath: (path: string) => void;
  student: any;
  setStudent: (student: any) => void;
  admin: any;
  setAdmin: (admin: any) => void;
  confirmedDetails: any;
  setCourseToBuy: (course: any) => void;
}

export default function OtherViews({
  viewType,
  setPath,
  student,
  setStudent,
  admin,
  setAdmin,
  confirmedDetails,
  setCourseToBuy
}: OtherViewsProps) {

  // 1. LOGIN STATES
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginOtp, setLoginOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [debugOtp, setDebugOtp] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSuccess, setLoginSuccess] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // 2. CONTACT STATES
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactSuccess, setContactSuccess] = useState("");
  const [contactError, setContactError] = useState("");

  // 3. BLOG STATES
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

  // Dynamic SEO Metadata for individual blog posts
  React.useEffect(() => {
    if (viewType === "blog") {
      if (selectedBlog) {
        const event = new CustomEvent("update-document-metadata", {
          detail: {
            title: `${selectedBlog.title} | Bollywood Vocal Academy Blog`,
            description: selectedBlog.excerpt,
          },
        });
        document.dispatchEvent(event);
      } else {
        // Restore default blog page metadata
        const event = new CustomEvent("update-document-metadata", {
          detail: {
            title: "The Riyaaz Chronicles - Vocal Blog | Bollywood Vocal Academy",
            description: "Read expert vocal tips, Swar training secrets, Raga mastery, and Bollywood studio recording chronicles from Coach Santosh Mahant.",
          },
        });
        document.dispatchEvent(event);
      }
    }
  }, [selectedBlog, viewType]);

  // FAQ Accordion Toggle
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // AUTH ACTIONS
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginSuccess("");
    setLoginLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login unauthorized");
      }

      setAdmin(data.user);
      setLoginSuccess("Admin logged in successfully! Redirecting...");
      setTimeout(() => {
        setPath("admin");
      }, 1000);
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSendLoginOtp = async () => {
    setLoginError("");
    setLoginSuccess("");
    if (!loginPhone || loginPhone.length < 10) {
      setLoginError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: loginPhone })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send OTP");
      }

      setIsOtpSent(true);
      setDebugOtp(data.debugOtp || "");
      setLoginSuccess("Login verification OTP sent to your registered mobile!");
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleVerifyLoginOtp = async () => {
    setLoginError("");
    setLoginSuccess("");
    if (!loginOtp) {
      setLoginError("Please enter the verification code.");
      return;
    }

    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: loginPhone, otp: loginOtp })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error);
      }

      setStudent(data.student);
      setLoginSuccess(`Successfully logged in! Welcome back ${data.student.name}.`);
      setTimeout(() => {
        setPath("dashboard");
      }, 1000);
    } catch (err: any) {
      setLoginError(err.message || "Incorrect verification code.");
    } finally {
      setLoginLoading(false);
    }
  };

  // CONTACT ACTIONS
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError("");
    setContactSuccess("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          message: contactMsg
        })
      });
      const data = await res.json();
      if (res.ok) {
        setContactSuccess(data.message);
        setContactName("");
        setContactEmail("");
        setContactPhone("");
        setContactMsg("");
      } else {
        setContactError("Failed to submit contact request.");
      }
    } catch (err) {
      setContactError("API connection failure.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      
      {/* 1. STUDENT & ADMIN LOGIN VIEW */}
      {viewType === "login" && (
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-stretch">
          {/* Student Login Column */}
          <div className="bg-neutral-900 p-8 border border-gold-900/20 rounded-3xl space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-[10px] font-mono text-gold-400 font-bold uppercase tracking-wider">STUDENT PORTAL</span>
                <h2 className="text-2xl font-serif font-black text-white mt-1">Vocalist Access</h2>
                <p className="text-xs text-gray-400 mt-1">Log in via OTP to join live webinars or download materials.</p>
              </div>

              {loginError && <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl text-xs text-red-400">{loginError}</div>}
              {loginSuccess && <div className="p-3 bg-emerald-950/20 border border-emerald-900/30 rounded-xl text-xs text-emerald-400">{loginSuccess}</div>}

              {/* Login Phone form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Registered Mobile *</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-sm text-gray-500 font-mono">+91</span>
                    <input
                      type="tel"
                      maxLength={10}
                      disabled={isOtpSent}
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      className="w-full pl-14 pr-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none disabled:opacity-60 font-mono"
                      placeholder="9876543210"
                    />
                  </div>
                </div>

                {isOtpSent && (
                  <div className="p-4 bg-gold-950/20 border border-gold-500/20 rounded-xl space-y-3 text-left">
                    <p className="text-xs text-gold-300">
                      SMS OTP Code delivered to +91 {loginPhone}: <strong className="text-white text-sm font-mono bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">{debugOtp}</strong>
                    </p>
                    <input
                      type="text"
                      maxLength={4}
                      value={loginOtp}
                      onChange={(e) => setLoginOtp(e.target.value)}
                      placeholder="Enter 4-digit code"
                      className="w-full px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none text-center font-mono tracking-widest"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyLoginOtp}
                      disabled={loginLoading}
                      className="w-full py-2 bg-gold-500 text-luxury-black text-xs font-bold rounded-lg"
                    >
                      Verify & Log In
                    </button>
                  </div>
                )}
              </div>
            </div>

            {!isOtpSent && (
              <button
                type="button"
                onClick={handleSendLoginOtp}
                disabled={loginLoading}
                className="w-full py-3 mt-6 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-extrabold text-xs rounded-xl"
              >
                Send Login OTP
              </button>
            )}
          </div>

          {/* Admin Login Column */}
          <div className="bg-neutral-900 p-8 border border-neutral-800 rounded-3xl space-y-6">
            <div className="border-b border-neutral-800 pb-3 text-left">
              <span className="text-[10px] font-mono text-gold-400 font-bold uppercase tracking-wider">MANAGEMENT ACCESS</span>
              <h2 className="text-2xl font-serif font-black text-white mt-1">Coach Portal</h2>
              <p className="text-xs text-gray-400 mt-1">Restricted portal for Santosh Mahant & administrators.</p>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Guru Email Address</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                  placeholder="santoshmusic9588@gmail.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Staff Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-[10px] text-gray-400 space-y-1 font-mono">
                <span className="block font-bold text-gold-400 uppercase">Management Access:</span>
                <span className="block">• Admin Email: <strong className="text-white">santoshmusic9588@gmail.com</strong></span>
                <span className="block">• Admin Password: <strong className="text-emerald-400">[Encrypted / Hidden from Frontend]</strong></span>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 bg-neutral-950 hover:bg-neutral-850 text-gold-400 border border-gold-900 font-extrabold text-xs rounded-xl transition"
              >
                Log In as Administrator
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. SECURE THANK YOU / CONFIRMATION VIEW */}
      {viewType === "thank-you" && confirmedDetails && (
        <div className="max-w-3xl mx-auto text-center space-y-8 bg-neutral-900 p-8 sm:p-12 border border-gold-500/20 rounded-3xl shadow-2xl relative overflow-hidden">
          {/* Gilded overlay elements */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600"></div>

          <div className="mx-auto w-16 h-16 bg-emerald-950 text-emerald-400 border border-emerald-900/30 rounded-full flex items-center justify-center p-3 animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono text-gold-400 font-bold uppercase tracking-widest">TRANSACTION SECURED SUCCESSFULLY</span>
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-white leading-tight">
              {confirmedDetails.type === "course" ? "Enrolled Successfully!" : "Your Live Seat is Reserved!"}
            </h1>
            <p className="text-xs text-gray-400 font-mono">Receipt Code: {confirmedDetails.transactionId}</p>
          </div>

          {/* Details Box */}
          <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-2xl max-w-lg mx-auto text-left space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-gold-400 border-b border-neutral-900 pb-2">Purchase Details</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Student Name:</span>
                <span className="text-white font-bold">{confirmedDetails.student?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Price Paid:</span>
                <span className="text-emerald-400 font-mono font-bold">₹{confirmedDetails.pricePaid?.toFixed(2)}</span>
              </div>
              {confirmedDetails.zoom && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Zoom Meeting ID:</span>
                    <span className="text-white font-mono">{confirmedDetails.zoom?.meetingId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Zoom Passcode:</span>
                    <span className="text-gold-400 font-mono font-bold">{confirmedDetails.zoom?.passcode}</span>
                  </div>
                </>
              )}
            </div>

            {confirmedDetails.zoom && (
              <a
                href={confirmedDetails.zoom?.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center py-2.5 mt-4 bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black font-extrabold text-xs rounded-xl hover:brightness-110"
              >
                Launch Live Zoom Session
              </a>
            )}
          </div>

          <div className="space-y-4">
            <p className="text-xs text-gray-400">
              We have automatically sent receipt confirmations and joining credentials via Email and WhatsApp Business. 
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setPath("dashboard")}
                className="px-6 py-2.5 bg-neutral-950 hover:bg-neutral-900 border border-gold-900 text-gold-400 font-extrabold text-xs rounded-xl"
              >
                Enter Student Dashboard
              </button>
              <button
                onClick={() => setPath("home")}
                className="px-6 py-2.5 text-gray-400 hover:text-white text-xs font-semibold"
              >
                Back to Homepage
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. COMPREHENSIVE ACADEMIC FAQS */}
      {viewType === "faq" && (
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">HELP & ASSISTANCE</span>
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-white">Academic FAQs</h1>
            <p className="text-xs text-gray-400 font-light">Everything you need to know about live Zoom sessions, Riyaaz, and certificates.</p>
          </div>

          <div className="space-y-4 max-w-3xl mx-auto">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-neutral-900/60 border border-neutral-800 rounded-2xl overflow-hidden transition duration-300"
              >
                <button
                  onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                  className="w-full p-5 text-left font-serif font-bold text-sm text-white hover:text-gold-400 flex justify-between items-center"
                >
                  <span>{faq.q}</span>
                  <span className="text-gold-400 font-mono">{openFaqIdx === idx ? "−" : "+"}</span>
                </button>
                
                {openFaqIdx === idx && (
                  <div className="px-5 pb-5 pt-1 text-xs text-gray-400 font-light leading-relaxed border-t border-neutral-800/40">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CONTACT FORM VIEW */}
      {viewType === "contact" && (
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div className="space-y-6 text-left">
            <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold">CONTACT SUPPORT</span>
            <h1 className="text-4xl font-serif font-black text-white">Get in Touch</h1>
            <p className="text-sm text-gray-300 font-light leading-relaxed">
              Have questions about customized batch sizes, private coaching, or songbooks? Send Coach Santosh M. a direct message below.
            </p>

            <div className="space-y-4 text-xs text-gray-300 font-light pt-4 border-t border-neutral-800">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gold-400" />
                <span>santoshmusic9588@gmail.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gold-400" />
                <span>+91 97912 0271 (Chhattisgarh, India)</span>
              </div>
              <div className="flex items-center space-x-3">
                <ShieldCheck className="w-5 h-5 text-gold-400" />
                <span>Chhattisgarh, India</span>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-neutral-900 p-8 border border-neutral-800 rounded-3xl shadow-2xl">
            {contactSuccess && (
              <div className="mb-6 p-4 bg-emerald-950/20 border border-emerald-900/40 text-emerald-400 text-xs rounded-xl">
                ✔ {contactSuccess}
              </div>
            )}
            {contactError && (
              <div className="mb-6 p-4 bg-red-950/20 border border-red-900/40 text-red-400 text-xs rounded-xl">
                ⚡ {contactError}
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Phone"
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase mb-1.5">Vocal Query</label>
                <textarea
                  required
                  rows={4}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="How can Coach Santosh help you today?"
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black font-extrabold text-xs rounded-xl"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. BLOG MASTER DIRECTORY VIEW */}
      {viewType === "blog" && (
        <div className="space-y-10">
          {!selectedBlog ? (
            <div className="space-y-10">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-mono uppercase text-gold-400 tracking-widest font-bold font-semibold">THE RIYAAZ CHRONICLES</span>
                <h1 className="text-3xl sm:text-4xl font-serif font-black text-white">Academy Vocal Blog</h1>
                <p className="text-xs text-gray-400 font-light">Expert vocal guidelines, Swar drills, and playbacks industry secrets.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {blogs.map((b) => (
                  <div key={b.id} className="bg-neutral-900/60 border border-neutral-800 rounded-3xl overflow-hidden flex flex-col justify-between hover:border-gold-500/20 transition duration-300">
                    <div className="p-6 space-y-4 text-left">
                      <span className="px-2.5 py-0.5 bg-gold-950 text-gold-400 text-[9px] font-mono font-bold rounded uppercase tracking-wider">
                        {b.category}
                      </span>
                      <h3 className="text-base font-serif font-bold text-white line-clamp-2 leading-tight">
                        {b.title}
                      </h3>
                      <p className="text-xs text-gray-400 font-light line-clamp-3">
                        {b.excerpt}
                      </p>
                    </div>

                    <div className="p-6 border-t border-neutral-800/40 flex justify-between items-center text-[10px] font-mono text-gray-500">
                      <span>{b.date}</span>
                      <button 
                        onClick={() => setSelectedBlog(b)}
                        className="text-gold-400 font-bold uppercase tracking-wider flex items-center space-x-0.5"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-6 text-left">
              <button 
                onClick={() => setSelectedBlog(null)}
                className="text-gold-400 font-mono text-xs font-bold hover:underline"
              >
                ← Back to Blog directory
              </button>

              <div className="space-y-3">
                <span className="px-2.5 py-0.5 bg-gold-500 text-luxury-black text-[9px] font-mono font-bold rounded uppercase tracking-wider">
                  {selectedBlog.category}
                </span>
                <h1 className="text-3xl sm:text-4xl font-serif font-black text-white leading-tight">
                  {selectedBlog.title}
                </h1>
                <div className="flex items-center space-x-3 text-xs text-gray-500 font-mono">
                  <span>By {selectedBlog.author}</span>
                  <span>•</span>
                  <span>{selectedBlog.date}</span>
                  <span>•</span>
                  <span>{selectedBlog.readTime}</span>
                </div>
              </div>

              <div className="prose prose-invert max-w-none text-gray-300 text-sm leading-relaxed whitespace-pre-wrap font-light py-4 border-t border-neutral-800">
                {selectedBlog.content}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. PRIVACY POLICY */}
      {viewType === "privacy" && (
        <div className="max-w-3xl mx-auto space-y-6 text-left">
          <h1 className="text-3xl font-serif font-black text-white">Privacy Policy & Data Security</h1>
          <p className="text-xs text-gray-500 font-mono">Last Updated: July 2026</p>
          <div className="text-sm text-gray-300 font-light space-y-4 leading-relaxed">
            <p>
              Bollywood Vocal Academy ("we", "our", "us") values your privacy and data sovereignty. This document outlines how we gather, store, and utilize student information when you register for classes, record audio/video, or utilize our web portal.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">1. Data We Collect</h3>
            <p>
              When registering or recording performance files, we collect your full name, email, mobile phone number, city, state, and age to customize vocal feedback metrics. No credit/debit card numbers or security passwords are stored directly on our servers; payments are processed securely via PCI-DSS compliant gateways.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">2. User Media & Audio Recordings</h3>
            <p>
              Audio and video files recorded or uploaded via the website studio are stored securely in your private cloud vault. We do not sell, distribute, or license user-uploaded performances without explicit consent.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">3. Copyright & DMCA Takedown Protection</h3>
            <p>
              All student singing covers, karaoke tracks, and vocal exercises uploaded or shared via third-party social networks (Facebook, Instagram, YouTube, WhatsApp, Telegram, Discord, Pinterest, StarMaker) are hosted under non-commercial educational fair-use principles. If you believe any user-submitted file infringes upon copyright, please email <strong className="text-gold-400">copyright@bollywoodvocalacademy.com</strong> for swift 24-hour review and removal.
            </p>
          </div>
        </div>
      )}

      {/* 7. TERMS & CONDITIONS */}
      {viewType === "terms" && (
        <div className="max-w-3xl mx-auto space-y-6 text-left">
          <h1 className="text-3xl font-serif font-black text-white">Terms & Conditions</h1>
          <p className="text-xs text-gray-500 font-mono">Last Updated: July 2026</p>
          <div className="text-sm text-gray-300 font-light space-y-4 leading-relaxed">
            <p>
              By accessing Bollywood Vocal Academy portals, uploading media, or booking masterclasses, you agree to comply with the standard terms of academic decorum described herein.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">1. Webinar & Community Conduct</h3>
            <p>
              Students selected for live vocal assessment must maintain professional microphone manners. Any form of vulgarity, spamming, or unauthorized recording of other students during live classes is strictly forbidden and results in account suspension.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">2. Proprietary Intellectual Property</h3>
            <p>
              The Tanpura audio tracks, Swar reference PDFs, and lecture recordings distributed via the Student Dashboard are proprietary intellectual property of Coach Santosh Mahant. Reselling or distributing official course modules on public servers is prohibited.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">3. User-Generated Content & Fair Use</h3>
            <p>
              Students uploading vocal covers or sharing media across social networks (Facebook Marketplace, Instagram, YouTube, Threads, StarMaker, etc.) retain ownership of their vocal performances while agreeing that original compositions belong to their respective copyright holders under educational Fair Use guidelines.
            </p>
          </div>
        </div>
      )}

      {/* 7B. COPYRIGHT & GENERAL LEGAL DISCLAIMER */}
      {viewType === "disclaimer" && (
        <div className="max-w-3xl mx-auto space-y-6 text-left">
          <div className="p-4 bg-gold-500/10 border border-gold-500/30 rounded-2xl flex items-center space-x-3 text-gold-400">
            <ShieldCheck className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="font-serif font-bold text-sm">Official Copyright, Educational Fair-Use & Social Media Disclaimer</h3>
              <p className="text-[11px] font-mono text-gray-300">Bollywood Vocal Academy • Immunity & Legal Protection Notice</p>
            </div>
          </div>

          <h1 className="text-3xl font-serif font-black text-white">Legal Disclaimer & Copyright Statement</h1>
          <p className="text-xs text-gray-500 font-mono">Effective Date: July 2026</p>

          <div className="text-sm text-gray-300 font-light space-y-5 leading-relaxed bg-neutral-900 border border-neutral-800 p-6 rounded-3xl">
            <div>
              <h3 className="text-base font-serif font-bold text-white mb-1">1. Non-Commercial Educational Fair Use</h3>
              <p>
                Bollywood Vocal Academy provides vocal training, scale modulation, and voice-culture instruction. All song covers, karaoke tracks, scale practice audio, and video performances recorded, uploaded, or shared by users on this website or exported to third-party social networks (Facebook, Facebook Marketplace, Instagram, YouTube, Twitter/X, Threads, WhatsApp, Telegram, Discord, Pinterest, and StarMaker) are created strictly for educational, academic, and non-commercial training purposes under Section 107 of the Copyright Act (Fair Use Doctrine).
              </p>
            </div>

            <div>
              <h3 className="text-base font-serif font-bold text-white mb-1">2. Copyright Rights & Liability Immunity</h3>
              <p>
                All original musical works, melodies, lyrics, and instrumental tracks performed by students remain the sole intellectual property of their original composer, lyricist, and music record labels. Bollywood Vocal Academy does not claim ownership over original third-party musical compositions. The academy and its owners are held harmless and immune from any copyright liability, infringement claims, or damages arising from user-uploaded audio/video files or third-party marketplace listings created by individual users.
              </p>
            </div>

            <div>
              <h3 className="text-base font-serif font-bold text-white mb-1">3. DMCA Takedown & Copyright Infringement Notice Procedure</h3>
              <p>
                If you are a copyright owner or authorized representative and believe that any user-submitted audio or video recording on our website infringes upon your copyright rights, please submit an official takedown request containing the song title, URL link, and proof of ownership to <strong className="text-gold-400">copyright@bollywoodvocalacademy.com</strong>. Upon receipt of valid notification, we will review and remove the requested content within 24–48 hours.
              </p>
            </div>

            <div>
              <h3 className="text-base font-serif font-bold text-white mb-1">4. Third-Party Social Media & Marketplace Disclaimer</h3>
              <p>
                Trademarks and logos for Facebook, Facebook Marketplace, Instagram, YouTube, Twitter/X, Threads, WhatsApp, Telegram, Discord, Pinterest, and StarMaker belong to their respective corporate owners. Bollywood Vocal Academy is an independent educational academy and is not directly affiliated with or endorsed by these third-party platforms.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 8. REFUND POLICY */}
      {viewType === "refund" && (
        <div className="max-w-3xl mx-auto space-y-6 text-left">
          <h1 className="text-3xl font-serif font-black text-white">Refund & Cancellations</h1>
          <p className="text-xs text-gray-500 font-mono">Last Updated: July 2026</p>
          <div className="text-sm text-gray-300 font-light space-y-4 leading-relaxed">
            <p>
              We maintain absolute transparency regarding academic fee structures.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">1. ₹9 Introductory Webinars</h3>
            <p>
              Due to the nominal, low-cost commitment of our introductory Swar webinar session, fee payments are non-refundable. However, if you are unable to join due to severe technical delays on our server side, we will offer a free makeup ticket for the next scheduled weekend slot.
            </p>
            <h3 className="text-lg font-serif font-bold text-white mt-6">2. Premium Course Packages</h3>
            <p>
              For standard course bundles (₹499/₹999/₹2,999), we offer a hassle-free, **14-day refund guarantee**. If you are unsatisfied with the study files or coach reviews within 14 days, contact support to receive full reversals.
            </p>
          </div>
        </div>
      )}

      {/* 9. THANK YOU / PAYMENT CONFIRMATION VIEW */}
      {viewType === "thank-you" && (
        <ThankYouView 
          setPath={setPath}
          confirmedDetails={confirmedDetails}
          student={student}
          setCourseToBuy={setCourseToBuy}
        />
      )}

    </div>
  );
}
