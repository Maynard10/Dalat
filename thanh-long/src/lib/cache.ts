import "server-only";
/** Bộ nhớ đệm trong tiến trình, sống ngắn: thay đổi trong quản trị có hiệu lực ngay ở tiến trình này và tối đa `ttl` giây ở tiến trình khác. */
type E = { at: number; v: Promise<unknown> };
const g = globalThis as unknown as { __tl_cache?: Map<string, E> };
const m = (g.__tl_cache ??= new Map());
export function cached<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
  const e = m.get(key);
  if (e && Date.now() - e.at < ttl * 1000) return e.v as Promise<T>;
  const v = fn();
  m.set(key, { at: Date.now(), v });
  v.catch(() => m.delete(key));
  return v;
}
export const bust = () => m.clear();
