import { useEffect } from "react";

export interface MetadataOptions {
  title?: string;
  description?: string;
}

const DEFAULT_METADATA: Record<string, MetadataOptions> = {
  home: {
    title: "Bollywood Vocal Academy | Learn Singing from Coach Santosh Mahant",
    description: "Master the art of Bollywood singing, Swar masterclass, and playback vocal modulations under the guidance of expert Coach Santosh Mahant.",
  },
  about: {
    title: "About Us | Bollywood Vocal Academy",
    description: "Discover our philosophy of voice culture, contemporary Swar scaling, and our journey in training thousands of playback singers across India.",
  },
  trainer: {
    title: "Coach Santosh Mahant | Expert Vocalist & Vocal Coach",
    description: "Meet Coach Santosh Mahant, founder of Bollywood Vocal Academy. Expert vocal coach with decades of experience in film playback training and voice modulation.",
  },
  "webinar-details": {
    title: "Live Swar Masterclass (₹9) | Bollywood Vocal Academy",
    description: "Join Coach Santosh Mahant in a live Swar Masterclass for just ₹9! Discover professional vocal techniques, breathing posture, and studio riyaaz secrets.",
  },
  curriculum: {
    title: "Vocal Modulations & Playback Bootcamp Curriculum | Bollywood Vocal Academy",
    description: "Explore our academic programs: Vocal Modulations (₹999) and Playback Bootcamp (₹2,999). Step-by-step curriculum for swar, sargam, raga, and studio recording.",
  },
  register: {
    title: "Enroll Now | Bollywood Vocal Academy Registration",
    description: "Register for the live Masterclass or Premium Playback Bootcamps. Start your professional singing training and Swar mastery journey today.",
  },
  payment: {
    title: "Secured Checkout | Bollywood Vocal Academy",
    description: "Complete your registration securely via PCI-DSS SSL Razorpay. Premium voice-culture courses, lifetime access, and trainer assistance.",
  },
  dashboard: {
    title: "Student Dashboard | Bollywood Vocal Academy",
    description: "Access your enrolled courses, Swar training progress, live Zoom links, and study materials inside the Student Portal.",
  },
  admin: {
    title: "Guru Administration Portal | Bollywood Vocal Academy",
    description: "Academy administration, student database management, broadcast communications, and academic logs overview.",
  },
  login: {
    title: "Student & Guru Login | Bollywood Vocal Academy",
    description: "Sign in to your student dashboard or administrator account to manage your lessons, swar progress, or classes.",
  },
  faq: {
    title: "Frequently Asked Questions (FAQs) | Bollywood Vocal Academy",
    description: "Got questions about masterclasses, zoom schedules, fees, or voice-culture techniques? Find all the answers in our Academy Help Desk.",
  },
  contact: {
    title: "Helpline Support Desk | Bollywood Vocal Academy",
    description: "Need help? Contact our Support Desk. Get in touch with Bollywood Vocal Academy for academic queries, enrollment help, or technical issues.",
  },
  blog: {
    title: "The Riyaaz Chronicles - Vocal Blog | Bollywood Vocal Academy",
    description: "Read expert vocal tips, Swar training secrets, Raga mastery, and Bollywood studio recording chronicles from Coach Santosh Mahant.",
  },
  privacy: {
    title: "Privacy & Data Policy | Bollywood Vocal Academy",
    description: "Read how Bollywood Vocal Academy securely manages, stores, and protects student information and payment logs.",
  },
  terms: {
    title: "Academy Terms & Conditions | Bollywood Vocal Academy",
    description: "Read the terms of service, enrollment terms, course access policies, and masterclass rules of Bollywood Vocal Academy.",
  },
  refund: {
    title: "Fees Refund & Cancellation Guide | Bollywood Vocal Academy",
    description: "Learn about our class cancellation, masterclass rescheduling, and premium course fees refund guarantees.",
  },
  "thank-you": {
    title: "Thank You for Enrolling! | Bollywood Vocal Academy",
    description: "Congratulations! Your payment is confirmed. Access your live training, Zoom links, and student dashboard tutorials here.",
  },
};

export function useDocumentMetadata(path: string) {
  useEffect(() => {
    const updateMeta = (title: string, description: string) => {
      // 1. Update document title
      document.title = title;

      // 2. Update or create meta description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.setAttribute("name", "description");
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute("content", description);

      // 3. Update or create OpenGraph tags
      const ogTags = {
        "og:title": title,
        "og:description": description,
        "og:type": "website",
        "og:site_name": "Bollywood Vocal Academy",
      };

      Object.entries(ogTags).forEach(([property, value]) => {
        let tag = document.querySelector(`meta[property="${property}"]`);
        if (!tag) {
          tag = document.createElement("meta");
          tag.setAttribute("property", property);
          document.head.appendChild(tag);
        }
        tag.setAttribute("content", value);
      });

      // 4. Update or create Twitter Card tags
      const twitterTags = {
        "twitter:card": "summary_large_image",
        "twitter:title": title,
        "twitter:description": description,
      };

      Object.entries(twitterTags).forEach(([name, value]) => {
        let tag = document.querySelector(`meta[name="${name}"]`);
        if (!tag) {
          tag = document.createElement("meta");
          tag.setAttribute("name", name);
          document.head.appendChild(tag);
        }
        tag.setAttribute("content", value);
      });

      // 5. Update or create Robots tag (index, follow)
      let robotsTag = document.querySelector('meta[name="robots"]');
      if (!robotsTag) {
        robotsTag = document.createElement("meta");
        robotsTag.setAttribute("name", "robots");
        document.head.appendChild(robotsTag);
      }
      robotsTag.setAttribute("content", "index, follow");
    };

    // Apply default metadata based on path
    const meta = DEFAULT_METADATA[path] || DEFAULT_METADATA.home;
    updateMeta(meta.title!, meta.description!);

    // Listen for dynamic overrides (e.g. from sub-components like a specific blog post)
    const handleOverride = (e: Event) => {
      const customEvent = e as CustomEvent<MetadataOptions>;
      if (customEvent.detail) {
        const customTitle = customEvent.detail.title || meta.title!;
        const customDesc = customEvent.detail.description || meta.description!;
        updateMeta(customTitle, customDesc);
      }
    };

    document.addEventListener("update-document-metadata", handleOverride);

    return () => {
      document.removeEventListener("update-document-metadata", handleOverride);
    };
  }, [path]);
}
