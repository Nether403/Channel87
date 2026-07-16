import { ReactNode } from "react";

export const CRTFrame = ({ children }: { children: ReactNode }) => (
  <div className="relative min-h-screen scanlines cursor-sigil">
    <div className="grain" aria-hidden />
    <div className="tracking-line" aria-hidden />
    {children}
  </div>
);
