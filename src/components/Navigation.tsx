import React, { useState } from "react";
import { Music, Menu, X, User, ShieldCheck, LogOut, Sparkles, Home, Mic, BookOpen, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NavigationProps {
  currentPath: string;
  setPath: (path: string) => void;
  student: any;
  setStudent: (student: any) => void;
  admin: any;
  setAdmin: (admin: any) => void;
}

export default function Navigation({
  currentPath,
  setPath,
  student,
  setStudent,
  admin,
  setAdmin
}: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { label: "Home", path: "home" },
    { label: "About Santosh", path: "about" },
    { label: "Webinar", path: "webinar-details" },
    { label: "Curriculum", path: "curriculum" },
    { label: "Testimonials", path: "testimonials" },
    { label: "Blog", path: "blog" },
    { label: "FAQ", path: "faq" },
    { label: "Contact", path: "contact" }
  ];

  const handleLogout = () => {
    setStudent(null);
    setAdmin(null);
    setPath("home");
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-luxury-black/90 border-b border-gold-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div 
            onClick={() => { setPath("home"); setIsOpen(false); }}
            className="flex items-center space-x-3 cursor-pointer group"
            id="nav-logo"
          >
            <div className="p-2.5 bg-gradient-to-br from-gold-400 to-gold-600 rounded-lg text-luxury-black shadow-lg shadow-gold-500/10 group-hover:scale-105 transition-transform duration-300">
              <Music className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <span className="block font-serif text-lg tracking-wider font-bold text-white group-hover:text-gold-400 transition-colors duration-300">
                BOLLYWOOD
              </span>
              <span className="block text-xs font-mono tracking-widest text-gold-400 uppercase font-semibold">
                Vocal Academy
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center space-x-1" id="nav-desktop-links">
            {navLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => setPath(link.path)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                  currentPath === link.path
                    ? "text-gold-400 bg-gold-500/5 font-semibold"
                    : "text-gray-300 hover:text-gold-400 hover:bg-neutral-900/50"
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* User Portals / CTA Buttons */}
          <div className="hidden lg:flex items-center space-x-3" id="nav-desktop-ctas">
            {admin ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setPath("admin")}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-neutral-900 border border-gold-400/40 rounded-full text-gold-400 text-xs font-semibold hover:bg-gold-500/10 transition-all duration-300"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : student ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setPath("dashboard")}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-gold-500 to-gold-600 rounded-full text-luxury-black text-xs font-bold hover:brightness-110 shadow-lg shadow-gold-500/10 transition-all duration-300"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Dashboard ({student.name.split(" ")[0]})</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setPath("login")}
                  className="px-4 py-2 text-sm font-semibold text-gray-300 hover:text-white hover:underline transition"
                >
                  Portal Login
                </button>
                <button
                  onClick={() => setPath("register")}
                  className="relative group overflow-hidden px-5 py-2.5 rounded-full bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black font-bold text-sm tracking-wide shadow-lg shadow-gold-500/20 hover:scale-102 transition duration-300"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                  <span className="relative flex items-center justify-center space-x-1">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    <span>Book Live Seat ₹9</span>
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-gray-400 hover:text-gold-400 hover:bg-neutral-900 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-b border-gold-900/40 bg-luxury-black overflow-hidden"
            id="nav-mobile-menu"
          >
            <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <button
                  key={link.path}
                  onClick={() => { setPath(link.path); setIsOpen(false); }}
                  className={`block w-full text-left px-4 py-2.5 rounded-md text-base font-medium ${
                    currentPath === link.path
                      ? "text-gold-400 bg-gold-500/10 font-bold"
                      : "text-gray-300 hover:text-gold-400 hover:bg-neutral-900"
                  }`}
                >
                  {link.label}
                </button>
              ))}

              <div className="pt-4 pb-2 border-t border-neutral-800 px-4 flex flex-col space-y-2.5">
                {admin ? (
                  <>
                    <button
                      onClick={() => { setPath("admin"); setIsOpen(false); }}
                      className="flex items-center justify-center space-x-2 py-2.5 bg-neutral-900 border border-gold-400/30 rounded-lg text-gold-400 font-bold text-sm"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Go to Admin Panel</span>
                    </button>
                    <button
                      onClick={() => { handleLogout(); setIsOpen(false); }}
                      className="flex items-center justify-center space-x-2 py-2.5 bg-red-950/10 hover:bg-red-950/30 text-red-400 border border-red-900/30 rounded-lg font-semibold text-sm"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </>
                ) : student ? (
                  <>
                    <button
                      onClick={() => { setPath("dashboard"); setIsOpen(false); }}
                      className="flex items-center justify-center space-x-2 py-2.5 bg-gradient-to-r from-gold-500 to-gold-600 text-luxury-black rounded-lg font-bold text-sm"
                    >
                      <User className="w-4 h-4" />
                      <span>Go to Dashboard ({student.name})</span>
                    </button>
                    <button
                      onClick={() => { handleLogout(); setIsOpen(false); }}
                      className="flex items-center justify-center space-x-2 py-2.5 bg-red-950/10 text-red-400 border border-red-900/30 rounded-lg font-semibold text-sm"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => { setPath("login"); setIsOpen(false); }}
                      className="py-2 text-center font-semibold text-gray-300 hover:text-white"
                    >
                      Portal Login
                    </button>
                    <button
                      onClick={() => { setPath("register"); setIsOpen(false); }}
                      className="py-3 bg-gradient-to-r from-gold-400 to-gold-600 text-luxury-black text-center font-bold rounded-lg shadow-lg"
                    >
                      Book Live Seat ₹9
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE BOTTOM FLOATING ACTION DOCK (Visible on small screens) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-neutral-950/95 backdrop-blur-xl border-t border-gold-500/20 px-3 py-2 flex items-center justify-between text-center shadow-2xl">
        <button
          onClick={() => { setPath("home"); setIsOpen(false); }}
          className={`flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-medium transition ${
            currentPath === "home" ? "text-gold-400 font-bold" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => { setPath("curriculum"); setIsOpen(false); }}
          className={`flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-medium transition ${
            currentPath === "curriculum" ? "text-gold-400 font-bold" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span>Courses</span>
        </button>

        <button
          onClick={() => { setPath("register"); setIsOpen(false); }}
          className="flex flex-col items-center justify-center px-3 py-1.5 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600 text-luxury-black rounded-full font-black text-[11px] shadow-lg shadow-gold-500/20 active:scale-95 transition"
        >
          <div className="flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Book ₹9</span>
          </div>
        </button>

        {student ? (
          <button
            onClick={() => { setPath("dashboard"); setIsOpen(false); }}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-medium transition ${
              currentPath === "dashboard" ? "text-gold-400 font-bold" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <User className="w-5 h-5 mb-0.5 text-gold-400" />
            <span>Portal</span>
          </button>
        ) : admin ? (
          <button
            onClick={() => { setPath("admin"); setIsOpen(false); }}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-medium transition ${
              currentPath === "admin" ? "text-gold-400 font-bold" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <ShieldCheck className="w-5 h-5 mb-0.5 text-gold-400" />
            <span>Admin</span>
          </button>
        ) : (
          <button
            onClick={() => { setPath("login"); setIsOpen(false); }}
            className={`flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-medium transition ${
              currentPath === "login" ? "text-gold-400 font-bold" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <User className="w-5 h-5 mb-0.5" />
            <span>Login</span>
          </button>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-medium transition ${
            isOpen ? "text-gold-400 font-bold" : "text-gray-400 hover:text-gray-200"
          }`}
        >
          {isOpen ? <X className="w-5 h-5 mb-0.5" /> : <Menu className="w-5 h-5 mb-0.5" />}
          <span>{isOpen ? "Close" : "Menu"}</span>
        </button>
      </div>
    </nav>
  );
}
