/**
 * Resume data models
 * Complete type definitions for the resume builder
 */

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  title: string;
  summary: string;
  website?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  photoUrl?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  current: boolean;
  gpa?: string;
  description?: string;
  achievements?: string[];
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  bulletPoints: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
  githubUrl?: string;
  startDate?: string;
  endDate?: string;
  highlights: string[];
}

export interface Skill {
  id: string;
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  date?: string;
}

/** Supported resume template types */
export type ResumeTemplate = 'modern' | 'minimalist' | 'creative' | 'corporate';

/** Customization options for resume themes */
export interface ResumeTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  fontSize: 'small' | 'medium' | 'large';
  lineSpacing: number;
}

/** Section ordering configuration */
export interface ResumeSection {
  id: string;
  type: ResumeSectionType;
  label: string;
  visible: boolean;
  order: number;
}

export type ResumeSectionType =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'achievements'
  | 'social';

/** Complete resume document */
export interface Resume {
  id: string;
  userId: string;
  title: string;
  personalInfo: PersonalInfo;
  education: Education[];
  experience: WorkExperience[];
  projects: Project[];
  skills: Skill[];
  certifications: Certification[];
  socialLinks: SocialLink[];
  achievements: Achievement[];
  template: ResumeTemplate;
  theme: ResumeTheme;
  sections: ResumeSection[];
  createdAt: string;
  updatedAt: string;
  version: number;
  isPublic: boolean;
  downloads: number;
  atsScore?: number;
  jobMatchScore?: number;
}

/** Default theme preset */
export const DEFAULT_THEME: ResumeTheme = {
  primaryColor: '#1a1a2e',
  secondaryColor: '#16213e',
  accentColor: '#0f3460',
  fontFamily: 'Inter, sans-serif',
  fontSize: 'medium',
  lineSpacing: 1.5,
};

/** Default section ordering */
export const DEFAULT_SECTIONS: ResumeSection[] = [
  { id: 'sec-1', type: 'personal', label: 'Personal Information', visible: true, order: 0 },
  { id: 'sec-2', type: 'summary', label: 'Professional Summary', visible: true, order: 1 },
  { id: 'sec-3', type: 'experience', label: 'Work Experience', visible: true, order: 2 },
  { id: 'sec-4', type: 'education', label: 'Education', visible: true, order: 3 },
  { id: 'sec-5', type: 'skills', label: 'Skills', visible: true, order: 4 },
  { id: 'sec-6', type: 'projects', label: 'Projects', visible: true, order: 5 },
  { id: 'sec-7', type: 'certifications', label: 'Certifications', visible: true, order: 6 },
  { id: 'sec-8', type: 'achievements', label: 'Achievements', visible: true, order: 7 },
  { id: 'sec-9', type: 'social', label: 'Social Links', visible: true, order: 8 },
];

/** Creates a blank resume with default values */
export function createBlankResume(userId: string): Resume {
  return {
    id: '',
    userId,
    title: 'Untitled Resume',
    personalInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      location: '',
      title: '',
      summary: '',
    },
    education: [],
    experience: [],
    projects: [],
    skills: [],
    certifications: [],
    socialLinks: [],
    achievements: [],
    template: 'modern',
    theme: { ...DEFAULT_THEME },
    sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
    isPublic: false,
    downloads: 0,
  };
}
