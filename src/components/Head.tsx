/** Bona Nova sets ʻ so tight that it touches the ear of the g. This opens the pair a little in headings. */
export const Head = ({ children }: { children: string }) => (
  <>{children.split(/([gG])(?=ʻ)/).map((part, i) => (i % 2 ? <span key={i} style={{ letterSpacing: "0.07em" }}>{part}</span> : part))}</>
);
