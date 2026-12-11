import { z } from "zod";
import {
  hexColorSchema,
  optionalHttpUrlSchema,
} from "@backend/validation/common";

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
