export enum SubjectType {
  DESIGN = '設計',
  REGULATIONS = '法規',
  STRUCTURE = '結構',
  CONSTRUCTION = '構造',
  ENVIRONMENT = '環控'
}

export enum TabType {
  CLASSIC_CASES = '經典案例',
  PAST_EXAMS = '歷年試題', // Text based
  PORTFOLIO = '我的作品紀錄',
  TEXTBOOKS = '講義課本', // AI generated explanations
  REG_SEARCH = '法規及摘要查詢',
  NOTES = '筆記重點整理',
  QUIZ = '歷年考題隨機刷題區',
  FORMULAS = '公式整理'
}

export interface QuizQuestion {
  id?: string; // Optional for AI, required for DB
  subject?: SubjectType;
  question: string;
  imageUrl?: string; // Optional image for the question (e.g. diagrams)
  options: string[];
  correctAnswerIndex: number; // 0-3
  explanation: string;
}

export interface Note {
  id: string;
  subject: SubjectType;
  title: string;
  content: string;
  timestamp: number;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string; // Data URL or external URL
  timestamp: number;
}

export interface DesignCase {
  id?: string; // Optional for AI, required for DB
  name: string;
  architect: string;
  year: string;
  description: string;
  features: string[];
}

export interface CustomResource {
  id: string;
  subject: SubjectType;
  type: TabType;
  title: string;
  content: string;
  tags: string[];
  timestamp: number;
}