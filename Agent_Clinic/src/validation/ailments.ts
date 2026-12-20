import { z } from "zod";

export const SEVERITIES = ["mild", "concerning", "severe"] as const;

export const ailmentCreateSchema = z.object({
  name: z.string().trim().min(1, "An ailment needs a name.").max(80),
  description: z
    .string()
    .trim()
    .min(1, "Describe what the clinic is seeing.")
    .max(2000),
  severity: z.enum(SEVERITIES, { message: "Pick a severity." })
});

export type AilmentCreateInput = z.infer<typeof ailmentCreateSchema>;
