export type SectionId =
  | "home"
  | "about"
  | "education"
  | "project"
  | "experience"
  | "skill"
  | "contact";

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface SocialLink {
  id: string;
  platform:
    | "github"
    | "spotify"
    | "instagram"
    | "facebook"
    | "telegram"
    | "linkedin"
    | "youtube"
    | "x"
    | "tiktok"
    | "discord"
    | "threads"
    | "snapchat"
    | "whatsapp"
    | "pinterest"
    | "phone";
  label: string;
  url: string;
  placement: "hero" | "contact" | "both";
}

export interface ProfileData {
  brandName: string;
  brandSubtitle: string;
  heroTitleTop: string;
  heroTitleBottom: string;
  heroHighlight: string;
  availabilityText: string;
  locationText: string;
  locationSubtitle: string;
  heroBio: string;
  avatarUrl?: string | null;
  heroMediaType?: "image" | "video";
  heroMediaUrl?: string | null;
  heroThoughtType?: "none" | "text" | "image";
  heroThoughtText?: string;
  heroThoughtImageUrl?: string | null;
  heroThoughtDuration?: number;
  heroFrameStyle?: "none" | "solid" | "gradient" | "circle" | "rounded" | "square" | "polaroid";
  heroShadowStyle?: "none" | "soft" | "medium" | "large" | "glow";
  heroShadowColor?: string;
  heroBorderColor1?: string;
  heroBorderColor2?: string;
  navbarFrameStyle?: "none" | "solid" | "gradient" | "circle" | "rounded" | "square" | "polaroid";
  navbarShadowStyle?: "none" | "soft" | "medium" | "large" | "glow";
  navbarShadowColor?: string;
  resumeUrl: string;
  aboutParagraphs: string[];
  directEmail: string;
  telegramHandle: string;
  telegramUrl: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  subtitle?: string;
  badgeLabel: string;
  proficiencyLabel: string;
  percentage: number;
  description: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  periodLabel: string;
  statusText: string;
  focusTitle: string;
  focusPoints: string[];
  tagsTitle: string;
  tags: string[];
  iconUrl?: string | null;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  completionLabel: string;
  description: string;
  tags: string[];
  iconUrl?: string | null;
}

export type ProjectCategoryId = string;

export interface ProjectCategory {
  id: ProjectCategoryId;
  label: string;
}

export interface ProjectItem {
  id: string;
  categoryId: ProjectCategoryId;
  title: string;
  subtitle: string;
  description: string;
  techStack: string[];
  architectureSummary: string;
  imageUrl?: string | null;
  liveUrl: string;
  githubUrl: string;
}

export interface ExperienceItem {
  id: string;
  tabLabel: string;
  categoryOrder?: number;
  roleTitle: string;
  companyName: string;
  location: string;
  dateRange: string;
  responsibilities: string[];
  skillsUsed: string[];
  isLoadingCard?: boolean;
}

export type SkillCategoryId = string;

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  shortLabel: string;
}

export type ProficiencyLevel = "Proficient" | "Intermediate" | "Learning";

export interface SkillItem {
  id: string;
  categoryId: SkillCategoryId;
  name: string;
  description: string;
  percentage: number;
  proficiencyLevel: ProficiencyLevel;
  dotColor: string;
  barColor: string;
  hasLeftAccent?: boolean;
}

export interface PublicPortfolioBundle {
  source: "supabase" | "local-fallback";
  profile: ProfileData;
  socialLinks: SocialLink[];
  languages: LanguageItem[];
  education: EducationItem[];
  certificates: CertificateItem[];
  projectCategories: ProjectCategory[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  skillCategories: SkillCategory[];
  skills: SkillItem[];
}
