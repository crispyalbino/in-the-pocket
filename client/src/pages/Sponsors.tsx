import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SponsorCard } from "@/components/SponsorCard";
import { StatCard } from "@/components/StatCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Clock, TrendingUp, Users, Download } from "lucide-react";
import { Link } from "wouter";

export default function Sponsors() {
  // Mock data - will be connected to backend in phase 3
  const stats = {
    totalViews: 250000,
    avgViewers: 1500,
    watchTime: 45000,
    totalReach: 500000,
  };

  const tiers = [
    {
      name: "Bronze",
      price: "$500/month",
      features: [
        "Logo in sponsor strip on website",
        "Mention in show intro",
        "Social media shoutouts (2/month)",
        "Link in video descriptions",
      ],
    },
    {
      name: "Silver",
      price: "$1,000/month",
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
      price: "$2,500/month",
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
      price: "Custom",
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

  const currentSponsors = [
    { id: 1, name: "Premium Drums Co.", tier: "gold", logo: null },
    { id: 2, name: "Cymbal Masters", tier: "silver", logo: null },
    { id: 3, name: "Stick Pro", tier: "bronze", logo: null },
    { id: 4, name: "Audio Gear Plus", tier: "bronze", logo: null },
  ];

  return (
    <div className="min-h-screen bg-background">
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

        {/* Stats */}
        <section className="py-12 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8 text-center">
              Our Reach (Last 90 Days)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              <StatCard
                title="Total Views"
                value={stats.totalViews}
                icon={Eye}
                description="Across all platforms"
              />
              <StatCard
                title="Avg Live Viewers"
                value={stats.avgViewers}
                icon={Users}
                description="Per live stream"
              />
              <StatCard
                title="Watch Time"
                value={`${Math.floor(stats.watchTime / 60)}K`}
                icon={Clock}
                description="Total minutes watched"
              />
              <StatCard
                title="Total Reach"
                value={`${Math.floor(stats.totalReach / 1000)}K`}
                icon={TrendingUp}
                description="Social media impressions"
              />
            </div>
          </div>
        </section>

        {/* Sponsorship Tiers */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8 text-center">
              Sponsorship Tiers
            </h2>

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

                  <h3 className="font-display text-2xl mb-2">{tier.name}</h3>
                  <p className="text-3xl font-bold text-primary mb-6">{tier.price}</p>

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
                      Get Started
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Current Sponsors */}
        <section className="py-12 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8 text-center">
              Our Current Sponsors
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {currentSponsors.map((sponsor) => (
                <SponsorCard key={sponsor.id} {...sponsor} />
              ))}
            </div>
          </div>
        </section>

        {/* Download Sponsor Kit */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Card className="p-8 md:p-12 text-center max-w-2xl mx-auto">
              <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-4">
                Download Sponsor Kit
              </h2>
              <p className="text-muted-foreground mb-6">
                Get detailed information about our audience, deliverables, and partnership
                opportunities. Everything you need to make an informed decision.
              </p>

              <Button size="lg" data-testid="button-download-kit">
                <Download className="h-5 w-5 mr-2" />
                Download PDF Kit
              </Button>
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
