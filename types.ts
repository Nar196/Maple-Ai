export type ViewState = 'dashboard' | 'skills' | 'learning' | 'jobs' | 'coach' | 'resume' | 'profile' | 'checkout';

export interface UserProfile {
  name: string;
  role: string;
  education: string;
  experienceLevel: 'Student' | 'Entry-Level' | 'Mid-Level' | 'Senior';
  isPremium?: boolean;
  paymentDetails?: {
    cardNumber?: string;
    cardHolder?: string;
    expiryDate?: string;
  };
}

export interface Skill {
  id: string;
  name: string;
  currentLevel: number; // 0-100
  requiredLevel: number; // 0-100
  category: 'technical' | 'soft' | 'tool';
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  progress: number;
  status: 'completed' | 'in-progress' | 'locked';
  skillsTargeted: string[];
  url?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  matchScore: number;
  salary: string;
  type: string;
  logoUrl: string;
  url: string; // Real link
  missingSkills: string[];
  source?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
