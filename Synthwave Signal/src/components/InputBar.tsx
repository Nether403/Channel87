import { useState, type FormEvent, type KeyboardEvent } from "react";

export function InputBar({
  onSend,
  disabled,
}: {
  onSend: (text: string) => void;
  disabled: boolean;
}) {
  const [value, setValue] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!v || disabled) return;
    onSend(v);
    setValue("");
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) submit(e as unknown as FormEvent);
  };

  return (
    <form
      onSubmit={submit}
      className="group relative flex items-center gap-3 border-t-2 border-cyan-500/40 bg-[#05000d] px-4 py-3 focus-within:border-cyan-400 focus-within:shadow-[0_0_20px_rgba(0,255,255,0.35)]"
    >
      <span
        className="sw-neon-acid whitespace-nowrap text-lg tracking-[0.15em]"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        C:\SYNTHWAVE&gt;
      </span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKey}
        disabled={disabled}
        placeholder={disabled ? "awaiting response..." : "type your transmission"}
        className="flex-1 bg-transparent text-[#e0ffe0] outline-none placeholder:text-[#3d4a3d] disabled:opacity-50"
        style={{ fontFamily: "var(--font-mono)", fontSize: 20 }}
        autoFocus
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="sw-neon-magenta border px-4 py-1.5 text-[10px] tracking-[0.35em] transition disabled:opacity-40"
        style={{
          fontFamily: "var(--font-display)",
          background: "#1a0022",
          borderColor: "rgba(255,0,255,0.6)",
          boxShadow: "0 0 12px rgba(255,0,255,0.35)",
        }}
      >
        ▶ TRANSMIT
      </button>
    </form>
  );
}
