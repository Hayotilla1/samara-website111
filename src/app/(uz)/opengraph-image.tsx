import { uz as t } from "@/content/uz";
import { shareImage, SHARE_SIZE } from "@/lib/share-image";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = t.meta.shareAlt;

export default function Image() {
  return shareImage(t);
}
