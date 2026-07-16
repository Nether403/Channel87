import { createFileRoute } from "@tanstack/react-router";
import { AmbientLayer } from "../components/AmbientLayer";
import { StaticBoot } from "../components/StaticBoot";
import { ChatWindow } from "../components/ChatWindow";
import { TitleBanner } from "../components/TitleBanner";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div
      className="relative min-h-screen w-full overflow-hidden"
      style={{ background: "#000008" }}
    >
      <AmbientLayer />
      <StaticBoot />

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-start px-4 py-10 md:py-14">
        <TitleBanner />

        <ChatWindow />


        <footer className="mt-8 max-w-2xl text-center text-[9px] leading-relaxed tracking-[0.3em] text-muted-foreground">
          <span className="sw-neon-acid">◉</span> SIGNAL COURTESY OF SYNTHWAVE-7
          // IF YOU HEAR THIS, YOU ARE ALREADY ON THE FREQUENCY
        </footer>
      </main>
    </div>
  );
}
