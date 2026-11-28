import {z} from 'zod';

const key = z.string().min(1).max(64);
const label = z.string().trim().min(1).max(160);
const text = z.string().max(600);
const link = z.object({label, to:key}).strict();
const reading = z.object({
  label, title:label, subtitle:text, value:label, detail:text, footnote:label,
  icon:z.enum(['sun','cloud','rain','none']), older:z.boolean(),
}).strict();
const page = z.object({
  id:key, title:text, message:text, reading:reading.optional(), actions:z.array(link).max(8),
  after:z.object({milliseconds:z.number().int().min(500).max(10000), to:key}).strict().optional(),
}).strict();

export const screenDesignSchema = z.object({
  format:z.literal(1), title:label, versionLabel:label, reviewStepId:key,
  fieldLabel:label, hint:text, start:key, noMatch:key,
  matches:z.array(z.object({value:label,to:key}).strict()).max(40),
  scenarios:z.array(z.object({label,input:text,to:key,check:text}).strict()).min(1).max(12),
  pages:z.array(page).min(1).max(40),
}).strict().refine(design => {
  const ids = new Set(design.pages.map(p => p.id));
  const words = new Set(design.matches.map(m => m.value.trim().toLowerCase()));
  const links = [design.start, design.noMatch, ...design.matches.map(m => m.to), ...design.scenarios.map(s => s.to)];
  for (const p of design.pages) {
    links.push(...p.actions.map(action => action.to));
    if (p.after) {
      links.push(p.after.to);
      if (design.pages.find(next => next.id === p.after?.to)?.after) return false;
    }
  }
  return ids.size === design.pages.length && words.size === design.matches.length && links.every(id => ids.has(id));
}, 'Design links must refer to saved screens within this revision');
