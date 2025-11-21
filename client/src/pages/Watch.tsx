import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LiveBadge } from "@/components/LiveBadge";
import { Countdown } from "@/components/Countdown";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageMeta, createEventSchema } from "@/components/PageMeta";
import { Calendar, Clock } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getOptimalPollingInterval } from "@/lib/showSchedule";

interface LiveStatus {
  isLive: boolean;
  viewerCount: number;
  videoId: string | null;
  title?: string;
  thumbnailUrl?: string;
  scheduledStartTime?: string;
  error?: string;
  message?: string;
}

interface Episode {
  id: number;
  title: string;
  videoId: string | null;
  thumbnailUrl?: string | null;
}

interface ShowEvent {
  id: number;
  title: string;
  startAt: string;
  guests?: { id: number; name: string }[];
}

export default function Watch() {
  // Smart polling: reduce YouTube API calls when show isn't on
  // Show hours: Monday 5-8pm PT → poll every 30s
  // Near show time (±30min): poll every 2min
  // Show day (other times): poll every 10min
  // Other days: poll every 30min
  const { data: liveStatus, isLoading: isLoadingLive } = useQuery<LiveStatus>({
    queryKey: ['/api/live'],
    refetchInterval: getOptimalPollingInterval(),
  });

  const { data: events } = useQuery<ShowEvent[]>({
    queryKey: ['/api/events'],
  });

  const nextShow = events?.filter(e => new Date(e.startAt) > new Date())[0] || null;
  const isLoadingNextShow = false;

  const { data: episodes, isLoading: isLoadingEpisodes } = useQuery<Episode[]>({
    queryKey: ['/api/episodes'],
    select: (episodes: Episode[]) => episodes.slice(0, 1),
  });

  const latestEpisode = episodes?.[0];
  const isLive = liveStatus?.isLive || false;
  const viewerCount = liveStatus?.viewerCount || 0;

  // Create Event schema for next scheduled show (with validation)
  const eventSchema = nextShow && nextShow.startAt ? (() => {
    try {
      return createEventSchema({
        name: nextShow.title || 'In The Pocket - Live Drumming Show',
        description: `Join us for In The Pocket live stream${nextShow.guests && nextShow.guests.length > 0 ? ` featuring ${nextShow.guests.map((g: any) => g.name).join(', ')}` : ''}. World-class drumming performances, interviews, and technique discussions.`,
        startDate: new Date(nextShow.startAt).toISOString(),
        location: 'https://inthepocketshow.com/watch',
        image: 'https://inthepocketshow.com/og-image.jpg',
      });
    } catch (error) {
      console.error('Error creating event schema:', error);
      return undefined;
    }
  })() : undefined;

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Watch Live - In The Pocket"
        description="Watch live now or catch the next show! Tune in every Monday at 5pm PT for world-class drumming performances, technique breakdowns, and exclusive interviews. Stream free on YouTube."
        ogType="video.other"
        keywords="watch live drumming, live drum stream, drumming show online, watch drummers live, drum performance stream"
        jsonLd={eventSchema ? {
          '@context': 'https://schema.org',
          '@graph': [eventSchema],
        } : undefined}
      />
      <Header />

      <div className="pt-16">
        {isLoadingLive ? (
          <section className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-48 mb-6" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Skeleton className="aspect-video w-full" />
              </div>
              <Skeleton className="h-[600px]" />
            </div>
          </section>
        ) : isLive && liveStatus?.videoId ? (
          /* Live Stream */
          <section className="container mx-auto px-4 py-8">
            <div className="mb-6">
              <LiveBadge isLive={isLive} viewerCount={viewerCount} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Video Player */}
              <div className="lg:col-span-2">
                <div className="aspect-video bg-black rounded-lg overflow-hidden" data-testid="video-live-player">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${liveStatus.videoId}?autoplay=1`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Live Stream"
                  />
                </div>

                <div className="mt-6">
                  <h1 className="font-display text-3xl md:text-4xl mb-4" data-testid="text-live-title">
                    {liveStatus.title || "In The Pocket - Live Stream"}
                  </h1>
                  <p className="text-muted-foreground">
                    Welcome to the live show! Join the chat and interact with hosts and guests
                    in real-time.
                  </p>
                </div>
              </div>

              {/* Live Chat */}
              <div className="lg:col-span-1">
                <Card className="h-[600px] overflow-hidden">
                  <iframe
                    src={`https://www.youtube.com/live_chat?v=${liveStatus.videoId}&embed_domain=${window.location.hostname}`}
                    className="w-full h-full"
                    title="Live Chat"
                    data-testid="chat-live"
                  />
                </Card>
              </div>
            </div>
          </section>
        ) : (
          /* Off Air */
          <section className="container mx-auto px-4 py-16">
            <div className="max-w-4xl mx-auto text-center">
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted rounded-full mb-6">
                  <div className="w-3 h-3 rounded-full bg-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    Currently Offline
                  </span>
                </div>

                <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
                  We're Off Air
                </h1>
                <p className="text-lg text-muted-foreground mb-8">
                  The next live show is coming soon. Check out our latest episode or view the
                  schedule below.
                </p>
                
                {/* API Quota Warning */}
                {liveStatus?.error === "quota_exceeded" && (
                  <Card className="p-4 bg-yellow-500/10 border-yellow-500/20 mb-6">
                    <p className="text-sm text-yellow-600 dark:text-yellow-400">
                      ⚠️ {liveStatus.message}
                    </p>
                  </Card>
                )}
              </div>

              {/* Next Show */}
              {isLoadingNextShow ? (
                <Skeleton className="h-64 mb-8" />
              ) : nextShow ? (
                <Card className="p-8 mb-8 text-left" data-testid="card-next-show">
                  <div className="flex items-start justify-between mb-4">
                    <h2 className="font-semibold text-xl">Next Show</h2>
                    <Link href="/schedule">
                      <Button variant="outline" size="sm" data-testid="button-full-schedule">
                        Full Schedule
                      </Button>
                    </Link>
                  </div>

                  <h3 className="font-display text-2xl md:text-3xl mb-4">{nextShow.title}</h3>

                  <div className="flex flex-col sm:flex-row gap-4 text-sm text-muted-foreground mb-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(nextShow.startAt).toLocaleDateString("en-US", {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>
                        {new Date(nextShow.startAt).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                          timeZone: "America/Los_Angeles",
                        })}{" "}
                        PT
                      </span>
                    </div>
                  </div>

                  {/* Countdown Timer */}
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground mb-3 text-center">Show starts in:</p>
                    <Countdown targetDate={new Date(nextShow.startAt)} />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button variant="default" data-testid="button-set-reminder">
                      <Calendar className="h-4 w-4 mr-2" />
                      Add to Calendar
                    </Button>
                    <Button variant="outline" data-testid="button-notify-me">
                      Notify Me
                    </Button>
                  </div>
                </Card>
              ) : null}

              {/* Latest Episode */}
              {isLoadingEpisodes ? (
                <Skeleton className="h-96" />
              ) : latestEpisode?.videoId ? (
                <div className="text-left">
                  <h2 className="font-semibold text-lg mb-4">Latest Episode</h2>
                  <Card className="overflow-hidden" data-testid="card-latest-episode">
                    <div className="aspect-video bg-black">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${latestEpisode.videoId}`}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={latestEpisode.title}
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg">{latestEpisode.title}</h3>
                    </div>
                  </Card>
                </div>
              ) : null}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
