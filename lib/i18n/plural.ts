/**
 * Arabic has six plural categories (zero, one, two, few 3–10, many 11–99,
 * other 100+) and the noun's form *and* whether the number is even written
 * changes between them ("درس واحد", "درسان", "٣ دروس", "١١ درساً"), so a
 * single `${n} lessons` template can't be translated. Dictionary entries that
 * count things are functions built on this helper.
 */
type ArForms = {
  zero?: string;
  one: string;
  two: string;
  few: string;
  many: string;
  other: string;
};

const arRules = new Intl.PluralRules("ar");

export function arPlural(n: number, forms: ArForms): string {
  const category = arRules.select(n) as keyof ArForms;
  const template = forms[category] ?? forms.other;
  return template.replace("#", String(n));
}

export function enPlural(n: number, one: string, other: string): string {
  return (n === 1 ? one : other).replace("#", String(n));
}
