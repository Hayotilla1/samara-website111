import { Bona_Nova, Onest } from "next/font/google";
// Forum and Golos Text have no ʻ (U+02BB), which Uzbek oʻ and gʻ need. These two have it, and full Russian.
// `subsets` only decides what is loaded early; every other alphabet still loads when the page uses it.
const display = Bona_Nova({ weight: "400", subsets: ["latin"], variable: "--display", display: "swap" });
const text = Onest({ subsets: ["latin"], variable: "--text", display: "swap" });
export const fonts = `${display.variable} ${text.variable}`;
