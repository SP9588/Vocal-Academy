import React, { useState } from "react";
import Navigation from "./components/Navigation";
import HomeView from "./components/HomeView";
import AboutView from "./components/AboutView";
import TrainerView from "./components/TrainerView";
import WebinarDetailsView from "./components/WebinarDetailsView";
import CurriculumView from "./components/CurriculumView";
import RegisterView from "./components/RegisterView";
import PaymentView from "./components/PaymentView";
import DashboardView from "./components/DashboardView";
import AdminView from "./components/AdminView";
import OtherViews from "./components/OtherViews";
import Footer from "./components/Footer";
import { Music, Phone, Mail, Award, CheckCircle2 } from "lucide-react";
import { useDocumentMetadata } from "./hooks/useDocumentMetadata";

export default function App() {
  const [path, setPath] = useState<string>("home");

  // Dynamically update page metadata for SEO
  useDocumentMetadata(path);

  // Authentication & purchase states
  const [student, setStudent] = useState<any>(null);
  const [admin, setAdmin] = useState<any>(null);
  const [registrationData, setRegistrationData] = useState<any>(null);
  const [courseToBuy, setCourseToBuy] = useState<any>(null);
  const [confirmedDetails, setConfirmedDetails] = useState<any>(null);

  const handleLogout = () => {
    setStudent(null);
    setAdmin(null);
    setPath("home");
  };

  // Helper scroll-to-top on route changes
  const setPathWithScroll = (newPath: string) => {
    setPath(newPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-luxury-black text-white flex flex-col font-sans selection:bg-gold-500 selection:text-luxury-black">
      {/* Dynamic Header Navbar */}
      <Navigation 
        currentPath={path} 
        setPath={setPathWithScroll} 
        student={student} 
        setStudent={setStudent}
        admin={admin} 
        setAdmin={setAdmin} 
      />

      {/* Main Page Body Container */}
      <main className="flex-grow pt-20 pb-16 lg:pb-0">
        {path === "home" && (
          <HomeView 
            setPath={setPathWithScroll} 
            setCourseToBuy={setCourseToBuy} 
          />
        )}
        {path === "about" && (
          <AboutView setPath={setPathWithScroll} />
        )}
        {path === "trainer" && (
          <TrainerView setPath={setPathWithScroll} />
        )}
        {path === "webinar-details" && (
          <WebinarDetailsView setPath={setPathWithScroll} />
        )}
        {path === "curriculum" && (
          <CurriculumView 
            setPath={setPathWithScroll} 
            setCourseToBuy={setCourseToBuy} 
          />
        )}
        {path === "register" && (
          <RegisterView 
            setPath={setPathWithScroll} 
            registrationData={registrationData}
            setRegistrationData={setRegistrationData}
          />
        )}
        {path === "payment" && (
          <PaymentView 
            setPath={setPathWithScroll} 
            registrationData={registrationData}
            courseToBuy={courseToBuy}
            setCourseToBuy={setCourseToBuy}
            setConfirmedDetails={setConfirmedDetails}
            student={student}
            setStudent={setStudent}
          />
        )}
        {path === "dashboard" && (
          <DashboardView 
            setPath={setPathWithScroll} 
            student={student}
            setStudent={setStudent}
          />
        )}
        {path === "admin" && (
          <AdminView 
            setPath={setPathWithScroll} 
            admin={admin}
            setAdmin={setAdmin}
          />
        )}
        
        {/* OTHER SECONDARY PAGES ROUTER */}
        {[
          "login", "faq", "contact", "blog", 
          "privacy", "terms", "refund", "thank-you", "disclaimer"
        ].includes(path) && (
          <OtherViews 
            viewType={path as any} 
            setPath={setPathWithScroll}
            student={student}
            setStudent={setStudent}
            admin={admin}
            setAdmin={setAdmin}
            confirmedDetails={confirmedDetails}
            setCourseToBuy={setCourseToBuy}
          />
        )}
      </main>

      {/* Premium Dark Gilded Footer with Newsletter Signup */}
      <Footer setPathWithScroll={setPathWithScroll} />
    </div>
  );
}
