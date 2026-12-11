import { z } from "zod";
import {
  hexColorSchema,
  optionalHttpUrlSchema,
} from "@backend/validation/common";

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
