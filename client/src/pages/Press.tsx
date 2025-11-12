import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageMeta } from "@/components/PageMeta";
import { Download, Mail, FileText, Image as ImageIcon } from "lucide-react";
import { Link } from "wouter";

export default function Press() {
  const pressKit = [
    {
      title: "Logo Pack",
      description: "High-resolution logos in various formats (PNG, SVG, EPS)",
      icon: ImageIcon,
      downloadUrl: null,
    },
    {
      title: "Press Release",
      description: "Latest press release and show information",
      icon: FileText,
      downloadUrl: null,
    },
    {
      title: "Media Assets",
      description: "Photos, videos, and promotional materials",
      icon: ImageIcon,
      downloadUrl: "/assets/In-The-Pocket-Media.tar.gz",
    },
  ];

  const boilerplate = `In The Pocket is a weekly live drumming show featuring conversations with world-class drummers, industry professionals, and passionate educators. Hosted by Dorothea Taylor, Jaime Gehly, and Darren Cohen, the show combines technical expertise with authentic storytelling to create an engaging experience for drummers of all levels. Through live streaming, educational content, and community building, In The Pocket has become a central hub for the drumming community, reaching thousands of viewers worldwide each week.`;

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Press & Media - In The Pocket"
        description="Media resources, press kit, and contact information for In The Pocket. Download logos, photos, press releases, and brand assets for media coverage and partnerships."
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Press & Media
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Resources for media coverage, press inquiries, and brand partnerships.
            </p>
          </div>
        </section>

        {/* Quick Facts */}
        <section className="py-12 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8">
              Quick Facts
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl">
              <Card className="p-6">
                <div className="text-sm text-muted-foreground mb-3">Weekly Schedule</div>
                <div className="text-base font-display text-primary mb-2">Airs Live every Monday at:</div>
                <div className="text-3xl font-display text-primary leading-tight">5pm PT / 8pm ET</div>
              </Card>

              <Card className="p-6">
                <div className="text-sm text-muted-foreground mb-3">Avg Live Concurrent Viewers</div>
                <div className="text-5xl font-display text-primary">20K+</div>
              </Card>

              <Card className="p-6">
                <div className="text-sm text-muted-foreground mb-3">Total Reach</div>
                <div className="text-2xl font-display text-primary leading-tight mb-1">Total views = Over 200 Million</div>
                <div className="text-2xl font-display text-primary leading-tight">Last 30 Days = Over 15 Million</div>
              </Card>

              <Card className="p-6">
                <div className="text-sm text-muted-foreground mb-3">Live Broadcasting</div>
                <div className="space-y-2">
                  <a href="https://www.tiktok.com/@inthepocketlive" target="_blank" rel="noopener noreferrer" className="block text-lg font-display text-primary hover-elevate transition-colors">
                    TikTok
                  </a>
                  <a href="https://www.youtube.com/@InThePocketLive" target="_blank" rel="noopener noreferrer" className="block text-lg font-display text-primary hover-elevate transition-colors">
                    YouTube
                  </a>
                  <a href="https://www.facebook.com/InThePocketLive" target="_blank" rel="noopener noreferrer" className="block text-lg font-display text-primary hover-elevate transition-colors">
                    Facebook
                  </a>
                  <a href="https://www.instagram.com/inthepocketlive" target="_blank" rel="noopener noreferrer" className="block text-lg font-display text-primary hover-elevate transition-colors">
                    Instagram
                  </a>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Boilerplate */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-6">
                Boilerplate
              </h2>

              <Card className="p-6 bg-muted/50">
                <p className="text-muted-foreground leading-relaxed">{boilerplate}</p>
              </Card>

              <div className="mt-4">
                <Button variant="outline" size="sm" data-testid="button-copy-boilerplate">
                  Copy to Clipboard
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Press Kit */}
        <section className="py-12 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8">
              Press Kit
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl">
              {pressKit.map((item, i) => {
                const Icon = item.icon;
                return (
                  <Card key={i} className="p-6">
                    <Icon className="h-8 w-8 text-primary mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                    {item.downloadUrl ? (
                      <a href={item.downloadUrl} download>
                        <Button variant="outline" size="sm" data-testid={`button-download-${i}`}>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </a>
                    ) : (
                      <Button variant="outline" size="sm" disabled data-testid={`button-download-${i}`}>
                        <Download className="h-4 w-4 mr-2" />
                        Coming Soon
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Card className="p-8 md:p-12 max-w-2xl mx-auto text-center">
              <Mail className="h-12 w-12 text-primary mx-auto mb-4" />
              <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-4">
                Press Inquiries
              </h2>
              <p className="text-muted-foreground mb-6">
                For press inquiries, interview requests, or media coverage opportunities, please
                contact us.
              </p>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">booking@inthepocketlive.com</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">310-867-9730</p>
                </div>
              </div>

              <Link href="/contact?type=press">
                <Button size="lg" className="mt-6" data-testid="button-contact-press">
                  Submit Press Inquiry
                </Button>
              </Link>
            </Card>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
