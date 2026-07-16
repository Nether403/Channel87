import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StaticBurst, useStaticBurst } from "@/components/StaticBurst";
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

// Portraits are static assets in `public/hosts/<handle>.jpg`. If a file isn't
// present the <img> onError handler falls back to the procedural SigilAvatar,
// so the channel always looks complete. `portrait_url` in the fixtures may also
// override with an explicit path.
const resolvePortrait = (h: Host): string | null =>
  h.portrait_url ?? `/hosts/${h.handle}.jpg`;

const SigilAvatar = ({ seed }: { seed: string }) => {
  // deterministic color from name
  const hue = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <defs>
        <radialGradient id={`g-${seed}`} cx="50%" cy="50%">
          <stop offset="0%" stopColor={`hsl(${hue} 100% 60%)`} stopOpacity="0.9" />
          <stop offset="100%" stopColor="hsl(270 50% 5%)" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#g-${seed})`} />
      <g stroke={`hsl(${(hue + 60) % 360} 100% 70%)`} strokeWidth="0.8" fill="none" opacity="0.85">
        <circle cx="50" cy="50" r="34" />
        <polygon points="50,18 60,80 16,40 84,40 40,80" />
        <circle cx="50" cy="50" r="14" />
      </g>
      {/* scanlines */}
      <g fill="hsl(0 0% 0% / 0.35)">
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x="0" y={i * 3.5} width="100" height="1.2" />)}
      </g>
    </svg>
  );
};

export const HostsSection = () => {
  // Curated cast ships in the bundle — no round-trip, no DB.
  const hosts: Host[] = HOSTS_FIXTURE;
  const navigate = useNavigate();
  const burst = useStaticBurst();

  const openHost = (handle: string) => {
    burst.trigger();
    setTimeout(() => navigate(`/host/${handle}`), 450);
  };

  return (
    <section id="hosts" className="py-16 px-4 border-t border-neon-blue/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="font-osd text-neon-green text-glow-green text-2xl">▌ SEGMENT 03</div>
          <h2 className="font-display text-3xl sm:text-5xl text-chroma mt-2">YOUR HOSTS</h2>
          <p className="font-mono text-muted-foreground mt-3 max-w-xl mx-auto">
            Five eccentric psychics broadcasting from undisclosed transmitters.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {hosts.map((h) => (
            <HostTile
              key={h.id}
              host={h}
              onOpen={() => openHost(h.handle)}
            />
          ))}
        </div>
      </div>
      <StaticBurst active={burst.active} />
    </section>
  );
};

const HostTile = ({ host: h, onOpen }: { host: Host; onOpen: () => void }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const portrait = useMemo(() => resolvePortrait(h), [h]);
  const showImg = !!portrait && !imgFailed;

  return (
    <article
      role="button"
      tabIndex={0}
      data-cursor="target"
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onOpen(); }}
      className="tile bg-void/70 border border-neon-magenta/40 box-glow-magenta hover:border-neon-magenta cursor-pointer"
    >
      <div className="aspect-square relative overflow-hidden border-b border-neon-magenta/40">
        {showImg ? (
          <>
            <img
              src={portrait!}
              alt={`Portrait of psychic host ${h.name}`}
              width={768}
              height={768}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
            {/* CRT scanline overlay on top of the photo */}
            <div className="absolute inset-0 pointer-events-none scanlines opacity-60" />
          </>
        ) : (
          <SigilAvatar seed={h.handle} />
        )}
        <div className="absolute top-2 left-2 font-osd text-neon-green text-glow-green text-lg drop-shadow-[0_0_4px_rgba(0,0,0,0.9)]">@{h.handle}</div>
        <div className="absolute bottom-2 right-2 font-osd text-destructive text-sm flex items-center gap-1 drop-shadow-[0_0_4px_rgba(0,0,0,0.9)]">
          <span className="w-2 h-2 rounded-full bg-destructive live-dot" /> REC
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-display text-xl text-neon-magenta text-glow-magenta">{h.name}</h3>
        <p className="font-osd text-neon-blue text-glow-blue text-lg mt-1">"{h.tagline}"</p>
        <p className="font-mono text-sm text-foreground/80 mt-3 leading-relaxed">{h.bio}</p>
        {h.segment_caption && (
          <p className="font-osd text-neon-green text-glow-green text-base mt-3 border-t border-neon-green/30 pt-2">
            ▶ {h.segment_caption}
          </p>
        )}
      </div>
    </article>
  );
};
