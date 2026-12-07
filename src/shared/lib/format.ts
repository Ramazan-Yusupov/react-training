export function formatTaskDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes}м`;
  return minutes ? `${hours}ч ${minutes}м` : `${hours}ч`;
}

/** Ограничивает число диапазоном. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
