import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LiveBadge } from "@/components/LiveBadge";
import { CountdownTimer } from "@/components/CountdownTimer";
import { EpisodeCard } from "@/components/EpisodeCard";
import { VideoCard } from "@/components/VideoCard";
import { SponsorCard } from "@/components/SponsorCard";
import { PageMeta, createOrganizationSchema, createWebSiteSchema } from "@/components/PageMeta";
import { Play, Calendar, Youtube, MessageCircle } from "lucide-react";
import { SiTiktok } from "react-icons/si";
import { Link } from "wouter";
import heroImage from "@/assets/hosts/show-hero.jpg";
import saaImage from "@assets/generated_images/SAA_community_promo_graphic_48d389e5.png";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  // Helper function to check if we're during Monday show window (4pm-7pm PT)
  const isShowWindow = () => {
    const now = new Date();
    
    // Get current day and time in PT (Pacific Time) timezone
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    });
    
    const parts = formatter.formatToParts(now);
    const weekday = parts.find(p => p.type === 'weekday')?.value;
    const hours = parseInt(parts.find(p => p.type === 'hour')?.value || '0');
    
    // Only check on Mondays (in Pacific Time)
    if (weekday !== 'Mon') return false;
    
    // Check if between 4pm (16:00) and 7pm (19:00) PT
    // This covers early starts and streams that run until 6:30pm or later
    return hours >= 16 && hours < 19;
  };

  const shouldCheckLive = isShowWindow();

  const { data: liveStatus, isLoading: liveLoading } = useQuery<{
    isLive: boolean;
    viewerCount: number;
    videoId: string | null;
    title?: string;
    thumbnailUrl?: string;
    scheduledStartTime?: string;
    cached?: boolean;
    platform?: string | null;
    embedUrl?: string;
  }>({
    queryKey: ["/api/live"],
    enabled: shouldCheckLive, // Only query when near show time
    refetchInterval: shouldCheckLive ? 30000 : false, // Poll every 30s only during show window
  });

  const { data: featuredEpisodes, isLoading: episodesLoading } = useQuery<any[]>({
    queryKey: ["/api/episodes?featured=true&limit=3"],
  });

  const { data: highlights, isLoading: highlightsLoading } = useQuery<any[]>({
    queryKey: ["/api/highlights?limit=4"],
  });

  const { data: sponsors, isLoading: sponsorsLoading } = useQuery<any[]>({
    queryKey: ["/api/sponsors?active=true"],
  });

  const { data: upcomingShows, isLoading: scheduleLoading } = useQuery<any[]>({
    queryKey: ["/api/schedule?upcoming=true&limit=1"],
  });

  // Calculate next Monday at 5pm PT
  const getNextMonday5pmPT = () => {
    const now = new Date();
    
    // Helper to create a Date object representing a specific time in PT
    const createPTDate = (year: number, month: number, day: number, hour: number, minute: number = 0) => {
      // Create a UTC date for the target date at noon (arbitrary time to start)
      const utcDate = Date.UTC(year, month - 1, day, 12, 0, 0);
      const tempDate = new Date(utcDate);
      
      // Get the UTC offset for PT on this specific date (handles DST automatically)
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZoneName: 'shortOffset'
      });
      
      const parts = formatter.formatToParts(tempDate);
      const offsetStr = parts.find(p => p.type === 'timeZoneName')?.value || 'GMT-8';
      
      // Parse offset (e.g., "GMT-8" or "GMT-7")
      const offsetMatch = offsetStr.match(/GMT([+-])(\d+)/);
      const offsetSign = offsetMatch?.[1] === '-' ? 1 : -1;
      const offsetHours = offsetMatch?.[2] ? parseInt(offsetMatch[2]) : 8;
      const offsetMs = offsetSign * offsetHours * 60 * 60 * 1000;
      
      // Create the target time in UTC
      // We want hour:minute PT, which means we need to add the offset to get UTC time
      const targetUTC = Date.UTC(year, month - 1, day, hour, minute, 0) + offsetMs;
      
      return new Date(targetUTC);
    };
    
    // Get current date/time in PT
    const ptParts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);
    
    const ptYear = parseInt(ptParts.find(p => p.type === 'year')?.value || '0');
    const ptMonth = parseInt(ptParts.find(p => p.type === 'month')?.value || '0');
    const ptDay = parseInt(ptParts.find(p => p.type === 'day')?.value || '0');
    const ptWeekday = ptParts.find(p => p.type === 'weekday')?.value;
    const ptHour = parseInt(ptParts.find(p => p.type === 'hour')?.value || '0');
    const ptMinute = parseInt(ptParts.find(p => p.type === 'minute')?.value || '0');
    
    // Map weekday to number
    const weekdayMap: {[key: string]: number} = {
      'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6
    };
    const currentPTDay = weekdayMap[ptWeekday || 'Sun'];
    
    // Calculate days to next Monday
    let daysToAdd = 0;
    if (currentPTDay === 1) {
      // It's Monday in PT
      if (ptHour < 17 || (ptHour === 17 && ptMinute === 0)) {
        // Before or at 5pm - use today
        daysToAdd = 0;
      } else {
        // After 5pm - use next Monday
        daysToAdd = 7;
      }
    } else if (currentPTDay === 0) {
      // Sunday
      daysToAdd = 1;
    } else {
      // Tuesday through Saturday
      daysToAdd = (8 - currentPTDay) % 7;
    }
    
    // Calculate the target date in PT (use Date object to handle month rollovers)
    const targetPTDate = new Date(ptYear, ptMonth - 1, ptDay + daysToAdd);
    const targetYear = targetPTDate.getFullYear();
    const targetMonth = targetPTDate.getMonth() + 1;
    const targetDay = targetPTDate.getDate();
    
    // Create the show date at 5pm PT
    return createPTDate(targetYear, targetMonth, targetDay, 17, 0);
  };

  const nextShowDate = upcomingShows?.[0]?.startAt 
    ? new Date(upcomingShows[0].startAt)
    : getNextMonday5pmPT();

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="In The Pocket - Where Drummers Come to Play"
        description="Join the world's most electrifying live drumming show every Monday at 5pm PT. Watch world-class drummers perform, share techniques, and jam live. Free to watch on YouTube and TikTok."
        ogImage="/og-image.jpg"
        keywords="live drumming show, drum performances, drumming lessons, professional drummers, drum techniques, percussion show, drumming community"
        jsonLd={{
          '@context': 'https://schema.org',
          '@graph': [createOrganizationSchema(), createWebSiteSchema()],
        }}
      />
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt="Live drumming performance"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-background" />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 text-center pt-16">
          <div className="max-w-4xl mx-auto">
            <LiveBadge 
              isLive={liveStatus?.isLive || false} 
              viewerCount={liveStatus?.viewerCount}
              className="justify-center mb-6" 
            />
            
            <h1 className="font-display text-6xl md:text-8xl lg:text-9xl tracking-tight text-white mb-4">
              IN THE POCKET
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-200 mb-2 font-medium">
              Where Drummers Come to Play
            </p>
            
            <p className="text-lg md:text-xl text-gray-300 mb-8">
              The world's most electrifying live drumming show, featuring the biggest names in percussion.
            </p>

            {/* Live Stream or Countdown */}
            {/* Show YouTube live stream when actively broadcasting */}
            {liveStatus?.isLive && liveStatus?.platform === "youtube" && liveStatus?.videoId ? (
              <div className="mb-8 bg-black/40 backdrop-blur-md rounded-lg p-4 border border-primary/30" data-testid="container-live-stream">
                <div className="aspect-video w-full max-w-3xl mx-auto mb-4">
                  <iframe
                    src={`https://www.youtube.com/embed/${liveStatus.videoId}?autoplay=1&mute=0`}
                    className="w-full h-full rounded-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    title="Live Stream"
                    data-testid="iframe-youtube-live"
                  />
                </div>
                {liveStatus.title && (
                  <p className="text-lg text-gray-200 font-medium" data-testid="text-live-title">
                    {liveStatus.title}
                  </p>
                )}
              </div>
            ) : /* Show Restream player when configured (shows offline/live automatically) */
            liveStatus?.platform === "restream" && liveStatus?.embedUrl ? (
              <div className="mb-8 bg-black/40 backdrop-blur-md rounded-lg p-4 border border-white/10" data-testid="container-restream">
                <div className="aspect-video w-full max-w-3xl mx-auto mb-4">
                  <iframe
                    src={liveStatus.embedUrl}
                    className="w-full h-full rounded-lg"
                    frameBorder="0"
                    scrolling="no"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    title="Live Stream"
                    data-testid="iframe-restream-live"
                  />
                </div>
                {liveStatus.title && (
                  <p className="text-lg text-gray-200 font-medium" data-testid="text-live-title">
                    {liveStatus.title}
                  </p>
                )}
              </div>
            ) : /* Default: show countdown when nothing is live */
            (
              <div className="mb-8 bg-black/40 backdrop-blur-md rounded-lg p-8 border border-white/10" data-testid="container-countdown">
                <p className="text-sm uppercase tracking-wide text-gray-300 mb-4">
                  Next Show In
                </p>
                <CountdownTimer targetDate={nextShowDate} />
              </div>
            )}

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/watch">
                <Button
                  size="lg"
                  variant="default"
                  className="text-lg px-8 py-6 h-auto"
                  data-testid="button-watch-live"
                >
                  <Play className="h-5 w-5 mr-2 fill-current" />
                  Watch Live
                </Button>
              </Link>
              <Link href="/episodes">
                <Button
                  size="lg"
                  variant="secondary"
                  className="text-lg px-8 py-6 h-auto bg-white/10 backdrop-blur-md hover:bg-white/20 border-white/20 text-white"
                  data-testid="button-watch-episodes"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Watch Episodes
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-white/60 rounded-full" />
          </div>
        </div>
      </section>

      {/* About the Show */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-display text-4xl md:text-5xl tracking-tight mb-8">
              About the Show
            </h2>
            <div className="prose prose-lg prose-invert max-w-none space-y-4 text-foreground">
              <p className="text-lg leading-relaxed">
                <em>In The Pocket</em> is a weekly live drumming broadcast bringing together the world's most inspiring drummers for performance, discussion, and collaboration. Hosted by <strong>Dorothea Taylor</strong>, <strong>Jaime Gehly</strong>, and <strong>Darren Cohen</strong>, the show blends live performance, interviews, technique breakdowns, and gear talk — streamed across TikTok, YouTube, and more.
              </p>
              <p className="text-lg leading-relaxed">
                Each week features special guests from rock, gospel, pop, and the creator world. From groove analysis to spontaneous jam sessions, <em>In The Pocket</em> celebrates the craft, culture, and community of drumming at every level.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Episodes */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-4xl md:text-5xl tracking-tight">
              Featured Episodes
            </h2>
            <Link href="/episodes">
              <Button variant="outline" data-testid="button-view-all-episodes">
                View All
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {episodesLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="aspect-video bg-muted rounded-lg mb-4" />
                  <div className="h-6 bg-muted rounded mb-2" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </Card>
              ))
            ) : featuredEpisodes && featuredEpisodes.length > 0 ? (
              featuredEpisodes.map((episode: any) => (
                <EpisodeCard
                  key={episode.id}
                  id={episode.id}
                  slug={episode.slug}
                  title={episode.title}
                  thumbnail={episode.thumbnail}
                  duration={episode.duration}
                  publishedAt={new Date(episode.publishedAt)}
                  guests={episode.guests || []}
                  season={episode.season}
                  episodeNumber={episode.episodeNumber}
                  isFeatured={episode.isFeatured}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No featured episodes yet. Check back soon!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Latest Highlights */}
      <section className="py-16 md:py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-4xl md:text-5xl tracking-tight">
              Latest Highlights
            </h2>
            <Link href="/highlights">
              <Button variant="outline" data-testid="button-view-all-highlights">
                View All
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlightsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-video bg-muted" />
                  <div className="p-3">
                    <div className="h-4 bg-muted rounded mb-2" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                </Card>
              ))
            ) : highlights && highlights.length > 0 ? (
              highlights.map((highlight: any) => (
                <VideoCard
                  key={highlight.id}
                  id={highlight.id}
                  slug={highlight.slug}
                  title={highlight.title}
                  thumbnail={highlight.thumbnail}
                  duration={highlight.duration}
                  publishedAt={new Date(highlight.publishedAt)}
                  href={`/highlights#${highlight.id}`}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                No highlights yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Sponsors */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl md:text-5xl tracking-tight mb-4">
              Our Sponsors
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Thank you to our amazing sponsors who make this show possible.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
            {sponsorsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="h-24 bg-muted rounded" />
                </Card>
              ))
            ) : sponsors && sponsors.length > 0 ? (
              sponsors.map((sponsor: any) => (
                <SponsorCard
                  key={sponsor.id}
                  id={sponsor.id}
                  name={sponsor.name}
                  logo={sponsor.logo}
                  url={sponsor.url}
                  tier={sponsor.tier}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                No sponsors yet.
              </div>
            )}
          </div>

          <div className="text-center">
            <Link href="/sponsors">
              <Button variant="default" size="lg" data-testid="button-become-sponsor">
                Become a Sponsor
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* SAA Community Promo */}
      <section className="py-16 md:py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src={saaImage}
                alt="Streaming Artist Agency Community"
                className="rounded-lg w-full"
              />
            </div>

            <div>
              <h2 className="font-display text-4xl md:text-5xl tracking-tight mb-4">
                Join the SAA Creator Community
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                The <strong>Streaming Artist Agency (SAA)</strong> is the leading Official TikTok Creator Network for drummers and musicians. Get coaching, accountability, and opportunities to grow your live presence.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
                <a
                  href="https://discord.streamingartistagency.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="default" data-testid="button-saa-discord">
                    <MessageCircle className="h-5 w-5 mr-2" />
                    Join SAA Discord
                  </Button>
                </a>
                <a
                  href="https://joinsaa.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" data-testid="button-saa-apply">
                    Apply to Join SAA
                  </Button>
                </a>
                <a
                  href="https://tiktok.com/streamingartistagency"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" data-testid="button-saa-tiktok">
                    <SiTiktok className="h-4 w-4 mr-2" />
                    SAA on TikTok
                  </Button>
                </a>
                <a
                  href="https://merch.streamingartistagency.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" data-testid="button-saa-merch">
                    SAA Merch
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
// Auto-exports as default
