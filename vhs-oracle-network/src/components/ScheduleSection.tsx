import { SCHEDULE_FIXTURE } from "@/lib/offlineFixtures";

type Row = {
  id: string;
  day: string;
  time_slot: string;
  show_title: string;
  description: string | null;
  hosts: { name: string; handle: string } | null;
};

export const ScheduleSection = () => {
  // Curated broadcast grid ships in the bundle — no round-trip, no DB.
  const rows: Row[] = SCHEDULE_FIXTURE;

  return (
    <section id="schedule" className="py-16 px-4 border-t border-neon-green/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="font-osd text-neon-green text-glow-green text-2xl">▌ SEGMENT 04</div>
          <h2 className="font-display text-3xl sm:text-5xl text-chroma mt-2">BROADCAST SCHEDULE</h2>
          <p className="font-mono text-muted-foreground mt-3">All times PST. Set your VCR.</p>
        </div>

        <div className="border-2 border-neon-blue/60 box-glow-blue bg-void/70 overflow-hidden">
          <div className="grid grid-cols-[80px_1fr_120px] sm:grid-cols-[100px_140px_1fr_180px] font-osd text-neon-magenta text-glow-magenta text-xl border-b-2 border-neon-magenta/50 bg-void px-3 py-2">
            <div>DAY</div>
            <div className="hidden sm:block">TIME</div>
            <div>SHOW</div>
            <div className="text-right">HOST</div>
          </div>
          {rows.map((r, i) => (
            <div key={r.id}
              className={`grid grid-cols-[80px_1fr_120px] sm:grid-cols-[100px_140px_1fr_180px] px-3 py-3 items-start gap-2 ${i % 2 ? "bg-void/40" : "bg-transparent"} hover:bg-neon-magenta/5 transition-colors`}>
              <div className="font-osd text-neon-green text-glow-green text-2xl">{r.day}</div>
              <div className="hidden sm:block font-osd text-neon-blue text-glow-blue text-xl">{r.time_slot}</div>
              <div>
                <div className="font-display text-base sm:text-lg text-neon-magenta text-glow-magenta">{r.show_title}</div>
                <div className="font-osd text-neon-blue sm:hidden text-base">{r.time_slot}</div>
                <div className="font-mono text-xs text-foreground/80 mt-1">{r.description}</div>
              </div>
              <div className="text-right font-osd text-foreground text-base sm:text-lg">
                {r.hosts ? `@${r.hosts.handle}` : "— OPEN —"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
