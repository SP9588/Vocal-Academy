import React, { useState } from "react";
import { 
  CheckCircle2, ShieldCheck, Copy, Check, ExternalLink, Download, 
  Video, Calendar, User, Mail, Lock, ArrowRight, Music, Sparkles, FileText, Phone
} from "lucide-react";

interface ThankYouViewProps {
  setPath: (path: string) => void;
  confirmedDetails?: {
    type?: string;
    courseTitle?: string;
    pricePaid?: number;
    student?: {
      name?: string;
      email?: string;
      phone?: string;
      registrationId?: string;
    };
    zoom?: {
      meetingId?: string;
      passcode?: string;
      joinUrl?: string;
    };
    transactionId?: string;
  } | null;
  student?: any;
  setCourseToBuy?: (course: any) => void;
}

export default function ThankYouView({
  setPath,
  confirmedDetails,
  student,
  setCourseToBuy
}: ThankYouViewProps) {
  const [copiedTxn, setCopiedTxn] = useState(false);
  const [copiedZoom, setCopiedZoom] = useState(false);
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  // Fallback defaults for previewing or direct navigation
  const txnId = confirmedDetails?.transactionId || "BVA-TXN-2026-90412";
  const amountPaid = confirmedDetails?.pricePaid ?? 9.00;
  const studentName = confirmedDetails?.student?.name || student?.name || "Guest Student";
  const studentEmail = confirmedDetails?.student?.email || student?.email || "student@academy.com";
  const studentPhone = confirmedDetails?.student?.phone || student?.phone || "+91 98765 43210";
  const programTitle = confirmedDetails?.type === "course"
    ? (confirmedDetails.courseTitle || "Mastering Bollywood Vocal Modulations")
    : "Live 90-Min Swar Masterclass & Voice Culture Blueprint";

  const zoomUrl = confirmedDetails?.zoom?.joinUrl || "https://zoom.us/j/84920381024?pwd=SURAALAP";
  const meetingId = confirmedDetails?.zoom?.meetingId || "849 2038 1024";
  const passcode = confirmedDetails?.zoom?.passcode || "SURAALAP";

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const handleCopyTxn = () => {
    navigator.clipboard.writeText(txnId);
    setCopiedTxn(true);
    setTimeout(() => setCopiedTxn(false), 2000);
  };

  const handleCopyZoom = () => {
    navigator.clipboard.writeText(zoomUrl);
    setCopiedZoom(true);
    setTimeout(() => setCopiedZoom(false), 2000);
  };

  const handleDownloadReceipt = () => {
    setDownloadingReceipt(true);
    const content = `================================================
BOLLYWOOD VOCAL ACADEMY - OFFICIAL RECEIPT
Founder & Coach: Santosh Mahant
================================================
Transaction Status: PAYMENT SUCCESSFUL (VERIFIED)
Transaction ID: ${txnId}
Date: ${formattedDate}
Amount Paid: ₹${amountPaid.toFixed(2)}
Payment Gateway: SBI / UPI Merchant Gateway

STUDENT DETAILS:
Name: ${studentName}
Email: ${studentEmail}
Phone: ${studentPhone}

PROGRAM DETAILS:
Enrolled Program: ${programTitle}

PAYEE & BANKING SECURITY NOTICE:
Payee & Bank Details: Strictly Protected & Hidden for Security
Payment Processor: SBI / UPI Merchant Gateway
Encryption Protocol: 256-Bit SSL Secured

LIVE WEBINAR CLASS ACCESS:
Zoom Meeting ID: ${meetingId}
Passcode: ${passcode}
Join URL: ${zoomUrl}

Thank you for choosing Bollywood Vocal Academy!
================================================`;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BVA-Receipt-${txnId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setTimeout(() => setDownloadingReceipt(false), 1000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 text-left space-y-8 animate-in fade-in duration-300">
      
      {/* 1. HERO SUCCESS BANNER */}
      <div className="bg-gradient-to-b from-neutral-900 via-neutral-900 to-neutral-950 border border-emerald-500/30 rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl text-center space-y-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold-500/10 rounded-full blur-3xl -z-10"></div>

        {/* Success Icon */}
        <div className="mx-auto w-20 h-20 bg-emerald-500/10 border-2 border-emerald-500/40 rounded-full flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-950/50">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <div className="space-y-2 max-w-xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-950/60 border border-emerald-500/30 rounded-full text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Payment Successful</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-white tracking-tight">
            Transaction Confirmed & Seat Reserved!
          </h1>
          <p className="text-gray-300 text-sm font-light leading-relaxed">
            Namaste <strong className="text-white font-semibold">{studentName}</strong>! Your payment of <strong className="text-emerald-400 font-mono font-bold">₹{amountPaid.toFixed(2)}</strong> has been processed successfully. Welcome to Bollywood Vocal Academy.
          </p>
        </div>

        {/* Quick CTA Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <a
            href={zoomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-serif font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg hover:brightness-110 transition flex items-center space-x-2"
          >
            <Video className="w-4 h-4" />
            <span>Join Zoom Meeting Live</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={() => setPath("dashboard")}
            className="px-6 py-3 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-lg hover:brightness-110 transition flex items-center space-x-2"
          >
            <span>Open Student Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. TRANSACTION RECEIPT & SECURITY MASKING BOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Col: Order Details & Transaction Info */}
        <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-gold-400" />
              <h2 className="text-lg font-serif font-bold text-white">Payment Receipt</h2>
            </div>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold rounded">
              VERIFIED
            </span>
          </div>

          <div className="space-y-4 text-xs">
            {/* Transaction ID row */}
            <div className="bg-neutral-950 p-3.5 rounded-2xl border border-neutral-850 space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block font-bold">Transaction Reference ID</span>
              <div className="flex items-center justify-between">
                <span className="text-base font-mono font-bold text-emerald-400 select-all">{txnId}</span>
                <button
                  onClick={handleCopyTxn}
                  className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-gray-300 rounded-lg text-[11px] font-mono border border-neutral-800 flex items-center space-x-1 transition"
                >
                  {copiedTxn ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedTxn ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>

            {/* Key Payment Meta Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-neutral-950/60 p-3 rounded-xl border border-neutral-850 space-y-1">
                <span className="text-[10px] text-gray-500 font-mono uppercase block">Date & Time</span>
                <span className="text-gray-200 font-mono font-medium block">{formattedDate}</span>
              </div>
              <div className="bg-neutral-950/60 p-3 rounded-xl border border-neutral-850 space-y-1">
                <span className="text-[10px] text-gray-500 font-mono uppercase block">Amount Paid</span>
                <span className="text-emerald-400 font-mono font-extrabold text-sm block">₹{amountPaid.toFixed(2)}</span>
              </div>
              <div className="bg-neutral-950/60 p-3 rounded-xl border border-neutral-850 space-y-1">
                <span className="text-[10px] text-gray-500 font-mono uppercase block">Enrolled Student</span>
                <span className="text-white font-medium block truncate">{studentName}</span>
              </div>
              <div className="bg-neutral-950/60 p-3 rounded-xl border border-neutral-850 space-y-1">
                <span className="text-[10px] text-gray-500 font-mono uppercase block">Registered Email</span>
                <span className="text-gray-300 font-mono truncate block">{studentEmail}</span>
              </div>
            </div>

            {/* Program Name */}
            <div className="bg-neutral-950/80 p-3.5 rounded-2xl border border-neutral-850 space-y-1">
              <span className="text-[10px] text-gray-500 font-mono uppercase block">Purchased Academic Item</span>
              <span className="text-white font-serif font-bold text-sm block">{programTitle}</span>
            </div>
          </div>

          {/* Download Receipt Button */}
          <div className="pt-2">
            <button
              onClick={handleDownloadReceipt}
              disabled={downloadingReceipt}
              className="w-full py-3 bg-neutral-950 hover:bg-neutral-850 text-gold-400 border border-gold-500/30 rounded-xl font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingReceipt ? "Generating Receipt..." : "Download Digital Receipt (.txt)"}</span>
            </button>
          </div>
        </div>

        {/* Right Col: Bank Privacy & Gateway Protection Status */}
        <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center space-x-2 border-b border-neutral-800 pb-4">
            <Lock className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-serif font-bold text-white">Payment & Privacy Status</h2>
          </div>

          {/* Privacy Protection Card */}
          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 space-y-4">
            
            {/* Gateway Status */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
              <div>
                <span className="text-[9px] font-mono uppercase text-gold-400 font-bold tracking-wider block">Transaction Status</span>
                <span className="text-sm font-bold text-white flex items-center space-x-1.5">
                  <span>Verified & Processed</span>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/30">Success</span>
                </span>
              </div>
              <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
                <ShieldCheck className="w-5 h-5" />
              </span>
            </div>

            {/* Hidden Details Note */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 text-[10px] uppercase font-mono">Payee Identity</span>
                <span className="text-emerald-400 font-mono text-[11px] font-bold">[Hidden for Privacy]</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 text-[10px] uppercase font-mono">Bank Account</span>
                <span className="text-gray-400 font-mono text-[11px]">[Hidden / Encrypted]</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 text-[10px] uppercase font-mono">Bank Branch</span>
                <span className="text-gray-400 font-mono text-[11px]">[Hidden / Encrypted]</span>
              </div>
            </div>

            {/* Security Explanation Note */}
            <div className="bg-neutral-900/80 p-3 rounded-xl border border-neutral-800/80 flex items-start space-x-2 text-[10px] text-gray-400 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p>
                <strong>Security Protection:</strong> Payee identity, bank account details, branch names, and contact numbers are strictly hidden in the frontend for complete security and privacy protection.
              </p>
            </div>
          </div>

          {/* Zoom Class Credentials Box */}
          <div className="bg-neutral-950 border border-gold-900/30 rounded-2xl p-4 space-y-3">
            <div className="flex items-center space-x-2 text-gold-400">
              <Video className="w-4 h-4" />
              <span className="text-xs font-bold font-serif">Live Zoom Session Details</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center bg-neutral-900 p-2.5 rounded-xl border border-neutral-850">
                <span className="text-gray-400 text-[10px] font-mono uppercase">Meeting ID:</span>
                <span className="text-white font-mono font-bold">{meetingId}</span>
              </div>
              <div className="flex justify-between items-center bg-neutral-900 p-2.5 rounded-xl border border-neutral-850">
                <span className="text-gray-400 text-[10px] font-mono uppercase">Passcode:</span>
                <span className="text-gold-400 font-mono font-bold tracking-widest">{passcode}</span>
              </div>
            </div>

            <button
              onClick={handleCopyZoom}
              className="w-full py-2 bg-neutral-900 hover:bg-neutral-850 text-gray-300 rounded-lg text-xs font-mono border border-neutral-800 flex items-center justify-center space-x-1.5 transition"
            >
              {copiedZoom ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedZoom ? "Zoom Link Copied!" : "Copy Zoom Meeting Link"}</span>
            </button>
          </div>

        </div>
      </div>

      {/* 3. WHAT HAPPENS NEXT SECTION */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center space-x-2 border-b border-neutral-800 pb-4">
          <Sparkles className="w-5 h-5 text-gold-400" />
          <h2 className="text-lg font-serif font-bold text-white">What Happens Next?</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-850 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center font-mono font-bold text-sm border border-gold-500/20">
              01
            </div>
            <h3 className="text-sm font-serif font-bold text-white">SMS & Email Confirmation</h3>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              An instant transactional notification with your registration ID and Zoom link has been sent to your registered phone & email.
            </p>
          </div>

          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-850 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center font-mono font-bold text-sm border border-gold-500/20">
              02
            </div>
            <h3 className="text-sm font-serif font-bold text-white">Prepare Your Vocal Setup</h3>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Keep your throat hydrated and join from a quiet room with earphones. Coach Santosh Mahant will conduct live vocal audits.
            </p>
          </div>

          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-850 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-gold-500/10 text-gold-400 flex items-center justify-center font-mono font-bold text-sm border border-gold-500/20">
              03
            </div>
            <h3 className="text-sm font-serif font-bold text-white">Access Dashboard Tools</h3>
            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Visit your Student Dashboard to access Tanpura practice tracks, downloadable Swar PDFs, and verified certificate previews.
            </p>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-800 text-xs">
          <button
            onClick={() => setPath("home")}
            className="text-gray-400 hover:text-white font-mono transition flex items-center space-x-1"
          >
            <span>← Return to Home Page</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setPath("contact")}
              className="text-gold-400 hover:underline font-mono"
            >
              Need Support? Contact Academy Desk
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
