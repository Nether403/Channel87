export const StyleGuide = () => (
  <section id="style-guide" className="py-16 px-4 border-t border-neon-blue/30">
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <div className="font-osd text-neon-green text-glow-green text-2xl">▌ APPENDIX</div>
        <h2 className="font-display text-3xl sm:text-5xl text-chroma mt-2">STYLE GUIDE</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="border-2 border-neon-blue/60 box-glow-blue p-5 bg-void/70">
          <h3 className="font-display text-xl text-neon-blue text-glow-blue mb-3">PALETTE</h3>
          <div className="space-y-2 font-osd text-lg">
            {[
              ["NEON BLUE", "187 100% 50%", "neon-blue"],
              ["HOT MAGENTA", "313 100% 58%", "neon-magenta"],
              ["ACID GREEN", "113 100% 54%", "neon-green"],
              ["DEEP PURPLE", "280 100% 65%", "neon-purple"],
              ["VOID", "270 50% 3%", "void"],
            ].map(([name, hsl, cls]) => (
              <div key={name} className="flex items-center gap-3">
                <div className={`w-8 h-8 border border-foreground/30 bg-${cls}`} style={{ backgroundColor: `hsl(${hsl})` }} />
                <div className="text-foreground">{name}</div>
                <div className="text-muted-foreground text-base ml-auto">hsl({hsl})</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-2 border-neon-magenta/60 box-glow-magenta p-5 bg-void/70">
          <h3 className="font-display text-xl text-neon-magenta text-glow-magenta mb-3">TYPOGRAPHY</h3>
          <div className="space-y-3">
            <div>
              <div className="font-display text-2xl text-chroma">MAJOR MONO</div>
              <div className="font-mono text-xs text-muted-foreground">display headings · channel idents</div>
            </div>
            <div>
              <div className="font-osd text-2xl text-neon-green text-glow-green">VT323 OSD TEXT</div>
              <div className="font-mono text-xs text-muted-foreground">on-screen displays · timecodes · live captions</div>
            </div>
            <div>
              <div className="font-mono text-base text-foreground">IBM Plex Mono — body text and descriptions.</div>
              <div className="font-mono text-xs text-muted-foreground">paragraphs · UI labels</div>
            </div>
          </div>
        </div>

        <div className="border-2 border-neon-green/60 p-5 bg-void/70">
          <h3 className="font-display text-xl text-neon-green text-glow-green mb-3">EFFECTS</h3>
          <ul className="font-mono text-sm space-y-2">
            <li><span className="text-neon-blue text-glow-blue font-osd text-lg">phosphor glow</span> — text-glow-{`{color}`} utility</li>
            <li><span className="text-chroma font-osd text-lg">chromatic aberration</span> — text-chroma utility</li>
            <li><span className="font-osd text-lg flicker text-neon-magenta text-glow-magenta">flicker</span> — .flicker animation</li>
            <li>tracking line drift, SVG grain noise, scanlines, vignette</li>
            <li>WebGL shader: morphing pentacle + drifting sigils + barrel distortion</li>
          </ul>
        </div>

        <div className="border-2 border-neon-blue/60 p-5 bg-void/70">
          <h3 className="font-display text-xl text-neon-blue text-glow-blue mb-3">DATA SCHEMA</h3>
          <pre className="font-mono text-xs text-foreground/90 leading-relaxed overflow-x-auto">
{`tarot_cards   ( name, arcana, upright, reversed )
hosts         ( name, handle, tagline, bio, segment )
schedule      ( day, time_slot, show_title, host )
commercials   ( product, tagline, price, hotline )
callers       ( display_name, city, message )       ← realtime
readings      ( session_id, card_ids[], spread_type )`}
          </pre>
        </div>
      </div>

      <div className="mt-8 text-center font-osd text-muted-foreground">
        EASTER EGG: type <span className="text-neon-green text-glow-green">OPENCHANNEL87</span> anywhere on the page.
      </div>
    </div>
  </section>
);
