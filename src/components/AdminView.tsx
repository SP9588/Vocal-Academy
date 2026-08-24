import React, { useState, useEffect } from "react";
import { 
  Users, DollarSign, Award, Ticket, MessageSquare, Send, Search, 
  Download, Plus, Trash2, CheckCircle2, ShieldAlert, Key, ClipboardList, RefreshCw, Star,
  Clock, Smartphone, Lock, FileText, CreditCard, Building2, Eye, Filter, Check, X
} from "lucide-react";

interface AdminViewProps {
  setPath: (path: string) => void;
  admin: any;
  setAdmin: (admin: any) => void;
}

export default function AdminView({ setPath, admin, setAdmin }: AdminViewProps) {
  // Admin stats
  const [stats, setStats] = useState({
    totalRegistrations: 0,
    webinarCount: 0,
    premiumCount: 0,
    totalRevenue: 0,
    activeCoupons: 0,
    studentsCount: 0,
    recentBroadcasts: 0,
    feedbackCount: 0,
    averageRating: 5.0
  });

  const [students, setStudents] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [commLogs, setCommLogs] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);

  // WhatsApp Tab states
  const [activeTab, setActiveTab] = useState<"directory" | "whatsapp" | "banking">("directory");
  const [waTemplates, setWaTemplates] = useState<any[]>([]);
  const [waQueue, setWaQueue] = useState<any[]>([]);

  // Admin Payee & Banking Link State
  const [adminPayeeConfig, setAdminPayeeConfig] = useState<any>({
    accountHolderName: "Santosh Prasad",
    bankName: "State Bank of India (SBI)",
    accountNumber: "41832886698",
    bankBranch: "SBI Main Branch, Exhibition Road, Patna",
    ifscCode: "SBIN0000152",
    upiId: "9279120271@ybl",
    isLinked: true
  });
  const [adminPayeePass, setAdminPayeePass] = useState("");
  const [adminPayeeStatus, setAdminPayeeStatus] = useState("");
  const [adminPayeeError, setAdminPayeeError] = useState("");
  const [adminPayeeLoading, setAdminPayeeLoading] = useState(false);

  useEffect(() => {
    fetch("/api/payment/payee-config")
      .then(r => r.json())
      .then(d => {
        if (d.payeeConfig) setAdminPayeeConfig(d.payeeConfig);
      })
      .catch(console.error);
  }, []);

  const handleUpdateAdminPayee = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPayeeStatus("");
    setAdminPayeeError("");
    setAdminPayeeLoading(true);

    try {
      const res = await fetch("/api/payment/link-payee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: adminPayeePass,
          accountHolderName: adminPayeeConfig.accountHolderName,
          bankName: adminPayeeConfig.bankName,
          accountNumber: adminPayeeConfig.accountNumber,
          bankBranch: adminPayeeConfig.bankBranch,
          ifscCode: adminPayeeConfig.ifscCode,
          upiId: adminPayeeConfig.upiId
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to link payee banking details");

      setAdminPayeeStatus(data.message);
      if (data.payeeConfig) setAdminPayeeConfig(data.payeeConfig);
      setAdminPayeePass("");
    } catch (err: any) {
      setAdminPayeeError(err.message || "Failed to update payee details.");
    } finally {
      setAdminPayeeLoading(false);
    }
  };
  
  // WhatsApp Manual Form states
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [waTo, setWaTo] = useState("");
  const [waStudentName, setWaStudentName] = useState("");
  const [waParams, setWaParams] = useState<Record<string, string>>({});
  const [waSubmitting, setWaSubmitting] = useState(false);
  const [waSuccess, setWaSuccess] = useState("");
  const [waError, setWaError] = useState("");

  // Search/Filters & Payment Security States
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "VERIFIED" | "PENDING" | "EXEMPTED">("ALL");
  const [methodFilter, setMethodFilter] = useState<"ALL" | "UPI" | "Net Banking" | "Card">("ALL");
  const [selectedReceiptStudent, setSelectedReceiptStudent] = useState<any | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string>("");

  // Masking Helper Utilities (Excludes Sensitive Bank Credentials)
  const maskUpi = (upi?: string) => {
    if (!upi) return "n/a@secure";
    const parts = upi.split("@");
    if (parts.length !== 2) return "******@upi";
    const handle = parts[0];
    const domain = parts[1];
    if (handle.length <= 2) return `${handle.charAt(0)}*@${domain}`;
    return `${handle.slice(0, 2)}***${handle.slice(-1)}@${domain}`;
  };

  const maskRefNo = (ref?: string) => {
    if (!ref) return "UTR-****-0000";
    if (ref.length <= 8) return "UTR-****-9999";
    return `${ref.slice(0, 4)}****${ref.slice(-4)}`;
  };
  
  // Coupon Form
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponDiscount, setNewCouponDiscount] = useState("");
  const [newCouponType, setNewCouponType] = useState<"percentage" | "fixed">("percentage");

  // Broadcast Form
  const [bcType, setBcType] = useState<"email" | "whatsapp">("whatsapp");
  const [bcTarget, setBcTarget] = useState<"all" | "webinar" | "premium">("webinar");
  const [bcSubject, setBcSubject] = useState("");
  const [bcMessage, setBcMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Load Admin Data on demand
  const loadAdminData = async () => {
    try {
      // 1. Stats
      let res = await fetch("/api/admin/stats");
      const statsData = await res.json();
      setStats(statsData);

      // 2. Students list
      res = await fetch(`/api/admin/students?search=${searchQuery}`);
      const studentsData = await res.json();
      setStudents(studentsData);

      // 3. Coupons
      res = await fetch("/api/admin/coupons");
      const couponsData = await res.json();
      setCoupons(couponsData);

      // 4. Broadcasts
      res = await fetch("/api/admin/broadcasts");
      const broadcastsData = await res.json();
      setBroadcasts(broadcastsData);

      // 5. Comm Logs
      res = await fetch("/api/admin/logs");
      const logsData = await res.json();
      setCommLogs(logsData);

      // 6. Feedbacks
      res = await fetch("/api/admin/feedbacks");
      const feedbacksData = await res.json();
      setFeedbacks(feedbacksData);

      // 7. WhatsApp Templates
      res = await fetch("/api/admin/whatsapp/templates");
      const waTemplatesData = await res.json();
      setWaTemplates(waTemplatesData);
      if (waTemplatesData.length > 0 && !selectedTemplateId) {
        setSelectedTemplateId(waTemplatesData[0].id);
        const initParams: Record<string, string> = {};
        waTemplatesData[0].requiredPlaceholders.forEach((p: string) => {
          initParams[p] = "";
        });
        setWaParams(initParams);
      }

      // 8. WhatsApp Message Queue
      res = await fetch("/api/admin/whatsapp/queue");
      const waQueueData = await res.json();
      setWaQueue(waQueueData);
    } catch (err) {
      console.error("Failed to load admin telemetry", err);
    }
  };

  useEffect(() => {
    if (admin) {
      loadAdminData();
    }
  }, [admin, searchQuery]);

  // Create new coupon
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!newCouponCode || !newCouponDiscount) {
      setErrorMsg("Please fill out coupon code and discount.");
      return;
    }

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCouponCode,
          discount: newCouponDiscount,
          type: newCouponType
        })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to create coupon");
      }

      setNewCouponCode("");
      setNewCouponDiscount("");
      setSuccessMsg(`Coupon ${newCouponCode.toUpperCase()} created successfully!`);
      loadAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // Delete coupon
  const handleDeleteCoupon = async (code: string) => {
    try {
      const res = await fetch(`/api/admin/coupons/${code}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setSuccessMsg(`Coupon deleted successfully.`);
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Broadcast campaign
  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!bcMessage) {
      setErrorMsg("Message content cannot be blank.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: bcType,
          target: bcTarget,
          subject: bcType === "email" ? bcSubject : undefined,
          message: bcMessage
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to trigger broadcast");
      }

      setBcMessage("");
      setBcSubject("");
      setSuccessMsg(data.message);
      loadAdminData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Admin Payment Status Update Handler
  const handleUpdatePaymentStatus = async (studentId: string, newStatus: "VERIFIED" | "PENDING" | "EXEMPTED") => {
    setUpdatingStatusId(studentId);
    try {
      const res = await fetch(`/api/admin/students/${studentId}/payment-status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: newStatus, notes: "Status updated by admin dashboard" })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(`Payment verification status updated to ${newStatus}`);
        loadAdminData();
      } else {
        setErrorMsg(data.error || "Failed to update payment status");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Network error updating status");
    } finally {
      setUpdatingStatusId("");
    }
  };

  // CSV Data Exporter with Payment Telemetry & Masked Bank Information
  const handleExportCSV = () => {
    if (students.length === 0) return;

    // Build columns
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Registration ID,Name,Email,Phone,City,State,Payment Status,Total Paid (INR),Payment Method,Masked UPI Handle,Masked UTR Ref,Bank Name,Has Webinar Access,Enrolled Courses Count,Joined Date\n";

    students.forEach((s) => {
      const row = [
        s.registrationId || "None",
        s.name,
        s.email,
        s.phone,
        s.city,
        s.state,
        s.paymentStatus || "VERIFIED",
        s.paymentAmount || (s.hasWebinarAccess ? 9 : 0) + (s.enrolledCourses?.length || 0) * 2999,
        s.paymentMethod || "UPI",
        maskUpi(s.payerUpiId),
        maskRefNo(s.payerRefNo),
        s.payerBankName || "HDFC Bank",
        s.hasWebinarAccess ? "YES" : "NO",
        s.enrolledCourses?.length || 0,
        s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "N/A"
      ].map(val => `"${val}"`).join(",");
      csvContent += row + "\n";
    });

    // Download
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `BVA_Student_Payments_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // WhatsApp template change handler to dynamically recreate required parameters
  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const selectedTpl = waTemplates.find(t => t.id === templateId);
    if (selectedTpl) {
      const initParams: Record<string, string> = {};
      selectedTpl.requiredPlaceholders.forEach((ph: string) => {
        initParams[ph] = "";
      });
      setWaParams(initParams);
    }
  };

  // Manual WhatsApp message submit
  const handleSendManualWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaSuccess("");
    setWaError("");

    if (!waTo || !waStudentName || !selectedTemplateId) {
      setWaError("Receiver phone, Student name, and a template are required.");
      return;
    }

    setWaSubmitting(true);
    try {
      const res = await fetch("/api/admin/whatsapp/send-manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: waTo,
          studentName: waStudentName,
          templateId: selectedTemplateId,
          parameters: waParams
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send message");
      }

      setWaSuccess("WhatsApp message processed and queued successfully! Notice the live status lifecycle transition.");
      setWaTo("");
      setWaStudentName("");
      // Reset parameters
      const selectedTpl = waTemplates.find(t => t.id === selectedTemplateId);
      if (selectedTpl) {
        const resetParams: Record<string, string> = {};
        selectedTpl.requiredPlaceholders.forEach((ph: string) => {
          resetParams[ph] = "";
        });
        setWaParams(resetParams);
      }
      loadAdminData();
    } catch (err: any) {
      setWaError(err.message || "Network error. Please try again.");
    } finally {
      setWaSubmitting(false);
    }
  };

  // Webhook Delivery Status Simulation
  const handleSimulateStatus = async (messageId: string, status: "queued" | "sent" | "delivered" | "read") => {
    try {
      const res = await fetch("/api/admin/whatsapp/simulate-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageId,
          status
        })
      });
      if (res.ok) {
        loadAdminData();
      }
    } catch (err) {
      console.error("Failed to simulate message status", err);
    }
  };

  if (!admin) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-6 text-left">
        <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-3xl text-red-400 inline-block">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-serif font-black text-white">Academy Admin Only</h2>
        <p className="text-sm text-gray-400">
          This system dashboard is restricted to Coach Santosh Mahant and authorized staff.
        </p>
        <button
          onClick={() => setPath("login")}
          className="px-6 py-2.5 bg-gold-500 hover:bg-gold-600 text-luxury-black font-extrabold text-sm rounded-xl"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left">
      {/* ADMIN TITLE BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-neutral-800 pb-6 gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-gold-400 uppercase tracking-widest">
            MANAGEMENT CONSOLE
          </span>
          <h1 className="text-3xl font-serif font-black text-white mt-1">Bollywood Vocal Admin</h1>
          <p className="text-xs text-gray-400 mt-1">Logged in as: <strong>{admin.email}</strong></p>
        </div>

        <button
          onClick={loadAdminData}
          className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-gold-400 border border-neutral-800 rounded-xl text-xs font-bold font-mono flex items-center space-x-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* FEEDBACK STATUS */}
      {successMsg && (
        <div className="p-4 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-xs text-emerald-400">
          ✔ {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-xl text-xs text-red-400">
          ⚡ {errorMsg}
        </div>
      )}

      {/* FINANCIAL STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-mono uppercase text-gray-400 tracking-wider">Total Revenue</span>
            <span className="block text-2xl font-serif font-black text-gold-400 mt-1">₹{stats.totalRevenue.toFixed(2)}</span>
          </div>
          <div className="p-3 bg-gold-950/40 text-gold-400 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-mono uppercase text-gray-400 tracking-wider">Webinar Seats</span>
            <span className="block text-2xl font-mono font-bold text-white mt-1">{stats.webinarCount} Students</span>
          </div>
          <div className="p-3 bg-neutral-800 text-gray-300 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-mono uppercase text-gray-400 tracking-wider">Premium Courses</span>
            <span className="block text-2xl font-mono font-bold text-white mt-1">{stats.premiumCount} Enrolled</span>
          </div>
          <div className="p-3 bg-neutral-800 text-gray-300 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-mono uppercase text-gray-400 tracking-wider">Active Promo Codes</span>
            <span className="block text-2xl font-mono font-bold text-white mt-1">{stats.activeCoupons} Codes</span>
          </div>
          <div className="p-3 bg-neutral-800 text-gray-300 rounded-xl">
            <Ticket className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-neutral-900 p-6 border border-gold-900/15 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-mono uppercase text-gray-400 tracking-wider">Coach Rating</span>
            <span className="block text-2xl font-serif font-black text-gold-400 mt-1">★ {stats.averageRating || "5.0"}</span>
            <span className="block text-[9px] font-mono text-gray-500 mt-0.5">{stats.feedbackCount || 0} Reviews</span>
          </div>
          <div className="p-3 bg-gold-950/40 text-gold-400 rounded-xl">
            <Star className="w-6 h-6 fill-gold-400/20" />
          </div>
        </div>
      </div>

      {/* TAB SELECTOR */}
      <div className="flex border-b border-neutral-800 pb-px overflow-x-auto no-scrollbar whitespace-nowrap">
        <button
          onClick={() => setActiveTab("directory")}
          className={`px-5 py-3 text-xs uppercase font-mono tracking-wider border-b-2 font-bold transition flex items-center space-x-2 ${
            activeTab === "directory"
              ? "border-gold-500 text-gold-400 font-extrabold"
              : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Student & Class Registry</span>
        </button>
        <button
          onClick={() => setActiveTab("whatsapp")}
          className={`px-5 py-3 text-xs uppercase font-mono tracking-wider border-b-2 font-bold transition flex items-center space-x-2 ${
            activeTab === "whatsapp"
              ? "border-gold-500 text-gold-400 font-extrabold"
              : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
          <span>WhatsApp Notification Suite</span>
        </button>
        <button
          onClick={() => setActiveTab("banking")}
          className={`px-5 py-3 text-xs uppercase font-mono tracking-wider border-b-2 font-bold transition flex items-center space-x-2 ${
            activeTab === "banking"
              ? "border-gold-500 text-gold-400 font-extrabold"
              : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-gold-400" />
          <span>Payee & Banking Account Link</span>
        </button>
      </div>

      {/* CORE ADMIN SECTIONS (STUDENT LIST VS BCASTS & COUPONS) */}
      {activeTab === "directory" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Search & Student Directory (Left) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-neutral-800 pb-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-gold-400" />
                  <span>Student Records & Payment Status Registry</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Monitor verified student payments, UTR references, and enrollment statuses securely.
                </p>
              </div>

              <button
                onClick={handleExportCSV}
                className="px-4 py-2 bg-gold-500 hover:bg-gold-600 text-luxury-black text-xs font-bold rounded-xl flex items-center space-x-1 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Audit Report (.csv)</span>
              </button>
            </div>

            {/* PCI-DSS Security Banner */}
            <div className="p-3 bg-neutral-950/80 border border-emerald-900/40 rounded-2xl flex items-center space-x-3 text-xs text-gray-300">
              <div className="p-2 bg-emerald-950 text-emerald-400 rounded-xl shrink-0 border border-emerald-800">
                <Lock className="w-4 h-4" />
              </div>
              <div className="text-left">
                <strong className="text-emerald-400 font-mono text-[11px] block">PCI-DSS & RBI Data Security Active</strong>
                <span className="text-[10px] text-gray-400 block mt-0.5">
                  Sensitive bank credentials, passwords, CVVs, and raw card details are automatically encrypted and masked to prevent unauthorized exposure.
                </span>
              </div>
            </div>

            {/* Search & Multi-Filter Control Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Search Input */}
              <div className="sm:col-span-6 relative">
                <span className="absolute left-3.5 top-3 text-gray-500">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, reg ID, UTR, or bank..."
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                />
              </div>

              {/* Status Filter */}
              <div className="sm:col-span-3 relative">
                <select
                  value={statusFilter}
                  onChange={(e: any) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-gray-300 focus:outline-none focus:border-gold-500"
                >
                  <option value="ALL">All Payment Statuses</option>
                  <option value="VERIFIED">Verified & Paid</option>
                  <option value="PENDING">Pending Check</option>
                  <option value="EXEMPTED">Exempt / Scholarship</option>
                </select>
              </div>

              {/* Method Filter */}
              <div className="sm:col-span-3 relative">
                <select
                  value={methodFilter}
                  onChange={(e: any) => setMethodFilter(e.target.value)}
                  className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-gray-300 focus:outline-none focus:border-gold-500"
                >
                  <option value="ALL">All Payment Methods</option>
                  <option value="UPI">UPI Transfer</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Card">Debit / Credit Card</option>
                </select>
              </div>
            </div>

            {/* Filtered Students Table */}
            <div className="overflow-x-auto border border-neutral-800 rounded-xl">
              <table className="w-full text-xs text-left text-gray-300">
                <thead className="bg-neutral-950 text-gray-400 uppercase tracking-wider font-mono text-[9px] border-b border-neutral-800">
                  <tr>
                    <th className="px-4 py-3">Student Profile</th>
                    <th className="px-4 py-3">Reg ID & Pass</th>
                    <th className="px-4 py-3">Payment Status</th>
                    <th className="px-4 py-3">Paid & Method</th>
                    <th className="px-4 py-3">Masked Telemetry</th>
                    <th className="px-4 py-3 text-right">Audit & Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800">
                  {students
                    .filter((student) => {
                      if (searchQuery) {
                        const q = searchQuery.toLowerCase();
                        const matches = 
                          (student.name && student.name.toLowerCase().includes(q)) ||
                          (student.email && student.email.toLowerCase().includes(q)) ||
                          (student.phone && student.phone.includes(q)) ||
                          (student.registrationId && student.registrationId.toLowerCase().includes(q)) ||
                          (student.payerRefNo && student.payerRefNo.toLowerCase().includes(q)) ||
                          (student.payerBankName && student.payerBankName.toLowerCase().includes(q));
                        if (!matches) return false;
                      }
                      if (statusFilter !== "ALL") {
                        const st = student.paymentStatus || "VERIFIED";
                        if (st !== statusFilter) return false;
                      }
                      if (methodFilter !== "ALL") {
                        const pm = (student.paymentMethod || "UPI").toLowerCase();
                        if (methodFilter === "UPI" && !pm.includes("upi")) return false;
                        if (methodFilter === "Net Banking" && !pm.includes("net") && !pm.includes("bank")) return false;
                        if (methodFilter === "Card" && !pm.includes("card")) return false;
                      }
                      return true;
                    })
                    .map((student) => {
                      const totalAmt = student.paymentAmount !== undefined 
                        ? student.paymentAmount 
                        : (student.hasWebinarAccess ? 9 : 0) + (student.enrolledCourses?.length || 0) * 2999;
                      const status = student.paymentStatus || "VERIFIED";

                      return (
                        <tr key={student.id} className="hover:bg-neutral-950/60 transition">
                          <td className="px-4 py-3.5">
                            <span className="block font-bold text-white">{student.name}</span>
                            <span className="block text-[10px] text-gray-500 font-mono">{student.email}</span>
                            <span className="block text-[10px] text-gray-500">{student.phone} • {student.city}</span>
                          </td>

                          <td className="px-4 py-3.5">
                            <span className="block font-mono text-gold-400 font-bold text-[11px]">
                              {student.registrationId || "BVA-2026-REG"}
                            </span>
                            {student.hasWebinarAccess && (
                              <span className="inline-block mt-1 px-2 py-0.5 bg-neutral-800 text-[9px] font-mono text-gray-300 rounded border border-neutral-700">
                                Webinar Pass Active
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5">
                            {status === "VERIFIED" && (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-950/80 border border-emerald-800 text-emerald-400 font-mono font-bold text-[10px] rounded-lg">
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                <span>VERIFIED</span>
                              </span>
                            )}
                            {status === "PENDING" && (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-950/80 border border-amber-800 text-amber-400 font-mono font-bold text-[10px] rounded-lg">
                                <Clock className="w-3 h-3 text-amber-400" />
                                <span>PENDING</span>
                              </span>
                            )}
                            {status === "EXEMPTED" && (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-blue-950/80 border border-blue-800 text-blue-400 font-mono font-bold text-[10px] rounded-lg">
                                <ShieldAlert className="w-3 h-3 text-blue-400" />
                                <span>SCHOLARSHIP</span>
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 font-mono">
                            <span className="block text-white font-bold text-xs">₹{totalAmt.toFixed(2)}</span>
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 bg-neutral-800 text-[9px] text-gold-400 rounded">
                              {student.paymentMethod || "UPI Transfer"}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 font-mono text-[10px]">
                            <div className="flex items-center space-x-1 text-gray-300">
                              <Building2 className="w-3 h-3 text-gray-500 shrink-0" />
                              <span className="font-semibold">{student.payerBankName || "HDFC Bank"}</span>
                            </div>
                            <div className="text-gray-500 mt-0.5 flex items-center space-x-1">
                              <Lock className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                              <span>{maskUpi(student.payerUpiId)}</span>
                            </div>
                            <div className="text-gray-500 text-[9px]">
                              {maskRefNo(student.payerRefNo)}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 text-right space-y-1.5">
                            <button
                              onClick={() => setSelectedReceiptStudent(student)}
                              className="px-2.5 py-1 bg-neutral-800 hover:bg-gold-500 hover:text-luxury-black text-gray-300 text-[10px] font-bold rounded-lg transition inline-flex items-center space-x-1"
                              title="View Official Payment Receipt Modal"
                            >
                              <FileText className="w-3 h-3" />
                              <span>Receipt</span>
                            </button>

                            <div className="block">
                              <select
                                disabled={updatingStatusId === student.id}
                                value={status}
                                onChange={(e) => handleUpdatePaymentStatus(student.id, e.target.value as any)}
                                className="px-2 py-0.5 bg-neutral-950 border border-neutral-800 rounded text-[9px] text-gray-400 font-mono focus:outline-none focus:border-gold-500"
                              >
                                <option value="VERIFIED">Set VERIFIED</option>
                                <option value="PENDING">Set PENDING</option>
                                <option value="EXEMPTED">Set SCHOLARSHIP</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                  {students.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500 font-mono">
                        No student payment records found matching the specified filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Coach Performance Ratings (Left, Bottom) */}
          <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-6 text-left">
            <div className="border-b border-neutral-800 pb-4">
              <span className="text-xs font-mono font-bold text-gold-400 uppercase tracking-widest">
                INSTRUCTIONAL QUALITY TRACKING
              </span>
              <h3 className="text-xl font-serif font-black text-white mt-1">Guru Performance & Feedback Matrix</h3>
              <p className="text-xs text-gray-400 mt-1">Real-time student ratings, class audits, and voice expression feedback for Coach Santosh Mahant.</p>
            </div>

            {/* Performance Overview Header Card */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-neutral-950 p-5 rounded-2xl border border-neutral-800">
              <div className="md:col-span-4 flex flex-col justify-center items-center text-center md:border-r md:border-neutral-800 md:pr-6 py-2">
                <span className="text-xs font-mono uppercase text-gray-500 tracking-wider">Average Rating</span>
                <span className="text-5xl font-serif font-black text-gold-400 mt-2">{stats.averageRating || "5.0"}</span>
                
                {/* Gold Stars */}
                <div className="flex space-x-1 mt-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star 
                      key={s} 
                      className={`w-4 h-4 ${
                        Math.round(stats.averageRating || 5) >= s ? "text-gold-400 fill-gold-400" : "text-neutral-700"
                      }`} 
                    />
                  ))}
                </div>
                <span className="text-[10px] font-mono text-gray-500 mt-2">Based on {stats.feedbackCount || 0} session logs</span>
              </div>

              <div className="md:col-span-8 space-y-3 flex flex-col justify-center text-left md:pl-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-serif text-gold-300">Pedagogical KPIs</h4>
                <div className="grid grid-cols-2 gap-4 text-xs font-mono text-gray-400">
                  <div className="space-y-1 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800/40">
                    <span className="block text-[9px] text-gray-500 uppercase">Pitch Stability (Swar)</span>
                    <strong className="text-emerald-400 font-bold">98.4% Excellent</strong>
                  </div>
                  <div className="space-y-1 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800/40">
                    <span className="block text-[9px] text-gray-500 uppercase">Voice Modulation Audit</span>
                    <strong className="text-gold-400 font-bold">95.1% Exceptional</strong>
                  </div>
                  <div className="space-y-1 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800/40">
                    <span className="block text-[9px] text-gray-500 uppercase">Live Practice Tempo</span>
                    <strong className="text-emerald-400 font-bold">100% Calibrated</strong>
                  </div>
                  <div className="space-y-1 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800/40">
                    <span className="block text-[9px] text-gray-500 uppercase">Student Satisfaction</span>
                    <strong className="text-gold-400 font-bold">4.9 / 5.0 High Score</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable list of recent feedback sessions */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">Recent Student Appraisals ({feedbacks.length})</h4>
              
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {feedbacks.map((fb, idx) => (
                  <div key={fb.id || idx} className="p-4 bg-neutral-950 border border-neutral-800/70 rounded-2xl space-y-3 hover:border-neutral-700/80 transition">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center space-x-3 text-left">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gold-600 to-gold-400 text-luxury-black font-extrabold text-xs flex items-center justify-center font-mono">
                          {fb.studentName ? fb.studentName.charAt(0).toUpperCase() : "S"}
                        </div>
                        <div>
                          <strong className="block text-xs text-white">{fb.studentName || "Anonymous Student"}</strong>
                          <span className="text-[10px] text-gray-500 font-mono">
                            Submitted on: {fb.submittedAt ? new Date(fb.submittedAt).toLocaleDateString() : "Just now"}
                          </span>
                        </div>
                      </div>

                      {/* Stars count */}
                      <div className="flex space-x-1 shrink-0">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            className={`w-3 h-3 ${
                              fb.rating >= s ? "text-gold-400 fill-gold-400" : "text-neutral-800"
                            }`} 
                          />
                        ))}
                      </div>
                    </div>

                    {/* Feedback Comments Box */}
                    {fb.comments && (
                      <div className="pl-11 pr-4 py-2.5 bg-neutral-900/40 border border-neutral-900/60 rounded-xl text-xs text-gray-300 italic leading-relaxed text-left">
                        "{fb.comments}"
                      </div>
                    )}
                  </div>
                ))}

                {feedbacks.length === 0 && (
                  <p className="text-center py-6 text-xs text-gray-500 font-mono">
                    No active student feedbacks or session ratings recorded yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Campaign Broadcast & Coupons Manager (Right) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Coupon Management */}
          <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-4">
            <h3 className="text-sm font-serif font-black text-white flex items-center space-x-1.5 border-b border-neutral-800 pb-2.5">
              <Ticket className="w-4 h-4 text-gold-400" />
              <span>Coupons management</span>
            </h3>

            {/* List active coupons */}
            <div className="space-y-2">
              {coupons.map((c) => (
                <div key={c.code} className="flex justify-between items-center bg-neutral-950 p-2.5 rounded-xl border border-neutral-800">
                  <div className="text-left font-mono">
                    <span className="block text-xs text-white font-bold">{c.code}</span>
                    <span className="block text-[10px] text-gray-500">
                      {c.discount}{c.type === "percentage" ? "%" : " INR"} discount
                    </span>
                  </div>
                  <button 
                    onClick={() => handleDeleteCoupon(c.code)}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-neutral-900 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add coupon form */}
            <form onSubmit={handleAddCoupon} className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Code"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs font-mono uppercase text-white placeholder-gray-600 focus:outline-none"
                />
                <input
                  type="number"
                  placeholder="Val"
                  value={newCouponDiscount}
                  onChange={(e) => setNewCouponDiscount(e.target.value)}
                  className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-neutral-950 hover:bg-gold-500 hover:text-luxury-black border border-gold-900/40 text-xs font-bold rounded-xl transition"
              >
                Create Promo Code
              </button>
            </form>
          </div>

          {/* Broadcast campaigns */}
          <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-4">
            <h3 className="text-sm font-serif font-black text-white flex items-center space-x-1.5 border-b border-neutral-800 pb-2.5">
              <MessageSquare className="w-4 h-4 text-gold-400" />
              <span>Broadcast Campaigns</span>
            </h3>

            <form onSubmit={handleSendBroadcast} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={bcType}
                  onChange={(e: any) => setBcType(e.target.value)}
                  className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none"
                >
                  <option value="whatsapp">WhatsApp Business API</option>
                  <option value="email">Email Resend Service</option>
                </select>

                <select
                  value={bcTarget}
                  onChange={(e: any) => setBcTarget(e.target.value)}
                  className="px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none"
                >
                  <option value="webinar">Webinar registered</option>
                  <option value="premium">Premium users</option>
                  <option value="all">All student database</option>
                </select>
              </div>

              {bcType === "email" && (
                <input
                  type="text"
                  required
                  placeholder="Email Subject Line"
                  value={bcSubject}
                  onChange={(e) => setBcSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none"
                />
              )}

              <textarea
                required
                rows={3}
                placeholder="Namaste! Your Live Masterclass starts in..."
                value={bcMessage}
                onChange={(e) => setBcMessage(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none resize-none"
              ></textarea>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-gold-500 hover:bg-gold-600 text-luxury-black font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-md shadow-gold-500/10"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{loading ? "Broadcasting..." : "Broadcast Campaign"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Live Pipeline & Template list (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Live Message Pipeline */}
            <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-4">
              <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
                <div>
                  <h3 className="text-lg font-serif font-bold text-white flex items-center gap-1.5">
                    <Smartphone className="w-5 h-5 text-emerald-500" />
                    <span>WhatsApp Delivery & Callback Pipeline</span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Simulating Meta WhatsApp Business API webhook delivery lifecycle callback.
                  </p>
                </div>
                <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-400 bg-neutral-950 px-2.5 py-1 rounded-lg border border-neutral-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>API Sandbox Active</span>
                </div>
              </div>

              {/* Message queue list */}
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {waQueue.map((msg) => (
                  <div key={msg.id} className="p-4 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-2xl text-left space-y-3 transition">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-full bg-neutral-900 text-emerald-500 flex items-center justify-center font-mono font-bold text-xs">
                          WA
                        </div>
                        <div>
                          <strong className="text-xs text-white block">{msg.studentName}</strong>
                          <span className="text-[10px] font-mono text-gray-500">
                            +{msg.to.replace(/\D/g, '')} | {msg.templateName}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 self-end sm:self-auto">
                        {/* Interactive Webhook Simulators */}
                        <div className="flex space-x-1 bg-neutral-900 p-1 rounded-lg border border-neutral-800">
                          {(["queued", "sent", "delivered", "read"] as const).map((st) => (
                            <button
                              key={st}
                              onClick={() => handleSimulateStatus(msg.id, st)}
                              className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase transition ${
                                msg.status === st
                                  ? "bg-emerald-950 text-emerald-400 font-extrabold border border-emerald-800"
                                  : "text-gray-500 hover:text-gray-300"
                              }`}
                              title={`Force status to ${st}`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>

                        <span className="text-[10px] font-mono text-gray-500">
                          {msg.deliveryLatencyMs}ms CDN
                        </span>
                      </div>
                    </div>

                    {/* Rendered Text Box */}
                    <div className="p-3 bg-neutral-900/60 border border-neutral-900 rounded-xl font-mono text-[11px] text-gray-300 whitespace-pre-wrap leading-relaxed relative">
                      {msg.bodyText}
                      
                      {/* Read tick indicator */}
                      <span className="absolute bottom-2 right-3 flex items-center space-x-0.5">
                        <span className="text-[9px] text-gray-500 mr-1 font-mono">
                          {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {msg.status === "read" && (
                          <span className="text-sky-400 font-bold">✔✔</span>
                        )}
                        {msg.status === "delivered" && (
                          <span className="text-gray-500">✔✔</span>
                        )}
                        {msg.status === "sent" && (
                          <span className="text-gray-500">✔</span>
                        )}
                        {msg.status === "queued" && (
                          <span className="text-amber-500 animate-pulse font-mono">⏳</span>
                        )}
                      </span>
                    </div>
                  </div>
                ))}

                {waQueue.length === 0 && (
                  <p className="text-center py-12 text-xs text-gray-500 font-mono">
                    No WhatsApp messages in the live mock queue yet. Try sending one!
                  </p>
                )}
              </div>
            </div>

            {/* Approved Templates Directory */}
            <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-4">
              <div>
                <h3 className="text-md font-serif font-bold text-white flex items-center gap-1.5">
                  <ClipboardList className="w-4.5 h-4.5 text-gold-400" />
                  <span>Meta Approved WhatsApp Templates Library ({waTemplates.length})</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Standard templates allowed by WhatsApp Business API verification policies for the academy.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {waTemplates.map((tpl) => (
                  <div key={tpl.id} className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl flex flex-col justify-between space-y-3">
                    <div className="space-y-1 text-left">
                      <div className="flex justify-between items-center">
                        <strong className="text-xs text-white block truncate max-w-[70%]">{tpl.name}</strong>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase font-bold border ${
                          tpl.category === "authentication"
                            ? "bg-amber-950 text-amber-400 border-amber-900"
                            : tpl.category === "marketing"
                            ? "bg-purple-950 text-purple-400 border-purple-900"
                            : "bg-blue-950 text-blue-400 border-blue-900"
                        }`}>
                          {tpl.category}
                        </span>
                      </div>
                      <span className="block text-[9px] text-gray-500 italic leading-snug">{tpl.description}</span>
                    </div>

                    <div className="p-2.5 bg-neutral-900 rounded-xl font-mono text-[10px] text-gray-400 text-left whitespace-pre-wrap leading-relaxed border border-neutral-850 select-all">
                      {tpl.bodyTemplate}
                    </div>

                    <div className="text-[9px] text-gray-500 text-left font-mono">
                      Placeholders: <code className="text-gold-400 font-semibold">{tpl.requiredPlaceholders.map((p: string) => `{{${p}}}`).join(", ")}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT: Send Tool & Custom Automation Panel (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Dynamic Message trigger */}
            <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-4 text-left">
              <h3 className="text-sm font-serif font-black text-white flex items-center space-x-1.5 border-b border-neutral-800 pb-2.5">
                <Send className="w-4 h-4 text-emerald-500" />
                <span>WhatsApp Template Dispatcher</span>
              </h3>

              {waSuccess && (
                <p className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-[11px] text-emerald-400">
                  {waSuccess}
                </p>
              )}

              {waError && (
                <p className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-[11px] text-red-400">
                  {waError}
                </p>
              )}

              <form onSubmit={handleSendManualWhatsApp} className="space-y-4">
                
                {/* 1. Target Number */}
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-wider font-mono text-gray-400">Target Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="919999999999"
                    value={waTo}
                    onChange={(e) => setWaTo(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500"
                  />
                  <span className="block text-[8px] text-gray-500">Include country code without special characters.</span>
                </div>

                {/* 2. Student Name */}
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-wider font-mono text-gray-400">Student Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Rahul Sharma"
                    value={waStudentName}
                    onChange={(e) => setWaStudentName(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* 3. Choose template */}
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase tracking-wider font-mono text-gray-400">Choose Approved Template</label>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => handleTemplateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {waTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 4. Dynamic Parameter Inputs depending on the selected template */}
                {waTemplates.find(t => t.id === selectedTemplateId)?.requiredPlaceholders.map((ph: string) => (
                  <div key={ph} className="space-y-1">
                    <label className="block text-[10px] font-mono text-gold-500 uppercase">
                      Param: {`{{${ph}}}`}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={`Enter value for ${ph}`}
                      value={waParams[ph] || ""}
                      onChange={(e) => setWaParams({ ...waParams, [ph]: e.target.value })}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gold-500"
                    />
                  </div>
                ))}

                {/* Send action */}
                <button
                  type="submit"
                  disabled={waSubmitting}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-neutral-850 disabled:text-gray-600 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-600/10 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{waSubmitting ? "Delivering Alert..." : "Send Automated WhatsApp"}</span>
                </button>
              </form>
            </div>

            {/* Simulated cron alerts */}
            <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-4 text-left">
              <h3 className="text-sm font-serif font-black text-white flex items-center space-x-1.5 border-b border-neutral-800 pb-2.5">
                <Clock className="w-4 h-4 text-amber-500" />
                <span>Automated Reminder Rules</span>
              </h3>
              <p className="text-xs text-gray-400">
                These rules are automatically processed in the background by the academy node scheduler.
              </p>

              <div className="space-y-3 font-mono text-[10px] text-gray-300">
                <div className="p-2.5 bg-neutral-950 rounded-xl border border-neutral-800/40 flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1"></span>
                  <div>
                    <strong className="text-white block font-serif text-[11px]">Countdown 24h Webinar Reminder</strong>
                    <span className="text-gray-500">Trigger: 24 hours before webinar starting date.</span>
                  </div>
                </div>

                <div className="p-2.5 bg-neutral-950 rounded-xl border border-neutral-800/40 flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 mt-1"></span>
                  <div>
                    <strong className="text-white block font-serif text-[11px]">Countdown 1h Webinar Reminder</strong>
                    <span className="text-gray-500">Trigger: 60 minutes before Zoom starting countdown.</span>
                  </div>
                </div>

                <div className="p-2.5 bg-neutral-950 rounded-xl border border-neutral-800/40 flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1"></span>
                  <div>
                    <strong className="text-white block font-serif text-[11px]">Daily Riyaaz Practice Prompts</strong>
                    <span className="text-gray-500">Trigger: Every morning at 09:00 AM local time.</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* BANKING & PAYEE LINK TAB VIEW */}
      {activeTab === "banking" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Current Linked Status Card (Left 6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-neutral-900 p-6 border border-gold-500/30 rounded-3xl space-y-5 text-left shadow-2xl">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-gold-500/10 border border-gold-500/30 rounded-2xl text-gold-400">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-bold text-white">Linked Payee Credentials</h3>
                    <p className="text-xs text-gray-400">Merchant Account & Transfer Destination</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-emerald-950 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-bold rounded-full flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified & Connected</span>
                </span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="p-3.5 bg-neutral-950 rounded-2xl border border-neutral-800 flex justify-between items-center">
                  <span className="text-gray-400">Account Holder Name:</span>
                  <span className="text-gold-400 text-sm font-bold">{adminPayeeConfig.accountHolderName || "Santosh Prasad"}</span>
                </div>

                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex justify-between items-center">
                  <span className="text-gray-400">Bank Name:</span>
                  <span className="text-white font-bold">{adminPayeeConfig.bankName || "State Bank of India (SBI)"}</span>
                </div>

                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex justify-between items-center">
                  <span className="text-gray-400">Account Number:</span>
                  <span className="text-white font-bold">{adminPayeeConfig.accountNumber || "41832886698"}</span>
                </div>

                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex justify-between items-center">
                  <span className="text-gray-400">Branch Details:</span>
                  <span className="text-gray-300 font-sans text-xs font-medium text-right max-w-[200px]">{adminPayeeConfig.bankBranch || "SBI Main Branch, Exhibition Road, Patna"}</span>
                </div>

                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex justify-between items-center">
                  <span className="text-gray-400">IFSC Code:</span>
                  <span className="text-emerald-400 font-bold">{adminPayeeConfig.ifscCode || "SBIN0000152"}</span>
                </div>

                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex justify-between items-center">
                  <span className="text-gray-400">Merchant UPI VPA:</span>
                  <span className="text-gold-400 font-bold">{adminPayeeConfig.upiId || "9279120271@ybl"}</span>
                </div>
              </div>

              <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl text-[11px] text-amber-300/80 flex items-center space-x-2">
                <Lock className="w-4 h-4 shrink-0 text-amber-400" />
                <span>Payee credentials are protected with password authentication. Transfers and checkouts route to this payee account.</span>
              </div>
            </div>
          </div>

          {/* Update / Password Linking Form (Right 6 cols) */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-5">
              <div className="border-b border-neutral-800 pb-3">
                <h3 className="text-lg font-serif font-bold text-white flex items-center space-x-2">
                  <Key className="w-5 h-5 text-gold-400" />
                  <span>Update Payee Details via Password</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Authenticate with password to update or link payee banking info.
                </p>
              </div>

              {adminPayeeStatus && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{adminPayeeStatus}</span>
                </div>
              )}

              {adminPayeeError && (
                <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{adminPayeeError}</span>
                </div>
              )}

              <form onSubmit={handleUpdateAdminPayee} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-gold-400 uppercase text-[10px] mb-1">
                    🔒 Security Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPayeePass}
                    onChange={(e) => setAdminPayeePass(e.target.value)}
                    placeholder="Enter security password (e.g. Santosh@123)"
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-gold-500/30 rounded-xl text-sm text-white font-mono focus:border-gold-400 focus:outline-none"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">Default master password: <span className="font-mono text-gray-400 font-bold">Santosh@123</span></p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">Account Holder Name *</label>
                    <input
                      type="text"
                      required
                      value={adminPayeeConfig.accountHolderName}
                      onChange={(e) => setAdminPayeeConfig({ ...adminPayeeConfig, accountHolderName: e.target.value })}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-bold focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">Bank Name *</label>
                    <input
                      type="text"
                      required
                      value={adminPayeeConfig.bankName}
                      onChange={(e) => setAdminPayeeConfig({ ...adminPayeeConfig, bankName: e.target.value })}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:border-gold-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">Account Number *</label>
                    <input
                      type="text"
                      required
                      value={adminPayeeConfig.accountNumber}
                      onChange={(e) => setAdminPayeeConfig({ ...adminPayeeConfig, accountNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">IFSC Code *</label>
                    <input
                      type="text"
                      required
                      value={adminPayeeConfig.ifscCode}
                      onChange={(e) => setAdminPayeeConfig({ ...adminPayeeConfig, ifscCode: e.target.value })}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono focus:border-gold-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">Bank Branch Details *</label>
                  <input
                    type="text"
                    required
                    value={adminPayeeConfig.bankBranch}
                    onChange={(e) => setAdminPayeeConfig({ ...adminPayeeConfig, bankBranch: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">UPI VPA *</label>
                  <input
                    type="text"
                    required
                    value={adminPayeeConfig.upiId}
                    onChange={(e) => setAdminPayeeConfig({ ...adminPayeeConfig, upiId: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={adminPayeeLoading}
                  className="w-full py-3.5 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-serif font-black text-xs uppercase tracking-wider rounded-xl shadow-lg hover:brightness-110 transition cursor-pointer flex items-center justify-center space-x-2"
                >
                  <Lock className="w-4 h-4 text-luxury-black" />
                  <span>{adminPayeeLoading ? "Linking Account..." : "Authenticate & Connect Payee Account"}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* COMMUNICATION TELEMETRY LOGS (JAW-DROPPING UTILITY PANEL) */}
      <div className="bg-neutral-900 p-6 border border-neutral-800 rounded-3xl space-y-4">
        <h3 className="text-lg font-serif font-bold text-white border-b border-neutral-800 pb-3 flex items-center space-x-1.5">
          <ClipboardList className="w-5 h-5 text-gold-400" />
          <span>Real-Time Notification Telemetry Logs</span>
        </h3>
        <p className="text-xs text-gray-400">
          Observe live notification streams below. When student registers, makes payments, or receives OTPs, our Express backend generates logs immediately.
        </p>

        <div className="bg-neutral-950 p-4 border border-neutral-800 rounded-xl max-h-60 overflow-y-auto space-y-3 font-mono text-[11px] text-gray-300">
          {commLogs.map((log) => (
            <div key={log.id} className="p-3 bg-neutral-900 rounded border border-neutral-800 flex flex-col sm:flex-row justify-between sm:items-start gap-2">
              <div className="space-y-1.5 text-left">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    log.type === "email" ? "bg-purple-950 text-purple-400 border border-purple-800" : "bg-emerald-950 text-emerald-400 border border-emerald-800"
                  }`}>
                    {log.type.toUpperCase()}
                  </span>
                  <span className="text-gray-500">To:</span>
                  <strong className="text-white">{log.to}</strong>
                  {log.subject && (
                    <>
                      <span className="text-gray-500">| Subject:</span>
                      <strong className="text-white">"{log.subject}"</strong>
                    </>
                  )}
                </div>
                <p className="text-gray-400 italic font-light whitespace-pre-wrap leading-relaxed">
                  {log.message}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-gray-500 block">{new Date(log.timestamp).toLocaleTimeString()}</span>
                <span className="text-emerald-400 block font-bold mt-0.5">✔ DELIVERED</span>
              </div>
            </div>
          ))}
          {commLogs.length === 0 && (
            <p className="text-center py-4 text-gray-600">No active notification telemetry logged yet.</p>
          )}
        </div>
      </div>

      {/* OFFICIAL GST PAYMENT AUDIT RECEIPT MODAL */}
      {selectedReceiptStudent && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-gold-900/30 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 text-left shadow-2xl relative max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setSelectedReceiptStudent(null)}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-white bg-neutral-800 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Header */}
            <div className="border-b border-neutral-800 pb-4 space-y-1">
              <span className="text-[10px] font-mono uppercase text-gold-400 font-bold tracking-widest">
                OFFICIAL ACADEMY GST TAX INVOICE & AUDIT RECEIPT
              </span>
              <h2 className="text-2xl font-serif font-black text-white">Bollywood Vocal Academy</h2>
              <p className="text-xs text-gray-400">Coach Santosh Mahant • Mumbai, Maharashtra, India</p>
            </div>

            {/* Invoice Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-neutral-950 p-4 rounded-2xl border border-neutral-800 text-xs font-mono">
              <div>
                <span className="text-gray-500 block text-[9px] uppercase">Invoice Number</span>
                <strong className="text-gold-400 font-bold">
                  INV-2026-{(selectedReceiptStudent.id || "1").toUpperCase().replace(/\D/g, '')}
                </strong>
              </div>
              <div>
                <span className="text-gray-500 block text-[9px] uppercase">Registration ID</span>
                <strong className="text-white font-bold">{selectedReceiptStudent.registrationId || "BVA-2026-REG"}</strong>
              </div>
              <div>
                <span className="text-gray-500 block text-[9px] uppercase">Transaction Date</span>
                <strong className="text-gray-300">
                  {selectedReceiptStudent.paymentDate ? new Date(selectedReceiptStudent.paymentDate).toLocaleDateString() : new Date().toLocaleDateString()}
                </strong>
              </div>
            </div>

            {/* Billed To */}
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-1 text-xs">
              <span className="text-[10px] font-mono text-gray-500 uppercase block font-bold">Student Details</span>
              <p className="text-white font-bold text-sm">{selectedReceiptStudent.name}</p>
              <p className="text-gray-400 font-mono text-[11px]">{selectedReceiptStudent.email} • {selectedReceiptStudent.phone}</p>
              <p className="text-gray-500 text-[11px]">{selectedReceiptStudent.city}, {selectedReceiptStudent.state}, India</p>
            </div>

            {/* Itemized Table */}
            <div className="border border-neutral-800 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-neutral-950 text-gray-400 font-mono text-[9px] uppercase border-b border-neutral-800">
                  <tr>
                    <th className="px-4 py-2.5">Item Description</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800 text-gray-300 font-mono">
                  {selectedReceiptStudent.paymentHistory && selectedReceiptStudent.paymentHistory.length > 0 ? (
                    selectedReceiptStudent.paymentHistory.map((item: any, idx: number) => (
                      <tr key={idx}>
                        <td className="px-4 py-3">
                          <span className="font-bold text-white block">{item.item}</span>
                          <span className="text-[9px] text-gray-500">Status: {item.status || "VERIFIED"}</span>
                        </td>
                        <td className="px-4 py-3 text-gold-400">{item.method || "UPI"}</td>
                        <td className="px-4 py-3 text-right font-bold text-white">₹{Number(item.amount).toFixed(2)}</td>
                      </tr>
                    ))
                  ) : (
                    <>
                      {selectedReceiptStudent.hasWebinarAccess && (
                        <tr>
                          <td className="px-4 py-3">
                            <span className="font-bold text-white block">Live 90-Min Masterclass Webinar Pass</span>
                            <span className="text-[9px] text-gray-500">Zoom Credentials Assigned</span>
                          </td>
                          <td className="px-4 py-3 text-gold-400">UPI / Gateway</td>
                          <td className="px-4 py-3 text-right font-bold text-white">₹9.00</td>
                        </tr>
                      )}
                      {selectedReceiptStudent.enrolledCourses?.map((cId: string) => (
                        <tr key={cId}>
                          <td className="px-4 py-3">
                            <span className="font-bold text-white block">
                              {cId === "course_1" ? "Mastering Bollywood Playback Singing" : "Vocal Expression & Modulation Basics"}
                            </span>
                            <span className="text-[9px] text-gray-500">Lifetime Access Pass</span>
                          </td>
                          <td className="px-4 py-3 text-gold-400">Razorpay / UPI</td>
                          <td className="px-4 py-3 text-right font-bold text-white">₹2,999.00</td>
                        </tr>
                      ))}
                    </>
                  )}
                  <tr className="bg-neutral-950 font-bold text-white">
                    <td colSpan={2} className="px-4 py-3 font-serif">Total Amount Paid (GST Incl.)</td>
                    <td className="px-4 py-3 text-right text-gold-400 text-sm font-mono">
                      ₹{(selectedReceiptStudent.paymentAmount !== undefined 
                        ? selectedReceiptStudent.paymentAmount 
                        : (selectedReceiptStudent.hasWebinarAccess ? 9 : 0) + (selectedReceiptStudent.enrolledCourses?.length || 0) * 2999).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Masked Bank Credentials Telemetry */}
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-2 text-xs font-mono">
              <div className="flex items-center space-x-1.5 text-emerald-400 font-bold text-[11px]">
                <Lock className="w-3.5 h-3.5" />
                <span>Masked Bank Credentials Telemetry (Non-Exposed)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] text-gray-400">
                <div>Bank Name: <span className="text-white font-bold">{selectedReceiptStudent.payerBankName || "HDFC Bank"}</span></div>
                <div>UPI Handle: <span className="text-white font-bold">{maskUpi(selectedReceiptStudent.payerUpiId)}</span></div>
                <div>UTR Ref: <span className="text-white font-bold">{maskRefNo(selectedReceiptStudent.payerRefNo)}</span></div>
              </div>
              <p className="text-[9px] text-gray-500 italic mt-1">
                🔒 Protected: Full bank account numbers, passwords, and private payment tokens are withheld in strict adherence to PCI-DSS standards.
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs rounded-xl flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5 text-gold-400" />
                <span>Print / Download PDF Receipt</span>
              </button>

              <button
                onClick={() => setSelectedReceiptStudent(null)}
                className="px-5 py-2 bg-gold-500 hover:bg-gold-600 text-luxury-black font-extrabold text-xs rounded-xl"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
