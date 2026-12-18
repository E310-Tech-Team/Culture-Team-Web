import { withBasePath } from "@/lib/basePath";
import { fitWords } from "@/lib/fitWords";

export type PosterWords = { line: string; ask: string; name: string; award: string; address: string };

/** 4:5, which WhatsApp shows whole in a chat and almost full-screen as a status. */
export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;

const MARGIN = 72;
const INNER = POSTER_WIDTH - MARGIN * 2;
const BAND_TOP = 690;
const FOOTER_TOP = 1214;
const JPEG_QUALITY = 0.92;

type Pen = { context: CanvasRenderingContext2D; wide: (size: number) => string; hand: (size: number) => string };
type Colours = { paper: string; ink: string; brand: string };

/** Draws the poster on this device. Nothing is uploaded, so the photo never leaves it. */
export async function makePoster(words: PosterWords, photo: ImageBitmap | null): Promise<{ file: File; src: string }> {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  const colours = { paper: token("--color-paper"), ink: token("--color-ink"), brand: token("--color-brand") };
  const wide = (size: number) => `800 expanded ${size}px ${token("--font-archivo")}`;
  const hand = (size: number) => `400 ${size}px ${token("--font-oooh-baby")}`;
  const everyWord = Object.values(words).join(" ");
  const [logo] = await Promise.all([loadLogo(), ...[wide(90), hand(90)].map((font) => document.fonts.load(font, everyWord))]);

  const canvas = document.createElement("canvas");
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw a poster.");
  // Safari ignores "expanded" in a canvas font. It takes the width from the canvas's own style, and only in the page.
  canvas.style.cssText = "position: fixed; visibility: hidden; font-stretch: 125%";
  document.body.append(canvas);
  try {
    drawPoster({ context, wide, hand }, words, colours, logo, photo);
  } finally {
    canvas.remove();
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) throw new Error("This browser can't save a poster.");
  return { file: new File([blob], "my-campaign-poster.jpg", { type: blob.type }), src: await asDataUrl(blob) };
}

function drawPoster(pen: Pen, words: PosterWords, { paper, ink, brand }: Colours, logo: HTMLImageElement, photo: ImageBitmap | null): void {
  const { context, wide } = pen;
  context.fillStyle = paper;
  context.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  if (photo) drawPhoto(context, photo);
  drawLine(pen, words.line.replaceAll("'", "’"), photo !== null, { paper, ink });

  context.fillStyle = brand;
  context.fillRect(0, BAND_TOP, POSTER_WIDTH, FOOTER_TOP - BAND_TOP);
  context.fillStyle = context.strokeStyle = paper;
  drawAsk(pen, words);

  context.drawImage(logo, MARGIN - 10, FOOTER_TOP + 24, (logo.width * 90) / logo.height, 90);
  context.fillStyle = ink;
  context.font = wide(30);
  context.textAlign = "right";
  context.fillText(words.address, POSTER_WIDTH - MARGIN, FOOTER_TOP + 80);
}

/** Fills the top with the photo, in the black and white of the logo. Faces are usually above the middle, so that part is kept. */
function drawPhoto(context: CanvasRenderingContext2D, photo: ImageBitmap): void {
  const scale = Math.max(POSTER_WIDTH / photo.width, BAND_TOP / photo.height);
  const [width, height] = [photo.width * scale, photo.height * scale];
  context.save();
  context.beginPath();
  context.rect(0, 0, POSTER_WIDTH, BAND_TOP);
  context.clip();
  context.drawImage(photo, (POSTER_WIDTH - width) / 2, (BAND_TOP - height) * 0.3, width, height);
  context.globalCompositeOperation = "saturation";
  context.fillRect(0, 0, POSTER_WIDTH, BAND_TOP);
  context.restore();
}

/** The joke: the headline of a poster without a photo, and a caption on strips of paper across one with. */
function drawLine({ context, wide }: Pen, line: string, isCaption: boolean, { paper, ink }: Pick<Colours, "paper" | "ink">): void {
  const lineHeight = isCaption ? 1.24 : 1.02;
  const box = isCaption ? { width: INNER - 40, height: 190, most: 58, lineHeight } : { width: INNER, height: BAND_TOP - MARGIN * 2, most: 150, lineHeight };
  const measure = (text: string, size: number) => {
    context.font = wide(size);
    return context.measureText(text).width;
  };
  const { size, lines } = fitWords(line, box, measure);
  const step = size * lineHeight;
  const top = isCaption ? BAND_TOP - 40 - step * lines.length : MARGIN;
  context.font = wide(size);
  context.textAlign = "left";
  lines.forEach((text, index) => {
    const y = top + step * index;
    if (isCaption) {
      context.fillStyle = paper;
      context.fillRect(MARGIN - 20, y, context.measureText(text).width + 40, step + 1);
    }
    context.fillStyle = ink;
    context.fillText(text, MARGIN, y + size * (isCaption ? 0.96 : 0.82));
  });
}

/** "Nominate", the name signed on its line, and the award. */
function drawAsk({ context, wide, hand }: Pen, { ask, name, award }: PosterWords): void {
  context.textAlign = "left";
  context.font = wide(54);
  context.fillText(ask, MARGIN, BAND_TOP + 88);

  const inkedWidth = (text: string, size: number) => {
    context.font = hand(size);
    const { actualBoundingBoxLeft, actualBoundingBoxRight } = context.measureText(text);
    return actualBoundingBoxLeft + actualBoundingBoxRight;
  };
  // Names stay on one line, as a signature does.
  const signature = fitWords(name.replaceAll(" ", " "), { width: INNER - 24, height: 210, most: 200, lineHeight: 1 }, inkedWidth);
  context.font = hand(signature.size);
  context.lineWidth = signature.size * 0.014;
  const signedAt = BAND_TOP + 262;
  context.fillText(signature.lines[0], MARGIN + 12, signedAt);
  context.strokeText(signature.lines[0], MARGIN + 12, signedAt);
  context.fillRect(MARGIN, BAND_TOP + 300, INNER, 6);

  const measure = (text: string, size: number) => {
    context.font = wide(size);
    return context.measureText(text).width;
  };
  const title = fitWords(`for ${award}`, { width: INNER, height: 160, most: 84, lineHeight: 1.04 }, measure);
  context.font = wide(title.size);
  title.lines.forEach((text, index) => context.fillText(text, MARGIN, BAND_TOP + 330 + title.size * (0.82 + index * 1.04)));
}

async function loadLogo(): Promise<HTMLImageElement> {
  const logo = new Image();
  logo.src = withBasePath("/logo-black.png");
  await logo.decode();
  return logo;
}

/** The server lets pages show data: pictures but not blob: ones. */
function asDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
