export interface LibrarySlide {
  title: string;
  content: string;
  formula?: string;
  example?: string;
  tip: string;
}

export interface LibraryQuestion {
  id: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  passage?: string | null;
  prompt: string;
  options: [string, string, string, string];
  correctIdx: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface LibraryLesson {
  id: string;
  title: string;
  section: "READING" | "MATH";
  domain: string;
  topic: string;
  order: number;
  description: string;
  slides: LibrarySlide[];
  questions: LibraryQuestion[];
}
