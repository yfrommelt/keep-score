const MAX_INTERVALS = 5;

export function ticks(min: number, max: number): number[] {
  const top = Math.max(max, min + 1);
  const rough = (top - min) / MAX_INTERVALS;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 5, 10].find((f) => f * magnitude >= rough) ?? 10;
  const step = Math.max(1, factor * magnitude);

  const first = Math.floor(min / step);
  const last = Math.ceil(top / step);
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step);
}
