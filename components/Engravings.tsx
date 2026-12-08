/**
 * The site's own engravings of British things: a crown, and a
 * frieze of London along the foot of every page. Drawn here, in the fine
 * line of the party crests, rather than taken from anyone's emblem. The crown
 * is deliberately not GOV.UK's or the Royal Arms: the site is not the
 * government and must never look like it. It is an ornament, never a mark of
 * approval, and never set beside a party.
 */

type Pt = [number, number];

function bezier(p: Pt[], t: number): Pt {
  const u = 1 - t;
  return [
    u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
    u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1],
  ];
}

// Each arch swells out from the rim, crests at the shoulder and dips to the
// monde in the middle: the silhouette that reads as a crown, not a dome.
const LEFT_ARCH: Pt[] = [
  [10.5, 30],
  [3.5, 17],
  [15, 6.5],
  [24, 14.5],
];
const RIGHT_ARCH: Pt[] = LEFT_ARCH.map(([x, y]) => [48 - x, y] as Pt);
const PEARLS = [0.16, 0.34, 0.52, 0.7, 0.86].flatMap((t) => [bezier(LEFT_ARCH, t), bezier(RIGHT_ARCH, t)]);
const ARCHES = `M${LEFT_ARCH[0]} C${LEFT_ARCH[1]} ${LEFT_ARCH[2]} ${LEFT_ARCH[3]} C${RIGHT_ARCH[2]} ${RIGHT_ARCH[1]} ${RIGHT_ARCH[0]}`;

/** A crown in fine line: beaded arches, a monde and cross, a jewelled band. */
export function Crown({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 48 40"
      className={className}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* The cap inside the arches, a shade of the line colour. */}
      <path d={`${ARCHES}Z`} fillOpacity="0.14" />
      <path d={ARCHES} fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17 30C16.5 22 19 17.5 24 14.5C29 17.5 31.5 22 31 30" fill="none" stroke="currentColor" strokeWidth="1.1" />
      {PEARLS.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="1.55" />
      ))}
      <circle cx="24" cy="11.6" r="2.7" />
      <path d="M23.1 2.2h1.8v7h-1.8zM21.1 4.3h5.8v1.7h-5.8z" />
      {/* Crosses and lozenges along the rim. */}
      <path d="M24 23.6l1.2 1.9 2-.6-1 2.2 1 2.2-2-.6-1.2 1.3-1.2-1.3-2 .6 1-2.2-1-2.2 2 .6z" />
      <path d="M11 24.6l1.6 2.6-1.6 2.6-1.6-2.6zM37 24.6l1.6 2.6-1.6 2.6-1.6-2.6z" />
      <rect x="8.5" y="30" width="31" height="6.2" rx="1.2" />
      <g fill="var(--paper)">
        <ellipse cx="15" cy="33.1" rx="1.5" ry="1.25" />
        <rect x="22.4" y="31.6" width="3.2" height="3" rx="0.6" />
        <ellipse cx="33" cy="33.1" rx="1.5" ry="1.25" />
      </g>
    </svg>
  );
}

/* ---------- The frieze ---------- */

const GROUND = 168;

/** A Georgian terrace: flat fronts, three floors of sash windows, chimney stacks. */
function terrace(x0: number, x1: number, seed: number) {
  const out: string[] = [];
  const panes: string[] = [];
  const heights = [62, 68, 62, 74, 66];
  let i = 0;
  for (let x = x0; x + 36 <= x1; x += 40, i++) {
    const h = heights[(i + seed) % heights.length];
    const top = GROUND - h;
    out.push(`M${x} ${GROUND}V${top}H${x + 40}V${GROUND}`);
    out.push(`M${x} ${top + 4}H${x + 40}`);
    if ((i + seed) % 2 === 0) {
      out.push(`M${x + 34} ${top}V${top - 11}H${x + 46}V${top}`);
      out.push(`M${x + 37} ${top - 11}V${top - 15}M${x + 43} ${top - 11}V${top - 15}`);
    }
    for (let f = 0; f < 3; f++) {
      const y = top + 12 + f * 16;
      if (f > 1 || y + 10 > GROUND - 20) break;
      for (const wx of [8, 17, 26]) panes.push(`M${x + wx} ${y}h6v10h-6z`);
    }
    out.push(`M${x + 8} ${GROUND}v-15h7v15`);
  }
  return { lines: out.join(""), panes: panes.join("") };
}

const TERRACES = [terrace(0, 280, 0), terrace(322, 640, 2), terrace(1300, 1410, 1), terrace(1612, 2000, 3)];

/** The Palace of Westminster from the river: Victoria Tower, the long front, Elizabeth Tower. */
function palace() {
  const d: string[] = [];
  // Victoria Tower, with corner turrets.
  d.push(`M660 ${GROUND}V72H700V${GROUND}`);
  d.push("M660 72V60l3-6 3 6V72M694 72V60l3-6 3 6V72");
  d.push("M676 84h8v26h-8zM676 118h8v26h-8z");
  d.push("M660 96H700M660 150H700");
  // The river front, pinnacled.
  d.push(`M700 118H918`);
  for (let x = 707; x < 918; x += 14) {
    d.push(`M${x} 118v-7l1.5-4 1.5 4v7`);
    d.push(`M${x + 5} 126v14M${x + 5} 148v14`);
  }
  d.push(`M700 144H918`);
  // The Central Tower.
  d.push("M796 118V96H816V118M796 96L806 66L816 96M801 96V84M811 96V84");
  // Elizabeth Tower.
  d.push(`M922 ${GROUND}V74H950V${GROUND}`);
  d.push(`M929 74V${GROUND}M943 74V${GROUND}M922 104H950M922 136H950`);
  d.push("M918 74V40H954V74Z");
  d.push("M918 40l0-8M954 40l0-8M918 32l-1.6 3M918 32l1.6 3M954 32l-1.6 3M954 32l1.6 3");
  d.push("M922 40V28H950V40M927 40V32a2 2 0 0 1 4 0V40M934 40V32a2 2 0 0 1 4 0V40M941 40V32a2 2 0 0 1 4 0V40");
  d.push("M920 28L926 18H946L952 28M926 18L936 0L946 18");
  return d.join("");
}

/** St Paul's: the dome on its colonnaded drum, the lantern and cross. */
function stPauls() {
  const d: string[] = [];
  d.push(`M1420 ${GROUND}V132H1600V${GROUND}M1420 138H1600`);
  for (let x = 1428; x < 1600; x += 12) d.push(`M${x} 144v18`);
  d.push("M1470 132V104H1550V132M1466 104H1554");
  for (let x = 1476; x <= 1544; x += 7) d.push(`M${x} 106v26`);
  d.push("M1480 104V96H1540V104M1478 96H1542");
  d.push("M1482 96C1482 72 1495 60 1510 60C1525 60 1538 72 1538 96");
  d.push("M1496 94C1497 76 1503 64 1510 60M1524 94C1523 76 1517 64 1510 60");
  d.push("M1505 60V46H1515V60M1503 46H1517M1507 46C1507 40 1513 40 1513 46");
  d.push("M1510 40V28M1506.5 32H1513.5");
  return d.join("");
}

/** A street lamp. */
function lamp(x: number) {
  return [
    `M${x} ${GROUND}V114`,
    `M${x - 4} ${GROUND}h8l-1.5-8h-5z`,
    `M${x - 7} 118H${x + 7}`,
    `M${x - 4.5} 112L${x - 6} 100H${x + 6}L${x + 4.5} 112Z`,
    `M${x - 7.5} 100L${x} 94L${x + 7.5} 100`,
  ].join("");
}

/** The K6 kiosk: domed roof, a crown in the pediment, a door of small panes. */
function phoneBox(x: number) {
  const panes: string[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 3; c++) panes.push(`M${x + 6 + c * 7.4} ${100 + r * 7.6}h6v6.2h-6z`);
  }
  return {
    body: `M${x - 2} ${GROUND}V163H${x + 34}V${GROUND}ZM${x + 1} 163V88H${x + 31}V163ZM${x - 1} 88V82H${x + 33}V88ZM${x - 1} 82Q${x + 16} 70 ${x + 33} 82Z`,
    panes: panes.join(""),
    sign: `M${x + 5} 90.5h22v3.5h-22z`,
    crown: `M${x + 12.5} 80.5l1.2-3 1.6 1.8 1.7-2.8 1.7 2.8 1.6-1.8 1.2 3z`,
  };
}

/** A Routemaster, facing left, the open platform at the back. */
function bus(x: number) {
  const w = 170;
  const top = 76;
  const upper: string[] = [];
  for (let wx = x + 22; wx + 16 <= x + w - 8; wx += 19.5) upper.push(`M${wx} 84h15.5v15h-15.5z`);
  const lower: string[] = [];
  for (let wx = x + 30; wx + 16 <= x + w - 30; wx += 19.5) lower.push(`M${wx} 112h15.5v15h-15.5z`);
  return {
    body: `M${x} 160V${top + 12}Q${x} ${top} ${x + 12} ${top}H${x + w - 12}Q${x + w} ${top} ${x + w} ${top + 12}V160Z`,
    windows: [
      `M${x + 4} 82h13v7h-13z`,
      ...upper,
      `M${x + 4} 110h18v18h-18z`,
      ...lower,
      `M${x + w - 24} 108h20v52h-20z`,
      `M${x + 3} 146h6v8h-6z`,
    ].join(""),
    band: `M${x} 104.5H${x + w}`,
    pole: `M${x + w - 14} 108V160`,
    wheels: [x + 30, x + w - 46],
  };
}

const PHONE = phoneBox(1022);
const BUS = bus(1090);

/**
 * London along the foot of the page: a terrace, a church spire, Parliament
 * from the river, a lamp, a telephone kiosk, a Routemaster, St Paul's. One
 * fine line in the ink colour; only the kiosk and the bus are red, as they
 * are in the street. Wide screens see all of it; a phone sees the middle,
 * Parliament to the bus.
 */
export function LondonFrieze({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 2000 170"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeLinejoin="round">
        {/* The terraces sit back, fainter, so the landmarks lead. */}
        {TERRACES.map((t, i) => (
          <path key={i} d={t.lines + t.panes} opacity="0.5" vectorEffect="non-scaling-stroke" />
        ))}
        {/* A church spire in the terrace. */}
        <path opacity="0.6" d={`M290 ${GROUND}V104H312V${GROUND}M290 120H312M296 104V90H306V104M294 90L301 52L308 90M301 52V44M298 47H304`} vectorEffect="non-scaling-stroke" />
        <path d={palace()} vectorEffect="non-scaling-stroke" />
        <circle cx="936" cy="57" r="11.5" vectorEffect="non-scaling-stroke" />
        <circle cx="936" cy="57" r="9" vectorEffect="non-scaling-stroke" />
        <path d="M936 57V50M936 57L941 59" vectorEffect="non-scaling-stroke" />
        <path d={lamp(990) + lamp(1280)} vectorEffect="non-scaling-stroke" />
        <path d={stPauls()} vectorEffect="non-scaling-stroke" />
        <path d={`M0 ${GROUND}.5H2000`} vectorEffect="non-scaling-stroke" />
      </g>

      {/* The kiosk. */}
      <path d={PHONE.body} fill="var(--oxblood)" />
      <path d={PHONE.panes + PHONE.sign} fill="var(--paper)" />
      <path d={PHONE.crown} fill="var(--paper)" />

      {/* The bus. */}
      <path d={BUS.body} fill="var(--oxblood)" />
      <path d={BUS.windows} fill="var(--paper)" />
      <path d={BUS.band} stroke="var(--paper)" strokeWidth="2.4" />
      <path d={BUS.pole} stroke="var(--oxblood)" strokeWidth="2" />
      {BUS.wheels.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="160" r="8.5" fill="var(--ink)" />
          <circle cx={cx} cy="160" r="3" fill="var(--paper)" />
        </g>
      ))}
    </svg>
  );
}
