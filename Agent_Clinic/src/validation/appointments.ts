import { z } from "zod";

export const APPOINTMENT_STATUSES = [
  "scheduled",
  "completed",
  "cancelled"
] as const;

export const appointmentCreateSchema = z.object({
  agentId: z.coerce.number().int().positive("Pick an agent."),
  therapyId: z.coerce.number().int().positive("Pick a therapy."),
  // Native <input type="datetime-local"> submits YYYY-MM-DDTHH:MM.
  scheduledAt: z
    .string()
    .trim()
    .min(1, "When?")
    .refine(
      (raw) => !Number.isNaN(new Date(raw).getTime()),
      "That doesn't look like a time."
    )
    .refine(
      (raw) => new Date(raw).getTime() > Date.now(),
      "The clinic schedules forward, not backward."
    )
    .transform((raw) => new Date(raw))
});

export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
