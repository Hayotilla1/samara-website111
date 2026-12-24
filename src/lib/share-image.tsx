import "server-only";
import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { Dict } from "@/content/uz";
import { venue } from "@/content/venue";
import { facadeSvg, photoFile } from "./photos";

export const SHARE_SIZE = { width: 1200, height: 630 };
const font = (f: string) => fs.readFileSync(path.join(process.cwd(), "src", "assets", f));

/** The picture Telegram shows under the link. Uses public/photos/exterior if it exists. */
export async function shareImage(t: Dict) {
  const file = photoFile("exterior");
  const photo = file && (await sharp(file).rotate().resize(1200, 470, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer());
  const src = photo ? `data:image/jpeg;base64,${photo.toString("base64")}` : `data:image/svg+xml;base64,${Buffer.from(facadeSvg().replace('width="800" height="460" viewBox="0 0 800 460"', 'width="1200" height="494" viewBox="-158 0 1116 460"')).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#DCE5E1", position: "relative", fontFamily: "Bona" }}>
        <img src={src} alt="" width={1200} height={photo ? 470 : 494} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 164, background: "#07332F", color: "#EEF1EF", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 56px" }}>
          <div style={{ fontSize: 50, display: "flex" }}>{t.hero.title}</div>
          <div style={{ fontSize: 30, fontFamily: "Onest", display: "flex" }}>{venue.phone.value.text}</div>
        </div>
      </div>
    ),
    { ...SHARE_SIZE, fonts: [{ name: "Bona", data: font("BonaNova-Regular.ttf") }, { name: "Onest", data: font("Onest-Regular.ttf") }] },
  );
}
