import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { VideoCard } from "@/components/VideoCard";
import { Badge } from "@/components/ui/badge";

export default function Highlights() {
  // Mock data - will be connected to backend in phase 3
  const highlights = Array.from({ length: 16 }, (_, i) => ({
    id: i + 1,
    slug: `highlight-${i + 1}`,
    title: `Amazing Drum Solo ${i + 1}`,
    thumbnail: null,
    duration: 120 + Math.floor(Math.random() * 180),
    publishedAt: new Date(Date.now() - i * 2 * 24 * 60 * 60 * 1000),
    platform: "youtube",
    featured: i < 4,
  }));

  const pinnedHighlights = highlights.filter((h) => h.featured);
  const regularHighlights = highlights.filter((h) => !h.featured);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Highlights
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Quick hits and standout moments from the show. Perfect for a fast dose of inspiration — and for discovering new drummers to follow.
            </p>
          </div>
        </section>

        {/* Pinned Highlights */}
        {pinnedHighlights.length > 0 && (
          <section className="py-12 bg-card">
            <div className="container mx-auto px-4">
              <div className="flex items-center gap-3 mb-8">
                <h2 className="font-display text-3xl md:text-4xl tracking-tight">
                  Featured
                </h2>
                <Badge variant="default">Pinned</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {pinnedHighlights.map((highlight) => (
                  <VideoCard
                    key={highlight.id}
                    {...highlight}
                    href={`/highlights#${highlight.id}`}
                    featured={true}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* All Highlights */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8">
              All Highlights
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {regularHighlights.map((highlight) => (
                <VideoCard
                  key={highlight.id}
                  {...highlight}
                  href={`/highlights#${highlight.id}`}
                />
              ))}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
