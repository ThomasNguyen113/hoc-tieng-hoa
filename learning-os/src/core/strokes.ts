export type Point = [x: number, y: number];
/** Stroke data uses a 1024 box with y pointing up from a baseline at 900. */
export const STROKE_BOX = 1024;
export const toScreen = ([x, y]: Point): Point => [x, 900 - y];

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pathLength = (points: Point[]) => points.slice(1).reduce((sum, point, i) => sum + distance(points[i]!, point), 0);

/** Points at equal distances along a path. */
export function evenPoints(points: Point[], count: number): Point[] {
  const total = pathLength(points);
  if (points.length < 2 || total === 0) return Array.from({ length: count }, () => points[0]!);
  return Array.from({ length: count }, (_, i) => {
    let rest = (total * i) / (count - 1);
    for (let k = 1; k < points.length; k += 1) {
      const [a, b] = [points[k - 1]!, points[k]!];
      const size = distance(a, b);
      if (rest <= size && size > 0) return [a[0] + ((b[0] - a[0]) * rest) / size, a[1] + ((b[1] - a[1]) * rest) / size];
      rest -= size;
    }
    return points[points.length - 1]!;
  });
}

const SAMPLES = 16;
const MAX_MEAN_DISTANCE = 170;
const MAX_END_DISTANCE = 280;

/** Is the drawn line this stroke, in place and in the right direction? Both in screen coordinates of the 1024 box. */
export function matchStroke(drawn: Point[], median: Point[]): 'ok' | 'reversed' | 'wrong' {
  if (drawn.length < 2) return 'wrong';
  const [a, b] = [evenPoints(drawn, SAMPLES), evenPoints(median, SAMPLES)];
  const fits = (points: Point[]) => {
    const gaps = points.map((point, i) => distance(point, b[i]!));
    return gaps.reduce((sum, gap) => sum + gap, 0) / SAMPLES < MAX_MEAN_DISTANCE && gaps[0]! < MAX_END_DISTANCE && gaps[SAMPLES - 1]! < MAX_END_DISTANCE;
  };
  if (fits(a)) return 'ok';
  return fits([...a].reverse()) ? 'reversed' : 'wrong';
}
