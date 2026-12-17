type Box = { width: number; height: number; /** The biggest type to use. */ most: number; lineHeight: number };

const SMALLEST = 16;
const STEP = 2;

/** Splits words into lines no wider than `width`. A word that is too wide by itself keeps its own line. */
export function wrapWords(text: string, width: number, measure: (text: string) => number): string[] {
  return text.split(" ").reduce<string[]>((lines, word) => {
    const longer = `${lines.at(-1)} ${word}`;
    return lines.length && measure(longer) <= width ? [...lines.slice(0, -1), longer] : [...lines, word];
  }, []);
}

/** The biggest type at which the words stay inside the box, and where they break so that the lines are about as long as each other. */
export function fitWords(text: string, { width, height, most, lineHeight }: Box, measure: (text: string, size: number) => number): { size: number; lines: string[] } {
  for (let size = most; ; size -= STEP) {
    const wrapAt = (limit: number) => wrapWords(text, limit, (part) => measure(part, size));
    let lines = wrapAt(width);
    const fits = lines.length * size * lineHeight <= height && lines.every((line) => measure(line, size) <= width);
    if (!fits && size > SMALLEST) continue;
    for (let limit = width; limit > 0; limit -= size / 4) {
      const narrower = wrapAt(limit);
      if (narrower.length > lines.length) break;
      lines = narrower;
    }
    return { size, lines };
  }
}
