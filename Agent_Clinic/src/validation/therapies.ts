import { z } from "zod";

export const therapyCreateSchema = z.object({
  name: z.string().trim().min(1, "A therapy needs a name.").max(80),
  description: z
    .string()
    .trim()
    .min(1, "Describe what the clinic offers.")
    .max(2000),
  durationMinutes: z.coerce
    .number()
    .int()
    .positive("How many minutes does it take?")
    .max(600, "Keep it under ten hours."),
  // Multi-select arrives as repeated `ailmentIds` form fields. Normalize to
  // numbers and dedupe; empty is fine (a therapy with no associations yet).
  // Missing from the payload entirely also counts as empty.
  ailmentIds: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((raw) => {
      if (raw === undefined) return [] as number[];
      const arr = Array.isArray(raw) ? raw : [raw];
      return [...new Set(arr.map((v) => Number(v)))].filter(
        (n) => Number.isInteger(n) && n > 0
      );
    })
});

export type TherapyCreateInput = z.infer<typeof therapyCreateSchema>;
