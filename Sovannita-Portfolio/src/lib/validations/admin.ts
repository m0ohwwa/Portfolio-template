import { z } from "zod";

export const publishStatusSchema = z.enum(["draft", "published"]);

export const uuidSchema = z.string().uuid("Invalid record ID.");
export const recordIdSchema = z
  .string()
  .trim()
  .min(1, "Invalid record ID.")
  .max(128, "Invalid record ID.");

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    "Enter a valid http:// or https:// URL."
  );

export const profileSchema = z.object({
  site_title: z.string().trim().min(1, "Browser tab title is required").max(120),
  favicon_url: optionalHttpUrlSchema.nullable().optional(),
  brand_name: z.string().trim().min(1, "Brand name is required").max(100),
  brand_subtitle: z.string().trim().min(1, "Subtitle is required").max(100),
  hero_title_top: z.string().trim().min(1, "Hero title top is required").max(120),
  hero_title_bottom: z.string().trim().min(1, "Hero title bottom is required").max(120),
  hero_highlight: z.string().trim().min(1, "Hero highlight is required").max(120),
  availability_text: z.string().trim().min(1, "Availability text is required").max(100),
  is_available: z.boolean(),
  location_text: z.string().trim().min(1, "Location is required").max(120),
  location_subtitle: z.string().trim().max(120).default(""),
  hero_bio: z.string().trim().min(1, "Hero bio is required").max(1000),
  about_paragraphs: z.array(z.string().trim().min(1)).min(1, "At least one paragraph is required"),
  avatar_url: z.string().trim().nullable().optional(),
  hero_media_type: z.enum(["image", "video"]).default("image"),
  hero_media_url: optionalHttpUrlSchema.nullable().optional(),
  hero_thought_type: z.enum(["none", "text", "image"]).default("text"),
  hero_thought_text: z
    .string()
    .trim()
    .max(160, "Thought text must be 160 characters or fewer")
    .default("Thinking..."),
  hero_thought_image_url: optionalHttpUrlSchema.nullable().optional(),
  hero_thought_duration: z.coerce.number().int().min(1).max(60).default(5),
  hero_frame_style: z
    .enum(["none", "solid", "gradient", "circle", "rounded", "square", "polaroid"])
    .default("rounded"),
  hero_shadow_style: z
    .enum(["none", "soft", "medium", "large", "glow"])
    .default("soft"),
  hero_shadow_color: z
    .string()
    .trim()
    .regex(/^#[\da-f]{6}$/i, "Enter a valid hex color")
    .default("#4F46E5"),
  hero_border_color_1: z
    .string()
    .trim()
    .regex(/^#[\da-f]{6}$/i, "Enter a valid hex color")
    .default("#22D3EE"),
  hero_border_color_2: z
    .string()
    .trim()
    .regex(/^#[\da-f]{6}$/i, "Enter a valid hex color")
    .default("#A855F7"),
  navbar_frame_style: z
    .enum(["none", "solid", "gradient", "circle", "rounded", "square", "polaroid"])
    .default("circle"),
  navbar_shadow_style: z
    .enum(["none", "soft", "medium", "large", "glow"])
    .default("soft"),
  navbar_shadow_color: z
    .string()
    .trim()
    .regex(/^#[\da-f]{6}$/i, "Enter a valid hex color")
    .default("#4F46E5"),
  resume_url: z.string().trim().nullable().optional(),
  direct_email: z.string().trim().email("Valid email is required").max(254),
  telegram_handle: z.string().trim().min(1, "Telegram handle is required").max(80),
  telegram_url: z.string().trim().url("Valid Telegram URL is required").max(300),
  status: publishStatusSchema,
});

export const aboutMeSchema = profileSchema.pick({
  about_paragraphs: true,
});

export const educationSchema = z.object({
  institution: z.string().trim().min(1, "Institution is required").max(150),
  degree: z.string().trim().min(1, "Degree is required").max(200),
  period_label: z.string().trim().min(1, "Period is required").max(80),
  status_text: z.string().trim().min(1, "Status text is required").max(160),
  focus_title: z.string().trim().min(1, "Focus title is required").max(120),
  focus_points: z.array(z.string().trim().min(1)).default([]),
  tags_title: z.string().trim().min(1, "Tags title is required").max(120),
  tags: z.array(z.string().trim().min(1)).default([]),
  icon_url: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine(
      (value) => !value || /^https?:\/\//i.test(value),
      "Enter a valid image URL",
    ),
  display_order: z.coerce.number().int().min(0).default(0),
  status: publishStatusSchema,
});

export const certificateSchema = z.object({
  title: z.string().trim().min(1, "Certificate title is required").max(200),
  issuer: z.string().trim().min(1, "Issuer is required").max(150),
  completion_label: z.string().trim().min(1, "Completion status is required").max(80),
  description: z.string().trim().min(1, "Description is required").max(1000),
  tags: z.array(z.string().trim().min(1)).default([]),
  credential_url: z.string().trim().nullable().optional(),
  icon_url: z
    .string()
    .trim()
    .max(500)
    .nullable()
    .optional()
    .refine(
      (value) => !value || /^https?:\/\//i.test(value),
      "Enter a valid image URL",
    ),
  display_order: z.coerce.number().int().min(0).default(0),
  status: publishStatusSchema,
});

export const projectSchema = z.object({
  category_id: z.string().uuid("Valid project category is required"),
  title: z.string().trim().min(1, "Project title is required").max(150),
  subtitle: z.string().trim().min(1, "Subtitle is required").max(200),
  description: z.string().trim().min(1, "Description is required").max(1500),
  architecture_summary: z.string().trim().max(2000).default(""),
  image_url: z.string().trim().nullable().optional(),
  live_url: z.string().trim().nullable().optional(),
  github_url: z.string().trim().nullable().optional(),
  tech_names: z.array(z.string().trim().min(1)).default([]),
  display_order: z.coerce.number().int().min(0).default(0),
  status: publishStatusSchema,
});

export const experienceCategorySchema = z.object({
  slug: z.string().trim().min(1, "Slug is required").max(80).regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must use lowercase letters, numbers, and hyphens."
  ),
  label: z.string().trim().min(1, "Category name is required").max(80),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const projectCategorySchema = experienceCategorySchema;

export const skillCategorySchema = experienceCategorySchema.extend({
  short_label: z.string().trim().min(1, "Short label is required").max(40),
});

export const experienceSchema = z.object({
  experience_category_id: z.string().uuid("Valid experience category is required"),
  role_title: z.string().trim().min(1, "Role title is required").max(150),
  company_name: z.string().trim().min(1, "Company name is required").max(150),
  location: z.string().trim().max(150).default(""),
  date_range: z.string().trim().min(1, "Date range is required").max(80),
  responsibilities: z.array(z.string().trim().min(1)).default([]),
  skills_used: z.array(z.string().trim().min(1)).default([]),
  is_loading_card: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).default(0),
  status: publishStatusSchema,
});

export const skillSchema = z.object({
  category_id: z.string().uuid("Valid skill category is required"),
  name: z.string().trim().min(1, "Skill name is required").max(100),
  description: z.string().trim().min(1, "Description is required").max(300),
  percentage: z.coerce.number().int().min(0).max(100),
  proficiency_level: z.enum(["Proficient", "Intermediate", "Learning"]),
  dot_color: z.string().trim().min(1).max(40).default("#4F46E5"),
  bar_color: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .default("linear-gradient(90deg, #4F46E5 0%, #06B6D4 100%)"),
  has_left_accent: z.boolean().default(false),
  display_order: z.coerce.number().int().min(0).default(0),
  status: publishStatusSchema,
});

export const languageSchema = z.object({
  name: z.string().trim().min(1, "Language name is required").max(80),
  subtitle: z.string().trim().nullable().optional(),
  badge_label: z.string().trim().min(1, "Badge label is required").max(80),
  proficiency_label: z.string().trim().min(1, "Proficiency label is required").max(80),
  percentage: z.coerce.number().int().min(0).max(100),
  description: z.string().trim().min(1, "Description is required").max(500),
  display_order: z.coerce.number().int().min(0).default(0),
  status: publishStatusSchema,
});

const socialLinkUrlSchema = z.string().trim().max(300).refine(
  (value) => {
    if (value.startsWith("tel:")) {
      const number = value.slice(4);
      return (
        /^\+?[0-9][0-9(). -]*$/.test(number) &&
        (number.match(/[0-9]/g)?.length ?? 0) >= 7
      );
    }

    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  },
  "Enter a valid http(s) URL or tel: phone link."
);

export const socialLinkSchema = z.object({
  platform: z.enum([
    "github",
    "spotify",
    "instagram",
    "facebook",
    "telegram",
    "linkedin",
    "youtube",
    "x",
    "tiktok",
    "discord",
    "threads",
    "snapchat",
    "whatsapp",
    "pinterest",
    "phone",
  ]),
  label: z.string().trim().min(1, "Label is required").max(80),
  url: socialLinkUrlSchema,
  placement: z.enum(["hero", "contact", "both"]),
  display_order: z.coerce.number().int().min(0).default(0),
  status: publishStatusSchema,
});

export const messageUpdateSchema = z.object({
  is_read: z.boolean(),
});

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[\da-f]{6}$/i, "Enter a valid 6-digit hex color.");

export const appearanceSettingsSchema = z.object({
  theme: z.object({
    background: z.object({
      type: z.enum(["color", "gradient", "image", "video"]),
      enabled: z.boolean().default(true),
      color: hexColorSchema,
      color1: hexColorSchema,
      color2: hexColorSchema,
      direction: z.enum(["to right", "to bottom", "135deg"]),
      imageUrl: optionalHttpUrlSchema.default(""),
      videoUrl: optionalHttpUrlSchema.default(""),
      videoFallbackUrl: optionalHttpUrlSchema.default(""),
      size: z.enum(["cover", "contain"]).default("cover"),
      position: z.enum(["center", "top", "bottom"]).default("center"),
      overlayColor: hexColorSchema.default("#0f172a"),
      overlayOpacity: z.coerce.number().int().min(0).max(100).default(35),
      blur: z.coerce.number().int().min(0).max(24).default(0),
    }),
  }),
  mode: z.enum(["light", "dark", "system"]),
});

export const welcomeSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  backgroundType: z.enum(["none", "image", "video"]).default("none"),
  imageUrl: optionalHttpUrlSchema.default(""),
  videoUrl: optionalHttpUrlSchema.default(""),
  heading: z.string().trim().min(1, "Heading is required").max(160),
  description: z.string().trim().max(500).default(""),
  buttonText: z.string().trim().min(1, "Button text is required").max(60),
  textColor: hexColorSchema.default("#ffffff"),
  buttonStyle: z.enum(["solid", "outline", "glass"]).default("solid"),
  textAlign: z.enum(["left", "center", "right"]).default("center"),
  showSoundToggle: z.boolean().default(true),
  showPlayPause: z.boolean().default(true),
});
