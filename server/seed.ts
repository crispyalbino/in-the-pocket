import { storage } from "./storage";
import { db } from "./db";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  console.log("Clearing existing data...");
  await db.execute(sql`TRUNCATE TABLE reactions CASCADE`);
  await db.execute(sql`TRUNCATE TABLE forum_posts CASCADE`);
  await db.execute(sql`TRUNCATE TABLE forum_threads CASCADE`);
  await db.execute(sql`TRUNCATE TABLE forum_categories RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE contact_submissions RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE event_guests CASCADE`);
  await db.execute(sql`TRUNCATE TABLE show_events RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE sponsors RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE episode_guests CASCADE`);
  await db.execute(sql`TRUNCATE TABLE episode_hosts CASCADE`);
  await db.execute(sql`TRUNCATE TABLE highlights RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE episodes RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE people RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`);
  console.log("✓ Cleared existing data");

  // Create hosts
  console.log("Creating hosts...");
  const dorothea = await storage.createPerson({
    slug: "dorothea-taylor",
    name: "Dorothea Taylor",
    role: "host",
    bio: "Known worldwide as the \"Godmother of Drumming,\" Dorothea Taylor is a lifelong musician and educator with five decades behind the kit. Featured by Drumeo, Modern Drummer, and countless viral clips, she proves that groove, precision, and passion have no age limit — inspiring new drummers daily.",
    photo: "/assets/hosts/dorothea-taylor.png",
    instrument: "Drums",
    endorsements: ["Pearl Drums", "Zildjian Cymbals", "Vic Firth Sticks"],
    links: {
      instagram: "https://instagram.com/taylor.dorothea",
      drumeo: "https://drumeo.com/affiliate/dorothea-taylor?oid=78&affid=24",
      youtube: "https://youtube.com/@dorotheadrums",
      tiktok: "https://tiktok.com/@dorotheadrums",
    },
    order: 1,
  });

  const jaime = await storage.createPerson({
    slug: "jaime-gehly",
    name: "Jaime Gehly",
    role: "host",
    bio: "Jaime Gehly is a professional rock drummer, educator, and creator based in Malibu, CA. With 30+ years on stage — performing with Santana, Slash, Fergie, Beth Hart, and more — Jaime fuses world-class playing with modern livestreaming. As creator of Drummer's Diary and founder of SAA, he's redefining what it means to be a pro drummer in the digital era.",
    photo: "/assets/hosts/jaime-gehly.png",
    instrument: "Drums",
    endorsements: ["DW Drums", "Sabian", "Promark"],
    links: {
      tiktok: "https://tiktok.com/@drummersdiary",
      instagram: "https://instagram.com/drummers_diary",
      website: "https://drummersdiary.com",
      youtube: "https://youtube.com/@drummersdiary",
      discord: "https://discord.gg/joinsaa",
    },
    order: 2,
  });

  const darren = await storage.createPerson({
    slug: "darren-cohen",
    name: "Darren Cohen",
    role: "host",
    bio: "Darren Cohen is a former radio host (Clear Channel Radio) who started learning drums at 48. Known as \"The Student,\" Darren connects with the average player through education, budget-friendly gear advice, and relatable topics. With advanced talk show and interview experience, he brings a unique perspective to In The Pocket — proving it's never too old to drum.",
    photo: "/assets/hosts/darren-cohen.png",
    instrument: "Drums",
    endorsements: [],
    links: {
      instagram: "https://instagram.com/nevertoooldtodrum",
      tiktok: "https://tiktok.com/@nevertoooldtodrum",
      youtube: "https://youtube.com/@nevertoooldtodrum",
    },
    order: 3,
  });

  // Create guests
  console.log("Creating guests...");
  const guest1 = await storage.createPerson({
    slug: "gabriel-faro",
    name: "Gabriel Faro",
    role: "guest",
    bio: "Endorsed by Meinl, Varus, ProMark, and Evans, Gabriel Faro's hybrid setup and genre-bending performances have made him one of Brazil's most exciting drummers.",
    photo: null,
    instrument: "Drums",
    endorsements: ["Meinl", "Varus", "ProMark", "Evans"],
    links: {},
    order: 4,
  });

  const guest2 = await storage.createPerson({
    slug: "lori-peters",
    name: "Lori Peters",
    role: "guest",
    bio: "Former drummer of Skillet, Lori Peters brings hard-hitting grooves and powerhouse energy — now inspiring a new generation of rock drummers.",
    photo: null,
    instrument: "Drums",
    endorsements: [],
    links: {},
    order: 5,
  });

  const guest3 = await storage.createPerson({
    slug: "john-sparrow",
    name: "John Sparrow",
    role: "guest",
    bio: "Grammy-winning drummer of Violent Femmes, John Sparrow blends punk-folk roots with inventive percussion — including his iconic Weber-grill performances.",
    photo: null,
    instrument: "Drums",
    endorsements: [],
    links: {},
    order: 6,
  });

  // Create episodes
  console.log("Creating episodes...");
  const episodes = [
    {
      slug: "episode-42-groove-fundamentals",
      title: "Episode 42: Groove Fundamentals with Mike Johnston",
      description: "Join us for an in-depth conversation about the fundamentals of groove, time-keeping, and developing your internal clock. Mike shares decades of experience teaching drummers how to truly lock in.",
      videoUrl: "https://www.youtube.com/watch?v=ep42groove",
      videoId: "ep42groove",
      duration: 3660,
      publishedAt: new Date("2024-11-01"),
      season: 2,
      episodeNumber: 42,
      isFeatured: true,
      tags: ["Groove", "Technique", "Education"],
    },
    {
      slug: "episode-41-session-drumming",
      title: "Episode 41: Life as a Session Drummer with Sarah Thawer",
      description: "Sarah Thawer shares her experiences as a world-touring session drummer, discussing the challenges and rewards of adapting to different musical styles and artist requirements.",
      videoUrl: "https://www.youtube.com/watch?v=ep41session",
      videoId: "ep41session",
      duration: 3780,
      publishedAt: new Date("2024-10-25"),
      season: 2,
      episodeNumber: 41,
      isFeatured: true,
      tags: ["Session", "Career", "Industry"],
    },
    {
      slug: "episode-40-jazz-improvisation",
      title: "Episode 40: Jazz Improvisation Masterclass",
      description: "An exploration of jazz drumming improvisation, soloing techniques, and how to develop your own musical voice within the tradition.",
      videoUrl: "https://www.youtube.com/watch?v=ep40jazz",
      videoId: "ep40jazz",
      duration: 3540,
      publishedAt: new Date("2024-10-18"),
      season: 2,
      episodeNumber: 40,
      isFeatured: false,
      tags: ["Jazz", "Improvisation"],
    },
    {
      slug: "episode-39-drum-recording",
      title: "Episode 39: Recording Drums in the Modern Era",
      description: "A comprehensive guide to recording drums, from mic placement to mixing techniques. Learn how to capture professional drum sounds in any environment.",
      videoUrl: "https://www.youtube.com/watch?v=ep39recording",
      videoId: "ep39recording",
      duration: 3600,
      publishedAt: new Date("2024-10-11"),
      season: 2,
      episodeNumber: 39,
      isFeatured: false,
      tags: ["Recording", "Production"],
    },
    {
      slug: "episode-38-developing-speed",
      title: "Episode 38: Building Speed and Endurance",
      description: "Practical exercises and mindset strategies for developing drumming speed and endurance safely and effectively.",
      videoUrl: "https://www.youtube.com/watch?v=ep38speed",
      videoId: "ep38speed",
      duration: 3420,
      publishedAt: new Date("2024-10-04"),
      season: 2,
      episodeNumber: 38,
      isFeatured: false,
      tags: ["Technique", "Practice"],
    },
    {
      slug: "episode-37-drummers-mindset",
      title: "Episode 37: The Drummer's Mindset for Success",
      description: "Beyond technique - developing the mental approach, discipline, and creative mindset that separates good drummers from great ones.",
      videoUrl: "https://www.youtube.com/watch?v=ep37mindset",
      videoId: "ep37mindset",
      duration: 3300,
      publishedAt: new Date("2024-09-27"),
      season: 2,
      episodeNumber: 37,
      isFeatured: false,
      tags: ["Mindset", "Career"],
    },
  ];

  for (const ep of episodes) {
    const episode = await storage.createEpisode(ep);
    // Add hosts
    await storage.addEpisodeHost(episode.id, dorothea.id);
    await storage.addEpisodeHost(episode.id, jaime.id);
    await storage.addEpisodeHost(episode.id, darren.id);
    // Add guests for some episodes
    if (episode.episodeNumber === 42) {
      await storage.addEpisodeGuest(episode.id, guest1.id);
    } else if (episode.episodeNumber === 41) {
      await storage.addEpisodeGuest(episode.id, guest2.id);
    } else if (episode.episodeNumber === 40) {
      await storage.addEpisodeGuest(episode.id, guest3.id);
    }
  }

  // Create highlights
  console.log("Creating highlights...");
  const highlights = [
    {
      slug: "mike-double-bass-solo",
      title: "Mike Johnston's Incredible Double Bass Solo",
      description: "An amazing display of double bass technique and musicality",
      videoUrl: "https://www.youtube.com/watch?v=hl1doublebass",
      videoId: "hl1doublebass",
      platform: "youtube",
      duration: 145,
      publishedAt: new Date("2024-11-02"),
      isPinned: true,
      tags: ["Solo", "Double Bass"],
    },
    {
      slug: "sarah-groove-breakdown",
      title: "Sarah Breaks Down Her Signature Groove",
      description: "Step-by-step tutorial of Sarah's unique approach to groove",
      videoUrl: "https://www.youtube.com/watch?v=hl2groovebreak",
      videoId: "hl2groovebreak",
      platform: "youtube",
      duration: 180,
      publishedAt: new Date("2024-10-28"),
      isPinned: true,
      tags: ["Groove", "Tutorial"],
    },
    {
      slug: "jazz-polyrhythm-exercise",
      title: "Jazz Polyrhythm Exercise for Coordination",
      description: "Essential polyrhythm exercise for developing independence",
      videoUrl: "https://www.tiktok.com/@inthepocket/video/hl3jazzpoly",
      videoId: "hl3jazzpoly",
      platform: "tiktok",
      duration: 90,
      publishedAt: new Date("2024-10-22"),
      isPinned: false,
      tags: ["Jazz", "Exercise"],
    },
    {
      slug: "recording-overhead-technique",
      title: "Perfect Overhead Mic Placement",
      description: "Quick tip for capturing perfect overhead cymbal sound",
      videoUrl: "https://www.youtube.com/watch?v=hl4overhead",
      videoId: "hl4overhead",
      platform: "youtube",
      duration: 120,
      publishedAt: new Date("2024-10-15"),
      isPinned: false,
      tags: ["Recording", "Tip"],
    },
    {
      slug: "speed-building-warmup",
      title: "5-Minute Speed Building Warm-Up",
      description: "Daily warm-up routine for building hand speed",
      videoUrl: "https://www.tiktok.com/@inthepocket/video/hl5speedwarmup",
      videoId: "hl5speedwarmup",
      platform: "tiktok",
      duration: 95,
      publishedAt: new Date("2024-10-08"),
      isPinned: false,
      tags: ["Warmup", "Speed"],
    },
    {
      slug: "mental-practice-tip",
      title: "Mental Practice Technique for Better Results",
      description: "How to practice drumming without your drums",
      videoUrl: "https://www.youtube.com/watch?v=hl6mentalprac",
      videoId: "hl6mentalprac",
      platform: "youtube",
      duration: 160,
      publishedAt: new Date("2024-10-01"),
      isPinned: false,
      tags: ["Practice", "Mental"],
    },
  ];

  for (const hl of highlights) {
    await storage.createHighlight(hl);
  }

  // Create sponsors
  console.log("Creating sponsors...");
  const sponsors = [
    {
      slug: "drumeo",
      name: "Drumeo",
      logo: null,
      tier: "title",
      description: "The world's leading online drum education platform",
      website: "https://drumeo.com/affiliate/dorothea-taylor?oid=78&affid=24",
      active: true,
      order: 1,
    },
    {
      slug: "pearl-drums",
      name: "Pearl Drums",
      logo: null,
      tier: "gold",
      description: "Premium drum kits and hardware since 1946",
      website: "https://pearldrum.com",
      active: true,
      order: 2,
    },
    {
      slug: "zildjian-cymbals",
      name: "Zildjian Cymbals",
      logo: null,
      tier: "gold",
      description: "The world's leading cymbal manufacturer",
      website: "https://zildjian.com",
      active: true,
      order: 3,
    },
    {
      slug: "vic-firth",
      name: "Vic Firth",
      logo: null,
      tier: "silver",
      description: "Professional drumsticks and percussion accessories",
      website: "https://vicfirth.com",
      active: true,
      order: 4,
    },
    {
      slug: "evans-drumheads",
      name: "Evans Drumheads",
      logo: null,
      tier: "silver",
      description: "Innovative drum head technology",
      website: "https://evansdrumheads.com",
      active: true,
      order: 5,
    },
    {
      slug: "latin-percussion",
      name: "Latin Percussion",
      logo: null,
      tier: "bronze",
      description: "World percussion instruments and accessories",
      website: "https://lpmusic.com",
      active: true,
      order: 6,
    },
  ];

  for (const sp of sponsors) {
    await storage.createSponsor(sp);
  }

  // Create show events
  console.log("Creating show events...");
  const now = new Date();
  const events = [
    {
      title: "Episode 43: Drum Tuning Mastery",
      description: "Learn the art and science of drum tuning from the masters. We'll cover everything from basic tuning fundamentals to advanced techniques for achieving your perfect sound.",
      startAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      endAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      status: "SCHEDULED",
    },
    {
      title: "Episode 44: Rock Drumming Evolution",
      description: "A journey through the history and evolution of rock drumming, from classic rock to modern progressive styles.",
      startAt: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      endAt: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      status: "SCHEDULED",
    },
    {
      title: "Episode 45: Electronic Drums & Hybrid Setups",
      description: "Exploring the world of electronic drums and hybrid acoustic-electronic setups for modern drummers.",
      startAt: new Date(now.getTime() + 17 * 24 * 60 * 60 * 1000), // 17 days from now
      endAt: new Date(now.getTime() + 17 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      status: "SCHEDULED",
    },
    {
      title: "Episode 46: Drum Practice Routines that Work",
      description: "Effective practice routines and strategies to maximize your practice time and achieve your goals faster.",
      startAt: new Date(now.getTime() + 24 * 24 * 60 * 60 * 1000), // 24 days from now
      endAt: new Date(now.getTime() + 24 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      status: "SCHEDULED",
    },
    {
      title: "Episode 47: Drummers Who Changed Music",
      description: "Celebrating legendary drummers who revolutionized music and inspired generations of players.",
      startAt: new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000), // 31 days from now
      endAt: new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      status: "SCHEDULED",
    },
    {
      title: "Episode 48: Q&A with the Hosts",
      description: "A special Q&A episode where Dorothea, Jaime, and Darren answer your questions about drumming, gear, and life on the road.",
      startAt: new Date(now.getTime() + 38 * 24 * 60 * 60 * 1000), // 38 days from now
      endAt: new Date(now.getTime() + 38 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
      status: "SCHEDULED",
    },
  ];

  for (const ev of events) {
    const event = await storage.createShowEvent(ev);
    // Add some guests to certain events
    if ([43, 45].includes(parseInt(event.title.split(" ")[1].replace(":", "")))) {
      await storage.addEventGuest(event.id, guest1.id);
    }
  }

  // Create forum categories
  console.log("Creating forum categories...");
  await storage.createForumCategory({
    slug: "general",
    title: "General Discussion",
    description: "News, ideas, and anything drumming.",
    order: 1,
  });

  await storage.createForumCategory({
    slug: "episodes",
    title: "Episodes",
    description: "Talk about recent shows and guests.",
    order: 2,
  });

  await storage.createForumCategory({
    slug: "gear",
    title: "Gear Talk",
    description: "Kits, cymbals, sticks, mics, and more.",
    order: 3,
  });

  await storage.createForumCategory({
    slug: "saa",
    title: "SAA Creators",
    description: "Stream tips, milestones, and support.",
    order: 4,
  });

  // Set some settings
  console.log("Creating settings...");
  await storage.setSetting("site_title", "In The Pocket — Live Drumming Show");
  await storage.setSetting("show_schedule", "Every Monday on TikTok at 5pm PST / 8pm EST");
  await storage.setSetting("youtube_channel_id", "UC_IN_THE_POCKET");
  await storage.setSetting("is_live", false);

  console.log("✅ Database seeded successfully!");
}

seed()
  .then(() => {
    console.log("Done!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  });
