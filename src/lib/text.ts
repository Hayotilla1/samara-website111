export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

type Forms = { one: string; few: string; many: string };
export function plural(lang: string, n: number, forms: Forms) {
  const rule = lang === "ru" ? new Intl.PluralRules("ru").select(n) : "many";
  return fill(rule === "one" ? forms.one : rule === "few" ? forms.few : forms.many, { n });
}
/** 1379 -> "1 379" with a no-break space, the same on server and in every browser. */
export const num = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
