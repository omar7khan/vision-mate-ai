// The exact shape of every AI reply. The same schema is sent to Gemini, so it
// knows what to return, and is used to check what comes back.
import { z } from "zod";

const confidence = z
  .enum(["high", "medium", "low"])
  .describe("How sure you are. Use low if you are guessing at all.");

const photoProblem = z
  .enum(["none", "dark", "blurry", "blocked"])
  .describe("The main problem that stops you from doing the task, or none.");

export type PhotoProblem = z.infer<typeof photoProblem>;

export const findSchema = z.object({
  photo_problem: photoProblem,
  found: z.boolean().describe("True only if the item is clearly visible."),
  item_name: z.string().describe("Short name of the item in the reply language, without 'my'."),
  count: z.number().int().min(0).describe("How many matching items are visible."),
  box_2d: z
    .array(z.number())
    .nullable()
    .describe("[ymin, xmin, ymax, xmax] scaled 0 to 1000 around the clearest match, or null."),
  landmark: z
    .string()
    .nullable()
    .describe("Short phrase placing the item beside one clearly visible object, or null."),
  confidence,
  search_tip: z.string().describe("If not found, one short sentence on where to point next."),
});
export type FindReply = z.infer<typeof findSchema>;

export const cashSchema = z.object({
  photo_problem: photoProblem,
  notes: z
    .array(
      z.object({
        denomination: z
          .number()
          .int()
          .describe("Value in rupees: 10, 20, 50, 75, 100, 500, 1000 or 5000."),
      }),
    )
    .describe("One entry for each separate banknote you can read. No totals."),
  unreadable_count: z
    .number()
    .int()
    .min(0)
    .describe("How many banknotes are visible but cannot be read with certainty."),
  confidence,
});
export type CashReply = z.infer<typeof cashSchema>;

export const readSchema = z.object({
  photo_problem: photoProblem,
  has_text: z.boolean().describe("True if the photo has printed text that can be read."),
  document_type: z.string().describe("What it is, in the reply language, such as 'Electricity bill'."),
  summary: z.string().describe("One sentence in the reply language with the most useful facts."),
  full_text: z
    .string()
    .describe("All readable text in its original language, with [unclear] for unreadable parts."),
  is_medicine: z.boolean().describe("True for a medicine box, bottle, strip, leaflet or prescription."),
  confidence,
});
export type ReadReply = z.infer<typeof readSchema>;

export const askSchema = z.object({
  found_in_text: z.boolean().describe("True only if the document itself answers the question."),
  answer: z.string().describe("Short answer in the reply language, or an empty string."),
});
export type AskReply = z.infer<typeof askSchema>;
