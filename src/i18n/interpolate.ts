/** Fills `{placeholder}` tokens in a dictionary string. Pure — safe in Server and Client Components. */
export function interpolate(template: string, params: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? ""));
}
