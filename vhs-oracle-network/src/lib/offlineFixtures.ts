// Bundled content for VHS·ORACLE. The curated sections — tarot deck, hosts,
// schedule, commercials — read straight from here; it's the source of truth,
// shipped in the bundle with no DB round-trip. Callers are hand-authored fake
// voicemails shown when the live hotline feed (Neon, via /api/callers) is
// unreachable or empty, so the hotline always feels alive.

export type FixtureTarotCard = {
  id: string;
  name: string;
  arcana: string;
  upright_meaning: string;
  reversed_meaning: string;
};

export type FixtureHost = {
  id: string;
  name: string;
  handle: string;
  tagline: string | null;
  bio: string | null;
  segment_caption: string | null;
  portrait_url: string | null;
};

export type FixtureScheduleRow = {
  id: string;
  day: string;
  time_slot: string;
  show_title: string;
  description: string | null;
  hosts: { name: string; handle: string } | null;
};

export type FixtureCommercial = {
  id: string;
  product: string;
  tagline: string;
  price: string | null;
  hotline: string | null;
};

export type FixtureCaller = {
  id: string;
  display_name: string;
  city: string | null;
  message: string;
  created_at: string;
};

export const TAROT_CARDS_FIXTURE: FixtureTarotCard[] = [
  { id: "fix-tarot-fool", name: "The Fool", arcana: "Major", upright_meaning: "A static-burst beginning. The signal calls — answer it, even unprepared.", reversed_meaning: "Reckless tuning. The dial spins; the channel bites back." },
  { id: "fix-tarot-magician", name: "The Magician", arcana: "Major", upright_meaning: "You hold the remote. All frequencies obey the will that knows itself.", reversed_meaning: "Crossed wires. Power without purpose hums and burns." },
  { id: "fix-tarot-priestess", name: "The High Priestess", arcana: "Major", upright_meaning: "Between two scanlines lies the truth. Listen to the hum.", reversed_meaning: "Static drowns the whisper. The veil thickens." },
  { id: "fix-tarot-lovers", name: "The Lovers", arcana: "Major", upright_meaning: "Two signals braid into one. Choose the frequency of the heart.", reversed_meaning: "Crossed transmissions. The call drops mid-confession." },
  { id: "fix-tarot-tower", name: "The Tower", arcana: "Major", upright_meaning: "The broadcast tower falls. What collapses was already hollow.", reversed_meaning: "Delayed catastrophe. Every aerial trembles." },
  { id: "fix-tarot-star", name: "The Star", arcana: "Major", upright_meaning: "A clean signal returns. Hope arrives on channel 87.", reversed_meaning: "Hope demagnetized. Tune again tomorrow." },
  { id: "fix-tarot-moon", name: "The Moon", arcana: "Major", upright_meaning: "Tracking errors reveal hidden truths. Trust the distortion.", reversed_meaning: "Illusion crystallizes into fact. Be careful what you record." },
  { id: "fix-tarot-sun", name: "The Sun", arcana: "Major", upright_meaning: "Phosphor warmth. The picture is clear and you are seen.", reversed_meaning: "Burned-in joy. The screen retains its smile too long." },
  { id: "fix-tarot-death", name: "Death", arcana: "Major", upright_meaning: "End of broadcast. A new signal is already warming up.", reversed_meaning: "Refusal to change channels. The dead air lingers." },
  { id: "fix-tarot-hermit", name: "The Hermit", arcana: "Major", upright_meaning: "Alone with the test pattern. Wisdom in the late hour.", reversed_meaning: "Isolation curdles. The lantern dims." },
  { id: "fix-tarot-wheel", name: "The Wheel", arcana: "Major", upright_meaning: "The reel turns. Fortune rewinds and plays again.", reversed_meaning: "Tape jam. The loop refuses to release." },
  { id: "fix-tarot-devil", name: "The Devil", arcana: "Major", upright_meaning: "Bound to the broadcast. Recognize your chains — they are unplugged.", reversed_meaning: "Liberation flickers near. Pull the cable." },
  { id: "fix-tarot-judgement", name: "Judgement", arcana: "Major", upright_meaning: "The final call-in. Answer truthfully.", reversed_meaning: "Verdict deferred. The phone rings unanswered." },
  { id: "fix-tarot-world", name: "The World", arcana: "Major", upright_meaning: "The full transmission completes. You are part of the signal now.", reversed_meaning: "Almost-there. One frame missing from the master tape." },
];

export const HOSTS_FIXTURE: FixtureHost[] = [
  { id: "fix-host-static", name: "Madame Static", handle: "madame_static", tagline: "Speaks fluent interference", bio: "Former weather oracle turned late-night seer. Madame Static reads the snow between channels and never blinks during commercial breaks.", portrait_url: null, segment_caption: "Tonight: Decoding the hum behind your refrigerator." },
  { id: "fix-host-prophet", name: "The Analog Prophet", handle: "analog_prophet", tagline: "Foretold VHS in 1962", bio: "He saw the magnetic age before it arrived and now refuses to leave it. Broadcasts only on odd Tuesdays.", portrait_url: null, segment_caption: "Cassette divinations from the basement vault." },
  { id: "fix-host-cathode", name: "Brother Cathode", handle: "brother_cathode", tagline: "Anointed by phosphor", bio: "Ordained by a flickering TV in Reno, 1979. Conducts exorcisms on malfunctioning electronics.", portrait_url: null, segment_caption: "Live ritual: reviving a possessed Betamax." },
  { id: "fix-host-tracking", name: "Sister Tracking", handle: "sister_tracking", tagline: "Aligns your vertical hold", bio: "Travels with a kit of degaussing wands and prophetic remote controls.", portrait_url: null, segment_caption: "House call: a haunted camcorder in Tulsa." },
  { id: "fix-host-vertigo", name: "Doctor Vertigo", handle: "doctor_vertigo", tagline: "Will spin you a future", bio: "Hypnotist and reformed game-show host. Reads palms via test pattern.", portrait_url: null, segment_caption: "Hypnosis hour with audience volunteers." },
  { id: "fix-host-oracle", name: "Martin vanDeursen", handle: "alignment-oracle", tagline: "Channel 87 owner · The Alignment Oracle", bio: "Founder and signal-keeper of Channel 87, broadcasting from Amsterdam. Martin tunes the frequencies, aligns the sigils, and keeps the transmitter humming through the long analog night. By day a builder of digital realms; by night, the oracle who decides which prophecies make air.", portrait_url: "/hosts/alignment-oracle.jpg", segment_caption: "CONTACT THE TRANSMITTER · alignment readings on request" },
];

export const SCHEDULE_FIXTURE: FixtureScheduleRow[] = [
  { id: "fix-sched-mon-1", day: "MON", time_slot: "11:00 PM", show_title: "The Static Hour", description: "Madame Static interprets the noise between channels.", hosts: { name: "Madame Static", handle: "madame_static" } },
  { id: "fix-sched-mon-2", day: "MON", time_slot: "12:00 AM", show_title: "Cassette Oracles", description: "A magnetic prophecy unspools live on air.", hosts: { name: "The Analog Prophet", handle: "analog_prophet" } },
  { id: "fix-sched-tue", day: "TUE", time_slot: "11:30 PM", show_title: "Phosphor Sermons", description: "Brother Cathode preaches to the picture tube.", hosts: { name: "Brother Cathode", handle: "brother_cathode" } },
  { id: "fix-sched-wed", day: "WED", time_slot: "12:30 AM", show_title: "Vertical Hold", description: "A haunted appliance is consecrated on screen.", hosts: { name: "Sister Tracking", handle: "sister_tracking" } },
  { id: "fix-sched-thu", day: "THU", time_slot: "01:00 AM", show_title: "The Spinning Wheel", description: "Doctor Vertigo hypnotizes the audience at home.", hosts: { name: "Doctor Vertigo", handle: "doctor_vertigo" } },
  { id: "fix-sched-fri", day: "FRI", time_slot: "11:00 PM", show_title: "Open Channel 87", description: "Viewer call-ins shape the broadcast.", hosts: null },
  { id: "fix-sched-sat", day: "SAT", time_slot: "12:00 AM", show_title: "Late Night Tarot", description: "Three cards. One signal. No refunds.", hosts: { name: "Madame Static", handle: "madame_static" } },
  { id: "fix-sched-sun", day: "SUN", time_slot: "11:00 PM", show_title: "Test Pattern Confessions", description: "Speak your secrets to the color bars.", hosts: { name: "Brother Cathode", handle: "brother_cathode" } },
];

export const COMMERCIALS_FIXTURE: FixtureCommercial[] = [
  { id: "fix-ad-beyond", product: "1-900-BEYOND", tagline: "Speak with the recently departed. Toll rates apply in this realm and the next.", price: "$2.99/min", hotline: "1-900-BEYOND" },
  { id: "fix-ad-ectovac", product: "Ecto-Vac 3000", tagline: "Sucks ghosts from drapes, attics, and unresolved memories.", price: "$89.95", hotline: "1-800-NO-SPOOK" },
  { id: "fix-ad-pyramid", product: "Crystal Pyramid Water", tagline: "Charged under a pyramid by certified mystics. Now with extra ions.", price: "$4.99", hotline: "1-800-PYRAMID" },
  { id: "fix-ad-astral", product: "Astral Projector Kit", tagline: "Travel the cosmos from your couch. Batteries and karma not included.", price: "$49.99", hotline: "1-900-FLY-AWAY" },
  { id: "fix-ad-dreamvhs", product: "Dream Cassette VHS", tagline: "Record your dreams. Playback with caution.", price: "$19.99", hotline: "1-800-DREAMVHS" },
];

// Pre-recorded "archive tape" of voicemails — used when realtime callers
// channel can't connect, so the hotline still feels alive.
export const CALLERS_FIXTURE: FixtureCaller[] = [
  { id: "fix-call-1", display_name: "TRUCKER MIKE", city: "BAKERSFIELD, CA", message: "Saw a pentagram on my CB radio at 3 AM. It harmonized with the engine. Thoughts?", created_at: "1987-10-31T07:14:00.000Z" },
  { id: "fix-call-2", display_name: "DENISE", city: "MILWAUKEE, WI", message: "My VCR keeps recording shows that aren't on. Last night it taped my own funeral. Should I be worried?", created_at: "1987-10-31T07:11:00.000Z" },
  { id: "fix-call-3", display_name: "NIGHT NURSE", city: "ALBUQUERQUE, NM", message: "The static at the foot of the bed is back. It said your name, Madame Static. Just wanted you to know.", created_at: "1987-10-31T07:08:00.000Z" },
  { id: "fix-call-4", display_name: "GARY F.", city: "FRESNO, CA", message: "Drew Death three times in a row from your spread. Is that bad? I'm scared to draw a fourth.", created_at: "1987-10-31T07:05:00.000Z" },
  { id: "fix-call-5", display_name: "ANONYMOUS", city: null, message: "I left the test pattern on for nine days. The colors began to braid. Is anyone else seeing this?", created_at: "1987-10-31T07:01:00.000Z" },
  { id: "fix-call-6", display_name: "CINDY-LU", city: "TULSA, OK", message: "Sister Tracking healed my microwave last Wednesday. It now only heats food blessed by the moon.", created_at: "1987-10-31T06:58:00.000Z" },
  { id: "fix-call-7", display_name: "RETIRED ENG.", city: "PHOENIX, AZ", message: "There's a thirteenth channel between 12 and 13. I built a rig to find it. It is humming. It is humming back.", created_at: "1987-10-31T06:55:00.000Z" },
  { id: "fix-call-8", display_name: "MARGARET", city: "PORTLAND, OR", message: "Bought the Ecto-Vac 3000. It works. My drapes are clean. My grandmother is gone. Mixed feelings.", created_at: "1987-10-31T06:52:00.000Z" },
];
