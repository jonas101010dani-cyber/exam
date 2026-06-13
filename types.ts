export interface Question {
  id: number;
  domain: string;
  text: string;
  options: string[];
  answer: string; // "A" | "B" | "C" | "D"
}

export interface Subject {
  id: number;
  name: string;
  progress: number;
  catColor: string;
  catName: string;
}

export interface Category {
  name: string;
  icon: string;
  color: string;
  subjects: { id: number; name: string; progress: number }[];
}

export interface StudyModule {
  title: string;
  done: boolean;
  duration: string;
}

export interface StudyResource {
  title: string;
  type: string;
  subject: string;
  pages: number;
  size: string;
  updated: string;
  color: string;
  starred: boolean;
  downloads: number;
  icon: string;
}
