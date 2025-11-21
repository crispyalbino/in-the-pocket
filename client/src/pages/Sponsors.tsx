import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SponsorCard } from "@/components/SponsorCard";
import { StatCard } from "@/components/StatCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageMeta } from "@/components/PageMeta";
import { Eye, Play, TrendingUp, Users, Download } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function Sponsors() {
  // Fetch active sponsors from database
  const { data: sponsors, isLoading: sponsorsLoading } = useQuery<any[]>({
    queryKey: ["/api/sponsors?active=true"],
  });

  // Real analytics data
  const stats = {
    totalViews: 200000000,
    avgViewers: 20000,
    followers: 3000000,
    videoViews30Days: 13000000,
  };

  const tiers = [
    {
      name: "Bronze",
      features: [
        "Logo in sponsor strip on website",
        "Mention in show intro",
        "Social media shoutouts (2/month)",
        "Link in video descriptions",
      ],
    },
    {
      name: "Silver",
      features: [
        "All Bronze benefits",
        "Featured sponsor segment (30 sec)",
        "Product spotlight opportunity",
        "Social media shoutouts (4/month)",
        "Priority logo placement",
      ],
    },
    {
      name: "Gold",
      features: [
        "All Silver benefits",
        "Dedicated episode integration",
        "Product giveaway segments",
        "Custom branded content",
        "Social media shoutouts (8/month)",
        "Premium logo placement",
      ],
    },
    {
      name: "Title Sponsor",
      features: [
        "All Gold benefits",
        "Show naming rights",
        "Exclusive category sponsorship",
        "Full brand integration",
        "Unlimited social mentions",
        "Co-branded marketing materials",
        "Quarterly performance reports",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Sponsors & Partners - In The Pocket"
        description="Reach 200M+ passionate drummers worldwide. Partner with In The Pocket for authentic brand exposure through our live shows, episodes, and engaged community. Contact us today."
        keywords="drum sponsorship, music marketing, drummer audience, brand partnerships, sponsor opportunities"
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Sponsor In The Pocket
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              <em>In The Pocket</em> partners with world-class brands that share our passion for music, performance, and community. From product spotlights to on-air integrations, we build campaigns that connect directly with the global drumming audience.
            </p>
          </div>
        </section>

        {/* Current Sponsors */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8 text-center">
              Our Partners
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
              {sponsorsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="p-8">
                    <Skeleton className="h-32 w-full" />
                  </Card>
                ))
              ) : sponsors && sponsors.length > 0 ? (
                sponsors.map((sponsor: any) => (
                  <SponsorCard
                    key={sponsor.id}
                    id={sponsor.id}
                    name={sponsor.name}
                    logo={sponsor.logo}
                    url={sponsor.url}
                    tier={sponsor.tier}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-8 text-muted-foreground">
                  No active sponsors at this time.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8 text-center">
              Our Reach (Last 90 Days)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              <StatCard
                title="Total Views"
                value="200+ Million"
                icon={Eye}
                description="Across all platforms"
              />
              <StatCard
                title="Avg Concurrent Viewers"
                value="20K"
                icon={Users}
                description="Per live stream"
              />
              <StatCard
                title="Followers"
                value="3+ Million"
                icon={TrendingUp}
                description="Across all platforms"
              />
              <StatCard
                title="Video Views Last 30 Days"
                value="15+ Million"
                icon={Play}
                description="Recent engagement"
              />
            </div>
          </div>
        </section>

        {/* Sponsorship Tiers */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-4 text-center">
              Sponsorship Opportunities
            </h2>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              Contact us to discuss custom packages tailored to your brand's goals and budget.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
              {tiers.map((tier, i) => (
                <Card
                  key={i}
                  className={`p-6 ${
                    tier.name === "Gold"
                      ? "border-2 border-primary shadow-lg scale-105"
                      : ""
                  }`}
                  data-testid={`card-tier-${tier.name.toLowerCase()}`}
                >
                  {tier.name === "Gold" && (
                    <Badge variant="default" className="mb-4">
                      Most Popular
                    </Badge>
                  )}

                  <h3 className="font-display text-2xl mb-6">{tier.name}</h3>

                  <ul className="space-y-3 mb-6">
                    {tier.features.map((feature, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link href="/contact?type=sponsorship">
                    <Button
                      variant={tier.name === "Gold" ? "default" : "outline"}
                      className="w-full"
                      data-testid={`button-contact-${tier.name.toLowerCase()}`}
                    >
                      Contact Us
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Download Sponsor Kit */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Card className="p-8 md:p-12 text-center max-w-2xl mx-auto">
              <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-4">
                Download Sponsorship Presentation
              </h2>
              <p className="text-muted-foreground mb-6">
                Get detailed information about our audience reach, engagement metrics, and sponsorship
                opportunities. Learn how we can help your brand connect with millions of drummers worldwide.
              </p>

              <a href="/sponsorship-deck.pdf" download="In-The-Pocket-Sponsorship-Deck.pdf">
                <Button size="lg" data-testid="button-download-kit">
                  <Download className="h-5 w-5 mr-2" />
                  Download Sponsorship Deck
                </Button>
              </a>
            </Card>
          </div>
        </section>

        {/* CTA */}
        <section className="py-12 bg-gradient-to-b from-background to-card">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-4">
              Ready to Partner?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Let's discuss how we can create a custom sponsorship package that aligns with your
              brand and reaches your target audience.
            </p>

            <Link href="/contact?type=sponsorship">
              <Button size="lg" data-testid="button-contact-us">
                Contact Us
              </Button>
            </Link>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
