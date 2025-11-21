import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PageMeta } from "@/components/PageMeta";
import { ExternalLink, User } from "lucide-react";
import { EpisodeCard } from "@/components/EpisodeCard";
import { useRoute } from "wouter";
import { getEndorsementUrl } from "@/lib/endorsements";

export default function GuestDetail() {
  const [, params] = useRoute("/guests/:slug");
  const slug = params?.slug || "";

  // Mock data - will be connected to backend in phase 3
  const guest = {
    id: 1,
    slug,
    name: "Guest Artist Pro",
    photo: null,
    bio: "Professional drummer with over 15 years of experience performing with world-class artists across multiple genres. Known for innovative techniques and teaching methodology that has inspired thousands of drummers worldwide. Currently touring with major artists and teaching at prestigious music institutions.",
    instrument: "Drums",
    endorsements: ["Pearl Drums", "Zildjian Cymbals", "Vic Firth Sticks", "Evans Drumheads"],
    links: {
      drumeo: "https://drumeo.com/affiliate/dorothea-taylor?oid=78&affid=24",
      youtube: "https://youtube.com/@guestartist",
      website: "https://guestartist.com",
    },
  };

  const episodes = Array.from({ length: 3 }, (_, i) => ({
    id: i + 1,
    slug: `episode-${i + 1}`,
    title: `Episode ${i + 1} featuring ${guest.name}`,
    thumbnail: null,
    duration: 3600,
    publishedAt: new Date(Date.now() - i * 30 * 24 * 60 * 60 * 1000),
    guests: [{ id: guest.id, name: guest.name, photo: guest.photo }],
    season: 1,
    episodeNumber: i + 1,
  }));

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title={`${guest.name} - Guest Artist - In The Pocket`}
        description={`${guest.bio.slice(0, 150)}... View all episodes featuring ${guest.name} on In The Pocket.`}
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                {/* Photo */}
                <div className="flex justify-center md:justify-start">
                  <Avatar className="h-48 w-48 border-4 border-primary/20">
                    <AvatarImage src={guest.photo || undefined} alt={guest.name} />
                    <AvatarFallback className="text-4xl bg-primary/10">
                      <User className="h-24 w-24" />
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Info */}
                <div className="md:col-span-2">
                  <h1 className="font-display text-4xl md:text-5xl tracking-tight mb-3">
                    {guest.name}
                  </h1>

                  <div className="flex items-center gap-2 mb-6">
                    <Badge variant="secondary">{guest.instrument}</Badge>
                    <Badge variant="outline">{episodes.length} Episodes</Badge>
                  </div>

                  <p className="text-lg text-muted-foreground mb-6">{guest.bio}</p>

                  {/* Links */}
                  <div className="flex flex-wrap gap-3">
                    {guest.links.drumeo && (
                      <a href={guest.links.drumeo} target="_blank" rel="noopener noreferrer">
                        <Button variant="default" data-testid="link-drumeo">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Drumeo Profile
                        </Button>
                      </a>
                    )}
                    {guest.links.website && (
                      <a href={guest.links.website} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" data-testid="link-website">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Website
                        </Button>
                      </a>
                    )}
                    {guest.links.youtube && (
                      <a href={guest.links.youtube} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" data-testid="link-youtube">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          YouTube
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Endorsements */}
        {guest.endorsements.length > 0 && (
          <section className="py-8 bg-card">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <h2 className="font-semibold text-lg mb-4">Endorsements</h2>
                <div className="flex flex-wrap gap-2">
                  {guest.endorsements.map((endorsement, i) => {
                    const url = getEndorsementUrl(endorsement);
                    const badge = (
                      <Badge 
                        key={i} 
                        variant="secondary"
                        className={url ? "hover-elevate cursor-pointer" : ""}
                        data-testid={`badge-endorsement-${i}`}
                      >
                        {endorsement}
                      </Badge>
                    );
                    
                    return url ? (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`link-endorsement-${i}`}
                      >
                        {badge}
                      </a>
                    ) : (
                      badge
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Episodes */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-8">
                Episodes Featuring {guest.name}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {episodes.map((episode) => (
                  <EpisodeCard key={episode.id} {...episode} />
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
