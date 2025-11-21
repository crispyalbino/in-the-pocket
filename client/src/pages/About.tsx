import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { PageMeta, createOrganizationSchema } from "@/components/PageMeta";
import { Play, Mic, Users, Zap } from "lucide-react";

export default function About() {
  const values = [
    {
      icon: Play,
      title: "Authentic Content",
      description:
        "Real conversations with real drummers. No scripts, no filters—just genuine passion for the craft.",
    },
    {
      icon: Mic,
      title: "Educational Focus",
      description:
        "Every episode is designed to inspire and educate, sharing techniques, stories, and industry insights.",
    },
    {
      icon: Users,
      title: "Community First",
      description:
        "We're building more than a show—we're creating a space where drummers connect, learn, and grow together.",
    },
    {
      icon: Zap,
      title: "Live Energy",
      description:
        "The magic happens live. Interactive, spontaneous, and electric—that's the In The Pocket experience.",
    },
  ];

  const organizationSchema = createOrganizationSchema();
  const aboutPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About In The Pocket',
    description: 'Learn about In The Pocket, the world\'s most electrifying live drumming show featuring world-class drummers, industry professionals, and educators.',
    mainEntity: organizationSchema,
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="About Us - In The Pocket"
        description="Discover In The Pocket, the world's most electrifying live drumming show. Meet our hosts, learn our mission, and join thousands of drummers worldwide every Monday at 5pm PT."
        ogImage="/og-image.jpg"
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [organizationSchema, aboutPageSchema],
        }}
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              About In The Pocket
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              The heartbeat of the drumming community. Live shows, real talk, and the rhythm that
              connects us all.
            </p>
          </div>
        </section>

        {/* Story */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="font-display text-4xl md:text-5xl tracking-tight mb-6">
                Our Story
              </h2>

              <div className="prose prose-lg dark:prose-invert max-w-none space-y-4 text-muted-foreground">
                <p>
                  In The Pocket started with a simple idea: create a space where drummers could
                  connect, learn, and celebrate their craft together. What began as casual
                  conversations between friends has grown into a thriving weekly show that reaches
                  thousands of drummers worldwide.
                </p>

                <p>
                  Every week, we bring you live conversations with world-class drummers, industry
                  professionals, and passionate educators. From technical deep-dives to personal
                  stories from the road, each episode offers something unique for drummers of all
                  levels.
                </p>

                <p>
                  But we're more than just a show. We're a community. Through our live streams,
                  social media, and message board, we've created a space where drummers can ask
                  questions, share their progress, and connect with like-minded musicians from
                  around the globe.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-4xl md:text-5xl tracking-tight mb-12 text-center">
              What We Stand For
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {values.map((value, i) => {
                const Icon = value.icon;
                return (
                  <Card key={i} className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-xl mb-2">{value.title}</h3>
                        <p className="text-muted-foreground">{value.description}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Production */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="font-display text-4xl md:text-5xl tracking-tight mb-6">
                Production & Format
              </h2>

              <div className="prose prose-lg dark:prose-invert max-w-none space-y-4 text-muted-foreground">
                <p>
                  Each episode is streamed live on TikTok, YouTube, Instagram, and Facebook, and can 
                  also be viewed from this website. Our format is conversational and dynamic, allowing
                  guests to demonstrate techniques, share stories, and answer questions from the
                  community in real-time.
                </p>

                <p>
                  We invest in quality production to ensure every show looks and sounds
                  professional, while maintaining the authenticity and spontaneity that makes live
                  streaming special. Multiple camera angles, professional audio, and thoughtful
                  editing of archived episodes ensure the best viewing experience.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
