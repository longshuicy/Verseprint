import type { z } from 'zod';
import { sealOf } from './seal';
import { formOf } from './form';
import { PoemFile, type Poem, type PoemRecord } from './types';

export async function getJson<T>(url: string, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(12_000);
  const res = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return schema.parse(await res.json());
}

function toPoem(r: PoemRecord, seal?: string): Poem {
  const text = r.lines.join('');
  return {
    id: r.id,
    title: r.title,
    author: r.author,
    text,
    form: r.form ?? formOf(text),
    seal: seal ?? sealOf(r.author),
    disabledEffects: r.disabledEffects,
  };
}

/** Load public/poems/<name>.json, sorted by `order`. */
export async function loadPoemFile(name: string, signal?: AbortSignal): Promise<Poem[]> {
  const file = await getJson(`${import.meta.env.BASE_URL}poems/${name}.json`, PoemFile, signal);
  return file.poems.sort((a, b) => a.order - b.order).map((r) => toPoem(r, file.seal));
}
