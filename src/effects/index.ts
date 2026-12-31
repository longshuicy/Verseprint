import type { Effect, Group } from '../engine/effect';

/** Every file in this folder is an effect. Adding one is enough to register it. */
const modules = import.meta.glob<{ default: Effect }>(['./*.ts', '!./index.ts'], { eager: true });

export const EFFECTS: Effect[] = Object.values(modules).map((m) => m.default);

const byId = new Map(EFFECTS.map((e) => [e.id, e]));

export function findEffect(id: string): Effect | undefined {
  return byId.get(id);
}

export function effect(id: string): Effect {
  const e = byId.get(id);
  if (!e) throw new Error(`Unknown effect: ${id}`);
  return e;
}

export const GROUPS: Group[] = ['天', '地', '木', '生', '器', '情'];

export function effectsIn(group: Group): Effect[] {
  return EFFECTS.filter((e) => e.group === group).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Second line under an effect's name in the 字库. */
export function hintOf(e: Effect): string {
  return e.hint ?? (e.chars ?? '').replace(e.label, '').slice(0, 4);
}
