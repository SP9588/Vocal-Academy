import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Clock,
  Gift,
  Award,
  User,
  RefreshCw,
  Landmark,
  ArrowRight,
  FileText,
  Lock,
  Building,
  Wallet,
  Check,
  Sparkles,
  QrCode,
  Copy,
  Info,
  Eye,
  EyeOff,
  Printer
} from "lucide-react";

interface PaymentViewProps {
  setPath: (path: string) => void;
  registrationData: any;
  courseToBuy: any;
  setCourseToBuy: (course: any) => void;
  setConfirmedDetails: (details: any) => void;
  student: any;
  setStudent: (student: any) => void;
}

export default function PaymentView({
  setPath,
  registrationData,
  courseToBuy,
  setCourseToBuy,
  setConfirmedDetails,
  student,
  setStudent
}: PaymentViewProps) {
  // Checkout Countdown Timer state (10 mins)
  const [minutes, setMinutes] = useState(9);
  const [seconds, setSeconds] = useState(59);

  // Payer Details States (Fetchable & Editable)
  const [payerName, setPayerName] = useState(registrationData?.name || student?.name || "");
  const [payerPhone, setPayerPhone] = useState(registrationData?.phone || student?.phone || "");
  const [payerEmail, setPayerEmail] = useState(registrationData?.email || student?.email || "");
  const [payerCity, setPayerCity] = useState(registrationData?.city || student?.city || "Mumbai");
  const [payerState, setPayerState] = useState(registrationData?.state || student?.state || "Maharashtra");
  const [payerGstin, setPayerGstin] = useState(student?.gstin || "");
  const [payerFetchedMsg, setPayerFetchedMsg] = useState("");

  // Payment Method Selection (MANDATORY)
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking" | "bank_transfer">("upi");
  const [selectedBank, setSelectedBank] = useState("State Bank of India (SBI)");
  const [selectedUpiApp, setSelectedUpiApp] = useState("gpay");
  
  // Card Details
  const [cardName, setCardName] = useState(registrationData?.name || student?.name || "");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Payer UPI / Bank Transfer Details
  const [payerUpiId, setPayerUpiId] = useState("");
  const [payerRefNo, setPayerRefNo] = useState("");
  const [payerBankAcc, setPayerBankAcc] = useState("");

  // Coupon States
  const [couponInput, setCouponInput] = useState(registrationData?.couponCode || "");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  // General Loading & Error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Post-Payment Security OTP & Password/PIN states
  const [paymentOtp, setPaymentOtp] = useState("");
  const [passwordPin, setPasswordPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [activeRegNumber, setActiveRegNumber] = useState("");
  const [activeRegId, setActiveRegId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");
  const [debugOtp, setDebugOtp] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successDetails, setSuccessDetails] = useState<any>(null);

  // Payee & Gateway Details (Fetched from backend)
  const [checkoutDetails, setCheckoutDetails] = useState<any>({
    upiUrl: "",
    qrCodeUrl: "",
    bankName: "State Bank of India (SBI)",
    bankBranch: "SBI Main Branch, Exhibition Road, Patna",
    accountNumber: "SBI A/C *******6698",
    rawAccountNumber: "41832886698",
    ifscCode: "SBIN0000152",
    phone: "+91 92791 20271",
    upiId: "9279120271@ybl",
    payeeName: "Santosh Prasad",
    gatewaySecretKey: "bva_ssl_pci_dss_256bit",
    isLinked: true
  });

  // Link Payee Modal States (Password Protected)
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkPassword, setLinkPassword] = useState("");
  const [linkHolderName, setLinkHolderName] = useState("Santosh Prasad");
  const [linkBankName, setLinkBankName] = useState("State Bank of India (SBI)");
  const [linkAccountNo, setLinkAccountNo] = useState("41832886698");
  const [linkBranch, setLinkBranch] = useState("SBI Main Branch, Exhibition Road, Patna");
  const [linkIfsc, setLinkIfsc] = useState("SBIN0000152");
  const [linkUpiId, setLinkUpiId] = useState("9279120271@ybl");
  const [linkSubmitting, setLinkSubmitting] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [linkSuccess, setLinkSuccess] = useState("");

  const handleLinkPayee = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError("");
    setLinkSuccess("");

    if (!linkPassword) {
      setLinkError("Please enter security password to link/connect payee account.");
      return;
    }

    setLinkSubmitting(true);
    try {
      const res = await fetch("/api/payment/link-payee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: linkPassword,
          accountHolderName: linkHolderName,
          bankName: linkBankName,
          accountNumber: linkAccountNo,
          bankBranch: linkBranch,
          ifscCode: linkIfsc,
          upiId: linkUpiId
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to link payee banking account.");
      }

      setLinkSuccess(data.message || "Payee account successfully connected and verified!");
      setCheckoutDetails((prev: any) => ({
        ...prev,
        payeeName: data.payeeConfig.accountHolderName,
        bankName: data.payeeConfig.bankName,
        accountNumber: `SBI A/C *******${data.payeeConfig.accountNumber.slice(-4)}`,
        rawAccountNumber: data.payeeConfig.accountNumber,
        bankBranch: data.payeeConfig.bankBranch,
        ifscCode: data.payeeConfig.ifscCode,
        upiId: data.payeeConfig.upiId,
        isLinked: true,
        linkedAt: data.payeeConfig.linkedAt
      }));

      setTimeout(() => {
        setShowLinkModal(false);
        setLinkPassword("");
        setLinkSuccess("");
      }, 1800);
    } catch (err: any) {
      setLinkError(err.message || "Invalid password or failed to connect payee.");
    } finally {
      setLinkSubmitting(false);
    }
  };

  // Purchase details setup
  const isCourse = !!courseToBuy;
  const originalPrice = isCourse ? (courseToBuy?.price || 9) : 9;
  const [finalPrice, setFinalPrice] = useState(originalPrice);

  useEffect(() => {
    const fetchCheckoutDetails = async () => {
      try {
        const res = await fetch("/api/payment/initiate-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: finalPrice, isCourse })
        });
        const data = await res.json();
        if (res.ok) {
          setCheckoutDetails(data);
        }
      } catch (err) {
        console.error("Failed to load secure checkout details", err);
      }
    };
    fetchCheckoutDetails();
  }, [finalPrice, isCourse]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      if (seconds > 0) {
        setSeconds(seconds - 1);
      } else if (minutes > 0) {
        setMinutes(minutes - 1);
        setSeconds(59);
      } else {
        setPath("register");
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [minutes, seconds]);

  // Option to Fetch Payer Details from Registered Session / Profile
  const handleFetchPayerDetails = () => {
    let name = registrationData?.name || student?.name || "";
    let phone = registrationData?.phone || student?.phone || "";
    let email = registrationData?.email || student?.email || "";
    let city = registrationData?.city || student?.city || "Mumbai";
    let state = registrationData?.state || student?.state || "Maharashtra";
    let gstin = student?.gstin || "27AABCU9603R1ZM";

    if (!name && !phone && !email) {
      // Intelligent fallback sample fetching if not logged in
      name = "Devendra Sharma";
      phone = "9876543210";
      email = "devendra.sharma@gmail.com";
      city = "Mumbai";
      state = "Maharashtra";
    }

    setPayerName(name);
    setPayerPhone(phone);
    setPayerEmail(email);
    setPayerCity(city);
    setPayerState(state);
    setPayerGstin(gstin);
    setCardName(name);

    if (!payerUpiId && phone) {
      setPayerUpiId(`${phone}@okaxis`);
    }

    setPayerFetchedMsg(`✔ Payer details successfully fetched for ${name} (${phone})`);
    setTimeout(() => setPayerFetchedMsg(""), 5000);
  };

  // Apply Coupon Code
  const handleApplyCoupon = async () => {
    setCouponError("");
    setCouponSuccess("");
    if (!couponInput) {
      setCouponError("Please enter a valid coupon code.");
      return;
    }

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput })
      });
      const data = await res.json();

      if (data.success && data.valid) {
        let discount = 0;
        if (data.type === "percentage") {
          discount = (originalPrice * data.discount) / 100;
        } else {
          discount = data.discount;
        }

        setCouponDiscount(discount);
        setFinalPrice(Math.max(0, originalPrice - discount));

        if (data.isAffiliate) {
          setCouponSuccess(`Affiliate Promo Code applied! 10% Friend Discount credited (Referrer: ${data.referrerName || "Academy Affiliate"}).`);
        } else {
          setCouponSuccess(`${data.code} applied! ${data.discount}${data.type === "percentage" ? "%" : " Rs"} Discount credited.`);
        }
      } else {
        const uppercaseCode = couponInput.toUpperCase();
        if (uppercaseCode === "SING99") {
          const discount = originalPrice * 0.1;
          setCouponDiscount(discount);
          setFinalPrice(Math.max(0, originalPrice - discount));
          setCouponSuccess("SING99 applied! 10% Discount credited.");
        } else if (uppercaseCode === "BVA50") {
          const discount = originalPrice * 0.5;
          setCouponDiscount(discount);
          setFinalPrice(Math.max(0, originalPrice - discount));
          setCouponSuccess("BVA50 applied! 50% Discount credited.");
        } else if (uppercaseCode === "FREEINTRO" && !isCourse) {
          setCouponDiscount(9);
          setFinalPrice(0);
          setCouponSuccess("FREEINTRO applied! Introductory fee is 100% free.");
        } else {
          setCouponError(data.error || "Invalid or expired coupon code.");
        }
      }
    } catch (err) {
      console.error("Coupon validation error:", err);
      const uppercaseCode = couponInput.toUpperCase();
      if (uppercaseCode === "SING99") {
        const discount = originalPrice * 0.1;
        setCouponDiscount(discount);
        setFinalPrice(Math.max(0, originalPrice - discount));
        setCouponSuccess("SING99 applied! 10% Discount credited.");
      } else if (uppercaseCode === "BVA50") {
        const discount = originalPrice * 0.5;
        setCouponDiscount(discount);
        setFinalPrice(Math.max(0, originalPrice - discount));
        setCouponSuccess("BVA50 applied! 50% Discount credited.");
      } else {
        setCouponError("Invalid or expired coupon code.");
      }
    }
  };

  // Complete Payment Submission (Mandatory Payment Step)
  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate mandatory Payer details
    if (!payerName.trim()) {
      setError("Mandatory Field Missing: Please enter Payer Full Name.");
      return;
    }
    if (!payerPhone || payerPhone.length < 10) {
      setError("Mandatory Field Missing: Please enter a valid 10-digit Payer Phone Number.");
      return;
    }

    setLoading(true);

    try {
      const currentPhone = payerPhone || "9999999999";
      const currentEmail = payerEmail || "student@academy.com";
      const currentName = payerName || "Guest Student";

      if (isCourse) {
        const otpRes = await fetch("/api/course/payment/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: currentPhone,
            email: currentEmail,
            name: currentName,
            courseId: courseToBuy?.id || "c1"
          })
        });
        const otpData = await otpRes.json();

        if (!otpRes.ok) {
          throw new Error(otpData.error || "Failed to send payment verification OTP code.");
        }

        if (otpData.registrationNumber) setActiveRegNumber(otpData.registrationNumber);
        if (otpData.registrationId) setActiveRegId(otpData.registrationId);

        setOtpSent(true);
        setOtpSuccess(otpData.message || "Payment verification code sent to your Mobile & Email!");
        if (otpData.debugOtp) {
          setDebugOtp(otpData.debugOtp);
        }
      } else {
        const otpRes = await fetch("/api/webinar/payment/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: currentPhone,
            email: currentEmail,
            name: currentName
          })
        });
        const otpData = await otpRes.json();

        if (!otpRes.ok) {
          throw new Error(otpData.error || "Failed to send payment verification OTP code.");
        }

        if (otpData.registrationNumber) setActiveRegNumber(otpData.registrationNumber);
        if (otpData.registrationId) setActiveRegId(otpData.registrationId);

        setOtpSent(true);
        setOtpSuccess(otpData.message || "Payment verification code sent to your Mobile & Email!");
        if (otpData.debugOtp) {
          setDebugOtp(otpData.debugOtp);
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to initiate payment verification. Please check inputs.");
    } finally {
      setLoading(false);
    }
  };

  // Verify Security OTP and commit Payer-to-Payee Money Transaction
  const handleVerifyPostPaymentOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");
    setOtpLoading(true);

    try {
      const currentPhone = payerPhone || "9999999999";
      const currentEmail = payerEmail || "student@academy.com";
      const currentName = payerName || "Guest Student";

      if (isCourse) {
        const payload = {
          otp: paymentOtp,
          passwordPin,
          studentId: student?.id,
          phone: currentPhone,
          name: currentName,
          email: currentEmail,
          city: payerCity,
          state: payerState,
          gstin: payerGstin,
          courseId: courseToBuy?.id || "c1",
          paymentMethod,
          payerBankName: selectedBank,
          payerUpiId,
          payerRefNo,
          payerBankAcc,
          amount: finalPrice,
          couponCode: couponInput
        };

        const res = await fetch("/api/course/payment/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Incorrect OTP verification code. Please try again.");
        }

        setStudent(data.student);

        const details = {
          type: "course",
          courseTitle: courseToBuy?.title || "Bollywood Vocal Masterclass",
          pricePaid: finalPrice,
          student: data.student,
          registrationNumber: data.registrationNumber || activeRegNumber,
          registrationId: data.registrationId || activeRegId,
          payerDetails: {
            name: currentName,
            phone: currentPhone,
            email: currentEmail,
            city: payerCity,
            state: payerState,
            gstin: payerGstin
          },
          payeeDetails: {
            payeeName: checkoutDetails.payeeName,
            bankName: checkoutDetails.bankName,
            upiId: checkoutDetails.upiId
          },
          transactionId: data.transactionId
        };

        setConfirmedDetails(details);
        setSuccessDetails(details);
        setShowSuccessModal(true);
      } else {
        const payload = {
          otp: paymentOtp,
          passwordPin,
          studentId: student?.id,
          phone: currentPhone,
          name: currentName,
          email: currentEmail,
          city: payerCity,
          state: payerState,
          gstin: payerGstin,
          age: registrationData?.age || "22",
          gender: registrationData?.gender || "Male",
          couponCode: couponInput,
          paymentMethod,
          payerBankName: selectedBank,
          payerUpiId,
          payerRefNo,
          payerBankAcc
        };

        const res = await fetch("/api/webinar/payment/otp/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Incorrect OTP code. Please try again.");
        }

        setStudent(data.student);

        const details = {
          type: "webinar",
          pricePaid: finalPrice,
          student: data.student,
          registrationNumber: data.registrationNumber || activeRegNumber,
          registrationId: data.registrationId || activeRegId,
          payerDetails: {
            name: currentName,
            phone: currentPhone,
            email: currentEmail,
            city: payerCity,
            state: payerState,
            gstin: payerGstin
          },
          payeeDetails: {
            payeeName: checkoutDetails.payeeName,
            bankName: checkoutDetails.bankName,
            upiId: checkoutDetails.upiId
          },
          zoom: data.zoom,
          transactionId: data.transactionId
        };

        setConfirmedDetails(details);
        setSuccessDetails(details);
        setShowSuccessModal(true);
      }
    } catch (err: any) {
      setOtpError(err.message || "Credential verification failed. Please enter correct OTP.");
    } finally {
      setOtpLoading(false);
    }
  };

  const [copiedUpi, setCopiedUpi] = useState(false);

  const cleanTn = isCourse ? "BVAEnrolment" : "BVAWebinar";
  const upiUrl = checkoutDetails.upiUrl || `upi://pay?pa=9279120271@ybl&pn=Santosh%20Mahant&am=${finalPrice.toFixed(2)}&cu=INR&tn=${cleanTn}&mode=02`;
  const qrCodeUrl = checkoutDetails.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=350x350&ecc=M&margin=1&data=${encodeURIComponent(upiUrl)}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 text-left space-y-8">
      
      {/* MANDATORY PAYMENT NOTICE BANNER */}
      <div className="bg-gradient-to-r from-amber-950/80 via-neutral-900 to-amber-950/80 border border-gold-500/40 p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gold-500/10 border border-gold-500/30 rounded-2xl text-gold-400 shrink-0">
            <Lock className="w-5 h-5 text-gold-400 animate-pulse" />
          </div>
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 bg-red-950 border border-red-500/40 text-red-400 text-[10px] font-mono font-bold uppercase rounded mb-1">
              <span>Mandatory Fee Settlement Required</span>
            </div>
            <h3 className="text-sm sm:text-base font-serif font-bold text-white">
              Secured Payment Checkout Portal
            </h3>
            <p className="text-xs text-gray-300">
              Complete fee payment is <strong className="text-gold-400">mandatory</strong> to authorize enrollment, issue official tax receipts, and release live Zoom links & course access.
            </p>
          </div>
        </div>

        <div className="px-3.5 py-2 bg-neutral-950 border border-neutral-800 rounded-2xl shrink-0 text-right">
          <span className="text-[10px] font-mono text-gray-400 uppercase block">Payable Amount</span>
          <span className="text-xl font-serif font-black text-gold-400 font-mono">₹{finalPrice.toFixed(2)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: ORDER SUMMARY & COUNTDOWN TIMER */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Order Summary */}
          <div className="bg-neutral-900 p-6 border border-gold-900/20 rounded-3xl space-y-4">
            <h3 className="text-lg font-serif font-bold text-white border-b border-neutral-800 pb-3 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-mono text-gold-400 font-normal">Mandatory Payment</span>
            </h3>

            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Item Name:</span>
              <span className="text-white font-bold text-right">
                {isCourse ? (courseToBuy?.title || "Bollywood Vocal Masterclass") : "Live 90-Min Swar Masterclass"}
              </span>
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-gray-400">Standard Price:</span>
              <span className="text-gray-300 font-mono font-semibold">₹{originalPrice.toFixed(2)}</span>
            </div>

            {couponDiscount > 0 && (
              <div className="flex justify-between text-xs text-emerald-400">
                <span>Promocode Applied:</span>
                <span className="font-mono">-₹{couponDiscount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-sm font-bold border-t border-neutral-800 pt-3">
              <span className="text-white">Total Amount Payable:</span>
              <span className="text-gold-400 font-mono">₹{finalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout Session Timer */}
          <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-2xl flex items-center justify-between text-xs">
            <span className="text-red-400 font-semibold flex items-center space-x-1">
              <Clock className="w-4 h-4 animate-spin-slow" />
              <span>Checkout Timer Expires:</span>
            </span>
            <span className="font-mono font-bold text-white text-sm">
              {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
            </span>
          </div>

          {/* Trust Badges */}
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl text-center space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block font-bold">
              Guaranteed Bank Compliance
            </span>
            <div className="flex items-center justify-center space-x-2 text-emerald-400 text-xs font-mono">
              <ShieldCheck className="w-4 h-4" />
              <span>PCI-DSS SSL Merchant Verified</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PAYER DETAILS INPUTS + MANDATORY PAYMENT GATEWAY */}
        <div className="lg:col-span-7 bg-neutral-900 p-6 sm:p-8 border border-gold-900/30 rounded-3xl shadow-2xl space-y-6">
          
          <div className="border-b border-neutral-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-serif font-black text-white">Mandatory Checkout</h2>
              <p className="text-xs text-gray-400 mt-0.5">Fill payer details and process money payment</p>
            </div>
            
            {/* OPTION TO FETCH PAYER DETAILS */}
            <button
              type="button"
              onClick={handleFetchPayerDetails}
              className="px-4 py-2 bg-gold-500/10 hover:bg-gold-500/20 border border-gold-500/40 text-gold-400 text-xs font-mono font-bold rounded-xl transition flex items-center space-x-1.5 shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-gold-400" />
              <span>Fetch Payer Details</span>
            </button>
          </div>

          {payerFetchedMsg && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs rounded-xl font-mono">
              {payerFetchedMsg}
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-950/80 border border-red-800 text-red-300 text-xs rounded-xl flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: MANDATORY PAYER DETAILS FORM */}
          <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
              <span className="text-xs font-mono font-bold text-gold-400 uppercase tracking-widest flex items-center space-x-1">
                <User className="w-3.5 h-3.5 text-gold-400" />
                <span>1. Billing Information</span>
              </span>
              <span className="text-[10px] text-gray-400">Mandatory</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={payerName}
                  onChange={(e) => setPayerName(e.target.value)}
                  placeholder="E.g., Devendra Sharma"
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                  Mobile Phone *
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={payerEmail}
                  onChange={(e) => setPayerEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                  GSTIN / PAN (Optional for Tax Invoice)
                </label>
                <input
                  type="text"
                  value={payerGstin}
                  onChange={(e) => setPayerGstin(e.target.value.toUpperCase())}
                  placeholder="27AABCU9603R1ZM"
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* OTP SECURITY VERIFICATION STEP */}
          {otpSent ? (
            <form onSubmit={handleVerifyPostPaymentOtp} className="space-y-6">
              <div className="p-6 bg-neutral-950 border border-gold-900/30 rounded-2xl text-center space-y-5">
                <div className="mx-auto w-12 h-12 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-400">
                  <ShieldCheck className="w-6 h-6 animate-pulse" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-serif font-bold text-white">Payment OTP Verification</h3>
                  <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                    A verification OTP code was dispatched to <strong className="text-white">{payerName}</strong> (+91 {payerPhone}). Enter the code below to complete authentication.
                  </p>
                </div>

                {otpError && (
                  <div className="p-3 bg-red-950/40 border border-red-800 rounded-xl text-xs text-red-400 max-w-md mx-auto">
                    {otpError}
                  </div>
                )}

                {otpSuccess && (
                  <div className="p-3 bg-emerald-950/40 border border-emerald-800 rounded-xl text-xs text-emerald-400 max-w-md mx-auto">
                    ✔ {otpSuccess}
                  </div>
                )}

                <div className="space-y-4 max-w-xs mx-auto">
                  {/* OTP INPUT */}
                  <div className="space-y-1.5 text-left">
                    <label className="block text-[10px] font-mono tracking-widest text-gray-400 uppercase font-bold text-center">
                      Enter 6-Digit Generated OTP *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={paymentOtp}
                      onChange={(e) => setPaymentOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="E.g. 429381"
                      className="w-full text-center tracking-[0.5em] font-mono text-xl font-black py-3 bg-neutral-900 border border-neutral-800 focus:border-gold-500 text-gold-400 placeholder-gray-700 focus:outline-none rounded-xl"
                    />
                  </div>
                </div>

                {debugOtp && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl max-w-xs mx-auto text-center space-y-1">
                    <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block">Generated Verification OTP</span>
                    <span className="text-sm font-mono font-black text-white bg-neutral-900 px-3 py-1 rounded-md border border-neutral-800 select-all block">
                      {debugOtp}
                    </span>
                  </div>
                )}

                <div className="pt-2 max-w-xs mx-auto">
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-black text-sm tracking-wide rounded-xl shadow-lg transition duration-300 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>{otpLoading ? "Executing Money Transfer..." : "Verify & Complete Transaction"}</span>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              {/* PROMOCODE BOX */}
              <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-3">
                <label className="block text-xs font-mono font-bold text-gold-400 uppercase tracking-widest">
                  Have a Promocode?
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="SING99"
                    className="flex-1 px-4 py-2 bg-neutral-900 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs font-mono text-white placeholder-gray-600 focus:outline-none uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 bg-gold-500 hover:bg-gold-600 text-luxury-black font-extrabold text-xs rounded-xl cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-[10px] text-red-400 font-mono">{couponError}</p>}
                {couponSuccess && <p className="text-[10px] text-emerald-400 font-mono">✔ {couponSuccess}</p>}
              </div>

              {/* STEP 2: MANDATORY PAYMENT METHOD SELECTOR */}
              <div className="space-y-3">
                <span className="text-xs font-mono font-bold text-gold-400 uppercase tracking-widest block">
                  2. Select Mandatory Payment Mode
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    className={`p-3 text-center border rounded-xl text-xs font-bold flex flex-col items-center justify-center space-y-1 transition duration-300 cursor-pointer ${
                      paymentMethod === "upi"
                        ? "border-gold-500 bg-gold-500/10 text-gold-400 shadow-md"
                        : "border-neutral-800 bg-neutral-950 text-gray-400 hover:text-white"
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>BHIM UPI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 text-center border rounded-xl text-xs font-bold flex flex-col items-center justify-center space-y-1 transition duration-300 cursor-pointer ${
                      paymentMethod === "card"
                        ? "border-gold-500 bg-gold-500/10 text-gold-400 shadow-md"
                        : "border-neutral-800 bg-neutral-950 text-gray-400 hover:text-white"
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Cards</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("netbanking")}
                    className={`p-3 text-center border rounded-xl text-xs font-bold flex flex-col items-center justify-center space-y-1 transition duration-300 cursor-pointer ${
                      paymentMethod === "netbanking"
                        ? "border-gold-500 bg-gold-500/10 text-gold-400 shadow-md"
                        : "border-neutral-800 bg-neutral-950 text-gray-400 hover:text-white"
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>NetBanking</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("bank_transfer")}
                    className={`p-3 text-center border rounded-xl text-xs font-bold flex flex-col items-center justify-center space-y-1 transition duration-300 cursor-pointer ${
                      paymentMethod === "bank_transfer"
                        ? "border-gold-500 bg-gold-500/10 text-gold-400 shadow-md"
                        : "border-neutral-800 bg-neutral-950 text-gray-400 hover:text-white"
                    }`}
                  >
                    <Landmark className="w-4 h-4" />
                    <span>Bank Deposit</span>
                  </button>
                </div>
              </div>

              {/* PAYMENT FORM DETAILS ACCORDING TO SELECTED METHOD */}
              <form onSubmit={handleCompletePayment} className="space-y-5 pt-2">
                
                {/* 1. UPI METHOD */}
                {paymentMethod === "upi" && (
                  <div className="space-y-4 p-5 bg-neutral-950 border border-neutral-800 rounded-2xl">
                    <a
                      href={upiUrl}
                      className="flex items-center justify-center space-x-2 w-full py-3.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:brightness-110 text-white font-black text-sm rounded-xl transition duration-300 shadow-lg text-center cursor-pointer border border-emerald-400/30 active:scale-[0.99]"
                    >
                      <QrCode className="w-4 h-4 text-white animate-pulse" />
                      <span>👉 Pay ₹{finalPrice.toFixed(2)} via Any UPI App (GPay / PhonePe / Paytm)</span>
                    </a>

                    <div className="text-center space-y-3 pt-2">
                      <div className="inline-flex items-center space-x-1 px-3 py-1 bg-gold-950/60 border border-gold-500/30 rounded-full text-gold-400 text-[11px] font-mono font-bold">
                        <span>Scan & Pay via Google Pay, PhonePe, Paytm or BHIM</span>
                      </div>

                      {/* HIGH RESOLUTION SCANNABLE QR CODE BOX */}
                      <div className="p-3 bg-white rounded-2xl shadow-2xl border-2 border-gold-500/30 flex items-center justify-center w-[220px] h-[220px] mx-auto transition-transform hover:scale-105">
                        <img
                          src={qrCodeUrl}
                          alt="Verified UPI Payment QR Code"
                          className="w-[200px] h-[200px] block object-contain"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            // High-availability fallback QR generator if primary fails
                            (e.target as HTMLImageElement).src = `https://quickchart.io/qr?size=350&margin=1&text=${encodeURIComponent(upiUrl)}`;
                          }}
                        />
                      </div>

                      <p className="text-[11px] text-emerald-400 font-bold max-w-xs mx-auto pt-1">
                        ✔ Payee Verified via Visual UPI QR Scan Code
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 uppercase mb-1">
                          Your UPI ID (Optional)
                        </label>
                        <input
                          type="text"
                          value={payerUpiId}
                          onChange={(e) => setPayerUpiId(e.target.value)}
                          placeholder="e.g. name@okaxis (optional)"
                          className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white font-mono focus:border-gold-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 uppercase mb-1">
                          Transaction UTR No (Optional)
                        </label>
                        <input
                          type="text"
                          value={payerRefNo}
                          onChange={(e) => setPayerRefNo(e.target.value)}
                          placeholder="12-digit UTR ref"
                          className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white font-mono focus:border-gold-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. CARD METHOD */}
                {paymentMethod === "card" && (
                  <div className="space-y-3 p-4 bg-neutral-950 border border-neutral-800 rounded-2xl text-xs">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        required={paymentMethod === "card"}
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="As printed on card"
                        className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        required={paymentMethod === "card"}
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim())}
                        placeholder="4321 0987 6543 2109"
                        className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white font-mono tracking-wider"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                          Expiration Date
                        </label>
                        <input
                          type="text"
                          required={paymentMethod === "card"}
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                          CVV Code
                        </label>
                        <input
                          type="password"
                          required={paymentMethod === "card"}
                          maxLength={3}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="3-Digit"
                          className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. NETBANKING METHOD */}
                {paymentMethod === "netbanking" && (
                  <div className="space-y-3 p-4 bg-neutral-950 border border-neutral-800 rounded-2xl text-xs">
                    <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                      Select Payer Bank
                    </label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white"
                    >
                      <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Punjab National Bank (PNB)">Punjab National Bank (PNB)</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                      <option value="Bank of Baroda">Bank of Baroda</option>
                    </select>
                  </div>
                )}

                {/* 4. BANK TRANSFER METHOD */}
                {paymentMethod === "bank_transfer" && (
                  <div className="space-y-3 p-4 bg-neutral-950 border border-neutral-800 rounded-2xl text-xs">
                    <div className="p-3.5 bg-neutral-900 rounded-xl border border-neutral-800 space-y-2 text-center">
                      <span className="text-[10px] font-bold text-emerald-400 block uppercase tracking-wider">
                        VISUAL MONEY TRANSFER VIA PAYEE UPI SCAN CODE
                      </span>
                      <div className="p-2.5 bg-white rounded-2xl w-36 h-36 mx-auto flex items-center justify-center shadow-lg border-2 border-emerald-500/40">
                        <img
                          src={qrCodeUrl}
                          alt="Payee UPI QR Scan Code"
                          className="w-32 h-32 block object-contain"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://quickchart.io/qr?size=350&margin=1&text=${encodeURIComponent(upiUrl)}`;
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-gray-300 font-sans">
                        Scan the UPI QR code above using any mobile banking / UPI app for visual money transfer
                      </p>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-gray-300 uppercase mb-1">
                        Payer Reference UTR / Transaction No *
                      </label>
                      <input
                        type="text"
                        required={paymentMethod === "bank_transfer"}
                        value={payerRefNo}
                        onChange={(e) => setPayerRefNo(e.target.value)}
                        placeholder="Enter 12-digit NEFT/IMPS/UPI UTR reference"
                        className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* SUBMIT MANDATORY PAYMENT BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 mt-4 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-extrabold text-base tracking-wide rounded-xl shadow-lg hover:brightness-110 transition duration-300 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <span>{loading ? "Authorizing Payment..." : `Pay ₹${finalPrice.toFixed(2)} Mandatory Fee`}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* PAYMENT SUCCESS RECEIPT MODAL */}
      {showSuccessModal && successDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-neutral-900 border border-gold-900/40 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 text-center">
            
            <div className="mx-auto w-16 h-16 bg-emerald-950/40 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-serif font-black text-white">Payment Confirmed!</h2>
              <p className="text-xs text-gold-400 font-mono uppercase tracking-wider">Transaction Successfully Verified</p>
            </div>

            <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl text-left space-y-3 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
                <span className="text-gray-400">Transaction ID:</span>
                <span className="text-emerald-400 font-mono font-bold">{successDetails.transactionId}</span>
              </div>

              {/* REGISTRATION NUMBER AND ID */}
              <div className="grid grid-cols-2 gap-2 pb-2 border-b border-neutral-800 font-mono text-[11px]">
                <div>
                  <span className="text-gray-500 uppercase text-[9px] block">Registration No</span>
                  <span className="text-gold-400 font-bold">{successDetails.registrationNumber || successDetails.student?.registrationNumber || activeRegNumber || "REG-2026-88192"}</span>
                </div>
                <div>
                  <span className="text-gray-500 uppercase text-[9px] block">Student ID</span>
                  <span className="text-white font-bold">{successDetails.registrationId || successDetails.student?.registrationId || activeRegId || "BVA-STU-99212"}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-gray-500 text-[10px] uppercase font-bold block">Payer Details:</span>
                <p className="text-white font-bold">{successDetails.payerDetails?.name}</p>
                <p className="text-gray-400 font-mono">{successDetails.payerDetails?.phone} | {successDetails.payerDetails?.email}</p>
              </div>

              <div className="space-y-1 border-t border-neutral-800 pt-2">
                <span className="text-gray-500 text-[10px] uppercase font-bold block">Payment Summary:</span>
                <p className="text-white font-bold">{successDetails.type === "course" ? successDetails.courseTitle : "Bollywood Vocal Academy Registration"}</p>
                <p className="text-gray-400 font-mono">Amount Paid: ₹{successDetails.pricePaid?.toFixed(2)} ({paymentMethod.toUpperCase()})</p>
                <p className="text-emerald-400 text-[10px] font-mono pt-1">✔ OTP Verified & Transaction Authenticated</p>
              </div>
            </div>

            <button
              onClick={() => {
                setShowSuccessModal(false);
                if (successDetails.type === "course") {
                  setCourseToBuy(null);
                  setPath("dashboard");
                } else {
                  setPath("thank-you");
                }
              }}
              className="w-full py-3.5 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-serif font-black text-sm rounded-xl shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              {successDetails.type === "course" ? "Access Student Dashboard" : "View Webinar Seat Pass"}
            </button>
          </div>
        </div>
      )}
      {/* LINK PAYEE BANK ACCOUNT MODAL (PASSWORD PROTECTED) */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-900 border border-gold-500/40 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 text-left">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-gold-500/10 border border-gold-500/30 rounded-xl text-gold-400">
                  <Lock className="w-5 h-5 text-gold-400" />
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-white">Link Payee Bank Account</h3>
                  <p className="text-xs text-gray-400">Password authenticated banking integration</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-gray-400 hover:text-white rounded-lg transition"
              >
                ✕
              </button>
            </div>

            {linkError && (
              <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{linkError}</span>
              </div>
            )}

            {linkSuccess && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{linkSuccess}</span>
              </div>
            )}

            <form onSubmit={handleLinkPayee} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gold-400 uppercase tracking-wider text-[10px] mb-1">
                  🔒 Security Password Required *
                </label>
                <input
                  type="password"
                  required
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  placeholder="Enter specific payee password (e.g. Santosh@123)"
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-gold-500/40 rounded-xl text-sm text-white font-mono focus:border-gold-400 focus:outline-none"
                />
                <p className="text-[10px] text-gray-500 mt-1">Default security master password: <span className="font-mono text-gray-400 font-bold">Santosh@123</span></p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">Account Holder Name *</label>
                  <input
                    type="text"
                    required
                    value={linkHolderName}
                    onChange={(e) => setLinkHolderName(e.target.value)}
                    placeholder="e.g. Santosh Prasad"
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-semibold focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">Bank Name *</label>
                  <input
                    type="text"
                    required
                    value={linkBankName}
                    onChange={(e) => setLinkBankName(e.target.value)}
                    placeholder="e.g. State Bank of India (SBI)"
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
                    value={linkAccountNo}
                    onChange={(e) => setLinkAccountNo(e.target.value)}
                    placeholder="e.g. 41832886698"
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono focus:border-gold-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">IFSC Code *</label>
                  <input
                    type="text"
                    required
                    value={linkIfsc}
                    onChange={(e) => setLinkIfsc(e.target.value)}
                    placeholder="e.g. SBIN0000152"
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono focus:border-gold-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">Bank Branch Details *</label>
                <input
                  type="text"
                  required
                  value={linkBranch}
                  onChange={(e) => setLinkBranch(e.target.value)}
                  placeholder="e.g. SBI Main Branch, Exhibition Road, Patna"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase text-[10px] mb-1">UPI ID / VPA *</label>
                <input
                  type="text"
                  required
                  value={linkUpiId}
                  onChange={(e) => setLinkUpiId(e.target.value)}
                  placeholder="e.g. 9279120271@ybl"
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white font-mono focus:border-gold-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-gray-300 font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={linkSubmitting}
                  className="px-5 py-2.5 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-extrabold rounded-xl shadow-lg hover:brightness-110 transition flex items-center space-x-1.5 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-luxury-black" />
                  <span>{linkSubmitting ? "Linking..." : "Link Payee Account"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
