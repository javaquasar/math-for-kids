export function workshopWhole(text: string): number | null {
  if (!text || /^(?:0|[1-9][0-9]*)$/.exec(text)?.[0] !== text) return null;
  const value = Number(text);
  return Number.isSafeInteger(value) ? value : null;
}
