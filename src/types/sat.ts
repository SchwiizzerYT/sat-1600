export type UserRole = "ADMIN" | "STUDENT";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  targetLevel?: string;
  xp: number;
  streak: number;
  isOnline?: boolean;
  currentTarget?: string | null;
}

export interface LessonSlide {
  title: string;
  content: string;
  formula?: string;
  tip?: string;
}

export interface QuestionItem {
  id: string;
  lessonId: string | null;
  section: "MATH" | "READING";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  passage: string | null;
  prompt: string;
  optionsJson: string;
  correctIdx: number;
  explanation: string;
}

export interface LessonItem {
  id: string;
  title: string;
  section: "MATH" | "READING";
  description: string;
  order: number;
  slidesJson: string;
  questions: QuestionItem[];
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  authType: "PASSWORD" | "GOOGLE_OAUTH" | "GMAIL_OTP";
  targetLevel: string;
  xp: number;
  streak: number;
  isOnline: boolean;
  lastLoginAt: string | null;
  lastLogoutAt: string | null;
  lastActiveAt: string | null;
  currentTarget: string | null;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  activeToday: number;
  totalQuestions: number;
  answersToday: number;
}

export interface ActivityLogRow {
  id: string;
  userId: string;
  action: string;
  detail: string | null;
  createdAt: string;
  user: {
    name: string;
    email: string;
    role: string;
  };
}
