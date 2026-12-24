/** Geometry of the hall plan. The plan is a 360 × 360 square; the hall is a circle inside it. */
export const HALL = { size: 360, centre: 180, radius: 170, table: 13.6 };
const FOCUS = { x: 180, y: -60 }; // rows are arcs around a point behind the stage

export type Slot = { x: number; y: number };

/** Places for tables, nearest to the stage first, from the middle aisle outwards. */
export function hallSlots(count: number): Slot[] {
  const out: Slot[] = [];
  for (let r = 143; r < 420; r += 33.4) {
    const row: (Slot & { a: number })[] = [];
    for (let k = 0; ; k++) {
      const a = 20.5 / r + (k * 33) / r;
      if (a > 1.5) break;
      for (const side of [-1, 1]) {
        const x = FOCUS.x + side * r * Math.sin(a);
        const y = FOCUS.y + r * Math.cos(a);
        const inside = Math.hypot(x - HALL.centre, y - HALL.centre) < HALL.radius - HALL.table - 1.5;
        const besideStage = y > 74 || (y > 60 && Math.abs(x - HALL.centre) > 88);
        if (inside && besideStage) row.push({ x: round(x), y: round(y), a });
      }
    }
    out.push(...row.sort((p, q) => p.a - q.a).map(({ x, y }) => ({ x, y })));
  }
  return out.slice(0, count);
}
const round = (v: number) => Math.round(v * 10) / 10;

export const tablesFor = (guests: number, seats: number) => Math.ceil(guests / seats);
