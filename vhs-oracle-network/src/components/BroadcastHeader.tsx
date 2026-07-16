import { useEffect, useState } from "react";
import { WebGLHero } from "./WebGLHero";

export const BroadcastHeader = ({ onTuneIn }: { onTuneIn?: () => void }) => {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const ss = String(d.getSeconds()).padStart(2, "0");
      setTime(`${hh}:${mm}:${ss}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="relative w-full h-[70vh] min-h-[420px] overflow-hidden border-b-2 border-neon-magenta/50 box-glow-magenta">
      <div className="absolute inset-0">
        <WebGLHero />
      </div>

      {/* OSD overlays */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-8">
        {/* Top bar */}
        <div className="flex items-start justify-between font-osd text-2xl sm:text-3xl">
          <div className="text-glow-blue">
            <div className="text-neon-blue">▌ CH·87</div>
            <div className="text-neon-green text-glow-green text-base sm:text-xl mt-1">SP &nbsp; 00:{time.slice(-5)}</div>
          </div>
          <div className="flex items-center gap-3 text-neon-magenta text-glow-magenta">
            <span className="inline-block w-3 h-3 rounded-full bg-destructive live-dot shadow-[0_0_12px_hsl(var(--destructive))]" />
            <span>LIVE</span>
          </div>
        </div>

        {/* Center title */}
        <div className="text-center pointer-events-auto">
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl text-chroma flicker">
            VHS ORACLE
          </h1>
          <p className="font-osd text-2xl sm:text-3xl mt-2 text-neon-green text-glow-green tracking-widest">
            ░░ CHANNEL 87 — LATE NIGHT BROADCAST ░░
          </p>
          <button
            onClick={onTuneIn}
            className="mt-6 font-osd text-2xl sm:text-3xl px-8 py-2 border-2 border-neon-blue text-neon-blue text-glow-blue box-glow-blue hover-chroma bg-void/40 hover:bg-neon-blue/10 transition-colors"
          >
            ▶ TUNE IN
          </button>
        </div>

        {/* Bottom bar */}
        <div className="flex items-end justify-between font-osd text-lg sm:text-xl">
          <div className="text-neon-blue text-glow-blue">REC ● {time}</div>
          <div className="text-neon-magenta text-glow-magenta">TRACKING ▓▓▓▓░░</div>
        </div>
      </div>
    </header>
  );
};
