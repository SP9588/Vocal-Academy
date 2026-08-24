import React, { useState } from "react";
import { ShieldCheck, ArrowRight, Sparkles, HelpCircle, Key, Phone, CheckCircle2, AlertCircle } from "lucide-react";

interface RegisterViewProps {
  setPath: (path: string) => void;
  registrationData: any;
  setRegistrationData: (data: any) => void;
}

export default function RegisterView({
  setPath,
  registrationData,
  setRegistrationData
}: RegisterViewProps) {
  // Local states
  const [formData, setFormData] = useState({
    name: registrationData?.name || "",
    phone: registrationData?.phone || "",
    email: registrationData?.email || "",
    city: registrationData?.city || "",
    state: registrationData?.state || "",
    age: registrationData?.age || "",
    gender: registrationData?.gender || "Male",
    couponCode: registrationData?.couponCode || "",
    termsAccepted: registrationData?.termsAccepted || false
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [debugOtp, setDebugOtp] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [regId, setRegId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Timers for 15s auto-send and resend
  const [autoSendCountdown, setAutoSendCountdown] = useState<number | null>(null);
  const [resendCountdown, setResendCountdown] = useState<number>(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  // Fetch registered student data when 10-digit mobile number is entered
  React.useEffect(() => {
    const cleanPhone = formData.phone.replace(/\D/g, '');
    if (cleanPhone.length === 10) {
      fetch(`/api/webinar/student-by-phone/${cleanPhone}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.student) {
            const st = data.student;
            setFormData((prev) => ({
              ...prev,
              name: prev.name || st.name || "",
              email: prev.email || st.email || "",
              city: prev.city || st.city || "",
              state: prev.state || st.state || "",
              age: prev.age || st.age || "",
              gender: prev.gender || st.gender || "Male"
            }));
            if (st.registrationNumber) setRegNumber(st.registrationNumber);
            if (st.registrationId) setRegId(st.registrationId);
          }
        })
        .catch(() => {});
    }
  }, [formData.phone]);

  const handleSendOtp = async () => {
    setError("");
    setSuccess("");
    setAutoSendCountdown(null);

    if (!formData.phone || formData.phone.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: formData.phone })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to send OTP");
      }

      setOtpSent(true);
      setDebugOtp(data.debugOtp || "");
      if (data.registrationNumber) setRegNumber(data.registrationNumber);
      if (data.registrationId) setRegId(data.registrationId);

      // Auto-fill existing student record fetched from webinar database
      if (data.existingStudent) {
        const st = data.existingStudent;
        setFormData((prev) => ({
          ...prev,
          name: prev.name || st.name || "",
          email: prev.email || st.email || "",
          city: prev.city || st.city || "",
          state: prev.state || st.state || "",
          age: prev.age || st.age || "",
          gender: prev.gender || st.gender || "Male"
        }));
      }

      setResendCountdown(15);
      setSuccess(
        data.existingStudent 
          ? `Welcome back ${data.existingStudent.name}! Registered student data fetched. OTP dispatched to +91 ${formData.phone}.` 
          : `OTP verification code dispatched to +91 ${formData.phone}! Enter the code below.`
      );
    } catch (err: any) {
      setError(err.message || "Something went wrong sending OTP");
    } finally {
      setLoading(false);
    }
  };

  // Trigger 15-second auto send timer when 10-digit phone number is entered
  React.useEffect(() => {
    if (formData.phone && formData.phone.replace(/\D/g, '').length === 10 && !otpSent && !otpVerified) {
      setAutoSendCountdown(15);
    } else if (!otpSent) {
      setAutoSendCountdown(null);
    }
  }, [formData.phone, otpSent, otpVerified]);

  // Handle auto-send 15s countdown tick
  React.useEffect(() => {
    if (autoSendCountdown === null) return;

    if (autoSendCountdown === 0) {
      handleSendOtp();
      setAutoSendCountdown(null);
      return;
    }

    const timer = setTimeout(() => {
      setAutoSendCountdown((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [autoSendCountdown]);

  // Handle 15s resend timer countdown
  React.useEffect(() => {
    if (resendCountdown <= 0) return;
    const timer = setTimeout(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  // Auto-trigger verification when 4 digits are entered
  React.useEffect(() => {
    if (otpCode && otpCode.length === 4 && otpSent && !otpVerified && !loading) {
      handleVerifyOtp(otpCode);
    }
  }, [otpCode, otpSent, otpVerified]);

  const handleVerifyOtp = async (codeToVerify?: string) => {
    const code = typeof codeToVerify === "string" ? codeToVerify : otpCode;
    setError("");
    setSuccess("");

    if (!code || code.length < 4) {
      setError("Please enter a valid 4-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formData.phone,
          otp: code,
          name: formData.name,
          email: formData.email,
          city: formData.city,
          state: formData.state,
          age: formData.age,
          gender: formData.gender
        })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Incorrect OTP code. Please re-enter code.");
      }

      setOtpVerified(true);
      setSuccess("✔ Mobile number verified successfully! Match confirmed. You can now proceed.");
    } catch (err: any) {
      setError(err.message || "Invalid or mismatched OTP code.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!otpVerified) {
      setError("Please verify your mobile number via OTP before proceeding.");
      return;
    }
    if (!formData.name) {
      setError("Please enter your full name.");
      return;
    }
    if (!formData.termsAccepted) {
      setError("You must accept the terms and conditions to proceed.");
      return;
    }

    // Save registration data globally & route to payment
    setRegistrationData({
      ...formData,
      registrationNumber: regNumber,
      registrationId: regId
    });
    setPath("payment");
  };

  const indianStates = [
    "Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "West Bengal", 
    "Telangana", "Gujarat", "Uttar Pradesh", "Rajasthan", "Punjab", "Haryana", 
    "Madhya Pradesh", "Kerala", "Andhra Pradesh", "Bihar", "Assam"
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start text-left">
        {/* Left Column: Form Info Callout */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-neutral-900/40 border border-gold-900/20 rounded-3xl space-y-4">
            <span className="text-[10px] font-mono tracking-wider uppercase text-gold-400 font-bold">
              WEBINAR HIGHLIGHTS
            </span>
            <h3 className="text-xl font-serif font-bold text-white">Live Riyaaz Grooming</h3>
            <ul className="space-y-3 text-xs text-gray-300">
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <span>Learn with Coach Santosh Mahant live</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <span>Assessment of Swar accuracy & breath support</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                <span>Syllabus booklet & MP3 Tanpura package emailed instantly</span>
              </li>
            </ul>
          </div>

          <div className="p-6 bg-gold-950/20 border border-gold-500/20 rounded-3xl">
            <span className="block font-bold text-white text-sm">Need help booking?</span>
            <span className="block text-xs text-gray-400 mt-1">Chat or Call our academic counselor:</span>
            <span className="block text-gold-400 font-mono text-sm font-bold mt-2">+91 97912 0271</span>
          </div>
        </div>

        {/* Right Column: Multi-step Registration Form */}
        <div className="lg:col-span-7 bg-neutral-900 p-8 border border-gold-900/30 rounded-3xl shadow-2xl">
          <div className="border-b border-neutral-800 pb-4 mb-6">
            <h2 className="text-2xl font-serif font-black text-white">Webinar Registration</h2>
            <p className="text-xs text-gray-400 mt-1">Book your live seat now. Secure checkout takes 2 minutes.</p>
          </div>

          {/* Alert messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-950/20 border border-red-900/40 rounded-xl flex items-start space-x-2 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-950/20 border border-emerald-900/40 rounded-xl flex items-start space-x-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleFormSubmit} className="space-y-5">
            {/* 1. Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none"
                placeholder="E.g., Devendra Sharma"
              />
            </div>

            {/* 2. Mobile & OTP Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
                  Mobile Phone Number *
                </label>
                {autoSendCountdown !== null && autoSendCountdown > 0 && !otpSent && !otpVerified && (
                  <span className="text-[11px] font-mono font-bold text-amber-400 flex items-center space-x-1 animate-pulse">
                    <span>⚡ Sending OTP automatically in {autoSendCountdown}s</span>
                  </span>
                )}
              </div>

              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-3.5 text-sm text-gray-500 font-mono">+91</span>
                  <input
                    type="tel"
                    name="phone"
                    required
                    disabled={otpVerified}
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full pl-14 pr-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none disabled:opacity-60 font-mono"
                    placeholder="9876543210"
                    maxLength={10}
                  />
                </div>
                {!otpVerified && (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading || !formData.phone || formData.phone.length < 10 || (otpSent && resendCountdown > 0)}
                    className="px-4 bg-gold-500 hover:bg-gold-600 disabled:bg-neutral-800 disabled:text-gray-500 text-luxury-black font-extrabold text-xs rounded-xl transition duration-300 flex items-center space-x-1 cursor-pointer"
                  >
                    <span>
                      {otpSent
                        ? resendCountdown > 0
                          ? `Resend (${resendCountdown}s)`
                          : "Resend OTP"
                        : autoSendCountdown !== null
                        ? `Send Now (${autoSendCountdown}s)`
                        : "Send OTP"}
                    </span>
                  </button>
                )}
                {otpVerified && (
                  <span className="px-4 py-3 bg-emerald-950 text-emerald-400 border border-emerald-900/30 rounded-xl text-xs font-bold font-mono flex items-center space-x-1 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>VERIFIED</span>
                  </span>
                )}
              </div>
            </div>

            {/* OTP Code Verification & Matching Box */}
            {otpSent && !otpVerified && (
              <div className="p-4 bg-gold-950/30 border border-gold-500/30 rounded-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gold-300">
                  <div className="flex items-center space-x-2">
                    <Key className="w-4 h-4 text-gold-400 shrink-0" />
                    <span>
                      Dispatched OTP Code:{" "}
                      <strong className="text-white text-sm font-mono bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">{debugOtp || "Sent"}</strong>
                    </span>
                  </div>
                  {(regNumber || regId) && (
                    <div className="flex items-center space-x-2 font-mono text-[11px]">
                      {regNumber && (
                        <span className="px-2.5 py-0.5 bg-gold-500/20 text-gold-300 border border-gold-500/40 rounded-md font-bold">
                          {regNumber}
                        </span>
                      )}
                      {regId && (
                        <span className="px-2.5 py-0.5 bg-neutral-900 text-gray-300 border border-neutral-700 rounded-md font-bold">
                          {regId}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 4-digit code"
                    className="flex-1 px-4 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-base text-white placeholder-gray-600 focus:outline-none font-mono tracking-[0.4em] text-center font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleVerifyOtp()}
                    disabled={loading || otpCode.length < 4}
                    className="px-5 bg-gradient-to-r from-gold-500 to-gold-600 hover:brightness-110 disabled:opacity-50 text-luxury-black font-extrabold text-xs rounded-xl transition cursor-pointer"
                  >
                    {loading ? "Matching..." : "Verify Code"}
                  </button>
                </div>
              </div>
            )}

            {/* 3. Email (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Email Address <span className="text-[10px] text-gray-500 font-mono">(Optional)</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none"
                placeholder="name@gmail.com (Optional)"
              />
            </div>

            {/* 4. City & State (Grid) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  City <span className="text-[10px] text-gray-500 font-mono">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none"
                  placeholder="Mumbai (Optional)"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  State <span className="text-[10px] text-gray-500 font-mono">(Optional)</span>
                </label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white focus:outline-none"
                >
                  <option value="">Select State (Optional)</option>
                  {indianStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 5. Age & Gender (Grid) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Age Group <span className="text-[10px] text-gray-500 font-mono">(Optional)</span>
                </label>
                <select
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white focus:outline-none"
                >
                  <option value="">Select Age Group (Optional)</option>
                  <option value="8-15">Kid (8 - 15 Yrs)</option>
                  <option value="16-25">Young Adult (16 - 25 Yrs)</option>
                  <option value="26-40">Adult (26 - 40 Yrs)</option>
                  <option value="41-80">Veteran (41+ Yrs)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other / Rather not say</option>
                </select>
              </div>
            </div>

            {/* Coupon Code (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Coupon Code <span className="text-[10px] text-gold-400 font-mono">(E.g., SING99, FREEINTRO)</span>
              </label>
              <input
                type="text"
                name="couponCode"
                value={formData.couponCode}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none font-mono uppercase tracking-wider"
                placeholder="SING99"
              />
            </div>

            {/* Terms Acceptance */}
            <div className="flex items-start space-x-2.5 pt-2">
              <input
                type="checkbox"
                name="termsAccepted"
                id="termsAccepted"
                required
                checked={formData.termsAccepted}
                onChange={handleInputChange}
                className="w-4 h-4 mt-0.5 rounded border-neutral-800 text-gold-500 focus:ring-gold-500"
              />
              <label htmlFor="termsAccepted" className="text-xs text-gray-400 leading-tight">
                I agree to the Bollywood Vocal Academy <strong className="text-gold-400 cursor-pointer" onClick={() => setPath("terms")}>Terms of Service</strong>, <strong className="text-gold-400 cursor-pointer" onClick={() => setPath("privacy")}>Privacy Policy</strong>, and <strong className="text-gold-400 cursor-pointer" onClick={() => setPath("refund")}>Refund Guidelines</strong>.
              </label>
            </div>

            {/* CTA Proceed to Pay */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-4 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-extrabold text-base tracking-wide rounded-xl shadow-lg hover:brightness-110 transition duration-300 flex items-center justify-center space-x-2"
            >
              <span>Proceed to Pay ₹9 Securely</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
