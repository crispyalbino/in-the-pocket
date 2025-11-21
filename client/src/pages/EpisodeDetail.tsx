import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Share2, User } from "lucide-react";
import { VideoCard } from "@/components/VideoCard";
import { PageMeta, createVideoSchema } from "@/components/PageMeta";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";

type Episode = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  videoId: string;
  publishedAt: string;
  duration: number | null;
  season: number | null;
  episodeNumber: number | null;
  hosts?: Array<{ id: number; name: string; photo: string | null }>;
  guests?: Array<{ id: number; name: string; photo: string | null }>;
  tags?: string[];
};

export default function EpisodeDetail() {
  const [, params] = useRoute("/episodes/:slug");
  const slug = params?.slug || "";

  const { data: episode, isLoading } = useQuery<Episode>({
    queryKey: ['/api/episodes', slug],
    enabled: !!slug,
  });

  const { data: allEpisodes = [] } = useQuery<Episode[]>({
    queryKey: ['/api/episodes'],
  });

  const relatedEpisodes = allEpisodes
    .filter(ep => ep.slug !== slug)
    .slice(0, 3);

  const formatDate = (date: string | Date) => {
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16 container mx-auto px-4 py-12">
          <div className="animate-pulse space-y-8">
            <div className="aspect-video bg-muted rounded-lg" />
            <div className="h-8 bg-muted rounded w-2/3" />
            <div className="h-4 bg-muted rounded" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!episode) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-16 container mx-auto px-4 py-12">
          <Card className="p-8 text-center">
            <h2 className="font-display text-2xl mb-2">Episode Not Found</h2>
            <p className="text-muted-foreground">The episode you're looking for doesn't exist.</p>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const formatDurationForSchema = (seconds: number) => {
    if (!seconds || seconds <= 0) return undefined;
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    // Build ISO 8601 duration format
    let duration = 'PT';
    if (hours > 0) duration += `${hours}H`;
    if (mins > 0) duration += `${mins}M`;
    if (secs > 0 || (hours === 0 && mins === 0)) duration += `${secs}S`;
    
    return duration;
  };

  const thumbnailUrl = episode.videoId 
    ? `https://img.youtube.com/vi/${episode.videoId}/maxresdefault.jpg`
    : 'https://inthepocketshow.com/og-image.jpg';

  const videoSchema = episode.videoId ? (() => {
    try {
      return createVideoSchema({
        title: episode.title,
        description: episode.description || `Full episode of In The Pocket featuring ${episode.guests?.map(g => g.name).join(', ') || 'world-class drummers'}. Watch performances, interviews, and deep dives into drumming techniques.`,
        thumbnailUrl,
        uploadDate: episode.publishedAt,
        duration: formatDurationForSchema(episode.duration || 0),
        embedUrl: `https://www.youtube-nocookie.com/embed/${episode.videoId}`,
      });
    } catch (error) {
      console.error('Error creating video schema:', error);
      return undefined;
    }
  })() : undefined;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://inthepocketshow.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Episodes',
        item: 'https://inthepocketshow.com/episodes',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: episode.title,
        item: `https://inthepocketshow.com/episodes/${episode.slug}`,
      },
    ],
  };

  const guestNames = episode.guests?.map(g => g.name).join(', ') || '';
  const metaDescription = episode.description 
    ? `${episode.description.slice(0, 140)}... Watch the full episode on In The Pocket.`
    : `Watch ${episode.title}${guestNames ? ` featuring ${guestNames}` : ''}. Full episode from In The Pocket with performances, interviews, and drumming insights.`;

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title={`${episode.title} - Episode - In The Pocket`}
        description={metaDescription}
        ogImage={thumbnailUrl}
        ogType="video.other"
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': videoSchema ? [videoSchema, breadcrumbSchema] : [breadcrumbSchema],
        }}
      />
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
                      {episode.season && episode.episodeNumber && (
                        <Badge variant="secondary">
                          Season {episode.season} • Episode {episode.episodeNumber}
                        </Badge>
                      )}
                      {episode.tags?.map((tag, i) => (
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
                    {episode.duration && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{formatDuration(episode.duration)}</span>
                      </div>
                    )}
                  </div>

                  {episode.description && (
                    <p className="text-lg text-muted-foreground mb-8">{episode.description}</p>
                  )}

                  <Button variant="outline" data-testid="button-share">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Episode
                  </Button>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Hosts */}
                  {episode.hosts && episode.hosts.length > 0 && (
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
                  )}

                  {/* Guests */}
                  {episode.guests && episode.guests.length > 0 && (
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
                  <VideoCard 
                    key={ep.id}
                    id={ep.id}
                    slug={ep.slug}
                    title={ep.title}
                    thumbnail={`https://img.youtube.com/vi/${ep.videoId}/mqdefault.jpg`}
                    duration={ep.duration ?? undefined}
                    publishedAt={new Date(ep.publishedAt)}
                    href={`/episodes/${ep.slug}`} 
                  />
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
// Auto-exports as default
