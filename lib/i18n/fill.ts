export type Vars = Record<string, string>;

/** Fills {name} placeholders. One without a value stays as it is. */
export function fill(template: string, vars: Vars = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? vars[name] : match,
  );
}
