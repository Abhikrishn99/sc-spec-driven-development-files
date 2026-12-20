import { z } from "zod";

export const agentCreateSchema = z.object({
  name: z.string().trim().min(1, "An agent needs a name.").max(80),
  model: z.string().trim().min(1, "Which model are they running on?").max(80),
  intakeNotes: z
    .string()
    .trim()
    .max(2000, "Intake notes are limited to 2000 characters.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
});

export type AgentCreateInput = z.infer<typeof agentCreateSchema>;

export const reportAilmentSchema = z.object({
  ailmentId: z.coerce
    .number()
    .int()
    .positive("Pick an ailment from the list.")
});

export type ReportAilmentInput = z.infer<typeof reportAilmentSchema>;
