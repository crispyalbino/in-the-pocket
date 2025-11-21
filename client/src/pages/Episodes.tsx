import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EpisodeCard } from "@/components/EpisodeCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageMeta } from "@/components/PageMeta";
import { Search } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

type Episode = {
  id: number;
  slug: string;
  title: string;
  thumbnail: string | null;
  videoId: string;
  duration: number | null;
  publishedAt: string;
  guests?: Array<{ id: number; name: string; photo: string | null }>;
  season: number | null;
  episodeNumber: number | null;
  isFeatured: boolean | null;
};

export default function Episodes() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeason, setSelectedSeason] = useState("all");
  const [selectedGuest, setSelectedGuest] = useState("all");

  const { data: episodes = [], isLoading } = useQuery<Episode[]>({
    queryKey: ['/api/episodes'],
  });

  const filteredEpisodes = episodes.filter((ep) => {
    if (searchQuery && !ep.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (selectedSeason !== "all") {
      // Exclude episodes with null season or wrong season
      if (ep.season == null || ep.season !== parseInt(selectedSeason)) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Full Episodes - In The Pocket"
        description="Binge-watch full episodes featuring legendary drummers and rising stars. Learn advanced techniques, hear inspiring stories, and witness incredible performances. New episodes every week."
        keywords="drum episodes, drumming videos, drum tutorials, drummer interviews, full drum performances"
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Episodes
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Full episodes of <em>In The Pocket</em> — performances, interviews, and deep dives with today's most inspiring drummers. New videos appear automatically after each show.
            </p>
          </div>
        </section>

        {/* Filters */}
        <section className="sticky top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search episodes..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-episodes"
                />
              </div>

              <Select value={selectedSeason} onValueChange={setSelectedSeason}>
                <SelectTrigger className="w-full md:w-40" data-testid="select-season">
                  <SelectValue placeholder="Season" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Seasons</SelectItem>
                  <SelectItem value="1">Season 1</SelectItem>
                  <SelectItem value="2">Season 2</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedGuest} onValueChange={setSelectedGuest}>
                <SelectTrigger className="w-full md:w-40" data-testid="select-guest">
                  <SelectValue placeholder="Guest" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Guests</SelectItem>
                  <SelectItem value="1">Guest Artist</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" data-testid="button-reset-filters">
                Reset
              </Button>
            </div>
          </div>
        </section>

        {/* Episodes Grid */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse space-y-4">
                    <div className="aspect-video bg-muted rounded-lg" />
                    <div className="h-6 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredEpisodes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEpisodes.map((episode) => (
                  <EpisodeCard 
                    key={episode.id} 
                    id={episode.id}
                    slug={episode.slug}
                    title={episode.title}
                    thumbnail={episode.thumbnail || `https://img.youtube.com/vi/${episode.videoId}/mqdefault.jpg`}
                    duration={episode.duration ?? undefined}
                    publishedAt={new Date(episode.publishedAt)}
                    guests={episode.guests ?? []}
                    season={episode.season ?? undefined}
                    episodeNumber={episode.episodeNumber ?? undefined}
                    isFeatured={episode.isFeatured ?? false}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No episodes found matching your filters.</p>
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
