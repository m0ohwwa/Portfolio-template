import { z } from "zod";

export const optionalHttpUrlSchema = z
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

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[\da-f]{6}$/i, "Enter a valid 6-digit hex color.");
