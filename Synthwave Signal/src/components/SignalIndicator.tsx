export function SignalIndicator({ thinking }: { thinking: boolean }) {
  const bars = [0, 1, 2, 3, 4];
  return (
    <div className="flex items-center gap-3 rounded-md border border-cyan-500/30 bg-[#0a0014]/80 px-3 py-1.5">
      <span
        className="sw-neon-cyan text-[10px] tracking-[0.3em]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        SIGNAL
      </span>
      <div className="flex h-4 items-end gap-[3px]">
        {bars.map((i) => (
          <span
            key={i}
            className={thinking ? "sw-bar" : ""}
            style={{
              width: 3,
              height: `${(i + 1) * 20}%`,
              background: thinking ? "var(--sw-cyan)" : "rgba(0,255,255,0.35)",
              boxShadow: thinking ? "0 0 6px var(--sw-cyan)" : "none",
              animationDelay: `${i * 0.12}s`,
            }}
          />
        ))}
      </div>
      <span
        className={
          thinking
            ? "sw-neon-magenta text-[10px] tracking-[0.3em]"
            : "sw-neon-acid text-[10px] tracking-[0.3em]"
        }
        style={{ fontFamily: "var(--font-display)" }}
      >
        {thinking ? "RX" : "LOCKED"}
      </span>
    </div>
  );
}
