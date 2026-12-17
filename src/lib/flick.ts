export type Throw = "nominate" | "skip";

const FAR_ENOUGH_PX = 110;
const QUICK_PX_PER_MS = 0.35;
const LEAST_PX = 24;

/** Where a card let go at this distance and speed ends up, or null when it falls back. Right is positive. */
export function flickResult(distance: number, speed: number): Throw | null {
  const isFar = Math.abs(distance) > FAR_ENOUGH_PX;
  const isQuick = Math.abs(speed) > QUICK_PX_PER_MS && Math.abs(distance) > LEAST_PX && Math.sign(speed) === Math.sign(distance);
  if (!isFar && !isQuick) return null;
  return distance > 0 ? "nominate" : "skip";
}
