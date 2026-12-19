/** arrayMove semantics by id. */
export function moveById(ids: string[], activeId: string, overId: string): string[] {
  const from = ids.indexOf(activeId);
  const to = ids.indexOf(overId);
  const out = [...ids];
  if (from < 0 || to < 0 || from === to) return out;
  out.splice(to, 0, out.splice(from, 1)[0]);
  return out;
}

export function swap(ids: string[], a: string, b: string): string[] {
  const out = [...ids];
  const i = out.indexOf(a);
  const j = out.indexOf(b);
  if (i < 0 || j < 0) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
