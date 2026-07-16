// In-world broadcast stations SYNTHWAVE-7 hops between.
// Kept in one place so headers, system prompt hints, and future
// station effects (colour tint, tag lines) stay in sync.

export type Station = {
  id: string;
  freq: string; // MHz / kHz label
  region: string; // where it "originates"
  tagline: string; // short in-character blurb
};

export const STATIONS: Station[] = [
  {
    id: "PIRATE.7",
    freq: "88.3 MHz",
    region: "COAST // OFFSHORE",
    tagline: "unlicensed // rolling reels",
  },
  {
    id: "ORBITAL-C",
    freq: "12.4 GHz",
    region: "GEOSYNC // NIGHT-SIDE",
    tagline: "downlink from the dark half",
  },
  {
    id: "NIGHT.OWL.BBS",
    freq: "2400 BAUD",
    region: "DIAL-UP // AREA 415",
    tagline: "sysop asleep // door open",
  },
  {
    id: "PHOSPHOR-9",
    freq: "104.1 MHz",
    region: "SUBURBS // BASEMENT TX",
    tagline: "warm tubes, warmer secrets",
  },
  {
    id: "TAPE-DECK.LIVE",
    freq: "CH.07",
    region: "MAGNETIC // LOCAL",
    tagline: "prerecorded, still breathing",
  },
  {
    id: "MIDNIGHT.MUX",
    freq: "1710 kHz",
    region: "AM // BORDER BLASTER",
    tagline: "skywave after 23:00",
  },
  {
    id: "NEON.RELAY",
    freq: "97.7 MHz",
    region: "DOWNTOWN // ROOFTOP",
    tagline: "bouncing off the strip",
  },
  {
    id: "VECTOR-13",
    freq: "40.68 MHz",
    region: "GRID // INDUSTRIAL",
    tagline: "arcade harmonics",
  },
];

const STATION_BY_ID: Record<string, Station> = Object.fromEntries(
  STATIONS.map((s) => [s.id, s]),
);

export function pickStation(exclude?: string): Station {
  const pool = exclude
    ? STATIONS.filter((s) => s.id !== exclude)
    : STATIONS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getStation(id?: string): Station | undefined {
  if (!id) return undefined;
  return STATION_BY_ID[id];
}
