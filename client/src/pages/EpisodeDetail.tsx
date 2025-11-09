import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Share2, User } from "lucide-react";
import { VideoCard } from "@/components/VideoCard";
import { useRoute } from "wouter";

export default function EpisodeDetail() {
  const [, params] = useRoute("/episodes/:slug");
  const slug = params?.slug || "";

  // Mock data - will be connected to backend in phase 3
  const episode = {
    id: 1,
    slug,
    title: "Jazz Drumming Masterclass",
    description:
      "Join us for an in-depth conversation about jazz drumming techniques, improvisation, and the art of keeping time. Our guest shares decades of experience from playing with legendary artists.",
    videoId: "dQw4w9WgXcQ",
    publishedAt: new Date(),
    duration: 3600,
    season: 1,
    episodeNumber: 42,
    hosts: [
      { id: 1, name: "Dorothea Taylor", photo: null },
      { id: 2, name: "Jaime Gehly", photo: null },
    ],
    guests: [
      { id: 3, name: "Jazz Drummer Pro", photo: null },
    ],
    tags: ["Jazz", "Improvisation", "Technique"],
  };

  const relatedEpisodes = Array.from({ length: 3 }, (_, i) => ({
    id: i + 2,
    slug: `episode-${i + 2}`,
    title: `Related Episode ${i + 1}`,
    thumbnail: null,
    duration: 3600,
    publishedAt: new Date(),
  }));

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="pt-16">
        {/* Video Player */}
        <section className="bg-black">
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-6xl mx-auto">
              <div className="aspect-video rounded-lg overflow-hidden">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${episode.videoId}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={episode.title}
                  data-testid="video-player"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Episode Info */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2">
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary">
                        Season {episode.season} • Episode {episode.episodeNumber}
                      </Badge>
                      {episode.tags.map((tag, i) => (
                        <Badge key={i} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <h1 className="font-display text-4xl md:text-5xl tracking-tight mb-4">
                    {episode.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(episode.publishedAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>{formatDuration(episode.duration)}</span>
                    </div>
                  </div>

                  <p className="text-lg text-muted-foreground mb-8">{episode.description}</p>

                  <Button variant="outline" data-testid="button-share">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Episode
                  </Button>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Hosts */}
                  <Card className="p-6">
                    <h3 className="font-semibold text-lg mb-4">Hosts</h3>
                    <div className="space-y-3">
                      {episode.hosts.map((host) => (
                        <div key={host.id} className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={host.photo || undefined} alt={host.name} />
                            <AvatarFallback>
                              <User className="h-5 w-5" />
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{host.name}</span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Guests */}
                  {episode.guests.length > 0 && (
                    <Card className="p-6">
                      <h3 className="font-semibold text-lg mb-4">Guests</h3>
                      <div className="space-y-3">
                        {episode.guests.map((guest) => (
                          <div key={guest.id} className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={guest.photo || undefined} alt={guest.name} />
                              <AvatarFallback>
                                <User className="h-5 w-5" />
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{guest.name}</span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Episodes */}
        <section className="py-12 bg-card">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8">
                Related Episodes
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedEpisodes.map((ep) => (
                  <VideoCard key={ep.id} {...ep} href={`/episodes/${ep.slug}`} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
