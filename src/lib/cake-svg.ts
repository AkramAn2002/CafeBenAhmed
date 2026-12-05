import { FLAVORS, SHAPES, type CakeConfig } from "./cake";

const HEART = "M50,88 C20,65 0,48 0,28 C0,12 12,0 27,0 C38,0 46,7 50,15 C54,7 62,0 73,0 C88,0 100,12 100,28 C100,48 80,65 50,88 Z";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

/** Illustration SVG du gâteau (aperçu en direct, avant la photo IA). */
export function cakeSVG(c: CakeConfig, opts: { plate?: boolean } = {}): string {
  const f = FLAVORS[c.flavor];
  const dims = ([[270, 98], [206, 86], [146, 74]] as const).slice(0, c.tiers);
  const cx = 210;
  let bottom = 372;
  const tiers: { svg: string; w: number; h: number; top: number; ry: number }[] = [];
  for (const [w, h] of dims) {
    const x = cx - w / 2, top = bottom - h, ry = Math.round(w * 0.13), sq = c.shape === "carre";
    const body = sq
      ? `M${x},${top} L${x},${bottom} L${x + w},${bottom} L${x + w},${top} Z`
      : `M${x},${top} L${x},${bottom} A${w / 2},${ry} 0 0 0 ${x + w},${bottom} L${x + w},${top} Z`;
    let topD: string, topT = "";
    if (sq) topD = `M${x},${top} L${x + w},${top} L${x + w - 22},${top - ry * 1.5} L${x + 22},${top - ry * 1.5} Z`;
    else if (c.shape === "coeur") {
      const sx = w / 100, sy = (ry * 2.5) / 88;
      topD = HEART;
      topT = `translate(${cx - 50 * sx},${top - 50 * sy}) scale(${sx},${sy})`;
    } else topD = `M${x},${top} A${w / 2},${ry} 0 1 0 ${x + w},${top} A${w / 2},${ry} 0 1 0 ${x},${top} Z`;
    const edge = (xi: number, y0: number) => (sq ? y0 : y0 + ry * Math.sqrt(Math.max(0, 1 - ((xi - cx) / (w / 2)) ** 2)));
    const n = Math.round(w / 13);
    let beads = "", pearls = "";
    for (let j = 0; j <= n; j++) {
      const xi = x + (w * j) / n;
      beads += `<circle cx="${xi}" cy="${edge(xi, top)}" r="5" fill="${f.bead}"/><circle cx="${xi}" cy="${edge(xi, bottom) - 2}" r="6" fill="${f.bead}"/>`;
      if (c.decos.perles && j % 2 === 1) pearls += `<circle cx="${xi}" cy="${edge(xi, top + h * 0.5)}" r="3.4" fill="#D9B45A"/>`;
    }
    tiers.push({
      svg: `<g><path d="${body}" fill="${f.body}"/><rect x="${x + 12}" y="${top + 14}" width="10" height="${h - 26}" rx="5" fill="#fff" opacity=".22"/><path d="${topD}"${topT ? ` transform="${topT}"` : ""} fill="${f.top}"/>${pearls}${beads}</g>`,
      w, h, top, ry,
    });
    bottom = sq ? top - ry * 0.6 : top + ry * 0.2;
  }
  const last = tiers[tiers.length - 1], first = tiers[0], s = last.w / 146;
  let deco = "";
  if (c.decos.fleurs) {
    const pts = [[-0.36, 0.42], [0.34, 0.5], [-0.2, 0.68]].map(([dx, dy]) => [cx + dx * first.w, first.top + first.h * dy]);
    if (tiers.length > 1) pts.push([cx + 0.3 * tiers[1].w, tiers[1].top + tiers[1].h * 0.5]);
    for (const [X, Y] of pts)
      deco += `<g transform="translate(${X},${Y})"><circle cy="-8" r="7" fill="#F2A7B5"/><circle cx="8" cy="-2" r="7" fill="#F2A7B5"/><circle cx="5" cy="7" r="7" fill="#EE95A6"/><circle cx="-5" cy="7" r="7" fill="#EE95A6"/><circle cx="-8" cy="-2" r="7" fill="#F2A7B5"/><circle r="4" fill="#F6D57A"/></g>`;
  }
  if (c.decos.macarons)
    for (const [dx, dy, col] of [[-46, 2, "#B9D7C9"], [46, 2, "#F2C6CF"], [0, -10, "#F3E1A8"]] as const)
      deco += `<g transform="translate(${cx + dx * s},${last.top + dy})"><rect x="-13" y="-10" width="26" height="8" rx="4" fill="${col}"/><rect x="-12" y="-3" width="24" height="4" rx="2" fill="#FFF7EC"/><rect x="-13" y="0" width="26" height="8" rx="4" fill="${col}"/></g>`;
  if (c.decos.fruits)
    [[-38, -4], [-14, -12], [12, -3], [36, -10], [-2, 6], [-26, 8], [24, 9]].forEach(([dx, dy], k) => {
      const fx = cx + dx * s, fy = last.top + dy * s * 0.8;
      deco += `<ellipse cx="${fx + 5}" cy="${fy - 7}" rx="6" ry="3" fill="#5E8C4F"/><circle cx="${fx}" cy="${fy}" r="${8 + (k % 3)}" fill="${k % 3 === 2 ? "#6C2B5F" : "#C0283A"}"/><circle cx="${fx - 3}" cy="${fy - 3}" r="2.2" fill="#fff" opacity=".55"/>`;
    });
  if (c.decos.couronne) {
    const ty = last.top - last.ry - (c.decos.fruits || c.decos.macarons ? 34 : 22);
    deco += `<g transform="translate(${cx},${ty})"><path d="M-30,18 L-30,-8 L-15,6 L0,-22 L15,6 L30,-8 L30,18 Z" fill="#D9B45A"/><rect x="-32" y="20" width="64" height="7" rx="3" fill="#C9A045"/><circle cy="-24" r="5" fill="#F2DFA0"/><circle cx="-30" cy="-10" r="4" fill="#F2DFA0"/><circle cx="30" cy="-10" r="4" fill="#F2DFA0"/></g>`;
  }
  const msg = c.message || "";
  const size = Math.max(12, Math.min(24, Math.round(560 / Math.max(msg.length, 10))));
  const msgY = first.top + first.h * (c.decos.fleurs ? 0.3 : 0.58);
  const plateY = 372 + Math.round(270 * 0.13);
  const plate = opts.plate === false ? "" : `<ellipse cx="210" cy="${plateY + 14}" rx="185" ry="34" fill="#000" opacity=".08"/><ellipse cx="210" cy="${plateY + 4}" rx="178" ry="30" fill="#fff" stroke="#E4D8C6"/>`;
  const label = `Gâteau ${SHAPES[c.shape].toLowerCase()} à ${c.tiers} étage(s), glaçage ${f.label.toLowerCase()}`;
  return `<svg viewBox="0 0 420 430" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${plate}${tiers.map((t) => t.svg).join("")}${deco}<text x="210" y="${msgY}" fill="${f.text}" text-anchor="middle" dominant-baseline="middle" style="font-family:var(--font-display),Georgia,serif;font-style:italic;font-size:${size}px;font-weight:600">${esc(msg)}</text></svg>`;
}
