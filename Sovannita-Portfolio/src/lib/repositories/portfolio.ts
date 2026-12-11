import {
  CERTIFICATES_DATA,
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  LANGUAGES_DATA,
  PROFILE_DATA,
  PROJECT_CATEGORIES,
  PROJECTS_DATA,
  SKILL_CATEGORIES,
  SKILLS_DATA,
  SOCIAL_LINKS,
} from "@/data/portfolio";
import { createClient } from "@/lib/supabase/server";
import type {
  CertificateItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProfileData,
  ProjectCategory,
  ProjectCategoryId,
  ProjectItem,
  SkillCategory,
  SkillCategoryId,
  SkillItem,
  SocialLink,
} from "@/types/portfolio";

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

const LOCAL_FALLBACK_BUNDLE: PublicPortfolioBundle = {
  source: "local-fallback",
  profile: PROFILE_DATA,
  socialLinks: SOCIAL_LINKS,
  languages: LANGUAGES_DATA,
  education: EDUCATION_DATA,
  certificates: CERTIFICATES_DATA,
  projectCategories: PROJECT_CATEGORIES,
  projects: PROJECTS_DATA,
  experiences: EXPERIENCE_DATA,
  skillCategories: SKILL_CATEGORIES,
  skills: SKILLS_DATA,
};

export interface PublicSiteIdentity {
  title: string;
  faviconUrl: string | null;
}

const DEFAULT_SITE_IDENTITY: PublicSiteIdentity = {
  title: "Portfolio",
  faviconUrl: null,
};

export async function getPublicSiteIdentity(): Promise<PublicSiteIdentity> {
  const supabase = await createClient();
  if (!supabase) {
    return DEFAULT_SITE_IDENTITY;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("site_title, favicon_url")
    .eq("status", "published")
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Failed to load public site identity:", error.message);
    return DEFAULT_SITE_IDENTITY;
  }

  return {
    title: data?.site_title?.trim() || DEFAULT_SITE_IDENTITY.title,
    faviconUrl: data?.favicon_url?.trim() || null,
  };
}

export async function getPublicPortfolioData(): Promise<PublicPortfolioBundle> {
  const supabase = await createClient();
  if (!supabase) {
    return LOCAL_FALLBACK_BUNDLE;
  }

  try {
    const [
      profileRes,
      socialRes,
      languagesRes,
      educationRes,
      certificatesRes,
      projectCategoriesRes,
      projectsRes,
      experiencesRes,
      skillCategoriesRes,
      skillsRes,
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("status", "published")
        .limit(1)
        .maybeSingle(),
      supabase
        .from("social_links")
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true }),
      supabase
        .from("languages")
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true }),
      supabase
        .from("education")
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true }),
      supabase
        .from("certificates")
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true }),
      supabase
        .from("project_categories")
        .select("id, slug, label, display_order")
        .eq("status", "published")
        .order("display_order", { ascending: true }),
      supabase
        .from("projects")
        .select(
          `
          id,
          category_id,
          title,
          subtitle,
          description,
          architecture_summary,
          image_url,
          live_url,
          github_url,
          display_order,
          project_categories!inner(slug),
          project_technologies(
            display_order,
            technologies(name)
          )
        `
        )
        .eq("status", "published")
        .order("display_order", { ascending: true }),
      supabase
        .from("experiences")
        .select("*, experience_categories!inner(label, display_order)")
        .eq("status", "published")
        .order("display_order", { ascending: true }),
      supabase
        .from("skill_categories")
        .select("id, slug, label, short_label, display_order")
        .order("display_order", { ascending: true }),
      supabase
        .from("skills")
        .select(
          `
          id,
          name,
          description,
          percentage,
          proficiency_level,
          dot_color,
          bar_color,
          has_left_accent,
          display_order,
          skill_categories!inner(slug)
        `
        )
        .eq("status", "published")
        .order("display_order", { ascending: true }),
    ]);

    if (profileRes.error || !profileRes.data) {
      return LOCAL_FALLBACK_BUNDLE;
    }

    const p = profileRes.data;
    const profile: ProfileData = {
      brandName: p.brand_name,
      brandSubtitle: p.brand_subtitle,
      heroTitleTop: p.hero_title_top,
      heroTitleBottom: p.hero_title_bottom,
      heroHighlight: p.hero_highlight,
      availabilityText: p.availability_text,
      locationText: p.location_text,
      locationSubtitle: p.location_subtitle,
      heroBio: p.hero_bio,
      avatarUrl: p.avatar_url ?? null,
      heroMediaType: p.hero_media_type === "video" ? "video" : "image",
      heroMediaUrl: p.hero_media_url ?? null,
      heroThoughtType: p.hero_thought_type ?? "text",
      heroThoughtText: p.hero_thought_text ?? "Thinking...",
      heroThoughtImageUrl: p.hero_thought_image_url ?? null,
      heroThoughtDuration: p.hero_thought_duration ?? 5,
      heroFrameStyle: p.hero_frame_style ?? "rounded",
      heroShadowStyle: p.hero_shadow_style ?? "soft",
      heroShadowColor: p.hero_shadow_color ?? "#4F46E5",
      heroBorderColor1: p.hero_border_color_1 ?? "#22D3EE",
      heroBorderColor2: p.hero_border_color_2 ?? "#A855F7",
      navbarFrameStyle: p.navbar_frame_style ?? "circle",
      navbarShadowStyle: p.navbar_shadow_style ?? "soft",
      navbarShadowColor: p.navbar_shadow_color ?? "#4F46E5",
      resumeUrl: p.resume_url ?? "#resume-placeholder",
      aboutParagraphs: p.about_paragraphs ?? [],
      directEmail: p.direct_email,
      telegramHandle: p.telegram_handle,
      telegramUrl: p.telegram_url,
    };

    const socialLinks: SocialLink[] = (socialRes.data ?? []).map((row) => ({
      id: row.id,
      platform: row.platform,
      label: row.label,
      url: row.url,
      placement: row.placement,
    }));

    const languages: LanguageItem[] = (languagesRes.data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      subtitle: row.subtitle ?? undefined,
      badgeLabel: row.badge_label,
      proficiencyLabel: row.proficiency_label,
      percentage: row.percentage,
      description: row.description,
    }));

    const education: EducationItem[] = (educationRes.data ?? []).map((row) => ({
      id: row.id,
      institution: row.institution,
      degree: row.degree,
      periodLabel: row.period_label,
      statusText: row.status_text,
      focusTitle: row.focus_title,
      focusPoints: row.focus_points ?? [],
      tagsTitle: row.tags_title,
      tags: row.tags ?? [],
      iconUrl: row.icon_url ?? null,
    }));

    const certificates: CertificateItem[] = (certificatesRes.data ?? []).map(
      (row) => ({
        id: row.id,
        title: row.title,
        issuer: row.issuer,
        completionLabel: row.completion_label,
        description: row.description,
        tags: row.tags ?? [],
        iconUrl: row.icon_url ?? null,
      })
    );

    const projectCategories: ProjectCategory[] = (
      projectCategoriesRes.data ?? []
    ).map((row) => ({
      id: row.slug as ProjectCategoryId,
      label: row.label,
    }));

    const projects: ProjectItem[] = (projectsRes.data ?? []).map((row) => {
      const categorySlug = Array.isArray(row.project_categories)
        ? row.project_categories[0]?.slug
        : (row.project_categories as { slug?: string } | null)?.slug;

      const joinedTechs = (row.project_technologies ?? []) as Array<{
        display_order: number;
        technologies: { name: string } | Array<{ name: string }> | null;
      }>;

      const techStack = joinedTechs
        .sort((a, b) => a.display_order - b.display_order)
        .map((jt) =>
          Array.isArray(jt.technologies)
            ? jt.technologies[0]?.name
            : jt.technologies?.name
        )
        .filter((name): name is string => Boolean(name));

      return {
        id: row.id,
        categoryId: (categorySlug ?? "web-1") as ProjectCategoryId,
        title: row.title,
        subtitle: row.subtitle,
        description: row.description,
        techStack,
        architectureSummary: row.architecture_summary,
        imageUrl: row.image_url ?? null,
        liveUrl: row.live_url ?? "#",
        githubUrl: row.github_url ?? "#",
      };
    });

    const experiences: ExperienceItem[] = (experiencesRes.data ?? []).map(
      (row) => {
        const categoryRelation = row.experience_categories as
          | { label?: string; display_order?: number }
          | { label?: string; display_order?: number }[]
          | null;
        const category = Array.isArray(categoryRelation)
          ? categoryRelation[0]
          : categoryRelation;

        return {
          id: row.id,
          tabLabel: category?.label ?? "",
          categoryOrder: category?.display_order,
          roleTitle: row.role_title,
          companyName: row.company_name,
          location: row.location,
          dateRange: row.date_range,
          responsibilities: row.responsibilities ?? [],
          skillsUsed: row.skills_used ?? [],
          isLoadingCard: row.is_loading_card,
        };
      }
    );

    const skillCategories: SkillCategory[] = (
      skillCategoriesRes.data ?? []
    ).map((row) => ({
      id: row.slug as SkillCategoryId,
      label: row.label,
      shortLabel: row.short_label,
    }));

    const skills: SkillItem[] = (skillsRes.data ?? []).map((row) => {
      const catSlug = Array.isArray(row.skill_categories)
        ? row.skill_categories[0]?.slug
        : (row.skill_categories as { slug?: string } | null)?.slug;

      return {
        id: row.id,
        categoryId: (catSlug ?? "languages") as SkillCategoryId,
        name: row.name,
        description: row.description,
        percentage: row.percentage,
        proficiencyLevel: row.proficiency_level,
        dotColor: row.dot_color,
        barColor: row.bar_color,
        hasLeftAccent: row.has_left_accent,
      };
    });

    return {
      source: "supabase",
      profile,
      socialLinks,
      languages,
      education,
      certificates,
      projectCategories,
      projects,
      experiences,
      skillCategories,
      skills,
    };
  } catch {
    return LOCAL_FALLBACK_BUNDLE;
  }
}
