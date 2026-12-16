export type LiveState = {
  slideId: string;
  locked: boolean;
  showQr: boolean;
  updatedAt: string;
};

export type Registration = {
  id: string;
  createdAt: string;
  fullName: string;
  degree: string;
  course: string;
  email: string;
  bringsLaptop: boolean;
  consent: boolean;
};

export type SurveyResponse = {
  sessionId: string;
  createdAt: string;
  usedAi: boolean;
  models: string[];
  interest: number; // 1-5
  danger: number; // 1-5
  usefulCompanies: number; // 1-5
  usefulStudents: number; // 1-5
};

export type QuizResult = {
  sessionId: string;
  createdAt: string;
  score: number;
  total: number;
  answers: Record<string, string>;
};

export type Feedback = {
  sessionId: string;
  createdAt: string;
  rating: number; // 1-5 estrellas
  useful: number; // 1-5 curioso y útil
  nps: number; // 0-10
  comment: string | null;
};

export type GiftStatus = "pendiente" | "enviado" | "error" | "demo";

export type GiftLead = {
  id: string;
  createdAt: string;
  email: string;
  sessionId: string | null;
  status: GiftStatus;
  error: string | null;
  sentAt: string | null;
  attempts: number;
};

export type SurveySummary = {
  total: number;
  usedAiPct: number;
  models: { name: string; count: number }[];
  interest: number[]; // recuento por valor 1..5
  danger: number[];
  avgInterest: number;
  avgDanger: number;
  avgUsefulCompanies: number;
  avgUsefulStudents: number;
};
