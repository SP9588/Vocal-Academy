import React, { useState, useEffect } from "react";
import { 
  Gift, RefreshCw, AlertCircle, CheckCircle2, Copy, Share2, Edit, CreditCard, Users, ArrowUpRight
} from "lucide-react";

interface Referral {
  id: string;
  date: string;
  buyerName: string;
  item: string;
  amount: number;
  commission: number;
  status: "pending" | "paid";
}

interface AffiliateProfile {
  promoCode: string;
  payoutUpiId: string;
  affiliateEarnings: number;
  affiliateSalesCount: number;
  referrals: Referral[];
}

interface AffiliatePortalProps {
  student: {
    id: string;
    name?: string;
    phone?: string;
  };
}

export default function AffiliatePortal({ student }: AffiliatePortalProps) {
  const [affiliateProfile, setAffiliateProfile] = useState<AffiliateProfile | null>(null);
  const [loadingAffiliate, setLoadingAffiliate] = useState<boolean>(true);
  const [affiliateError, setAffiliateError] = useState<string>("");
  const [affiliateSuccess, setAffiliateSuccess] = useState<string>("");
  const [customCodeInput, setCustomCodeInput] = useState<string>("");
  const [payoutUpiInput, setPayoutUpiInput] = useState<string>("");
  const [isSavingCode, setIsSavingCode] = useState<boolean>(false);
  const [isSavingUpi, setIsSavingUpi] = useState<boolean>(false);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [copiedCodeSuccess, setCopiedCodeSuccess] = useState<boolean>(false);

  const fetchAffiliateProfile = async () => {
    try {
      setLoadingAffiliate(true);
      setAffiliateError("");
      const res = await fetch(`/api/student/${student.id}/affiliate`);
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliateProfile(data);
        setCustomCodeInput(data.promoCode || "");
        setPayoutUpiInput(data.payoutUpiId || "");
      } else {
        setAffiliateError(data.error || "Failed to load affiliate details.");
      }
    } catch (err) {
      console.error("Error fetching affiliate profile:", err);
      setAffiliateError("Failed to fetch affiliate details. Please check your connection.");
    } finally {
      setLoadingAffiliate(false);
    }
  };

  useEffect(() => {
    fetchAffiliateProfile();
  }, [student.id]);

  const handleUpdatePayoutUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingUpi(true);
    setAffiliateError("");
    setAffiliateSuccess("");

    try {
      const res = await fetch(`/api/student/${student.id}/affiliate/update-upi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payoutUpiId: payoutUpiInput })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliateProfile((prev: any) => prev ? { ...prev, payoutUpiId: data.payoutUpiId } : null);
        setAffiliateSuccess("Payout UPI ID registered successfully!");
        setTimeout(() => setAffiliateSuccess(""), 4000);
      } else {
        setAffiliateError(data.error || "Failed to update UPI ID.");
      }
    } catch (err) {
      console.error(err);
      setAffiliateError("Network error. Please try again.");
    } finally {
      setIsSavingUpi(false);
    }
  };

  const handleUpdatePromoCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingCode(true);
    setAffiliateError("");
    setAffiliateSuccess("");

    try {
      const res = await fetch(`/api/student/${student.id}/affiliate/update-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promoCode: customCodeInput })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliateProfile((prev: any) => prev ? { ...prev, promoCode: data.promoCode } : null);
        setAffiliateSuccess(`Custom referral promo code updated to "${data.promoCode}" successfully!`);
        setTimeout(() => setAffiliateSuccess(""), 4000);
      } else {
        setAffiliateError(data.error || "Failed to update custom promo code.");
      }
    } catch (err) {
      console.error(err);
      setAffiliateError("Network error. Please try choosing a different code.");
    } finally {
      setIsSavingCode(false);
    }
  };

  const handleCopyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeSuccess(true);
    setTimeout(() => setCopiedCodeSuccess(false), 2000);
  };

  return (
    <div className="bg-neutral-900 p-6 sm:p-8 border border-gold-900/15 rounded-3xl space-y-8 text-left animate-fade-in" id="affiliate-portal-root">
      {/* Header Info */}
      <div className="border-b border-neutral-800 pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-gold-400 bg-gold-950/40 px-2.5 py-1 rounded-full border border-gold-900/10 uppercase tracking-wider mb-2 inline-block">
            BVA Referral & Affiliate Network
          </span>
          <h3 className="text-xl font-serif font-black text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-gold-400" />
            <span>Affiliate Partner Dashboard</span>
          </h3>
          <p className="text-xs text-gray-400 mt-1 max-w-xl">
            Empower aspiring vocalists in your network with a 10% discount on BVA masterclasses, and earn a 15% cash commission on every successful signup.
          </p>
        </div>
        
        <div className="flex items-center gap-2 bg-neutral-950 px-3.5 py-2 rounded-xl border border-neutral-800/80">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
          <span className="text-xs font-mono font-bold text-gold-400 uppercase tracking-wider">15% Commission Rate</span>
        </div>
      </div>

      {loadingAffiliate && !affiliateProfile ? (
        <div className="text-center py-16 space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin text-gold-400 mx-auto" />
          <p className="text-xs font-mono text-gray-500">Retrieving secured partner ledger...</p>
        </div>
      ) : (
        <>
          {/* Status Alerts */}
          {affiliateError && (
            <div className="p-3.5 bg-red-950/60 border border-red-900/30 text-red-400 text-xs rounded-xl flex items-center gap-2.5" id="affiliate-error-alert">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{affiliateError}</span>
            </div>
          )}

          {affiliateSuccess && (
            <div className="p-3.5 bg-emerald-950/60 border border-emerald-900/30 text-emerald-400 text-xs rounded-xl flex items-center gap-2.5" id="affiliate-success-alert">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{affiliateSuccess}</span>
            </div>
          )}

          {/* Stats Bento Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" id="affiliate-stats-grid">
            <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-2xl relative overflow-hidden group hover:border-gold-500/20 transition-all duration-300">
              <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest">Total Earnings</span>
              <span className="block text-2xl font-mono font-black text-gold-400 mt-1">₹{affiliateProfile?.affiliateEarnings?.toFixed(2) || "0.00"}</span>
              <span className="block text-[9px] text-emerald-500 font-mono mt-1 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> Fully Withdrawable
              </span>
            </div>

            <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-2xl group hover:border-gold-500/20 transition-all duration-300">
              <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest">Sales Referred</span>
              <span className="block text-2xl font-mono font-black text-white mt-1">{affiliateProfile?.affiliateSalesCount || 0}</span>
              <span className="block text-[9px] text-gray-400 font-mono mt-1">Registered signups</span>
            </div>

            <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-2xl group hover:border-gold-500/20 transition-all duration-300">
              <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest">Commissions</span>
              <span className="block text-2xl font-mono font-black text-emerald-400 mt-1">15% Cash</span>
              <span className="block text-[9px] text-gray-400 font-mono mt-1">Per course sale</span>
            </div>

            <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-2xl group hover:border-gold-500/20 transition-all duration-300">
              <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest">Discount Code</span>
              <span className="block text-2xl font-mono font-black text-teal-400 mt-1">10% Off</span>
              <span className="block text-[9px] text-gray-400 font-mono mt-1">Given to friends</span>
            </div>
          </div>

          {/* Settings & Core Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            
            {/* Promo Code Customizer & Referral Link */}
            <div className="lg:col-span-7 bg-neutral-950 p-5 sm:p-6 border border-neutral-850 rounded-2xl space-y-6 text-left">
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-gold-400" />
                  <span>Promo Code & Referral Link</span>
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Share your active promo code. When a user uses it, they instantly save 10%, and your affiliate account is credited with a 15% commission.
                </p>
              </div>

              {/* Display Current Code */}
              <div className="flex items-center justify-between bg-neutral-900 border border-neutral-800 p-4 rounded-xl">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Active Referral Code</span>
                  <span className="text-lg font-mono font-black text-gold-400 tracking-wider">
                    {affiliateProfile?.promoCode || "PENDING"}
                  </span>
                </div>
                
                <button
                  type="button"
                  onClick={() => handleCopyCode(affiliateProfile?.promoCode || "")}
                  className="px-4 py-2 bg-neutral-950 border border-neutral-850 hover:border-gold-500/40 text-xs font-bold text-gold-400 hover:text-white rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedCodeSuccess ? "Copied!" : "Copy Code"}</span>
                </button>
              </div>

              {/* Referral Link Copy Bar */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-300 block">Your Personal Referral URL</label>
                <div className="flex bg-neutral-900 border border-neutral-800 p-2 rounded-xl items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${window.location.origin}/?ref=${affiliateProfile?.promoCode || ""}`}
                    className="bg-transparent border-none text-xs font-mono text-gray-400 flex-1 focus:outline-none pl-2 select-all"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyLink(`${window.location.origin}/?ref=${affiliateProfile?.promoCode || ""}`)}
                    className="bg-gold-500 hover:bg-gold-600 active:scale-95 text-luxury-black text-xs font-extrabold px-4 py-2 rounded-lg transition-all duration-150 shrink-0 cursor-pointer"
                  >
                    {copySuccess ? "Copied Link!" : "Copy Link"}
                  </button>
                </div>
              </div>

              {/* Customize Promo Code Form */}
              <form onSubmit={handleUpdatePromoCode} className="pt-4 border-t border-neutral-900 space-y-3.5 text-left">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                    <Edit className="w-3.5 h-3.5 text-gold-400" />
                    <span>Customize Your Referral Promo Code</span>
                  </label>
                  <p className="text-[11px] text-gray-500 leading-normal">
                    Change your code to a custom brand (e.g. SINGERKUMAR). Use 3 to 15 alphanumeric letters. Special characters are auto-filtered.
                  </p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="E.g. SANGEET99"
                    value={customCodeInput}
                    onChange={(e) => setCustomCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                    maxLength={15}
                    required
                    className="bg-neutral-900 text-white border border-neutral-800 px-3.5 py-2.5 rounded-xl text-xs flex-1 focus:outline-none focus:border-gold-500/50 font-mono tracking-wider"
                  />
                  <button
                    type="submit"
                    disabled={isSavingCode || !customCodeInput || customCodeInput === affiliateProfile?.promoCode}
                    className="bg-neutral-900 hover:bg-neutral-850 hover:border-gold-500/30 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-neutral-800 transition disabled:opacity-40 shrink-0 cursor-pointer flex items-center gap-1.5"
                  >
                    {isSavingCode ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-gold-400" /> : null}
                    <span>Update Code</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Secure Payouts Panel */}
            <div className="lg:col-span-5 bg-neutral-950 p-5 sm:p-6 border border-neutral-850 rounded-2xl space-y-6 text-left">
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gold-400" />
                  <span>Secure Bank Payouts</span>
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Earned commissions are paid automatically within 24 hours of successful referral sales directly to your UPI Account.
                </p>
              </div>

              {/* UPI Form */}
              <form onSubmit={handleUpdatePayoutUpi} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-300 block">Your Bank UPI ID</label>
                  <p className="text-[11px] text-gray-500">Your UPI ID is safe and used exclusively for outward transfers.</p>
                </div>

                <div className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="e.g. name@bank"
                    value={payoutUpiInput}
                    onChange={(e) => setPayoutUpiInput(e.target.value.trim())}
                    required
                    className="w-full bg-neutral-900 text-white border border-neutral-800 px-3.5 py-2.5 rounded-xl text-xs focus:outline-none focus:border-gold-500/50 font-mono placeholder-gray-600"
                  />
                  <button
                    type="submit"
                    disabled={isSavingUpi || !payoutUpiInput || payoutUpiInput === affiliateProfile?.payoutUpiId}
                    className="w-full bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-luxury-black font-extrabold text-xs py-2.5 rounded-xl transition shadow-md disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isSavingUpi ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>Save Payout UPI ID</span>
                  </button>
                </div>
              </form>

              {/* Simple rules banner */}
              <div className="p-3.5 bg-gold-950/20 border border-gold-900/10 rounded-xl space-y-2">
                <span className="text-[10px] font-mono font-bold text-gold-400 uppercase tracking-widest block">Affiliate Program Guidelines</span>
                <ul className="text-[10px] text-gray-400 space-y-1.5 list-disc pl-3">
                  <li>Referral commissions apply immediately on checkout completion.</li>
                  <li>A 10% discount is guaranteed for any student using your code.</li>
                  <li>No limits on total payouts or number of referrals.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Referral Sales Ledger Logs */}
          <div className="bg-neutral-950 p-5 sm:p-6 border border-neutral-850 rounded-2xl space-y-5 text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-neutral-900 pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">Referral Ledger & Commissions</h4>
                <p className="text-xs text-gray-500">Real-time audit log of student purchases linked to your code.</p>
              </div>
              <span className="text-[10px] font-mono text-gold-400 bg-gold-950/40 border border-gold-900/10 px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">
                {affiliateProfile?.referrals?.length || 0} Logged Transactions
              </span>
            </div>

            {/* Referrals table structure */}
            <div className="overflow-x-auto">
              {!affiliateProfile?.referrals || affiliateProfile.referrals.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-neutral-850 rounded-xl">
                  <Users className="w-7 h-7 text-neutral-700 mx-auto mb-2" />
                  <p className="text-xs text-gray-400 font-bold">No referrals logged yet</p>
                  <p className="text-[10px] text-gray-500 mt-1">When friends register using your link or code, they appear here instantly!</p>
                </div>
              ) : (
                <table className="w-full text-xs text-left text-gray-400 font-mono">
                  <thead>
                    <tr className="border-b border-neutral-900 text-gray-500 uppercase text-[9px] tracking-wider">
                      <th className="py-2.5 px-2">Date</th>
                      <th className="py-2.5 px-2">Learner</th>
                      <th className="py-2.5 px-2">Course / Program</th>
                      <th className="py-2.5 px-2">Purchase Price</th>
                      <th className="py-2.5 px-2">Your 15% Commission</th>
                      <th className="py-2.5 px-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {affiliateProfile.referrals.map((ref, idx) => (
                      <tr key={ref.id || idx} className="border-b border-neutral-900/60 hover:bg-neutral-900/20 transition-colors">
                        <td className="py-3.5 px-2 text-gray-400">{ref.date}</td>
                        <td className="py-3.5 px-2 text-white font-bold">{ref.buyerName}</td>
                        <td className="py-3.5 px-2 text-gray-300 font-serif">{ref.item}</td>
                        <td className="py-3.5 px-2 text-white">₹{ref.amount}</td>
                        <td className="py-3.5 px-2 text-gold-400 font-black">₹{ref.commission.toFixed(2)}</td>
                        <td className="py-3.5 px-2 text-right">
                          {ref.status === "paid" ? (
                            <span className="inline-block text-[8px] font-bold bg-emerald-950/80 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wide">
                              Paid
                            </span>
                          ) : (
                            <span className="inline-block text-[8px] font-bold bg-amber-950/80 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-wide animate-pulse">
                              Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
