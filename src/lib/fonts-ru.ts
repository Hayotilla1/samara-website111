import { Bona_Nova, Onest } from "next/font/google";
const display = Bona_Nova({ weight: "400", subsets: ["cyrillic", "latin"], variable: "--display", display: "swap" });
const text = Onest({ subsets: ["cyrillic", "latin"], variable: "--text", display: "swap" });
export const fonts = `${display.variable} ${text.variable}`;
