export function gapsBetween(
  from: number,
  to: number,
  spans: ReadonlyArray<readonly [number, number]>,
  margin: number,
): Array<readonly [number, number]> {
  const blocked = spans.map(([a, b]): [number, number] => [a - margin, b + margin]).sort((p, q) => p[0] - q[0]);

  const gaps: Array<readonly [number, number]> = [];
  let cursor = from;
  for (const [a, b] of blocked) {
    if (a > cursor) {
      gaps.push([cursor, Math.min(a, to)]);
    }
    cursor = Math.max(cursor, b);
  }
  if (cursor < to) {
    gaps.push([cursor, to]);
  }

  return gaps.filter(([a, b]) => b - a > 0.2);
}

export function layoutPanels(start: number, end: number, width: number, gap: number): Array<readonly [number, number]> {
  const count = Math.max(1, Math.floor((end - start + gap) / (width + gap)));
  const total = count * width + (count - 1) * gap;
  let cursor = start + (end - start - total) / 2;

  const panels: Array<readonly [number, number]> = [];
  for (let i = 0; i < count; i++) {
    panels.push([cursor, cursor + width]);
    cursor += width + gap;
  }
  return panels;
}

export function layoutBays(start: number, end: number, width: number, count: number): Array<readonly [number, number]> {
  const step = (end - start) / count;
  return Array.from({ length: count }, (_, i) => {
    const center = start + step * (i + 0.5);
    return [center - width / 2, center + width / 2] as const;
  });
}

export function evenly(from: number, to: number, count: number): number[] {
  const step = (to - from) / count;
  return Array.from({ length: count - 1 }, (_, i) => from + step * (i + 1));
}
