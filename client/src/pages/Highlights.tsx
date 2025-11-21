import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { VideoCard } from "@/components/VideoCard";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageMeta } from "@/components/PageMeta";
import { useQuery } from "@tanstack/react-query";

type Highlight = {
  id: number;
  title: string;
  videoUrl: string;
  videoId: string;
  platform: string;
  thumbnailUrl: string | null;
  publishedAt: string;
  duration: number | null;
  isPinned: boolean;
};

export default function Highlights() {
  const { data: highlights = [], isLoading } = useQuery<Highlight[]>({
    queryKey: ['/api/highlights'],
  });

  const pinnedHighlights = highlights.filter((h) => h.isPinned);
  const regularHighlights = highlights.filter((h) => !h.isPinned);

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Highlights - In The Pocket"
        description="Watch quick clips of the best moments! Standout performances, technique tips, and inspiring drum solos from our shows. Perfect for daily drumming motivation."
        keywords="drum highlights, drumming clips, drum solos, percussion clips, drumming moments"
      />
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
        {isLoading ? (
          <section className="py-12 bg-card">
            <div className="container mx-auto px-4">
              <Skeleton className="h-10 w-48 mb-8" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-video" />
                ))}
              </div>
            </div>
          </section>
        ) : pinnedHighlights.length > 0 && (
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
                    title={highlight.title}
                    thumbnail={highlight.thumbnailUrl}
                    duration={highlight.duration || 0}
                    publishedAt={new Date(highlight.publishedAt)}
                    platform={highlight.platform}
                    href={highlight.videoUrl}
                    featured={true}
                    data-testid={`card-highlight-${highlight.id}`}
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

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-video" />
                ))}
              </div>
            ) : regularHighlights.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {regularHighlights.map((highlight) => (
                  <VideoCard
                    key={highlight.id}
                    title={highlight.title}
                    thumbnail={highlight.thumbnailUrl}
                    duration={highlight.duration || 0}
                    publishedAt={new Date(highlight.publishedAt)}
                    platform={highlight.platform}
                    href={highlight.videoUrl}
                    data-testid={`card-highlight-${highlight.id}`}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No highlights available yet. Check back soon!</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
