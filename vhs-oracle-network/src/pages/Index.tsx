import { useEffect, useRef, useState } from "react";
import { CRTFrame } from "@/components/CRTFrame";
import { BroadcastHeader } from "@/components/BroadcastHeader";
import { TarotSection } from "@/components/TarotSection";
import { HostsSection } from "@/components/HostsSection";
import { ScheduleSection } from "@/components/ScheduleSection";
import { CommercialsSection } from "@/components/CommercialsSection";
import { HotlineOverlay } from "@/components/HotlineOverlay";
import { HotlineTicker } from "@/components/HotlineTicker";
import { OracleChat } from "@/components/OracleChat";
import { StyleGuide } from "@/components/StyleGuide";
import { AudioController } from "@/components/AudioController";
import { StaticBurst, useStaticBurst, StaticBurstAuto } from "@/components/StaticBurst";
import { EasterEgg } from "@/components/EasterEgg";
import { SigilCursor } from "@/components/SigilCursor";
import { playChannelChange } from "@/lib/channelSound";

const Index = () => {
  const feedRef = useRef<HTMLDivElement>(null);
  const [hotline, setHotline] = useState(false);
  const [oracle, setOracle] = useState(false);
  const burst = useStaticBurst();

  const tuneIn = () => {
    playChannelChange();
    burst.trigger();
    setTimeout(() => feedRef.current?.scrollIntoView({ behavior: "smooth" }), 400);
  };

  // Channel-surf hotkey: ArrowLeft / ArrowRight cycles section anchors with a
  // brief static burst between jumps. Disabled while typing in form fields
  // and respects prefers-reduced-motion (instant scroll, no burst).
  useEffect(() => {
    const SECTION_IDS = ["main", "tarot", "hosts", "schedule", "commercials", "style-guide"];
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      const tag = t?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t?.isContentEditable) return;
      e.preventDefault();
      // Resolve current section by checking which anchor is closest to top.
      const positions = SECTION_IDS
        .map((id) => {
          const el = id === "main" ? feedRef.current : document.getElementById(id);
          return { id, top: el ? el.getBoundingClientRect().top : Infinity };
        });
      const currentIdx = positions.reduce((best, p, i) => {
        const cur = positions[best];
        return Math.abs(p.top) < Math.abs(cur.top) ? i : best;
      }, 0);
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const nextIdx = (currentIdx + dir + SECTION_IDS.length) % SECTION_IDS.length;
      const nextId = SECTION_IDS[nextIdx];
      const target = nextId === "main" ? feedRef.current : document.getElementById(nextId);
      if (!target) return;
      playChannelChange();
      if (reduced) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
      } else {
        burst.trigger();
        setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [burst]);

  return (
    <CRTFrame>
      <a href="#main" className="skip-link">▶ SKIP TO BROADCAST</a>
      <SigilCursor />
      <StaticBurst active={burst.active} />
      <StaticBurstAuto />
      <EasterEgg />

      <BroadcastHeader onTuneIn={tuneIn} />

      <HotlineTicker onOpen={() => setHotline(true)} />

      <nav className="sticky top-0 z-40 bg-void/90 border-b border-neon-blue/40 backdrop-blur">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between px-4 py-2 gap-3">
          <div className="font-display text-xl text-chroma">VHS·ORACLE</div>
          <div className="flex flex-wrap gap-3 sm:gap-5 font-osd text-xl">
            {[
              ["TAROT", "tarot"],
              ["HOSTS", "hosts"],
              ["SCHEDULE", "schedule"],
              ["ADS", "commercials"],
              ["GUIDE", "style-guide"],
            ].map(([label, id]) => (
              <a key={id} href={`#${id}`}
                 onClick={() => playChannelChange()}
                 className="text-neon-blue text-glow-blue hover-chroma">
                ▸ {label}
              </a>
            ))}
            <button
              onClick={() => { playChannelChange(); setHotline(true); }}
              className="text-neon-magenta text-glow-magenta hover-chroma"
            >
              ☎ HOTLINE
            </button>
            <button
              onClick={() => { playChannelChange(); setOracle(true); }}
              className="text-neon-green text-glow-green hover-chroma"
            >
              ▨ CONSULT
            </button>
          </div>
        </div>
      </nav>

      <main id="main" ref={feedRef} tabIndex={-1} className="focus:outline-none">
        <TarotSection />
        <CommercialsSection />
        <HostsSection />
        <ScheduleSection />
        <StyleGuide />
      </main>

      <footer className="border-t border-neon-magenta/40 py-8 px-4 text-center font-osd text-muted-foreground">
        <div className="text-neon-green text-glow-green text-2xl">▌ END OF BROADCAST DAY ▌</div>
        <div className="mt-2">© 1987 VHS ORACLE NETWORK · CHANNEL 87 · ALL FREQUENCIES RESERVED</div>
        <div className="mt-1">PLEASE STAND BY · TECHNICAL DIFFICULTIES · TRACKING ▓▓▓░░</div>
        <div className="mt-4 text-base text-neon-blue text-glow-blue">
          TRANSMITTED BY{" "}
          <a
            href="https://101dev.xyz"
            target="_blank"
            rel="noreferrer noopener"
            data-cursor="target"
            className="hover-chroma underline decoration-dotted underline-offset-4"
          >
            @nether03 · 101dev.xyz
          </a>{" "}
          ·{" "}
          <a
            href="https://github.com/Nether03"
            target="_blank"
            rel="noreferrer noopener"
            data-cursor="target"
            className="hover-chroma underline decoration-dotted underline-offset-4"
          >
            github
          </a>
        </div>
      </footer>

      <HotlineOverlay open={hotline} onClose={() => setHotline(false)} />
      <OracleChat open={oracle} onClose={() => setOracle(false)} />
      <AudioController />
    </CRTFrame>
  );
};

export default Index;
