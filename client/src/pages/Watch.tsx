import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LiveBadge } from "@/components/LiveBadge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Watch() {
  // Mock data - will be connected to backend in phase 3
  const isLive = false;
  const viewerCount = 0;
  
  const nextShow = {
    title: "Episode 42: Groove Fundamentals",
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    guests: ["John Drummer", "Jane Rhythm"],
  };

  const latestEpisode = {
    title: "Episode 41: Jazz Drumming Masterclass",
    videoId: "dQw4w9WgXcQ",
    thumbnail: null,
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="pt-16">
        {isLive ? (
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
                    src="https://www.youtube-nocookie.com/embed/live_stream?channel=UC_IN_THE_POCKET"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Live Stream"
                  />
                </div>

                <div className="mt-6">
                  <h1 className="font-display text-3xl md:text-4xl mb-4">
                    In The Pocket - Live Stream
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
                    src="https://www.youtube.com/live_chat?v=live_stream&embed_domain=localhost"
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
              </div>

              {/* Next Show */}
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

                <div className="flex flex-col sm:flex-row gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {nextShow.date.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>
                      {nextShow.date.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      })}
                    </span>
                  </div>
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

              {/* Latest Episode */}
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
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
