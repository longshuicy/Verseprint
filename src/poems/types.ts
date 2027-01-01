import { z } from 'zod';
import { FORMS, type Form } from './form';

/** How a poem is stored in public/poems/*.json. */
export const PoemRecord = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  author: z.string(),
  lines: z.array(z.string().min(1)).min(1),
  /** Ring position. The first added is the centre. */
  order: z.number().int(),
  date: z.string().optional(),
  /** 体裁. Left out, it is worked out from the lines. */
  form: z.enum(FORMS).optional(),
  preface: z.string().optional(),
  notes: z.string().optional(),
  /** Effect ids that are wrong for this one poem. */
  disabledEffects: z.array(z.string()).optional(),
});
export type PoemRecord = z.infer<typeof PoemRecord>;

export const PoemFile = z.object({
  /** Two characters for the red seal of every poem here. Without it each poem gets its author's name. */
  seal: z.string().length(2).optional(),
  poems: z.array(PoemRecord),
});

/** What the engine and the screens need. */
export interface PoemText {
  title: string;
  author: string;
  text: string;
  /** 体裁. A visitor's own poem has none. */
  form?: Form;
  seal?: string;
  disabledEffects?: string[];
}

export interface Poem extends PoemText {
  id: string;
}

/** What is written beside the poem: title, author and form, as far as they are known. */
export const signature = ({ title, author, form }: Partial<PoemText>) =>
  [title, author, form].filter(Boolean).join('　');
