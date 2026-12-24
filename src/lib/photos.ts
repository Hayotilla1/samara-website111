import "server-only";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export type PhotoName = "exterior" | "garden" | "entrance" | "hall" | "dome" | "table" | "food";
export type Picture = { src: string; width: number; height: number; isPhoto: boolean };
const DIR = path.join(process.cwd(), "public", "photos");

export const photoFile = (name: PhotoName) =>
  ["jpg", "jpeg", "png", "webp", "avif"].map((ext) => path.join(DIR, `${name}.${ext}`)).find((f) => fs.existsSync(f));

/** Your photo from public/photos if it exists, otherwise the drawing. Read once, when the site is built. */
export async function picture(name: PhotoName): Promise<Picture> {
  const file = photoFile(name);
  if (!file) return { src: `/art/${name}.svg`, width: 800, height: name === "exterior" ? 460 : 800, isPhoto: false };
  const m = await sharp(file).metadata();
  const turned = (m.orientation ?? 1) >= 5; // phone photos are often stored sideways
  return { src: `/photos/${path.basename(file)}`, width: (turned ? m.height : m.width)!, height: (turned ? m.width : m.height)!, isPhoto: true };
}

export const facadeSvg = () => fs.readFileSync(path.join(process.cwd(), "public", "art", "exterior.svg"), "utf8");
