import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import type { Person, HostStream } from "@shared/schema";

interface HostStreamsProps {
  hostSlug: string;
}

export default function HostStreams({ hostSlug }: HostStreamsProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Fetch host by slug to get their ID
  const { data: host, isLoading: isLoadingHost } = useQuery<Person>({
    queryKey: ['/api/people', hostSlug],
  });

  // Fetch streams using the host's ID (only after we have the host)
  const { data: streams, isLoading: isLoadingStreams } = useQuery<HostStream[]>({
    queryKey: ['/api/host-streams', host?.id],
    enabled: !!host, // Only run this query once we have the host
  });

  const isLoading = isLoadingHost || isLoadingStreams;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-streams">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bebas text-foreground mb-4" data-testid="text-page-title">
              {host?.name}'s Live Streams
            </h1>
            <p className="text-muted-foreground text-lg">
              Watch recent live stream replays from {host?.name}. Streams are available for 30 days after airing.
            </p>
          </div>

          {!streams || streams.length === 0 ? (
            <div className="text-center py-20" data-testid="text-no-streams">
              <p className="text-xl text-muted-foreground mb-4">
                No recent streams available
              </p>
              <p className="text-muted-foreground">
                Check back after the next live stream!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {streams.map((stream) => (
                <div
                  key={stream.id}
                  className="bg-card rounded-lg overflow-hidden border hover-elevate"
                  data-testid={`card-stream-${stream.id}`}
                >
                  <div className="aspect-[9/16] relative">
                    <iframe
                      src={`https://www.tiktok.com/embed/v3/${stream.videoId}`}
                      className="w-full h-full"
                      allow="fullscreen"
                      title={stream.title}
                      data-testid={`iframe-tiktok-${stream.videoId}`}
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground mb-2" data-testid={`text-stream-title-${stream.id}`}>
                      {stream.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {new Date(stream.publishedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Expires {new Date(stream.expiresAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
