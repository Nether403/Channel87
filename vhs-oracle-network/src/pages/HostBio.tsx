import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CRTFrame } from "@/components/CRTFrame";
import { StaticBurst, useStaticBurst } from "@/components/StaticBurst";
import { SigilCursor } from "@/components/SigilCursor";
import { HOSTS_FIXTURE } from "@/lib/offlineFixtures";

type Host = {
  id: string;
  name: string;
  handle: string;
  tagline: string | null;
  bio: string | null;
  segment_caption: string | null;
  portrait_url: string | null;
};

// Procedural VHS "segment" — a self-contained looping animated SVG that feels
// like a degraded broadcast tape. No external video files needed.
const VHSSegment = ({ seed }: { seed: string }) => {
  const hue = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const hue2 = (hue + 80) % 360;
  return (
    <div className="relative w-full aspect-video overflow-hidden border border-neon-blue/40 box-glow-blue bg-void">
      <svg viewBox="0 0 320 180" className="w-full h-full block" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`bg-${seed}`} cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={`hsl(${hue} 100% 22%)`} />
            <stop offset="100%" stopColor="hsl(270 60% 4%)" />
          </radialGradient>
          <linearGradient id={`sun-${seed}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={`hsl(${hue} 100% 70%)`} />
            <stop offset="100%" stopColor={`hsl(${hue2} 100% 50%)`} />
          </linearGradient>
        </defs>
        <rect width="320" height="180" fill={`url(#bg-${seed})`} />

        {/* drifting sigil */}
        <g opacity="0.85" stroke={`hsl(${hue2} 100% 70%)`} strokeWidth="0.8" fill="none">
          <g style={{ transformOrigin: "160px 90px", animation: "spin 18s linear infinite" }}>
            <polygon points="160,30 195,135 75,70 245,70 125,135" />
            <circle cx="160" cy="90" r="56" />
            <circle cx="160" cy="90" r="22" />
          </g>
        </g>

        {/* rising sun bars */}
        <g>
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x="0" y={120 + i * 10} width="320" height="3" fill={`url(#sun-${seed})`} opacity={0.5 - i * 0.07} />
          ))}
        </g>

        {/* rolling tracking band */}
        <rect x="0" y="0" width="320" height="14" fill="hsl(0 0% 100% / 0.08)">
          <animate attributeName="y" from="-14" to="180" dur="3.2s" repeatCount="indefinite" />
        </rect>

        {/* scanlines */}
        <g fill="hsl(0 0% 0% / 0.35)">
          {Array.from({ length: 60 }, (_, i) => <rect key={i} x="0" y={i * 3} width="320" height="1.1" />)}
        </g>
      </svg>

      {/* OSD overlays */}
      <div className="absolute top-2 left-2 font-osd text-neon-green text-glow-green text-base">
        ▶ PLAY · SP
      </div>
      <div className="absolute top-2 right-2 font-osd text-destructive text-base flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-destructive live-dot" /> REC
      </div>
      <div className="absolute bottom-2 left-2 font-osd text-neon-blue text-glow-blue text-base">
        @{seed}
      </div>
      <div className="absolute bottom-2 right-2 font-osd text-neon-magenta text-glow-magenta text-base">
        CH 87 · LP
      </div>
    </div>
  );
};

const HostBio = () => {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const [host, setHost] = useState<Host | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const burst = useStaticBurst();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!handle) return;
    // Hosts are curated content bundled with the app — a direct fixture lookup.
    const match = (HOSTS_FIXTURE.find((h) => h.handle === handle) ?? null) as Host | null;
    if (match) setHost(match);
    else setNotFound(true);
  }, [handle]);

  const goBack = () => {
    burst.trigger();
    setLeaving(true);
    setTimeout(() => navigate("/#hosts"), 550);
  };

  return (
    <CRTFrame>
      <SigilCursor />
      <StaticBurst active={burst.active} />
      <div className={leaving ? "rgb-split" : ""}>
        <header className="border-b border-neon-magenta/40 px-4 py-3 flex items-center justify-between max-w-6xl mx-auto">
          <Link to="/" className="font-display text-2xl text-chroma">VHS·ORACLE</Link>
          <button
            onClick={goBack}
            className="font-osd text-xl text-neon-blue text-glow-blue hover-chroma"
          >
            ◀ BACK TO BROADCAST
          </button>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-8">
          {notFound && (
            <div className="text-center py-24">
              <div className="font-osd text-destructive text-2xl">▌ SIGNAL LOST</div>
              <p className="font-mono text-muted-foreground mt-3">No host found at @{handle}.</p>
              <button onClick={goBack} className="mt-6 font-osd text-neon-green text-glow-green text-xl hover-chroma">
                ◀ RETURN TO BROADCAST
              </button>
            </div>
          )}

          {host && (
            <>
              <div className="font-osd text-neon-green text-glow-green text-2xl">▌ HOST DOSSIER</div>
              <h1 className="font-display text-4xl sm:text-6xl text-chroma mt-2">{host.name}</h1>
              <p className="font-osd text-neon-magenta text-glow-magenta text-2xl mt-2">@{host.handle}</p>
              {host.tagline && (
                <p className="font-osd text-neon-blue text-glow-blue text-2xl mt-4 max-w-3xl">"{host.tagline}"</p>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-8">
                <div className="lg:col-span-3 space-y-4">
                  <VHSSegment seed={host.handle} />
                  {host.segment_caption && (
                    <div className="font-osd text-neon-green text-glow-green text-base border-l-2 border-neon-green/50 pl-3">
                      ▶ NOW LOOPING — {host.segment_caption}
                    </div>
                  )}
                </div>

                <aside className="lg:col-span-2 space-y-5">
                  {!imgFailed && (
                    <div className="relative aspect-square overflow-hidden border border-neon-magenta/50 box-glow-magenta">
                      <img
                        src={host.portrait_url ?? `/hosts/${host.handle}.jpg`}
                        alt={`Portrait of psychic host ${host.name}`}
                        width={768}
                        height={768}
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 pointer-events-none scanlines opacity-60" />
                      <div className="absolute top-2 left-2 font-osd text-neon-green text-glow-green text-base drop-shadow-[0_0_4px_rgba(0,0,0,0.9)]">
                        ▶ DOSSIER PHOTO
                      </div>
                      <div className="absolute bottom-2 right-2 font-osd text-destructive text-base flex items-center gap-1 drop-shadow-[0_0_4px_rgba(0,0,0,0.9)]">
                        <span className="w-2 h-2 rounded-full bg-destructive live-dot" /> REC
                      </div>
                    </div>
                  )}
                  <div className="bg-void/70 border border-neon-magenta/40 box-glow-magenta p-5">
                    <h2 className="font-display text-2xl text-neon-magenta text-glow-magenta">▌ BIO</h2>
                    <p className="font-mono text-base text-foreground/90 mt-3 leading-relaxed">
                      {host.bio ?? "Classified. Tape recovered from a thrift-store bin in 1992."}
                    </p>
                    {host.handle === "alignment-oracle" ? (
                      <div className="mt-6 border-t border-neon-magenta/30 pt-3 font-osd text-neon-blue text-glow-blue space-y-1">
                        <div>TRANSMITTER · AMSTERDAM, NL</div>
                        <div>FREQUENCY · 87.0 MHz</div>
                        <div className="pt-2">
                          <span className="text-neon-green text-glow-green">▶ DIRECT LINE</span>
                          <div className="flex flex-col gap-1 mt-1">
                            <a
                              href="mailto:martin@twpf.online"
                              data-cursor="target"
                              className="hover-chroma underline decoration-dotted underline-offset-4 break-all"
                            >
                              martin@twpf.online
                            </a>
                            <a
                              href="mailto:martin@101dev.xyz"
                              data-cursor="target"
                              className="hover-chroma underline decoration-dotted underline-offset-4 break-all"
                            >
                              martin@101dev.xyz
                            </a>
                          </div>
                        </div>
                        <div className="pt-2">
                          <span className="text-neon-green text-glow-green">▶ STATION</span><br />
                          <a
                            href="https://101dev.xyz"
                            target="_blank"
                            rel="noreferrer noopener"
                            data-cursor="target"
                            className="hover-chroma underline decoration-dotted underline-offset-4"
                          >
                            101dev.xyz
                          </a>
                        </div>
                        <div className="pt-2">
                          <span className="text-neon-green text-glow-green">▶ SIGNAL TRACE</span>
                          <div className="flex flex-col gap-1 mt-1">
                            <a
                              href="https://www.linkedin.com/in/mvd101/"
                              target="_blank"
                              rel="noreferrer noopener"
                              data-cursor="target"
                              className="hover-chroma underline decoration-dotted underline-offset-4"
                            >
                              linkedin.com/in/mvd101
                            </a>
                            <a
                              href="https://github.com/Nether03"
                              target="_blank"
                              rel="noreferrer noopener"
                              data-cursor="target"
                              className="hover-chroma underline decoration-dotted underline-offset-4"
                            >
                              github.com/Nether03
                            </a>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-6 border-t border-neon-magenta/30 pt-3 font-osd text-neon-blue text-glow-blue">
                        TRANSMITTER · UNDISCLOSED<br />
                        FREQUENCY · 87.0 MHz<br />
                        AIRTIME · LATE NIGHT
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </CRTFrame>
  );
};

export default HostBio;
