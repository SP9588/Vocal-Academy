import { Testimonial, Blog } from "./types";

export const testimonials: Testimonial[] = [
  {
    id: "test_1",
    name: "Aman Deshmukh",
    role: "Aspiring Playback Singer",
    location: "Pune, India",
    text: "Santosh Sir's techniques on breath control completely changed my high-note performance. I used to strain my voice, but now I sing with ease and clarity. The ₹9 introductory session was the best decision I've ever made!",
    rating: 5,
    courseCompleted: "Mastering Bollywood Playback Singing",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
  },
  {
    id: "test_2",
    name: "Ritu Sengupta",
    role: "Sufi & Semi-Classical Enthusiast",
    location: "Kolkata, India",
    text: "The focus on Harkat and Expression in this academy is unparalleled. Bollywood singing isn't just about pitch; it is about feeling. Santosh Mahant teaches you how to touch the listener's soul. Absolutely incredible!",
    rating: 5,
    courseCompleted: "Vocal Expression & Voice Modulation",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
  },
  {
    id: "test_3",
    name: "Vikram Malhotra",
    role: "Band Vocalist",
    location: "London, UK",
    text: "Even as an English Pop singer, the voice culture drills Santosh teaches are fully applicable. My chest-to-head register transition is now seamless. Truly a world-class vocal coach with amazing patience.",
    rating: 5,
    courseCompleted: "Breath Control & Voice Culture Foundation",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
  },
  {
    id: "test_4",
    name: "Sneha Reddy",
    role: "Music Student",
    location: "Hyderabad, India",
    text: "The live interactive sessions and real-time feedback during the webinar were superb. Having Santosh Sir listen to me live and correct my scale immediately was a priceless experience. Highly recommend to everyone!",
    rating: 5,
    courseCompleted: "Introductory Live Webinar Session",
    avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150"
  }
];

export const blogs: Blog[] = [
  {
    id: "blog_1",
    title: "5 Breath Control Exercises Used by Legendary Playback Singers",
    excerpt: "Discover the exact diaphragmatic breathing exercises used by legends like Lata Mangeshkar and Arijit Singh to sustain long notes effortlessly.",
    content: `When we listen to legends like Kishore Kumar, Lata Mangeshkar, or Arijit Singh, one thing stands out: their breathtaking ability to sustain notes for several seconds without any audible gasp or vocal strain. 

The secret lies in diaphragmatic breathing rather than clavicular (shallow chest) breathing. Here are 3 key exercises you can practice daily:

1. **The 'Sssss' Hiss Exercise**: Inhale deeply for 4 seconds expanding your abdomen (not your shoulders). Hold for 4 seconds, then exhale in a slow, controlled hiss 'Sssss' for 16+ seconds. Keep the volume and pressure of the hiss completely uniform.
2. **Kapaalbhaati Warmup**: A mild yogic breathing exercise that strengthens your abdominal muscles, which in turn support your vocal cord pressure.
3. **The Lip Bubble / Trill**: Breathe in and blow air through your relaxed lips, making a 'brrrr' motorboat sound. Slide your pitch from low to high and back down. This balances airflow and vocal fold vibration.

For personalized feedback on your breath support, book our live ₹9 webinar today where Coach Santosh Mahant will critique your posture in real time!`,
    category: "Vocal Tips",
    date: "July 18, 2026",
    author: "Santosh Mahant",
    readTime: "4 min read"
  },
  {
    id: "blog_2",
    title: "Demystifying Harkat, Murki, and Meend in Bollywood Music",
    excerpt: "What makes Hindi playbacks feel so emotional? Learn how micro-tones and fast vocal ornamentations create the authentic Bollywood touch.",
    content: `A simple linear note can sound dry. In Indian classical and Bollywood music, we use ornamentations called **Harkat**, **Murki**, and **Meend** to add color, romance, and grief to a melody.

- **Meend (Glissando)**: Connecting two notes with a smooth, continuous slide, rather than jumping abruptly. This is critical for emotional ghazals or romantic Bollywood ballads.
- **Murki**: A very fast, short, and crisp cluster of 3 or 4 notes sung in a single split-second. It requires extreme vocal agility.
- **Harkat**: Rapid, fluid movements of notes that embellish a musical line, often seen in Sufi or heavy Bollywood semi-classical tracks.

*How to build agility for Harkats:*
- Practice Alankars at doubling speeds (Arohana/Avarohana).
- Sing in 'Akaar' (using only the 'Aa' vowel sound) to separate vocal coordination from diction.
- Practice daily with a tanpura at low speeds before speeding up.`,
    category: "Raga Mastery",
    date: "July 15, 2026",
    author: "Santosh Mahant",
    readTime: "5 min read"
  },
  {
    id: "blog_3",
    title: "Microphone Technique: Singing Live vs. Studio Recording",
    excerpt: "Singing into a microphone is an art in itself. Learn proximity effect, angle modulation, and how to control your vocal dynamics.",
    content: `Many brilliant room singers fail to deliver when they stand in front of a studio condenser microphone or perform on a loud stage. Why? Proximity control.

1. **The Proximity Effect**: The closer you get to a directional microphone, the more the bass response increases. Use this to your advantage! Get close (2-3 inches) for soft, intimate verses, and back away (6-12 inches) for powerful, high-volume choruses.
2. **Plosives Guard**: Words starting with 'Pa', 'Fa', or 'Ba' release a blast of air that causes low-frequency 'pops'. Tilt your head slightly off-axis (about 15 degrees) when singing these words.
3. **Stage Dynamic Mics**: Stage microphones (like Shure SM58) are less sensitive than studio condenser microphones. You must keep them closer to your mouth and maintain a steady grip. Avoid covering the mic grille with your hand, as it ruins the polar pattern and causes instant feedback howling.`,
    category: "Bollywood Secrets",
    date: "July 10, 2026",
    author: "Santosh Mahant",
    readTime: "6 min read"
  }
];

export const faqs = [
  {
    q: "Who is this academy for?",
    a: "Our academy is designed for anyone aged 8 to 80 who loves singing! Whether you are a absolute beginner singing in the shower, an intermediate seeking playback agility, or an advanced singer wanting to master stage performance and voice modulation, Santosh Mahant provides tailored instruction."
  },
  {
    q: "Why is the introductory webinar only ₹9?",
    a: "We believe professional, high-quality music education should be accessible to everyone in India. This ₹9 fee is just to ensure commitment from students who register, so we don't waste seats. It covers a full 90-minute live interactive session, a live singing assessment opportunity, and Q&A with Santosh Sir."
  },
  {
    q: "What do I need for the Live Zoom webinar?",
    a: "You only need a smartphone, tablet, or laptop with the Zoom app installed, a stable internet connection, and a quiet room where you can sing out loud! Headphones with a built-in microphone are highly recommended for the best audio feedback."
  },
  {
    q: "Will I get recordings if I miss the live session?",
    a: "Yes! Registered participants can log in to their Student Dashboard immediately after the webinar to access full recordings, practice PDFs, and karaoke files."
  },
  {
    q: "Are certificates provided?",
    a: "Absolutely. Students who complete our premium courses or attend our foundational webinars receive verified digital certificates signed by Coach Santosh Mahant, which can be viewed, shared, and downloaded in high resolution."
  },
  {
    q: "What payment modes are accepted?",
    a: "We support all major Indian and international payment systems, including UPI (GPay, PhonePe, Paytm, BHIM), Net Banking, and Credit/Debit Cards (Visa, Mastercard, RuPay)."
  }
];

export const curriculumModules = [
  {
    phase: "Phase 1: Foundation (Weeks 1-4)",
    title: "Voice Culture & Pitching",
    topics: [
      "Diaphragmatic Breathing & Posture",
      "Vocal Range Expansion",
      "Sargam Practice & Shruthi Alignment",
      "Identifying Chest, Head, and Mixed Voices"
    ]
  },
  {
    phase: "Phase 2: Agility (Weeks 5-8)",
    title: "Indian Ornaments & Flexibility",
    topics: [
      "Agility drills via fast Alankars",
      "Understanding Meend (vocal slides)",
      "Introduction to Murkis and fast Harkats",
      "Sanskrit/Hindi Pronunciation & Diction Coaching"
    ]
  },
  {
    phase: "Phase 3: Artistry (Weeks 9-12)",
    title: "Playback Performance & Expression",
    topics: [
      "Proximity effect and microphone posture",
      "Vocal Expression (Bhaav) in romantic, sad, and sufi genres",
      "Singing with dynamic backing tracks / Karaoke",
      "Overcoming stage fright and live coaching feedback"
    ]
  }
];

export const downloads = [
  {
    id: "dl_1",
    title: "Ultimate Indian Classical Vocal Warmups",
    description: "PDF booklet containing 15 Alankars and daily breathing drills to expand your vocal range.",
    fileType: "PDF Guide",
    fileSize: "2.4 MB"
  },
  {
    id: "dl_2",
    title: "Tanpura Practice Scale Drone (C# / D# / G)",
    description: "High-quality, looping Tanpura MP3 files for daily riyaaz without external instruments.",
    fileType: "MP3 Loop pack",
    fileSize: "18.5 MB"
  },
  {
    id: "dl_3",
    title: "Bollywood Vocal Expressions Cheat Sheet",
    description: "Visual infographic detailing mic distance, mouth shapes, and facial expressions for different emotions.",
    fileType: "PDF Chart",
    fileSize: "4.1 MB"
  }
];
