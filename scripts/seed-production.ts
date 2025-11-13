import { db } from "../server/db";
import { people } from "../shared/schema";

async function seedProduction() {
  console.log("Seeding production database...");

  // Add the three hosts
  const hosts = [
    {
      slug: "dorothea-taylor",
      name: "Dorothea Taylor",
      role: "HOST",
      bio: "Known worldwide as the \"Godmother of Drumming,\" Dorothea Taylor is a lifelong musician and educator with five decades behind the kit. Featured by Drumeo, Modern Drummer, and countless viral clips, she proves that groove, precision, and passion have no age limit — inspiring new drummers daily.",
      photo: "/assets/hosts/dorothea-taylor.png",
      endorsements: ["Paiste", "Evans", "Promark", "Tamburo"],
      links: {
        instagram: "https://www.instagram.com/taylor.dorothea",
        tiktok: "https://www.tiktok.com/@taylor.dorothea",
        youtube: "https://www.youtube.com/@DorotheataylorDrums"
      }
    },
    {
      slug: "jaime-gehly",
      name: "Jaime Gehly",
      role: "HOST",
      bio: "Creator of Drummer's Diary, Jaime Gehly is a passionate advocate for drummers everywhere. Through engaging content and authentic storytelling, Jaime highlights the journeys, struggles, and triumphs of drummers at every level — building a global community united by rhythm.",
      photo: "/assets/hosts/jaime-gehly.png",
      endorsements: ["Zildjian", "Vic Firth", "DW Drums"],
      links: {
        instagram: "https://www.instagram.com/drummers_diary",
        tiktok: "https://www.tiktok.com/@drummersdiary",
        youtube: "https://www.youtube.com/@drummersdiary"
      }
    },
    {
      slug: "darren-cohen",
      name: "Darren Cohen",
      role: "HOST",
      bio: "Championing the message that it's \"Never Too Old to Drum,\" Darren Cohen inspires adults to pick up sticks and rediscover the joy of playing. His infectious energy and relatable approach have made him a beacon for late-blooming drummers around the world.",
      photo: "/assets/hosts/darren-cohen.png",
      endorsements: ["Sabian", "Remo", "Pearl"],
      links: {
        instagram: "https://www.instagram.com/nevertoooldtodrum",
        tiktok: "https://www.tiktok.com/@nevertoooldtodrum",
        youtube: "https://www.youtube.com/@NeverTooOldToDrum"
      }
    }
  ];

  try {
    // Check if hosts already exist
    const existingHosts = await db.select().from(people).where(people.role === 'HOST');
    
    if (existingHosts.length > 0) {
      console.log(`Found ${existingHosts.length} existing hosts. Skipping host creation.`);
    } else {
      // Insert all hosts
      for (const host of hosts) {
        const [inserted] = await db.insert(people).values(host).returning();
        console.log(`✓ Added host: ${inserted.name}`);
      }
    }

    console.log("\n✅ Production database seeded successfully!");
    console.log("\nNext steps:");
    console.log("1. Wait for YouTube API quota to reset (midnight Pacific Time)");
    console.log("2. Run the video import: bash scripts/refresh-youtube.sh");
    console.log("\nOr set up automated imports in Replit's Scheduled Deployments:");
    console.log("- Schedule: Every 6 hours");
    console.log("- Command: bash scripts/refresh-youtube.sh");

  } catch (error) {
    console.error("Error seeding production:", error);
    throw error;
  }

  process.exit(0);
}

seedProduction();
