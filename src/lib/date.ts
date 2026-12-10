const pad = (n: number) => String(n).padStart(2, '0');

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISO(new Date());

export const addDays = (s: string, n: number) => {
  const d = fromISO(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export const dayOfWeek = (s: string) => fromISO(s).getDay();

/** a ve b dahil; ISO metinleri sözlük sırasıyla karşılaştırılabilir. */
export const eachDay = (a: string, b: string) => {
  const out: string[] = [];
  for (let c = a; c <= b; c = addDays(c, 1)) out.push(c);
  return out;
};

export const diffDays = (a: string, b: string) =>
  Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 86400000);
