export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  age: string;
  gender: string;
  createdAt: string;
  enrolledCourses: string[]; // Course IDs
  hasWebinarAccess: boolean;
  webinarPasscode?: string;
  webinarJoinUrl?: string;
  webinarMeetingId?: string;
  registrationId?: string;
  registrationNumber?: string;
  progress: Record<string, number>; // courseId -> percentage
  practiceLogs?: Array<{ date: string; minutes: number; notes?: string }>;
}

export interface Course {
  id: string;
  title: string;
  trainer: string;
  duration: string;
  price: number;
  lessons: string[];
  vocalRange?: string;
}

export interface Coupon {
  code: string;
  discount: number;
  type: "percentage" | "fixed";
  active: boolean;
}

export interface Broadcast {
  id: string;
  type: "email" | "whatsapp";
  target: "all" | "webinar" | "premium";
  subject?: string;
  message: string;
  sentAt: string;
  successCount: number;
}

export interface CommLog {
  id: string;
  timestamp: string;
  type: "email" | "whatsapp";
  to: string;
  subject?: string;
  message: string;
  status: "sent" | "failed";
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: "Vocal Tips" | "Raga Mastery" | "Bollywood Secrets" | "Behind the Scenes";
  date: string;
  author: string;
  readTime: string;
  image?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  text: string;
  rating: number;
  courseCompleted: string;
  avatarUrl?: string;
}
