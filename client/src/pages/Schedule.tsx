import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScheduleEvent } from "@/components/ScheduleEvent";
import { Button } from "@/components/ui/button";
import { PageMeta } from "@/components/PageMeta";
import { Calendar as CalendarIcon, Download } from "lucide-react";

export default function Schedule() {
  // Mock data - will be connected to backend in phase 3
  const upcomingShows = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    title: `Episode ${40 + i}: ${
      i % 3 === 0
        ? "Jazz Fundamentals"
        : i % 3 === 1
        ? "Rock Drumming Masterclass"
        : "Groove Workshop"
    }`,
    startAt: new Date(Date.now() + (i + 1) * 7 * 24 * 60 * 60 * 1000),
    endAt: new Date(Date.now() + (i + 1) * 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
    description: `Join us for an in-depth conversation about drumming techniques, industry insights, and musical inspiration.`,
    status: "SCHEDULED",
    guests: [
      { id: 1, name: "Special Guest", photo: null },
    ],
  }));

  const handleDownloadICS = () => {
    // Will be implemented in phase 3
    alert("Download ICS functionality will be implemented in the backend phase");
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Schedule - In The Pocket"
        description="Never miss a show! See upcoming episodes, special guests, and exclusive themes. Mark your calendar for live shows every Monday at 5pm PT with the world's best drummers."
        keywords="drumming schedule, upcoming drum shows, live drumming events, drum show calendar"
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
                  Schedule
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Upcoming live shows, special themes, and featured guests. Add the events to your calendar and join us live.
                </p>
              </div>

              <Button
                variant="default"
                size="lg"
                onClick={handleDownloadICS}
                data-testid="button-download-ics"
              >
                <Download className="h-5 w-5 mr-2" />
                Export Calendar
              </Button>
            </div>
          </div>
        </section>

        {/* Upcoming Shows */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-3 mb-8">
                <CalendarIcon className="h-6 w-6 text-primary" />
                <h2 className="font-display text-3xl md:text-4xl tracking-tight">
                  Upcoming Shows
                </h2>
              </div>

              <div className="space-y-6">
                {upcomingShows.map((show) => (
                  <ScheduleEvent key={show.id} {...show} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How to Watch */}
        <section className="py-12 bg-card">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-4">
                How to Watch
              </h2>
              <p className="text-muted-foreground mb-6 text-lg">
                All shows are streamed live on YouTube. Subscribe to our channel and turn on
                notifications to never miss an episode.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="default" size="lg" data-testid="button-subscribe">
                  Subscribe on YouTube
                </Button>
                <Button variant="outline" size="lg" data-testid="button-set-reminder">
                  Set Reminder
                </Button>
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
